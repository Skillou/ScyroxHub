import { reactive } from "vue";
import { batchSettings, device, setSetting } from "./store.js";
import { clamp, clone } from "../utils/index.js";

/**
 * Profils « sur cet ordinateur » : copies de la configuration de la souris
 * gardées dans le navigateur, exportables en fichier JSON et ré-applicables
 * sur n'importe quelle souris compatible (seuls les réglages pris en charge
 * par le pilote sont écrits).
 */

const STORAGE_KEY = "skiu.profiles";
const FILE_FORMAT = "skiumouse-profile";
const FILE_VERSION = 1;

const isObject = (v) => v != null && typeof v === "object" && !Array.isArray(v);
const isValidProfile = (p) => isObject(p) && typeof p.name === "string" && isObject(p.config);

function load() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(list) ? list.filter(isValidProfile) : [];
  } catch {
    return [];
  }
}

export const localProfiles = reactive(load());

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localProfiles));
  } catch {
    /* stockage plein ou indisponible */
  }
}

const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/** Copie de la configuration actuelle, sans l'index de profil embarqué. */
function currentConfig() {
  const cfg = clone(device.config ?? {});
  delete cfg.profile;
  return cfg;
}

function deviceStamp() {
  const i = device.info ?? {};
  return { name: i.name ?? null, brand: i.brand ?? null, driver: device.driverId ?? null };
}

export function saveCurrentAsProfile(name) {
  const profile = {
    id: newId(),
    name: name.trim().slice(0, 40) || "Profil",
    createdAt: new Date().toISOString(),
    device: deviceStamp(),
    config: currentConfig(),
  };
  localProfiles.unshift(profile);
  persist();
  return profile;
}

export function renameProfile(id, name) {
  const p = localProfiles.find((x) => x.id === id);
  if (!p || !name.trim()) return;
  p.name = name.trim().slice(0, 40);
  persist();
}

export function deleteProfile(id) {
  const i = localProfiles.findIndex((x) => x.id === id);
  if (i !== -1) localProfiles.splice(i, 1);
  persist();
}

// ── Fichiers ─────────────────────────────────────────────────────────────────

const slug = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "profil";

