import { ref, watch } from "vue";
import { device } from "./device/store.js";
import { toast } from "./toast.js";
import { asset } from "./utils/index.js";
import { t } from "@/i18n/index.js";

/** Seuil d'alerte en %. */
export const LOW_BATTERY = 15;
const STORAGE_KEY = "skiu.batteryNotify";

const notifySupported = typeof window !== "undefined" && "Notification" in window;
export const canNotify = notifySupported;

function loadPref() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1" && notifySupported && Notification.permission === "granted";
  } catch {
    return false;
  }
}

/** Notification système activée par l'utilisateur. */
export const batteryNotify = ref(loadPref());

/** Active / désactive la notification système (demande l'autorisation au besoin). */
export async function setBatteryNotify(on) {
  if (on && notifySupported && Notification.permission !== "granted") {
    on = (await Notification.requestPermission()) === "granted";
    if (!on) toast(t("energy.notifyDenied"), { type: "error", duration: 4000 });
  }
  batteryNotify.value = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* ignoré */
  }
}

/**
 * Faut-il alerter ? Une seule fois par passage sous le seuil (pas à chaque
 * pourcent), et pas pendant la charge. Exporté pour les tests.
 */
export function shouldAlert(previous, next, threshold = LOW_BATTERY) {
  if (!next || next.charging || next.level == null) return false;
  return next.level <= threshold && (previous?.level == null || previous.level > threshold || !!previous.charging);
}

let started = false;
/** Surveille la batterie de la souris connectée. À appeler une fois au démarrage. */
export function watchBattery() {
  if (started) return;
  started = true;
  watch(
    () => (device.phase === "ready" && device.capabilities?.battery ? { ...device.status?.battery } : null),
    (next, previous) => {
      if (!shouldAlert(previous, next)) return;
      const name = device.info?.name ?? "";
      const message = t("energy.lowToast", { name, n: next.level });
      toast(message, { type: "error", duration: 6000 });
      if (batteryNotify.value && document.hidden && notifySupported && Notification.permission === "granted") {
        try {
          new Notification(t("energy.lowTitle"), { body: message, icon: asset("/icon-192.png"), tag: "skiu-battery" });
        } catch {
          /* certains navigateurs refusent les notifications hors service worker */
        }
      }
    }
  );
}
