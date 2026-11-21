import { describe, expect, it } from "vitest";
import {
  DPI_CODECS,
  decodeButton,
  decodeRate,
  decodeShortcut,
  encodeMedia,
  encodeRate,
  encodeShortcut,
} from "@/drivers/compx/driver.js";
import { crc } from "@/drivers/compx/protocol.js";
import { ALL_POLLING_RATES } from "@/core/device/contract.js";

const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

describe("taux de rapport", () => {
  it.each(ALL_POLLING_RATES)("%i Hz survit à l'aller-retour", (hz) => {
    expect(decodeRate(encodeRate(hz))).toBe(hz);
  });
  it("tient sur un octet", () => {
    for (const hz of ALL_POLLING_RATES) expect(encodeRate(hz)).toBeLessThanOrEqual(0xff);
  });
});

describe("DPI Scyrox (pas de 50)", () => {
  const codec = DPI_CODECS.step50;
  it("aller-retour exact sur tous les multiples de 50 jusqu'à 30 000", () => {
    for (const dpi of range(50, 30000, 50)) expect(codec.decode(codec.encode(dpi))).toBe(dpi);
  });
  it("arrondit au multiple de 50 le plus proche", () => {
    expect(codec.quantize(820)).toBe(800);
    expect(codec.quantize(830)).toBe(850);
  });
  it("ajoute un octet de contrôle valide", () => {
    const bytes = codec.encode(1600);
    expect(bytes).toHaveLength(4);
    expect(bytes[3]).toBe(crc(bytes.slice(0, 3)));
  });
});

describe("DPI ATK (pas de 10, 50 puis ×2)", () => {
  const codec = DPI_CODECS.atk;
  it("pas de 10 jusqu'à 10 000", () => {
    for (const dpi of range(50, 10000, 10)) expect(codec.decode(codec.encode(dpi))).toBe(dpi);
  });
  it("pas de 50 de 10 050 à 30 000", () => {
    for (const dpi of range(10050, 30000, 50)) expect(codec.decode(codec.encode(dpi))).toBe(dpi);
  });
  it("pas de 100 au-delà de 30 000 (mode ×2)", () => {
    for (const dpi of range(30100, 42000, 100)) expect(codec.decode(codec.encode(dpi))).toBe(dpi);
  });
  it("la zone 10 001–10 049 retombe sur 10 000", () => {
    expect(codec.quantize(10020)).toBe(10000);
  });
  it("quantize est idempotent", () => {
    for (const dpi of [55, 1234, 10333, 25555, 33333, 41999]) {
      const q = codec.quantize(dpi);
      expect(codec.quantize(q)).toBe(q);
    }
  });
});

describe("raccourcis clavier et multimédia", () => {
  it("un raccourci survit à l'aller-retour", () => {
    const codes = ["ControlLeft", "ShiftLeft", "KeyK"];
    expect(decodeShortcut(encodeShortcut(codes))).toEqual({ id: "key", codes });
  });
  it("une touche seule", () => {
    expect(decodeShortcut(encodeShortcut(["F5"]))).toEqual({ id: "key", codes: ["F5"] });
  });
  it("limite à 4 touches", () => {
    const decoded = decodeShortcut(encodeShortcut(["ControlLeft", "AltLeft", "ShiftLeft", "KeyA", "KeyB"]));
    expect(decoded.codes).toHaveLength(4);
  });
  it("une touche multimédia est reconnue comme telle", () => {
    expect(decodeShortcut(encodeMedia(0xe9))).toEqual({ id: "media", usage: 0xe9 });
  });
  it("un bloc vide ou invalide n'est pas décodé", () => {
    expect(decodeShortcut([0, 0, 0])).toBeNull();
    expect(decodeShortcut(null)).toBeNull();
  });
});

describe("boutons", () => {
  it("reconnaît les fonctions standard", () => {
    expect(decodeButton([0x01, 0x01, 0x00])).toEqual({ id: "left" });
    expect(decodeButton([0x02, 0x01, 0x00])).toEqual({ id: "dpiCycle" });
  });
  it("conserve une fonction inconnue telle quelle", () => {
    expect(decodeButton([0x09, 0x42, 0x07])).toEqual({ id: "raw", bytes: [0x09, 0x42, 0x07] });
  });
});
