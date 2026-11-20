import { reactive } from "vue";

/**
 * Table clavier HID standard (Usage Page 0x07), partagée par tous les pilotes.
 * type 0 = modificateur (bitmask), type 1 = touche (usage HID).
 * Les identifiants correspondent à `KeyboardEvent.code`.
 */
const MODIFIERS = [
  ["ControlLeft", 0x01, "Ctrl"],
  ["ShiftLeft", 0x02, "Maj"],
  ["AltLeft", 0x04, "Alt"],
  ["MetaLeft", 0x08, "Win"],
  ["ControlRight", 0x10, "Ctrl D"],
  ["ShiftRight", 0x20, "Maj D"],
  ["AltRight", 0x40, "Alt Gr"],
  ["MetaRight", 0x80, "Win D"],
];

const KEYS = [
  ["Enter", 0x28, "Entrée"],
  ["Escape", 0x29, "Échap"],
  ["Backspace", 0x2a, "⌫"],
  ["Tab", 0x2b, "Tab"],
  ["Space", 0x2c, "Espace"],
  ["Minus", 0x2d, "-"],
  ["Equal", 0x2e, "="],
  ["BracketLeft", 0x2f, "["],
  ["BracketRight", 0x30, "]"],
  ["Backslash", 0x31, "\\"],
  ["Semicolon", 0x33, ";"],
  ["Quote", 0x34, "'"],
  ["Backquote", 0x35, "`"],
  ["Comma", 0x36, ","],
  ["Period", 0x37, "."],
  ["Slash", 0x38, "/"],
  ["CapsLock", 0x39, "Verr. Maj"],
  ["PrintScreen", 0x46, "Impr. écran"],
  ["ScrollLock", 0x47, "Arrêt défil."],
  ["Pause", 0x48, "Pause"],
  ["Insert", 0x49, "Inser"],
  ["Home", 0x4a, "Début"],
  ["PageUp", 0x4b, "Page ↑"],
  ["Delete", 0x4c, "Suppr"],
  ["End", 0x4d, "Fin"],
  ["PageDown", 0x4e, "Page ↓"],
  ["ArrowRight", 0x4f, "→"],
  ["ArrowLeft", 0x50, "←"],
  ["ArrowDown", 0x51, "↓"],
  ["ArrowUp", 0x52, "↑"],
  ["NumLock", 0x53, "Verr. Num"],
  ["NumpadDivide", 0x54, "Pavé /"],
  ["NumpadMultiply", 0x55, "Pavé *"],
  ["NumpadSubtract", 0x56, "Pavé -"],
  ["NumpadAdd", 0x57, "Pavé +"],
  ["NumpadEnter", 0x58, "Pavé Entrée"],
  ["NumpadDecimal", 0x63, "Pavé ."],
  ["IntlBackslash", 0x64, "<"],
  ["ContextMenu", 0x65, "Menu"],
];

const TABLE = [];
for (const [code, usage, label] of MODIFIERS) TABLE.push({ code, type: 0, usage, label });
for (let i = 0; i < 26; i++) {
  const letter = String.fromCharCode(65 + i);
  TABLE.push({ code: `Key${letter}`, type: 1, usage: 0x04 + i, label: letter });
}
for (let i = 1; i <= 9; i++) TABLE.push({ code: `Digit${i}`, type: 1, usage: 0x1d + i, label: String(i) });
TABLE.push({ code: "Digit0", type: 1, usage: 0x27, label: "0" });
for (let i = 1; i <= 12; i++) TABLE.push({ code: `F${i}`, type: 1, usage: 0x39 + i, label: `F${i}` });
for (let i = 1; i <= 9; i++) TABLE.push({ code: `Numpad${i}`, type: 1, usage: 0x58 + i, label: `Pavé ${i}` });
TABLE.push({ code: "Numpad0", type: 1, usage: 0x62, label: "Pavé 0" });
for (const [code, usage, label] of KEYS) TABLE.push({ code, type: 1, usage, label });

const BY_CODE = new Map(TABLE.map((k) => [k.code, k]));

export const keyByCode = (code) => BY_CODE.get(code) ?? null;
export const keyByHid = (type, usage) =>
  TABLE.find((k) => k.type === type && k.usage === usage) ?? null;
export const isModifier = (code) => BY_CODE.get(code)?.type === 0;

/** Libellés adaptés à la disposition clavier réelle (AZERTY, QWERTZ…) quand le navigateur le permet. */
const layout = reactive({});
export async function loadKeyboardLayout() {
  try {
    const map = await navigator.keyboard?.getLayoutMap?.();
    map?.forEach((value, code) => {
      layout[code] = value.toUpperCase();
    });
  } catch {
    /* API indisponible : on garde les libellés QWERTY */
  }
}

export function keyLabel(code) {
  const key = BY_CODE.get(code);
  if (!key) return code;
  if (key.type === 1 && /^(Key|Digit|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|IntlBackslash)/.test(code)) {
    return layout[code] ?? key.label;
  }
  return key.label;
}
