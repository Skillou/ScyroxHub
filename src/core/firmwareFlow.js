import { reactive } from "vue";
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
 * L'état est global : il survit à la déconnexion et au changement d'écran.
 */
export const flow = reactive({
  open: false,
  /** checklist → handoff → external → reconnect → done | flashing → done */
  step: "checklist",
  mode: null,
  url: null,
  site: null,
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

export function openFirmwareUpdate() {
  const fu = device.capabilities?.firmwareUpdate;
  if (!fu) return;
  Object.assign(flow, {
    open: true,
    step: "checklist",
    mode: fu.mode,
    url: fu.url ?? null,
    site: fu.site ?? null,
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
  const changed = flow.after.device !== flow.before.device || flow.after.dongle !== flow.before.dongle;
  flow.result = changed ? "updated" : "same";
  flow.step = "done";
}

// ── Mode simulé ──────────────────────────────────────────────────────────────

export async function startSimulatedUpdate() {
  flow.step = "flashing";
  flow.error = "";
  const ok = await runAction("firmwareUpdate", ({ phase, value }) => {
    flow.phase = phase;
    flow.progress = value;
  });
  if (!ok) {
    flow.result = "failed";
    flow.step = "done";
    return;
  }
  finish();
}

// ── Mode externe ─────────────────────────────────────────────────────────────

/** Libère la souris (un seul logiciel peut l'ouvrir) puis ouvre l'outil officiel. */
export async function handOffToOfficialTool() {
  flow.step = "external";
  flow.unplugs = 0;
  flow.replugs = 0;
  hidPolicy.autoReconnect = false;
  await disconnect();
  window.open(flow.url, "_blank", "noopener");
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
    for (let i = 0; i < 20 && !device.info?.firmware?.device && !device.info?.wired; i++) {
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
