import { history, redo, undo } from "./device/store.js";
import { toast } from "./toast.js";
import { t } from "@/i18n/index.js";

/** Annule la dernière modification et propose de la rétablir. */
export async function undoWithToast() {
  if (!history.undo.length) return void toast(t("history.nothingToUndo"), { key: "history" });
  if (await undo()) toast(t("history.undone"), { key: "history", action: { label: t("history.redo"), run: redoWithToast } });
}

/** Rétablit la dernière modification annulée et propose de l'annuler à nouveau. */
export async function redoWithToast() {
  if (!history.redo.length) return void toast(t("history.nothingToRedo"), { key: "history" });
  if (await redo()) toast(t("history.redone"), { key: "history", action: { label: t("history.undo"), run: undoWithToast } });
}
