import { createRouter, createWebHashHistory } from "vue-router";
import { device } from "@/core/device/store.js";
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
      children: [{ path: "", redirect: { name: "performance" } }, ...sections],
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  // On mémorise la section demandée pour y revenir après (re)connexion.
  if (to.path.startsWith("/device") && device.phase !== "ready") {
    return { name: "welcome", query: to.path === "/device" ? {} : { redirect: to.fullPath } };
  }
});

export default router;
