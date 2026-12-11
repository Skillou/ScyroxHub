import { reactive, computed } from "vue";
import { isWebHidSupported } from "../hid/HidTransport.js";
import { allFilters, findDriver, getDriver, pickDevice } from "./registry.js";
import { clone, getPath, setPath } from "../utils/index.js";
import { toast } from "../toast.js";
import { t } from "../../i18n/index.js";

/**
 * État global de l'appareil connecté. Indépendant de la marque :
 * il ne parle qu'à une DriverSession (voir contract.js).
 */
export const device = reactive({
  /** idle | connecting | ready | error */
  phase: "idle",
  error: "",
  driverId: null,
  info: null,
  capabilities: null,
  config: null,
  status: { online: false, battery: null },
  saving: 0,
  /** Instant de la dernière écriture réussie (pour le retour « Enregistré »). */
  savedAt: 0,
  /** Périphérique choisi mais reconnu par aucun pilote (pour le rapport de diagnostic). */
  unknown: null,
});

/**
 * Reconnexion automatique quand une souris réapparaît. Suspendue pendant une
 * mise à jour par l'outil officiel pour ne pas lui disputer la souris.
 */
export const hidPolicy = { autoReconnect: true };

export const isConnected = computed(() => device.phase === "ready");
export const isAwake = computed(() => device.phase === "ready" && !!device.config);

/**
 * Historique des modifications, pour annuler / rétablir.
 * Chaque entrée est une liste de changements `{ path, before, after }`
 * (plusieurs quand l'écriture est groupée, ex. application d'un profil).
 */
export const history = reactive({ undo: [], redo: [] });
const HISTORY_LIMIT = 50;
let batch = null;

export function clearHistory() {
  history.undo.length = 0;
  history.redo.length = 0;
}

function record(change) {
  if (batch) return void batch.push(change);
  history.undo.push([change]);
  if (history.undo.length > HISTORY_LIMIT) history.undo.shift();
  history.redo.length = 0;
}

/**
 * Regroupe toutes les écritures faites dans `fn` en une seule étape d'historique.
 * @template T @param {() => Promise<T>} fn @returns {Promise<T>}
 */
