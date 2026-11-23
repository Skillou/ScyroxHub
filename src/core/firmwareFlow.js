import { computed, reactive } from "vue";
import { compareVersions } from "@/drivers/catalog.js";
import { autoReconnect, device, disconnect, hidPolicy, requestDevice, runAction } from "./device/store.js";
import { isWebHidSupported } from "./hid/HidTransport.js";

/**
 * Assistant de mise à jour du firmware.
 *
 * Deux modes, déclarés par le pilote (capabilities.firmwareUpdate) :
 *  - "simulated" : la session fait la mise à jour et rapporte sa progression ;
 *  - "external"  : l'app libère la souris, ouvre l'outil officiel de la marque,
 *    suit les redémarrages de la souris (WebHID) puis se reconnecte et compare
 *    les versions avant / après.
 *
 * Chaque pilote liste ses cibles (souris, récepteur en sans-fil) : l'utilisateur
 * choisit d'abord quoi mettre à jour, comme sur les outils officiels.
 *
 * L'état est global : il survit à la déconnexion et au changement d'écran.
 */

/** État des cibles de mise à jour de la souris connectée. */
export const firmwareTargets = computed(() => {
  const fu = device.capabilities?.firmwareUpdate;
  if (!fu) return [];
  const fw = device.info?.firmware ?? {};
  const list = fu.targets ?? [{ id: "device" }];
  return list
    .filter((tg) => tg.id !== "dongle" || !device.info?.wired)
    .map((tg) => {
      const current = fw[tg.id] ?? null;
      const latest = tg.latest ?? null;
      return {
        kind: fu.mode === "simulated" ? "simulated" : "web",
        url: fu.url ?? null,
        site: fu.site ?? null,
        ...tg,
        current,
        latest,
        outdated: !!(current && latest && compareVersions(current, latest) < 0),
        upToDate: !!(current && latest && compareVersions(current, latest) >= 0),
      };
    });
});

/** Au moins une cible a une version plus récente publiée. */
export const updateAvailable = computed(() => firmwareTargets.value.some((tg) => tg.outdated));
export const flow = reactive({
  open: false,
  /** target → checklist → handoff → external → reconnect → done | flashing → done */
  step: "checklist",
  mode: null,
  /** Cible choisie : { id: "device"|"dongle", kind, url, site, latest, current } */
  target: null,
  targets: [],
  url: null,
  site: null,
  kind: null,
  deviceName: "",
  wired: false,
  before: { device: null, dongle: null },
  after: { device: null, dongle: null },
  checks: {},
  /** Mode simulé : phase et pourcentage */
  phase: null,
  progress: 0,
  /** Mode externe : nombre de débranchements / rebranchements vus */
  unplugs: 0,
  replugs: 0,
  reconnecting: false,
  error: "",
  result: null, // "updated" | "same" | "failed"
});

const versionsOf = () => ({
  device: device.info?.firmware?.device ?? null,
  dongle: device.info?.wired ? null : device.info?.firmware?.dongle ?? null,
});

export function openFirmwareUpdate(targetId = null) {
  if (typeof targetId !== "string") targetId = null; // appelé depuis un @click
  const fu = device.capabilities?.firmwareUpdate;
  if (!fu) return;
  const targets = firmwareTargets.value.map((tg) => ({ ...tg }));
  Object.assign(flow, {
    open: true,
    step: "target",
    mode: fu.mode,
    target: null,
    targets,
    url: null,
    site: fu.site ?? null,
    kind: null,
    deviceName: device.info?.name ?? "",
    wired: !!device.info?.wired,
    before: versionsOf(),
    after: { device: null, dongle: null },
    checks: {},
    phase: null,
    progress: 0,
    unplugs: 0,
    replugs: 0,
    reconnecting: false,
    error: "",
    result: null,
  });
  // Une seule cible (souris filaire) : pas de choix à faire.
  const only = targets.length === 1 ? targets[0].id : null;
  if (targetId || only) chooseTarget(targetId ?? only);
}

export function chooseTarget(id) {
  const tg = flow.targets.find((x) => x.id === id);
  if (!tg) return;
  Object.assign(flow, { target: tg, url: tg.url, site: tg.site ?? flow.site, kind: tg.kind, checks: {}, step: "checklist" });
}

/** Retour au choix de la cible (si plusieurs). */
export function backToTargets() {
  flow.step = flow.targets.length > 1 ? "target" : "checklist";
}

/** Fermer n'est pas permis pendant une écriture simulée. */
export function closeFirmwareUpdate() {
  if (flow.step === "flashing") return false;
  flow.open = false;
  hidPolicy.autoReconnect = true;
  return true;
}

function finish() {
  flow.after = versionsOf();
  const id = flow.target?.id ?? "device";
  const changed = flow.after[id] !== flow.before[id];
  flow.result = changed ? "updated" : "same";
  flow.step = "done";
}

// ── Mode simulé ──────────────────────────────────────────────────────────────

export async function startSimulatedUpdate() {
  flow.step = "flashing";
  flow.error = "";
  const ok = await runAction("firmwareUpdate", {
    target: flow.target?.id ?? "device",
    progress: ({ phase, value }) => {
      flow.phase = phase;
      flow.progress = value;
    },
  });
  if (!ok) {
    flow.result = "failed";
    flow.step = "done";
    return;
  }
  finish();
}

// ── Mode externe ─────────────────────────────────────────────────────────────

/**
 * Libère la souris (un seul logiciel peut l'ouvrir) puis ouvre l'outil officiel
 * (site web) ou télécharge le programme de mise à jour du fabricant.
 */
export async function handOffToOfficialTool() {
  flow.step = "external";
  flow.unplugs = 0;
  flow.replugs = 0;
  hidPolicy.autoReconnect = false;
  await disconnect();
  openOfficialTool();
}

export function openOfficialTool() {
  if (flow.kind === "download") {
    const a = document.createElement("a");
    a.href = flow.url;
    a.rel = "noopener";
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    window.open(flow.url, "_blank", "noopener");
  }
}

export async function reconnectAfterUpdate({ pick = false } = {}) {
  hidPolicy.autoReconnect = true;
  flow.reconnecting = true;
  flow.error = "";
  try {
    const ok = pick ? await requestDevice() : await autoReconnect();
    if (!ok || device.phase !== "ready") {
      flow.step = "reconnect";
      if (pick && device.error) flow.error = device.error;
      return false;
    }
    // Souris sans fil réveillée : la version n'est connue qu'une fois la config lue.
    const id = flow.target?.id ?? "device";
    for (let i = 0; i < 20 && !device.info?.firmware?.[id] && !device.info?.wired; i++) {
      await new Promise((r) => setTimeout(r, 250));
    }
    finish();
    return true;
  } catch (err) {
    if (err?.name !== "NotFoundError") flow.error = err?.message || String(err);
    flow.step = "reconnect";
    return false;
  } finally {
    flow.reconnecting = false;
  }
}

// Pendant une mise à jour, la souris redémarre (souvent deux fois : passage
// en mode mise à jour, puis firmware neuf). On l'affiche comme indication.
if (isWebHidSupported) {
  navigator.hid.addEventListener("disconnect", () => {
    if (flow.open && flow.step === "external") flow.unplugs++;
  });
  navigator.hid.addEventListener("connect", () => {
    if (flow.open && flow.step === "external") flow.replugs++;
  });
}
