import { onBeforeUnmount, onMounted, ref } from "vue";

/** Fenêtre d'aide des raccourcis (ouverte depuis la barre du haut ou avec « ? »). */
export const shortcutsHelpOpen = ref(false);

export const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
/** Libellé de la touche de commande selon le système. */
export const MOD = isMac ? "⌘" : "Ctrl";

/** Vrai si la frappe vise un champ de saisie (on ne lui vole pas ses raccourcis). */
function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  return tag === "INPUT" && !["checkbox", "radio", "range", "button", "color"].includes(target.type);
}

/**
 * Traduit un événement clavier en nom de commande, ou null.
 * Exporté pour les tests.
 * @param {Pick<KeyboardEvent, 'key'|'code'|'ctrlKey'|'metaKey'|'shiftKey'|'altKey'>} e
 */
export function commandFor(e) {
  const mod = isMac ? e.metaKey : e.ctrlKey;
  const key = e.key?.toLowerCase();
  if (mod && !e.altKey && e.code === "KeyZ") return e.shiftKey ? "redo" : "undo";
  if (mod && !e.altKey && !e.shiftKey && e.code === "KeyY") return "redo";
  if (mod || e.ctrlKey || e.metaKey) return null;
  if (e.altKey && /^Digit[1-9]$/.test(e.code)) return `section:${Number(e.code.slice(5)) - 1}`;
  if (e.altKey) return null;
  if (e.key === "?") return "help";
  if (e.code === "BracketLeft" || key === "-") return "dpi:prev";
  if (e.code === "BracketRight" || key === "+" || key === "=") return "dpi:next";
  return null;
}

/**
 * Écoute les raccourcis clavier tant que le composant est monté.
 * @param {Record<string, (arg?: number) => void>} handlers  undo, redo, help, section(i), dpi(delta)
 */
export function useShortcuts(handlers) {
  function onKeydown(e) {
    if (e.defaultPrevented || e.repeat || isTyping(e.target)) return;
    // Une fenêtre modale ouverte garde le clavier pour elle.
    if (document.querySelector('[aria-modal="true"]')) return;
    const cmd = commandFor(e);
    if (!cmd) return;
    const [name, arg] = cmd.split(":");
    if (name === "section") handlers.section?.(Number(arg));
    else if (name === "dpi") handlers.dpi?.(arg === "next" ? 1 : -1);
    else handlers[name]?.();
    e.preventDefault();
  }
  onMounted(() => window.addEventListener("keydown", onKeydown));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
}
