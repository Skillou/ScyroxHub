import { describe, expect, it } from "vitest";
import { SCYROX_MODELS, compareVersions } from "../src/drivers/catalog.js";

describe("compareVersions", () => {
  it("ignore le préfixe v et compare chaque partie", () => {
    expect(compareVersions("v2.22", "2.22")).toBe(0);
    expect(compareVersions("2.21", "2.22")).toBeLessThan(0);
    expect(compareVersions("2.24", "2.22")).toBeGreaterThan(0);
    expect(compareVersions("1.09", "1.10")).toBeLessThan(0);
    expect(compareVersions("3.00", "2.ff")).toBeGreaterThan(0);
  });
});

describe("catalogue Scyrox", () => {
  it("publie la dernière version et l'outil officiel des V8 et V6", () => {
    const fw = Object.fromEntries(SCYROX_MODELS.map((m) => [m.id, m.firmware]));
    expect(fw.v8).toMatchObject({ device: "2.22" });
    expect(fw.v6).toMatchObject({ device: "2.24" });
    expect(fw.v8.tool).toMatch(/^https:\/\/www\.scyrox\.net\/download\//);
    expect(fw.v8s).toBeNull();
  });
});
