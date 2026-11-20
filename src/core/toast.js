import { reactive } from "vue";

export const toasts = reactive([]);
let seq = 0;

/** @param {string} message @param {{ type?: 'info'|'success'|'error', duration?: number }} [opts] */
export function toast(message, { type = "info", duration = 2600 } = {}) {
  const id = ++seq;
  toasts.push({ id, message, type });
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id);
    if (i !== -1) toasts.splice(i, 1);
  }, duration);
}
