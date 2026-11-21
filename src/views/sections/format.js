import { fmt, t } from "@/i18n/index.js";

/** 1000 → « 1 000 Hz » (séparateur selon la langue). */
export const formatRate = (hz) => `${fmt(hz)} Hz`;

/** Libellé court d'un taux : 500, 1K, 8K. */
export const shortRate = (hz) => (hz >= 1000 ? `${hz / 1000}K` : String(hz));

/** Durée en secondes → « 30 s », « 1 min », « 1,5 min ». */
export function formatDuration(seconds) {
  if (seconds < 60) return t("energy.seconds", { n: seconds });
  return t("energy.minutes", { n: fmt(Math.round((seconds / 60) * 10) / 10) });
}
