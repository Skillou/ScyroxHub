import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "@/drivers/index.js";
import { batchSettings, device, disconnect, history, redo, setSetting, startDemo, undo } from "@/core/device/store.js";

describe("annuler / rétablir", () => {
  beforeAll(async () => {
    expect(await startDemo()).toBe(true);
  });
  afterAll(() => disconnect());

  it("annule puis rétablit un réglage", async () => {
    const before = device.config.debounce;
    const next = before === 8 ? 4 : 8;
    await setSetting("debounce", next);
    expect(history.undo).toHaveLength(1);

    expect(await undo()).toBe(true);
    expect(device.config.debounce).toBe(before);
    expect(history.redo).toHaveLength(1);

    expect(await redo()).toBe(true);
    expect(device.config.debounce).toBe(next);
    expect(history.redo).toHaveLength(0);
  });

  it("n'enregistre pas une valeur identique", async () => {
    const n = history.undo.length;
    await setSetting("debounce", device.config.debounce);
    expect(history.undo).toHaveLength(n);
  });

  it("regroupe une écriture groupée en une seule étape", async () => {
    const stages = device.config.dpi.stages.map((s) => s.value);
    const n = history.undo.length;
    await batchSettings(async () => {
      await setSetting("dpi.stages.0.value", 1200);
      await setSetting("dpi.stages.1.value", 2400);
    });
    expect(history.undo).toHaveLength(n + 1);
    await undo();
    expect(device.config.dpi.stages[0].value).toBe(stages[0]);
    expect(device.config.dpi.stages[1].value).toBe(stages[1]);
  });

  it("une nouvelle modification efface ce qui pouvait être rétabli", async () => {
    await setSetting("debounce", 2);
    await undo();
    expect(history.redo.length).toBeGreaterThan(0);
    await setSetting("debounce", 1);
    expect(history.redo).toHaveLength(0);
  });

  it("changer de profil repart d'un historique vide", async () => {
    await setSetting("debounce", 3);
    await setSetting("profile", device.config.profile === 0 ? 1 : 0);
    expect(history.undo).toHaveLength(0);
    expect(history.redo).toHaveLength(0);
  });
});
