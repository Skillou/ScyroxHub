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
});

/**
 * Reconnexion automatique quand une souris réapparaît. Suspendue pendant une
 * mise à jour par l'outil officiel pour ne pas lui disputer la souris.
 */
export const hidPolicy = { autoReconnect: true };

export const isConnected = computed(() => device.phase === "ready");
export const isAwake = computed(() => device.phase === "ready" && !!device.config);

let session = null;
let hidDevice = null;
let unsubscribe = null;

function applySnapshot(snap) {
  if (!snap) return;
  if (snap.info) device.info = snap.info;
  if (snap.capabilities) device.capabilities = snap.capabilities;
  if ("config" in snap) device.config = snap.config;
  if (snap.status) device.status = snap.status;
}

function reset() {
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
  });
}

async function attach(driver, hid) {
  await disconnect();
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
 */
export async function setSetting(path, value, { quiet = false } = {}) {
  if (!session || !device.config) return false;
  const s = session;
  const previous = clone(getPath(device.config, path));
  setPath(device.config, path, clone(value));
  device.saving++;
  try {
    await s.apply(path, clone(value));
    device.savedAt = Date.now();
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
