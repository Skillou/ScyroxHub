import { Gauge, LayoutGrid, Layers, Mouse, SlidersHorizontal } from "lucide-vue-next";

/**
 * Écrans de configuration. Chacun déclare quand il est visible
 * en fonction des capacités du pilote : ajouter une page = ajouter une entrée.
 */
export const sections = [
  {
    path: "overview",
    name: "overview",
    component: () => import("@/views/sections/OverviewSection.vue"),
    meta: { title: "nav.overview", icon: LayoutGrid, visible: () => true },
  },
  {
    path: "buttons",
    name: "buttons",
    component: () => import("@/views/sections/ButtonsSection.vue"),
    meta: { title: "nav.buttons", icon: Mouse, visible: (c) => !!c.buttons?.slots?.length },
  },
  {
    path: "performance",
    name: "performance",
    component: () => import("@/views/sections/PerformanceSection.vue"),
    meta: { title: "nav.performance", icon: Gauge, visible: (c) => !!(c.dpi || c.pollingRates?.length || c.lod?.length) },
  },
  {
    path: "settings",
    name: "settings",
    component: () => import("@/views/sections/SettingsSection.vue"),
    meta: { title: "nav.settings", icon: SlidersHorizontal, narrow: true, visible: () => true },
  },
  {
    path: "profiles",
    name: "profiles",
    component: () => import("@/views/sections/ProfilesSection.vue"),
    meta: { title: "nav.profiles", icon: Layers, visible: () => true },
  },
];
