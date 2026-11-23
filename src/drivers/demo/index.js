import { MEDIA_USAGES } from "@/core/device/actions.js";
import {
  ALL_POLLING_RATES,
  STANDARD_BUTTON_SLOTS,
  STANDARD_TOGGLES,
} from "@/core/device/contract.js";
import { clone, createEmitter, setPath, sleep } from "@/core/utils/index.js";
import atk from "../atk/index.js";
import scyrox from "../scyrox/index.js";
import { thumbOf } from "../catalog.js";

/** La démo peut emprunter l'apparence d'un vrai modèle (Général → Modèle). */
const LOOKS = [...atk.variants, ...scyrox.variants];

/**
 * Pilote virtuel : permet d'explorer et de développer l'interface sans souris.
 * Sert aussi d'exemple minimal d'implémentation du contrat.
 */
const COLORS = ["#ff375f", "#ff9f0a", "#30d158", "#0a84ff", "#bf5af2", "#64d2ff", "#ffd60a", "#ffffff"];

function defaultConfig() {
  return {
    profile: 0,
    pollingRate: 1000,
    dpi: {
      count: 4,
      active: 1,
      stages: [400, 800, 1600, 3200, 6400, 12800, 19200, 26000].map((value, i) => ({ value, color: COLORS[i] })),
    },
    lod: 1,
    debounce: 4,
    sleep: 120,
    longRange: false,
    toggles: { motionSync: true, angleSnap: false, ripple: false, highPerformance: false },
    buttons: STANDARD_BUTTON_SLOTS.map((s) => ({ id: s.role })),
  };
}

class DemoSession {
  constructor() {
    this.events = createEmitter();
    this.profiles = [defaultConfig(), defaultConfig(), defaultConfig()];
    this.config = this.profiles[0];
    this.info = {
      name: "Studio Mouse Pro",
      brand: "Démo",
      wired: false,
      firmware: { device: "1.24", dongle: "1.08" },
      virtual: true,
      variant: "",
      variants: LOOKS.map((v) => ({ id: v.id, name: v.name, thumb: thumbOf(v) })),
      image: null,
    };
    this.capabilities = {
      profiles: { count: 3 },
      dpi: { min: 50, max: 26000, step: 50, maxStages: 8, colors: true },
      pollingRates: ALL_POLLING_RATES,
      lod: [
        { value: 1, label: "1 mm" },
        { value: 2, label: "2 mm" },
      ],
      debounce: { min: 0, max: 30, step: 1 },
      toggles: Object.values(STANDARD_TOGGLES),
      sleep: { values: [60, 120, 180, 300, 600, 900] },
      longRange: true,
      buttons: {
        slots: STANDARD_BUTTON_SLOTS,
        actions: ["left", "right", "middle", "back", "forward", "dpiCycle", "dpiUp", "dpiDown", "disabled", "key", "media"],
        media: MEDIA_USAGES.map((m) => m.usage),
        maxKeys: 4,
      },
      battery: true,
      factoryReset: true,
      firmwareUpdate: {
        mode: "simulated",
        targets: [
          { id: "device", latest: "1.25" },
          { id: "dongle", latest: "1.09" },
        ],
      },
    };
    this.status = { online: true, battery: { level: 82, charging: false } };
  }

  on(type, fn) {
    return this.events.on(type, fn);
  }

  snapshot() {
    return clone({ info: this.info, capabilities: this.capabilities, config: this.config, status: this.status });
  }

  async connect() {
    await sleep(700);
    this.timer = setInterval(() => {
      const b = this.status.battery;
      b.level = Math.max(5, b.level - 1);
      this.events.emit("update", this.snapshot());
    }, 60000);
  }

  async apply(path, value) {
    await sleep(80);
    if (path === "profile") {
      this.config = this.profiles[value];
      this.config.profile = value;
      this.events.emit("update", this.snapshot());
      return;
    }
    setPath(this.config, path, clone(value));
  }

  async action(name, arg) {
    if (name === "setVariant") {
      const look = LOOKS.find((v) => v.id === arg);
      const slots = (look?.buttons ?? STANDARD_BUTTON_SLOTS).map(({ role, label }) => ({ role, label }));
      Object.assign(this.info, { variant: look?.id ?? "", name: look?.name ?? "Studio Mouse Pro", image: look?.image ?? null });
      this.capabilities.buttons.slots = slots;
      for (const cfg of this.profiles) cfg.buttons = slots.map((s) => ({ id: s.role === "dpi" ? "dpiCycle" : s.role }));
      return;
    }
    if (name === "firmwareUpdate") {
      // Simulation fidèle des phases d'une vraie mise à jour (aucune écriture réelle).
      const { target = "device", progress = () => {} } = typeof arg === "function" ? { progress: arg } : arg ?? {};
      progress({ phase: "prepare", value: 0 });
      await sleep(900);
      progress({ phase: "enter", value: 0 });
      await sleep(1200);
      for (let v = 0; v <= 100; v += target === "dongle" ? 4 : 2) {
        progress({ phase: "write", value: v });
        await sleep(70);
      }
      progress({ phase: "verify", value: 100 });
      await sleep(900);
      progress({ phase: "reboot", value: 100 });
      await sleep(1100);
      const latest = this.capabilities.firmwareUpdate.targets.find((t) => t.id === target)?.latest;
      if (latest) this.info.firmware[target] = latest;
      return;
    }
    await sleep(400);
    if (name === "factoryReset") {
      const profile = this.config.profile;
      this.profiles[profile] = { ...defaultConfig(), profile };
      this.config = this.profiles[profile];
    }
  }

  async dispose() {
    clearInterval(this.timer);
    this.events.clear();
  }
}

export default {
  id: "demo",
  brand: "Démo",
  virtual: true,
  filters: [],
  match: () => 0,
  create: () => new DemoSession(),
};
