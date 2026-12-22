import { ref } from "vue";
import { toast } from "./toast.js";
import { t } from "@/i18n/index.js";

export const APP_VERSION = __APP_VERSION__;
const STORAGE_KEY = "skiu.version";

/** Fenêtre « Nouveautés ». */
export const whatsNewOpen = ref(false);

/** Signale une seule fois qu'une nouvelle version est arrivée (jamais à la première visite). */
export function announceUpdate() {
  try {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (seen === APP_VERSION) return;
    localStorage.setItem(STORAGE_KEY, APP_VERSION);
    if (!seen) return;
  } catch {
    return; // stockage indisponible : on ne saurait pas s'arrêter de prévenir
  }
  toast(t("release.updated", { v: APP_VERSION }), {
    duration: 8000,
    action: { label: t("release.see"), run: () => (whatsNewOpen.value = true) },
  });
}
