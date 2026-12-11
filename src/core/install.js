import { ref } from "vue";

/** Invitation d'installation fournie par le navigateur (Chrome, Edge). */
let deferred = null;
export const canInstall = ref(false);
export const isInstalled = ref(typeof matchMedia !== "undefined" && matchMedia("(display-mode: standalone)").matches);

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event;
    canInstall.value = true;
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    canInstall.value = false;
    isInstalled.value = true;
  });
}

/** Affiche la fenêtre d'installation du navigateur. @returns {Promise<boolean>} */
export async function installApp() {
  if (!deferred) return false;
  const prompt = deferred;
  deferred = null;
  canInstall.value = false;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  return outcome === "accepted";
}
