import { onBeforeUnmount, ref } from "vue";

/**
 * Mesure le taux de rapport réel pendant que la souris bouge au-dessus
 * d'une zone. Le navigateur regroupe les mouvements par image, mais
 * `getCoalescedEvents()` restitue chaque rapport reçu de la souris.
 *
 * Limites : la mesure dépend aussi du navigateur et de l'OS ; une souris
 * immobile n'envoie aucun rapport (il faut bouger vite et en continu).
 */
export function usePollingMeter({ window: windowMs = 300, idleMs = 250 } = {}) {
  const hz = ref(null); // mesure en cours (null = pas de mouvement)
  const peak = ref(null); // meilleure mesure stable de la session

  let stamps = [];
  let lastEvent = 0;
  let raf = 0;
  let idleTimer = 0;
  let stable = [];

  function update() {
    raf = 0;
    const n = stamps.length;
    if (n < 8) return;
    const span = stamps[n - 1] - stamps[0];
    if (span < 50) return;
    const value = ((n - 1) / span) * 1000;
    hz.value = Math.round(value);
    // Le pic retenu est la médiane des dernières mesures (évite les rafales isolées).
    stable.push(value);
    if (stable.length > 15) stable.shift();
    const median = [...stable].sort((a, b) => a - b)[Math.floor(stable.length / 2)];
    if (stable.length >= 5 && (peak.value == null || median > peak.value)) peak.value = Math.round(median);
  }

  function onPointerMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const events = e.getCoalescedEvents?.() ?? [];
    const list = events.length ? events : [e];
    for (const ev of list) {
      // Deux événements au même instant = un seul rapport.
      if (ev.timeStamp > lastEvent) stamps.push(ev.timeStamp);
      lastEvent = Math.max(lastEvent, ev.timeStamp);
    }
    const cutoff = lastEvent - windowMs;
    while (stamps.length && stamps[0] < cutoff) stamps.shift();
    raf ||= requestAnimationFrame(update);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      hz.value = null;
      stamps = [];
      stable = [];
    }, idleMs);
  }

  function reset() {
    hz.value = null;
    peak.value = null;
    stamps = [];
    stable = [];
  }

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    clearTimeout(idleTimer);
  });

  return { hz, peak, onPointerMove, reset };
}
