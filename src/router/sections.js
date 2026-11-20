import { Gauge, Crosshair, MousePointerClick, BatteryMedium, Settings } from "lucide-vue-next";

/**
 * Sections de configuration. Chacune déclare quand elle est visible
 * en fonction des capacités du pilote : ajouter une page = ajouter une entrée.
 */
export const sections = [
  {
    path: "performance",
    name: "performance",
    component: () => import("@/views/sections/PerformanceSection.vue"),
    meta: { title: "nav.performance", subtitle: "performance.subtitle", icon: Gauge, color: "accent", visible: (c) => c.dpi || c.pollingRates },
  },
  {
    path: "sensor",
    name: "sensor",
    component: () => import("@/views/sections/SensorSection.vue"),
    meta: { title: "nav.sensor", subtitle: "sensor.subtitle", icon: Crosshair, color: "purple", visible: (c) => c.lod || c.toggles?.length || c.debounce },
  },
  {
    path: "buttons",
    name: "buttons",
    component: () => import("@/views/sections/ButtonsSection.vue"),
    meta: { title: "nav.buttons", subtitle: "buttons.subtitle", icon: MousePointerClick, color: "orange", visible: (c) => c.buttons?.slots?.length },
  },
  {
    path: "power",
    name: "power",
    component: () => import("@/views/sections/PowerSection.vue"),
    meta: { title: "nav.power", subtitle: "power.subtitle", icon: BatteryMedium, color: "green", visible: (c) => c.battery || c.sleep },
  },
  {
    path: "general",
    name: "general",
    component: () => import("@/views/sections/GeneralSection.vue"),
    meta: { title: "nav.general", subtitle: "general.subtitle", icon: Settings, color: "gray", visible: () => true },
  },
];
