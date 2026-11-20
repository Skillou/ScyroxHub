import { createApp } from "vue";
import "./styles/main.css";
import "./drivers/index.js"; // enregistre les pilotes
import App from "./App.vue";
import router from "./router/index.js";
import { applyTheme } from "./core/theme.js";
import { locale } from "./i18n/index.js";
import { loadKeyboardLayout } from "./core/keyboard/hidKeys.js";

applyTheme();
document.documentElement.lang = locale.value;
loadKeyboardLayout();

createApp(App).use(router).mount("#app");
