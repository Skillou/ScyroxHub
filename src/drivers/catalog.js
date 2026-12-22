import { asset } from "../core/utils/index.js";

/**
 * Catalogue visuel des modèles : photos vue de dessus (public/devices/…),
 * coloris disponibles et position des boutons sur la photo (en %).
 *
 * Sources : images publiées par ATK (hub.atk.pro) et Scyrox (scyrox.net),
 * propriété de leurs fabricants. La vue de dessus Scyrox est découpée depuis
 * leurs schémas « dessus + dessous ».
 */

/** Libellés des coloris (clé = nom de fichier). */
export const COLOR_LABELS = {
  black: { fr: "Noir", en: "Black" },
  white: { fr: "Blanc", en: "White" },
  gray: { fr: "Gris", en: "Gray" },
  orange: { fr: "Orange", en: "Orange" },
  pink: { fr: "Rose", en: "Pink" },
  purple: { fr: "Violet", en: "Purple" },
  yellow: { fr: "Jaune", en: "Yellow" },
  blue: { fr: "Bleu ciel", en: "Sky blue" },
  red: { fr: "Rouge métallique", en: "Metallic red" },
  "lemon-yellow": { fr: "Jaune citron", en: "Lemon yellow" },
  "dan-zi": { fr: "Dan Zi", en: "Dan Zi" },
  lev: { fr: "Leviatan", en: "Leviatan" },
  "black-ultimate": { fr: "Noir Ultimate", en: "Black Ultimate" },
  "white-ultimate": { fr: "Blanc Ultimate", en: "White Ultimate" },
  "black-major": { fr: "Noir Major", en: "Black Major" },
  "white-major": { fr: "Blanc Major", en: "White Major" },
  "jotaro-kujo": { fr: "JoJo · Jotaro Kujo", en: "JoJo · Jotaro Kujo" },
  "jolyne-cujoh": { fr: "JoJo · Jolyne Cujoh", en: "JoJo · Jolyne Cujoh" },
  ranni: { fr: "Elden Ring · Ranni", en: "Elden Ring · Ranni" },
  tarnished: { fr: "Elden Ring · Sans-éclat", en: "Elden Ring · Tarnished" },
  "a9-x-black": { fr: "Noir A9 X", en: "A9 X black" },
  "sky-x1-v2-black": { fr: "Noir Sky V2", en: "Sky V2 black" },
  "sky-z1-v2-black": { fr: "Noir Sky V2", en: "Sky V2 black" },
  "forged-black": { fr: "Noir forgé", en: "Forged black" },
  "forged-red": { fr: "Rouge forgé", en: "Forged red" },
  "forged-white": { fr: "Blanc forgé", en: "Forged white" },
};

const colorsOf = (dir, ids, ext = "webp") =>
  ids.map((id) => ({ id, label: COLOR_LABELS[id] ?? { fr: id, en: id }, src: asset(`${dir}/${id}.${ext}`) }));

// ── ATK ──────────────────────────────────────────────────────────────────────

/** Les photos ATK partagent le même cadrage : une seule grille de boutons. */
const ATK_HOTSPOTS = {
  left: { x: 30, y: 14 },
  right: { x: 70, y: 14 },
  middle: { x: 50, y: 18 },
  forward: { x: 5, y: 33 },
  back: { x: 5, y: 46 },
};

const atk = (id, name, re, colors) => ({
  id,
  name,
  match: (hid) => re.test(hid.productName ?? ""),
  image: { hotspots: ATK_HOTSPOTS, colors: colorsOf(`/devices/atk/${id}`, colors) },
});

/** Ordre important : le premier modèle reconnu par le nom USB l'emporte. */
export const ATK_MODELS = [
  atk("f1-pro-max", "ATK F1 Pro Max", /f1\s*pro\s*max/i, ["black", "white", "jotaro-kujo", "jolyne-cujoh", "ranni", "tarnished"]),
  atk("f1-moba", "ATK F1 MOBA", /f1.*moba/i, ["black", "white", "pink", "purple", "orange", "lemon-yellow", "dan-zi"]),
  atk("f1", "ATK F1", /\bf1\b/i, ["black", "white", "black-ultimate", "white-ultimate", "lev"]),
  atk("x1", "ATK X1", /\bx1\b/i, ["black", "sky-x1-v2-black"]),
  atk("z1", "ATK Z1", /\bz1\b/i, ["black", "sky-z1-v2-black"]),
  atk("a9", "ATK A9", /\ba9\b/i, ["black", "a9-x-black"]),
  atk("u2", "ATK U2", /\bu2\b/i, ["black"]),
  atk("fierce-x", "ATK Fierce X", /fierce/i, ["black", "gray", "white"]),
  atk("duck-bill", "ATK Duckbill", /duck\s*bill/i, ["purple"]),
  atk("mad-r", "MAD R", /mad\s*r/i, ["black", "white", "black-major", "white-major"]),
  atk("r1", "VXE R1", /\br1/i, ["black"]),
  atk("v1", "V1", /\bv1\b/i, ["black", "white", "orange"]),
];

// ── Scyrox ───────────────────────────────────────────────────────────────────

/** Gamme Scyrox : même forme, positions proportionnelles vérifiées sur chaque photo. */
const SCYROX_HOTSPOTS = {
  left: { x: 30, y: 11 },
  right: { x: 70, y: 11 },
  middle: { x: 50, y: 17 },
  forward: { x: 5, y: 33 },
  back: { x: 5, y: 47 },
};

/**
 * Identifiants Scyrox (cid + mid) → coloris.
 * `firmware` : dernière version publiée et outil officiel (cfg.json de scyrox.net, relevé le 2026-11-23).
 */
const scyrox = (id, name, re, colors, firmware = null) => ({
  id,
  name,
  firmware,
  match: (hid) => re.test(hid.productName ?? ""),
  image: {
    hotspots: SCYROX_HOTSPOTS,
    colors: colors.map(([code, color]) => ({
      id: color,
      label: COLOR_LABELS[color],
      src: asset(`/devices/scyrox/top/${code}.png`),
    })),
  },
});

export const SCYROX_MODELS = [
  scyrox("v8s", "Scyrox V8S", /v8\s*s/i, [["3E05", "pink"], ["3E0E", "white"], ["3E0F", "yellow"]]),
  scyrox("v6s", "Scyrox V6S", /v6\s*s/i, [["3E06", "pink"], ["3E11", "white"], ["3E12", "blue"]]),
  scyrox("v10", "Scyrox V10", /v10/i, [["3E07", "forged-black"], ["3E08", "forged-red"], ["3E09", "forged-white"]]),
  scyrox("v8", "Scyrox V8", /v8/i, [["3E01", "black"], ["3E0A", "white"], ["3E0B", "yellow"]], {
    device: "2.22",
    tool: "https://www.scyrox.net/download/V8%20mouse%20Upgrade%20Tool.zip",
  }),
  scyrox("v6", "Scyrox V6", /v6/i, [["3E02", "black"], ["3E0C", "white"], ["3E0D", "blue"]], {
    device: "2.24",
    tool: "https://www.scyrox.net/download/V6%20mouse%20Upgrade%20Tool.zip",
  }),
];

/** Vignette d'un modèle (premier coloris). */
export const thumbOf = (variant) => variant.image?.colors?.[0]?.src ?? variant.image?.src ?? null;

/** Compare deux versions « 2.22 » / « v2.22 » : < 0 si a est plus ancienne que b. */
export function compareVersions(a, b) {
  const parts = (v) => String(v ?? "").replace(/^v/i, "").split(".").map((x) => parseInt(x, 16) || 0);
  const [pa, pb] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}
