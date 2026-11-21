/**
 * Palette d'accent du design SkiuMouse. L'ordre compte :
 * bleu → violet → rose → orange → vert (niveaux DPI, profils, groupes).
 */
export const ACCENTS = {
  blue: { light: "#7AA2F7", base: "#4F7CF0", vivid: "#5B8DEF", tint: "rgba(79,124,240,0.12)" },
  violet: { light: "#A08BF5", base: "#7C5CF0", vivid: "#8A6CF0", tint: "rgba(124,92,240,0.12)" },
  pink: { light: "#EE93AE", base: "#D9577F", vivid: "#E26D8F", tint: "rgba(217,87,127,0.12)" },
  orange: { light: "#F7B57A", base: "#E0703F", vivid: "#F4A261", tint: "rgba(224,112,63,0.14)" },
  green: { light: "#6FD49A", base: "#2BB673", vivid: "#2BB673", tint: "rgba(43,182,115,0.13)" },
  gray: { light: "#9A9BA5", base: "#5E5F68", vivid: "#6E6E73", tint: "rgba(94,95,104,0.12)" },
};

export const ACCENT_ORDER = ["blue", "violet", "pink", "orange", "green"];

/** Couleur d'accent pour l'élément n° i (niveaux DPI, profils…). */
export const accentAt = (i) => ACCENTS[ACCENT_ORDER[((i % ACCENT_ORDER.length) + ACCENT_ORDER.length) % ACCENT_ORDER.length]];

/** Dégradé de pastille (clair → vif, à 135°). */
export const chipGradient = (name) => {
  const a = ACCENTS[name] ?? ACCENTS.gray;
  return `linear-gradient(135deg, ${a.light}, ${a.base})`;
};

/** 7 crans du taux de rapport (125 Hz → 8 000 Hz). */
export const RATE_STOPS = ["#5B8DEF", "#6E80F0", "#8A6CF0", "#A86CD8", "#D27098", "#E8867A", "#F4A261"];
export const RATE_GLOWS = [
  "rgba(91,141,239,0.45)",
  "rgba(110,128,240,0.45)",
  "rgba(138,108,240,0.45)",
  "rgba(168,108,216,0.45)",
  "rgba(210,112,152,0.45)",
  "rgba(232,134,122,0.45)",
  "rgba(244,162,97,0.5)",
];
