import { reactive } from "vue";

export const toasts = reactive([]);
let seq = 0;

export function dismissToast(id) {
  const i = toasts.findIndex((t) => t.id === id);
  if (i !== -1) toasts.splice(i, 1);
}

/**
 * @param {string} message
 * @param {{ type?: 'info'|'success'|'error', duration?: number, action?: { label: string, run: () => unknown }, key?: string }} [opts]
 *   `action` ajoute un bouton (ex. « Annuler ») ; `key` remplace un toast du même type déjà affiché.
 */
export function toast(message, { type = "info", duration = 2600, action = null, key = null } = {}) {
  if (key) {
    const old = toasts.find((t) => t.key === key);
    if (old) dismissToast(old.id);
  }
  const id = ++seq;
  toasts.push({ id, message, type, action, key });
  setTimeout(() => dismissToast(id), action ? Math.max(duration, 5000) : duration);
  return id;
}
