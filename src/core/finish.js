import { computed, ref } from "vue";
import { device } from "./device/store.js";

/**
 * Finition affichée de la souris (couleur de la coque sur l'illustration).
 * Purement visuel : mémorisé par appareil dans le navigateur.
 */
export const FINISHES = [
  { id: "black", shell: "#1C1C21", side: "#3A3A42", label: "finish.black" },
  { id: "white", shell: "#F2F2F4", side: "#C9CAD1", label: "finish.white" },
  { id: "red", shell: "#B3122B", side: "#C9A44C", label: "finish.red" },
  { id: "blue", shell: "#2F6FD6", side: "#9CB8F0", label: "finish.blue" },
  { id: "violet", shell: "#6A4FD8", side: "#B9A8F5", label: "finish.violet" },
];

const version = ref(0); // force la relecture après écriture

function storageKey() {
  const i = device.info;
  if (!i) return null;
  return i.vendorId != null ? `skiu.finish.${i.vendorId}:${i.productId}` : `skiu.finish.${i.brand}`;
}

export const finish = computed(() => {
  version.value;
  const key = storageKey();
  let id = null;
  try {
    id = key && localStorage.getItem(key);
  } catch {
    /* stockage indisponible */
  }
  return FINISHES.find((f) => f.id === id) ?? FINISHES[0];
});

export function setFinish(id) {
  const key = storageKey();
  if (!key) return;
  try {
    localStorage.setItem(key, id);
  } catch {
    /* ignoré */
  }
  version.value++;
}
