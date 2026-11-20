import { keyLabel } from "../keyboard/hidKeys.js";
import { hex } from "../utils/index.js";

/**
 * Catalogue d'actions assignables aux boutons. Les pilotes déclarent
 * lesquelles ils savent encoder (capabilities.buttons.actions).
 */
export const ACTION_GROUPS = [
  { id: "mouse", label: "actions.group.mouse", actions: ["left", "right", "middle", "back", "forward"] },
  { id: "dpi", label: "actions.group.dpi", actions: ["dpiCycle", "dpiUp", "dpiDown"] },
  { id: "media", label: "actions.group.media", actions: ["media"] },
  { id: "keyboard", label: "actions.group.keyboard", actions: ["key"] },
  { id: "other", label: "actions.group.other", actions: ["disabled"] },
];

/** Usages HID « Consumer » (page 0x0C), identiques pour toutes les marques. */
export const MEDIA_USAGES = [
  { usage: 0xcd, label: "media.playPause" },
  { usage: 0xb5, label: "media.next" },
  { usage: 0xb6, label: "media.previous" },
  { usage: 0xb7, label: "media.stop" },
  { usage: 0xe9, label: "media.volumeUp" },
  { usage: 0xea, label: "media.volumeDown" },
  { usage: 0xe2, label: "media.mute" },
];

/** Texte lisible pour une action (t = fonction i18n). */
export function describeAction(action, t) {
  if (!action) return "—";
  switch (action.id) {
    case "key":
      return (action.codes ?? []).map(keyLabel).join(" + ") || t("actions.key");
    case "media": {
      const m = MEDIA_USAGES.find((x) => x.usage === action.usage);
      return m ? t(m.label) : `${t("actions.media")} ${hex(action.usage)}`;
    }
    case "raw":
      return `${t("actions.raw")} (${(action.bytes ?? []).map((b) => hex(b, 2)).join(" ")})`;
    default:
      return t(`actions.${action.id}`);
  }
}