function download(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Exporte un profil enregistré, ou la configuration actuelle si `profile` est omis. */
export function exportProfile(profile, fallbackName = "Profil") {
  const p = profile ?? { name: fallbackName, device: deviceStamp(), config: currentConfig() };
  download(`${slug(p.name)}.skiumouse.json`, {
    format: FILE_FORMAT,
    version: FILE_VERSION,
    name: p.name,
    exportedAt: new Date().toISOString(),
    device: p.device ?? null,
    config: p.config,
  });
}

/** Ajoute aux profils locaux un profil venant d'un fichier ou d'un lien. */
function addImported(data, fallbackName) {
  if (!isObject(data) || data.format !== FILE_FORMAT || !isObject(data.config)) throw new Error("invalid");
  const name = String(data.name || fallbackName || "Profil").slice(0, 40);
  // Le même lien ouvert deux fois ne crée pas de doublon.
  const existing = localProfiles.find((p) => p.name === name && same(p.config, data.config));
  if (existing) return existing;
  const profile = {
    id: newId(),
    name,
    createdAt: new Date().toISOString(),
    device: isObject(data.device) ? data.device : null,
    config: data.config,
  };
  localProfiles.unshift(profile);
  persist();
  return profile;
}

/** Lit un fichier exporté et l'ajoute aux profils locaux. Lève une erreur si invalide. */
export async function importProfileFile(file) {
  if (file.size > 256 * 1024) throw new Error("too-large");
  return addImported(JSON.parse(await file.text()), file.name.replace(/\.json$/i, ""));
}

// ── Liens de partage ─────────────────────────────────────────────────────────
// Le profil est compressé puis encodé dans l'URL : rien ne passe par un serveur.

const toBase64Url = (bytes) => {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromBase64Url = (s) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** Code compact (base64url, compressé) représentant un profil. */
export async function encodeProfile(profile) {
  const json = JSON.stringify({
    format: FILE_FORMAT,
    version: FILE_VERSION,
    name: profile.name,
    device: profile.device ?? null,
    config: profile.config,
  });
  return toBase64Url(await pipe(new TextEncoder().encode(json), new CompressionStream("deflate-raw")));
}

/** Décode un code de partage. Lève une erreur si invalide. */
export async function decodeProfile(code) {
  if (typeof code !== "string" || code.length > 8000) throw new Error("invalid");
  const bytes = await pipe(fromBase64Url(code), new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Lien qui ouvre SkiuMouse et ajoute le profil (actuel si `profile` est omis). */
export async function shareLink(profile, fallbackName = "Profil") {
  const p = profile ?? { name: fallbackName, device: deviceStamp(), config: currentConfig() };
  const base = `${location.origin}${location.pathname}`;
  return `${base}#/?profile=${await encodeProfile(p)}`;
}

/** Ajoute aux profils locaux le profil contenu dans un code de partage. */
export async function importProfileCode(code) {
  return addImported(await decodeProfile(code));
}

// ── Application sur la souris ────────────────────────────────────────────────

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isHex = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

function validAction(action, caps, sameDriver) {
  if (!isObject(action) || typeof action.id !== "string") return false;
  if (action.id === "raw") return sameDriver && Array.isArray(action.bytes) && action.bytes.length === 3;
  if (!caps.actions?.includes(action.id)) return false;
  if (action.id === "key") return Array.isArray(action.codes) && action.codes.length > 0 && action.codes.length <= (caps.maxKeys ?? 4);
  if (action.id === "media") return caps.media?.includes(action.usage);
  return true;
}

/**
 * Liste ordonnée des écritures [chemin, valeur] nécessaires pour passer de
 * `current` à `target`, limitée à ce que le pilote sait faire.
 */
export function diffConfig(current, target, caps, { sameDriver = false } = {}) {
  const writes = [];
  if (!current || !isObject(target) || !caps) return writes;
  const push = (path, value, before) => {
    if (!same(value, before)) writes.push([path, value]);
  };

  if (caps.pollingRates?.includes(target.pollingRate)) push("pollingRate", target.pollingRate, current.pollingRate);

  if (caps.dpi && isObject(target.dpi) && Array.isArray(target.dpi.stages) && current.dpi) {
    const { min, max, step, maxStages, colors } = caps.dpi;
    const n = Math.min(maxStages, target.dpi.stages.length, current.dpi.stages.length);
    for (let i = 0; i < n; i++) {
      const t = target.dpi.stages[i];
      const c = current.dpi.stages[i];
      if (Number.isFinite(t?.value)) push(`dpi.stages.${i}.value`, clamp(Math.round(t.value / step) * step, min, max), c.value);
      if (colors && isHex(t?.color)) push(`dpi.stages.${i}.color`, t.color.toLowerCase(), c.color?.toLowerCase());
    }
    if (Number.isInteger(target.dpi.count)) {
      const count = clamp(target.dpi.count, 1, maxStages);
      const active = clamp(Number.isInteger(target.dpi.active) ? target.dpi.active : 0, 0, count - 1);
      // L'index actif doit toujours rester < nombre de niveaux.
      if (count >= current.dpi.count) {
        push("dpi.count", count, current.dpi.count);
        push("dpi.active", active, current.dpi.active);
      } else {
        push("dpi.active", active, current.dpi.active);
        push("dpi.count", count, current.dpi.count);
      }
    }
  }

  if (caps.lod?.some((o) => o.value === target.lod)) push("lod", target.lod, current.lod);
  if (caps.debounce && Number.isFinite(target.debounce)) {
    push("debounce", clamp(Math.round(target.debounce), caps.debounce.min, caps.debounce.max), current.debounce);
  }
  if (caps.sleep?.values?.includes(target.sleep)) push("sleep", target.sleep, current.sleep);
  if (caps.longRange && typeof target.longRange === "boolean") push("longRange", target.longRange, current.longRange);

  if (isObject(target.toggles)) {
    for (const tg of caps.toggles ?? []) {
      const v = target.toggles[tg.key];
      if (typeof v === "boolean") push(`toggles.${tg.key}`, v, current.toggles?.[tg.key]);
    }
  }

  if (caps.buttons && Array.isArray(target.buttons) && target.buttons.length === caps.buttons.slots.length) {
    target.buttons.forEach((action, i) => {
      if (validAction(action, caps.buttons, sameDriver)) push(`buttons.${i}`, action, current.buttons?.[i]);
    });
  }
  return writes;
}

/**
 * Écrit une configuration complète sur la souris, réglage par réglage.
 * @returns {Promise<{ total: number, failed: number }>}
 */
export async function applyConfig(target, { sameDriver } = {}) {
  const writes = diffConfig(device.config, target, device.capabilities, {
    sameDriver: sameDriver ?? false,
  });
  let failed = 0;
  return batchSettings(async () => {
    for (const [path, value] of writes) {
      if (!device.config) return { total: writes.length, failed: writes.length };
      if (!(await setSetting(path, value, { quiet: true }))) failed++;
    }
    return { total: writes.length, failed };
  });
}

const fromSameDriver = (profile) => profile.device?.driver === device.driverId;

export function applyProfile(profile) {
  return applyConfig(profile.config, { sameDriver: fromSameDriver(profile) });
}

/** Écritures qu'entraînerait `applyProfile`, sans rien modifier. */
export function previewProfile(profile) {
  return diffConfig(device.config, profile.config, device.capabilities, { sameDriver: fromSameDriver(profile) });
}

// ── Boutons par défaut ───────────────────────────────────────────────────────

const DEFAULT_ACTION = { left: "left", right: "right", middle: "middle", back: "back", forward: "forward", dpi: "dpiCycle" };

/** Action d'usine d'un emplacement (null si inconnue). */
export function defaultActionFor(role, allowed = []) {
  const id = DEFAULT_ACTION[role];
  return id && allowed.includes(id) ? { id } : null;
}
