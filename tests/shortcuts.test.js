import { describe, expect, it } from "vitest";
import { commandFor } from "../src/core/shortcuts.js";

const key = (over) => ({ key: "", code: "", ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...over });

describe("raccourcis clavier", () => {
  it("annuler / rétablir", () => {
    expect(commandFor(key({ code: "KeyZ", key: "z", ctrlKey: true }))).toBe("undo");
    expect(commandFor(key({ code: "KeyZ", key: "Z", ctrlKey: true, shiftKey: true }))).toBe("redo");
    expect(commandFor(key({ code: "KeyY", key: "y", ctrlKey: true }))).toBe("redo");
  });

  it("navigation entre écrans avec Alt + chiffre", () => {
    expect(commandFor(key({ code: "Digit1", key: "1", altKey: true }))).toBe("section:0");
    expect(commandFor(key({ code: "Digit3", key: "3", altKey: true }))).toBe("section:2");
  });

  it("niveaux de DPI et aide", () => {
    expect(commandFor(key({ code: "BracketRight", key: "]" }))).toBe("dpi:next");
    expect(commandFor(key({ code: "Minus", key: "-" }))).toBe("dpi:prev");
    expect(commandFor(key({ code: "Comma", key: "?", shiftKey: true }))).toBe("help");
  });

  it("ignore les autres touches et combinaisons", () => {
    expect(commandFor(key({ code: "KeyA", key: "a" }))).toBeNull();
    expect(commandFor(key({ code: "KeyC", key: "c", ctrlKey: true }))).toBeNull();
    expect(commandFor(key({ code: "Digit1", key: "1", ctrlKey: true }))).toBeNull();
  });
});
