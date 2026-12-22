import { beforeAll, describe, expect, it } from "vitest";
import { setLocale } from "@/i18n/index.js";
import { describeChanges } from "@/views/sections/profiles/changes.js";

const caps = {
  lod: [{ value: 1, label: "1 mm" }, { value: 2, label: "2 mm" }],
  toggles: [{ key: "ripple", label: { fr: "Ondulations", en: "Ripple" } }],
  buttons: { slots: [{ label: { fr: "Gauche", en: "Left" } }] },
};
const current = {
  pollingRate: 1000,
  lod: 1,
  toggles: { ripple: false },
  dpi: { active: 0, stages: [{ value: 800, color: "#ff0000" }] },
  buttons: [{ id: "left" }],
};

describe("aperçu des changements d'un profil", () => {
  beforeAll(() => {
    globalThis.document ??= { documentElement: {} };
    setLocale("fr");
  });

  it("décrit chaque réglage avec sa valeur avant et après", () => {
    const list = describeChanges(
      [["lod", 2], ["toggles.ripple", true], ["dpi.stages.0.value", 400], ["dpi.active", 1], ["buttons.0", { id: "right" }]],
      current,
      caps
    );
    expect(list.map(({ label, from, to }) => [label, from, to])).toEqual([
      ["Hauteur de décollage", "1 mm", "2 mm"],
      ["Ondulations", "Désactivé", "Activé"],
      ["Niveau 1", "800 DPI", "400 DPI"],
      ["DPI actif", "Niveau 1", "Niveau 2"],
      ["Gauche", "Clic gauche", "Clic droit"],
    ]);
  });
});
