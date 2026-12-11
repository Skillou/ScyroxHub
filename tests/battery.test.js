import { describe, expect, it } from "vitest";
import { shouldAlert } from "../src/core/batteryAlert.js";

describe("alerte batterie", () => {
  it("alerte au passage sous le seuil", () => {
    expect(shouldAlert({ level: 16 }, { level: 15 })).toBe(true);
    expect(shouldAlert(null, { level: 10 })).toBe(true);
  });
  it("n'alerte qu'une fois", () => {
    expect(shouldAlert({ level: 15 }, { level: 14 })).toBe(false);
  });
  it("n'alerte pas pendant la charge ni au-dessus du seuil", () => {
    expect(shouldAlert({ level: 16 }, { level: 15, charging: true })).toBe(false);
    expect(shouldAlert({ level: 40 }, { level: 30 })).toBe(false);
  });
  it("alerte de nouveau quand on débranche le câble sous le seuil", () => {
    expect(shouldAlert({ level: 12, charging: true }, { level: 12, charging: false })).toBe(true);
  });
});
