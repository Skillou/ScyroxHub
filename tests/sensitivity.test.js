import { describe, expect, it } from "vitest";
import { aimStyle, cmPer360, convertSens, edpi, gameById, roundSens, sensForDpi } from "../src/core/sensitivity.js";

describe("sensibilité", () => {
  it("calcule le cm/360 (CS2, 800 DPI, sens 1)", () => {
    // 360 / (800 × 1 × 0,022) pouces = 20,45 po = 51,95 cm
    expect(cmPer360(800, 1, 0.022)).toBeCloseTo(51.95, 1);
  });

  it("calcule l'eDPI", () => {
    expect(edpi(800, 1.5)).toBe(1200);
    expect(edpi(0, 1)).toBeNull();
  });

  it("garde la même visée en changeant de DPI", () => {
    const s = sensForDpi(1, 800, 1600);
    expect(s).toBe(0.5);
    expect(cmPer360(1600, s, 0.022)).toBeCloseTo(cmPer360(800, 1, 0.022), 6);
  });

  it("convertit entre jeux (CS2 → Valorant)", () => {
    const cs = gameById("cs2");
    const val = gameById("valorant");
    expect(convertSens(1, cs.yaw, val.yaw)).toBeCloseTo(0.3143, 4);
  });

  it("refuse les valeurs absurdes", () => {
    expect(cmPer360(800, NaN, 0.022)).toBeNull();
    expect(sensForDpi(-1, 800, 1600)).toBeNull();
    expect(roundSens(null)).toBeNull();
  });

  it("arrondit et classe", () => {
    expect(roundSens(0.314285)).toBe(0.3143);
    expect(roundSens(2.34567)).toBe(2.346);
    expect(aimStyle(15)).toBe("high");
    expect(aimStyle(30)).toBe("medium");
    expect(aimStyle(52)).toBe("low");
  });

  it("retombe sur le premier jeu si l'identifiant est inconnu", () => {
    expect(gameById("nope").id).toBe("cs2");
  });
});
