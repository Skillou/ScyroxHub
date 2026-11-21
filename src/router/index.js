import { createRouter, createWebHashHistory } from "vue-router";
import { device } from "@/core/device/store.js";
import { t } from "@/i18n/index.js";
import WelcomeView from "@/views/WelcomeView.vue";
import DeviceView from "@/views/DeviceView.vue";
import { sections } from "./sections.js";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "welcome", component: WelcomeView },
    {
      path: "/device",
      component: DeviceView,
      children: [{ path: "", redirect: { name: "overview" } }, ...sections],
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash, top: 96, behavior: "smooth" };
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  // On mémorise l'écran demandé pour y revenir après (re)connexion.
  if (to.path.startsWith("/device") && device.phase !== "ready") {
    return { name: "welcome", query: to.path === "/device" ? {} : { redirect: to.fullPath } };
  }
});

router.afterEach((to) => {
  const title = to.meta?.title ? t(to.meta.title) : null;
  document.title = title ? `${title} · SkiuMouse` : "SkiuMouse";
});

export default router;
