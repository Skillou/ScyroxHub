import { createApp } from "vue";
import "./styles/main.css";
import "./drivers/index.js"; // enregistre les pilotes
import App from "./App.vue";
import router from "./router/index.js";
import { applyTheme } from "./core/theme.js";
import { locale } from "./i18n/index.js";
import { loadKeyboardLayout } from "./core/keyboard/hidKeys.js";
import { watchBattery } from "./core/batteryAlert.js";

applyTheme();

// Après un déploiement, les anciens morceaux de l'app n'existent plus : on recharge une fois.
window.addEventListener("vite:preloadError", (event) => {
  if (sessionStorage.getItem("skiu.reloaded")) return;
  event.preventDefault();
  sessionStorage.setItem("skiu.reloaded", "1");
  location.reload();
});
window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("skiu.reloaded"), 10000));
document.documentElement.lang = locale.value;
loadKeyboardLayout();
watchBattery();

createApp(App).use(router).mount("#app");

// Application installable et utilisable hors ligne (en production seulement,
// pour ne pas servir de vieux fichiers pendant le développement).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((err) => console.warn("[sw]", err));
  });
}