export async function batchSettings(fn) {
  if (batch) return fn(); // déjà dans un groupe
  batch = [];
  try {
    return await fn();
  } finally {
    const changes = batch;
    batch = null;
    if (changes.length) {
      history.undo.push(changes);
      if (history.undo.length > HISTORY_LIMIT) history.undo.shift();
      history.redo.length = 0;
    }
  }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let session = null;
let hidDevice = null;
let unsubscribe = null;

function applySnapshot(snap) {
  if (!snap) return;
  if (snap.info) device.info = snap.info;
  if (snap.capabilities) device.capabilities = snap.capabilities;
  if ("config" in snap) {
    // La souris a changé de configuration d'elle-même (profil, bouton DPI…) :
    // l'historique ne correspond plus à rien.
    if (!same(snap.config, device.config)) clearHistory();
    device.config = snap.config;
  }
  if (snap.status) device.status = snap.status;
}

function reset() {
  clearHistory();
  Object.assign(device, {
    phase: "idle",
    error: "",
    driverId: null,
    info: null,
    capabilities: null,
    config: null,
    status: { online: false, battery: null },
    saving: 0,
    savedAt: 0,
    unknown: null,
  });
}

async function attach(driver, hid) {
  await disconnect();
  device.unknown = null;
  device.phase = "connecting";
  device.error = "";
  const s = driver.create(hid);
  session = s;
  hidDevice = hid ?? null;
  unsubscribe = s.on("update", applySnapshot);
  try {
    await s.connect();
    if (session !== s) return false; // remplacé entre-temps
    device.driverId = driver.id;
    applySnapshot(s.snapshot());
    device.phase = "ready";
    return true;
  } catch (err) {
    console.error("[device] connexion impossible", err);
    await s.dispose?.().catch(() => {});
    if (session === s) {
      session = null;
      hidDevice = null;
      device.phase = "error";
      // Ouverture refusée : souvent un autre logiciel (pilote officiel) tient déjà la souris.
      device.error = err?.name === "NotAllowedError" || err?.name === "InvalidStateError" ? t("errors.denied") : err?.message || String(err);
    }
    return false;
  }
}

const hex4 = (n) => "0x" + n.toString(16).padStart(4, "0");

/** Description d'un périphérique HID inconnu, sans données personnelles. */
function describeHid(devices) {
  const d = devices[0];
  return {
    name: d.productName || "?",
    vendorId: hex4(d.vendorId),
    productId: hex4(d.productId),
    interfaces: devices
      .filter((x) => x.vendorId === d.vendorId && x.productId === d.productId)
      .flatMap((x) =>
        x.collections.map((c) => ({
          usagePage: hex4(c.usagePage),
          usage: hex4(c.usage),
          input: c.inputReports?.map((r) => r.reportId) ?? [],
          output: c.outputReports?.map((r) => r.reportId) ?? [],
          feature: c.featureReports?.map((r) => r.reportId) ?? [],
        }))
      ),
  };
}

/** Rapport texte à copier pour demander la prise en charge d'une souris. */
export function diagnosticReport() {
  const u = device.unknown;
  if (!u) return "";
  const lines = [
    "SkiuMouse — souris non reconnue",
    `Nom USB : ${u.name}`,
    `VID:PID : ${u.vendorId}:${u.productId}`,
    "Interfaces HID :",
    ...u.interfaces.map(
      (c) => `  - usagePage ${c.usagePage}, usage ${c.usage}, input [${c.input}], output [${c.output}], feature [${c.feature}]`
    ),
    `Navigateur : ${navigator.userAgent}`,
  ];
  return lines.join("\n");
}

/** Ouvre le sélecteur du navigateur. `showAll` liste tous les périphériques HID. */
export async function requestDevice({ showAll = false } = {}) {
  if (!isWebHidSupported) throw new Error(t("errors.noWebHid"));
  const devices = await navigator.hid.requestDevice({
    filters: showAll ? [] : allFilters(),
  });
  if (!devices.length) return false; // sélecteur fermé
  const picked = pickDevice(devices);
  if (!picked) {
    const d = devices[0];
    device.unknown = describeHid(devices);
    device.phase = "error";
    device.error = t("errors.noDriver", {
      name: d.productName || "?",
      id: `${d.vendorId.toString(16).padStart(4, "0")}:${d.productId.toString(16).padStart(4, "0")}`,
    });
    return false;
  }
  return attach(picked.driver, picked.device);
}

/** Reconnexion silencieuse à une souris déjà autorisée (au chargement). */
let reconnecting = null;
export function autoReconnect() {
  if (!isWebHidSupported || session || device.phase === "connecting") return Promise.resolve(false);
  reconnecting ??= (async () => {
    try {
      const picked = pickDevice(await navigator.hid.getDevices());
      return picked && !session ? await attach(picked.driver, picked.device) : false;
    } catch {
      return false;
    } finally {
      reconnecting = null;
    }
  })();
  return reconnecting;
}

export function startDemo() {
  return attach(getDriver("demo"));
}

export async function disconnect() {
  const s = session;
  session = null;
  hidDevice = null;
  unsubscribe?.();
  unsubscribe = null;
  reset();
  if (s) await s.dispose?.().catch(() => {});
}

/**
 * Modifie un réglage : mise à jour optimiste de l'UI, écriture sur la souris,
 * retour arrière si l'écriture échoue.
 * `quiet` : pas de toast d'erreur (l'appelant s'en charge, ex. écriture groupée).
 * `track` : enregistre le changement dans l'historique (annuler / rétablir).
 */
export async function setSetting(path, value, { quiet = false, track = true } = {}) {
  if (!session || !device.config) return false;
  const s = session;
  const previous = clone(getPath(device.config, path));
  setPath(device.config, path, clone(value));
  device.saving++;
  try {
    await s.apply(path, clone(value));
    device.savedAt = Date.now();
    // Changer de profil remplace toute la configuration : on repart d'un historique vide.
    if (path === "profile") clearHistory();
    else if (track && !same(previous, value)) record({ path, before: previous, after: clone(value) });
    return true;
  } catch (err) {
    console.error(`[device] échec ${path}`, err);
    if (device.config && session === s) setPath(device.config, path, previous);
    if (!quiet) toast(err?.offline ? t("errors.offline") : t("errors.write"), { type: "error" });
    return false;
  } finally {
    device.saving--;
  }
}

async function replay(from, to, key) {
  const entry = from.at(-1);
  if (!entry || !session || !device.config) return false;
  from.pop();
  const ordered = key === "before" ? [...entry].reverse() : entry;
  let ok = true;
  for (const change of ordered) {
    if (!(await setSetting(change.path, change[key], { quiet: true, track: false }))) ok = false;
  }
  if (ok) to.push(entry);
  else toast(t("errors.write"), { type: "error" });
  return ok;
}

/** Annule la dernière modification. */
export const undo = () => replay(history.undo, history.redo, "before");
/** Rétablit la dernière modification annulée. */
export const redo = () => replay(history.redo, history.undo, "after");

export async function runAction(name, ...args) {
  if (!session?.action) return false;
  device.saving++;
  try {
    await session.action(name, ...args);
    applySnapshot(session.snapshot());
    device.savedAt = Date.now();
    return true;
  } catch (err) {
    console.error(`[device] action ${name}`, err);
    toast(t("errors.action"), { type: "error" });
    return false;
  } finally {
    device.saving--;
  }
}

if (isWebHidSupported) {
  navigator.hid.addEventListener("disconnect", (event) => {
    if (hidDevice && event.device === hidDevice) {
      disconnect();
      toast(t("toast.unplugged"));
    }
  });
  navigator.hid.addEventListener("connect", (event) => {
    if (hidPolicy.autoReconnect && !session && findDriver(event.device)) autoReconnect();
  });
}
