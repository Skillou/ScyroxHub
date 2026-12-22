import { describeAction } from "@/core/device/actions.js";
import { getPath } from "@/core/utils/index.js";
import { fmt, t, tl } from "@/i18n/index.js";
import { formatDuration, formatRate } from "../format.js";

const onOff = (v) => t(v ? "common.on" : "common.off");

/** Nom et mise en forme d'un réglage à partir de son chemin (`dpi.stages.0.value`…). */
function describePath(path, caps) {
  const [root, a, b, c] = path.split(".");
  switch (root) {
    case "pollingRate":
      return [t("polling.title"), formatRate];
    case "lod":
      return [t("lod.title"), (v) => caps.lod?.find((o) => o.value === v)?.label ?? String(v)];
    case "debounce":
      return [t("clicks.debounce"), (v) => `${v} ms`];
    case "sleep":
      return [t("energy.sleepAfter"), formatDuration];
    case "longRange":
      return [t("wireless.longRange"), onOff];
    case "toggles":
      return [a === "highPerformance" ? t("sensorMode.perf") : tl(caps.toggles?.find((tg) => tg.key === a)?.label), onOff];
    case "buttons":
      return [tl(caps.buttons?.slots[a]?.label), (v) => describeAction(v, t)];
    case "dpi": {
      if (a === "count") return [t("dpi.count"), String];
      if (a === "active") return [t("aim.dpi"), (v) => t("dpi.stage", { n: v + 1 })];
      const stage = t("dpi.stage", { n: Number(b) + 1 });
      return c === "color" ? [`${stage} · ${t("dpi.color")}`, (v) => v.toUpperCase()] : [stage, (v) => `${fmt(v)} DPI`];
    }
    default:
      return [path, String];
  }
}

/** Liste lisible des écritures prévues : [{ path, label, from, to }]. */
export function describeChanges(writes, current, caps) {
  return writes.map(([path, value]) => {
    const [label, format] = describePath(path, caps);
    const before = getPath(current, path);
    return { path, label: label || path, from: before == null ? "—" : format(before), to: format(value) };
  });
}
