/**
 * Calculs de sensibilité en jeu. Chaque jeu tourne la caméra de `yaw` degrés
 * par « count » de la souris et par unité de sensibilité :
 *   degrés par pouce = DPI × sensibilité × yaw
 *   cm pour un tour complet (cm/360) = 360 / (DPI × sens × yaw) × 2,54
 */
export const GAMES = [
  { id: "cs2", name: "Counter-Strike 2", yaw: 0.022 },
  { id: "valorant", name: "Valorant", yaw: 0.07 },
  { id: "apex", name: "Apex Legends", yaw: 0.022 },
  { id: "overwatch", name: "Overwatch 2", yaw: 0.0066 },
  { id: "cod", name: "Call of Duty", yaw: 0.0066 },
  { id: "quake", name: "Quake · Source", yaw: 0.022 },
];

export const gameById = (id) => GAMES.find((g) => g.id === id) ?? GAMES[0];

const valid = (...n) => n.every((x) => Number.isFinite(x) && x > 0);

/** Distance en cm pour faire un tour complet. */
export function cmPer360(dpi, sens, yaw) {
  return valid(dpi, sens, yaw) ? (360 / (dpi * sens * yaw)) * 2.54 : null;
}

/** eDPI = DPI × sensibilité (comparaison rapide entre joueurs d'un même jeu). */
export function edpi(dpi, sens) {
  return valid(dpi, sens) ? dpi * sens : null;
}

/** Sensibilité à régler pour garder la même visée après un changement de DPI. */
export function sensForDpi(sens, fromDpi, toDpi) {
  return valid(sens, fromDpi, toDpi) ? (sens * fromDpi) / toDpi : null;
}

/** Sensibilité équivalente dans un autre jeu, à DPI égal. */
export function convertSens(sens, fromYaw, toYaw) {
  return valid(sens, fromYaw, toYaw) ? (sens * fromYaw) / toYaw : null;
}

/** Arrondi lisible pour une sensibilité (3 décimales significatives max). */
export function roundSens(v) {
  if (v == null) return null;
  const digits = v >= 10 ? 2 : v >= 1 ? 3 : 4;
  return Number(v.toFixed(digits));
}

/** Catégorie de visée d'après le cm/360 (repères usuels des FPS). */
export function aimStyle(cm) {
  if (cm == null) return null;
  if (cm < 20) return "high";
  if (cm < 40) return "medium";
  return "low";
}
