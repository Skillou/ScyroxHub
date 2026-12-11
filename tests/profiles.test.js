import { describe, expect, it } from "vitest";
import { defaultActionFor, diffConfig } from "@/core/device/profiles.js";

const caps = {
  pollingRates: [125, 250, 500, 1000],
  dpi: { min: 50, max: 26000, step: 50, maxStages: 4, colors: true },
  lod: [
    { value: 1, label: "1 mm" },
    { value: 2, label: "2 mm" },
  ],
  debounce: { min: 0, max: 30, step: 1 },
  sleep: { values: [60, 120, 300] },
  longRange: true,
  toggles: [{ key: "motionSync" }, { key: "ripple" }],
  buttons: {
    slots: [{ role: "left" }, { role: "right" }],
    actions: ["left", "right", "middle", "key", "media", "disabled"],
    media: [0xe9],
    maxKeys: 4,
  },
};

const base = () => ({
  pollingRate: 1000,
  dpi: {
    count: 4,
    active: 3,
    stages: [400, 800, 1600, 3200].map((value) => ({ value, color: "#ff0000" })),
  },
  lod: 1,
  debounce: 4,
  sleep: 120,
  longRange: false,
  toggles: { motionSync: true, ripple: false },
  buttons: [{ id: "left" }, { id: "right" }],
});

describe("diffConfig", () => {
  it("rien à écrire si tout est identique", () => {
    expect(diffConfig(base(), base(), caps)).toEqual([]);
  });

  it("n'écrit que les différences", () => {
    const target = base();
    target.pollingRate = 500;
    target.toggles.ripple = true;
    expect(diffConfig(base(), target, caps)).toEqual([
      ["pollingRate", 500],
      ["toggles.ripple", true],
    ]);
  });

  it("ignore les valeurs que la souris ne prend pas en charge", () => {
    const target = base();
    target.pollingRate = 8000;
    target.lod = 7;
    target.sleep = 45;
    target.toggles.angleSnap = true;
    expect(diffConfig(base(), target, caps)).toEqual([]);
  });

  it("arrondit et borne les DPI selon le pilote", () => {
    const target = base();
    target.dpi.stages[0].value = 823;
    target.dpi.stages[1].value = 99999;
    const writes = Object.fromEntries(diffConfig(base(), target, caps));
    expect(writes["dpi.stages.0.value"]).toBe(800);
    expect(writes["dpi.stages.1.value"]).toBe(26000);
  });

  it("garde le niveau actif valide quand on réduit le nombre de niveaux", () => {
    const target = base();
    target.dpi.count = 2;
    target.dpi.active = 1;
    const paths = diffConfig(base(), target, caps).map(([p]) => p);
    expect(paths.indexOf("dpi.active")).toBeLessThan(paths.indexOf("dpi.count"));
  });

  it("borne le niveau actif au nombre de niveaux", () => {
    const target = base();
    target.dpi.count = 2;
    target.dpi.active = 7;
    expect(Object.fromEntries(diffConfig(base(), target, caps))["dpi.active"]).toBe(1);
  });

  it("valide les actions de boutons", () => {
    const target = base();
    target.buttons = [{ id: "key", codes: ["KeyA", "KeyB", "KeyC", "KeyD", "KeyE"] }, { id: "media", usage: 0xe9 }];
    expect(diffConfig(base(), target, caps)).toEqual([["buttons.1", { id: "media", usage: 0xe9 }]]);
  });

  it("n'accepte une fonction brute que sur le même pilote", () => {
    const target = base();
    target.buttons = [{ id: "raw", bytes: [9, 9, 9] }, { id: "right" }];
    expect(diffConfig(base(), target, caps)).toEqual([]);
    expect(diffConfig(base(), target, caps, { sameDriver: true })).toEqual([["buttons.0", { id: "raw", bytes: [9, 9, 9] }]]);
  });

  it("ignore une liste de boutons d'une autre souris", () => {
    const target = base();
    target.buttons = [{ id: "right" }, { id: "left" }, { id: "middle" }];
    expect(diffConfig(base(), target, caps)).toEqual([]);
  });

  it("résiste à un fichier corrompu", () => {
    expect(diffConfig(base(), { dpi: "x", buttons: 3, toggles: [] }, caps)).toEqual([]);
    expect(diffConfig(base(), null, caps)).toEqual([]);
  });
});

describe("defaultActionFor", () => {
  it("action d'usine selon le rôle", () => {
    expect(defaultActionFor("dpi", ["dpiCycle"])).toEqual({ id: "dpiCycle" });
    expect(defaultActionFor("back", ["back"])).toEqual({ id: "back" });
  });
  it("null si l'action n'est pas prise en charge ou le rôle inconnu", () => {
    expect(defaultActionFor("dpi", ["left"])).toBeNull();
    expect(defaultActionFor("extra", ["left"])).toBeNull();
  });
});

describe("liens de partage", () => {
  it("encode puis décode un profil sans perte", async () => {
    const { encodeProfile, decodeProfile } = await import("@/core/device/profiles.js");
    const profile = { name: "Valorant 800", device: { name: "ATK Ghost", driver: "atk" }, config: base() };
    const code = await encodeProfile(profile);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    const data = await decodeProfile(code);
    expect(data.format).toBe("skiumouse-profile");
    expect(data.name).toBe("Valorant 800");
    expect(data.config).toEqual(profile.config);
  });

  it("refuse un code invalide", async () => {
    const { decodeProfile } = await import("@/core/device/profiles.js");
    await expect(decodeProfile("pas-un-profil")).rejects.toThrow();
  });
});
