import { computed, ref } from "vue";
import { device } from "./device/store.js";
import { t, tl } from "../i18n/index.js";

/**
 * Apparence affichée de la souris, mémorisée par appareil et par modèle :
 *  - si le modèle a des photos : le coloris (photo correspondante) ;
 *  - sinon : la couleur de coque de l'illustration générique.
 * Purement visuel, rien n'est écrit dans la souris.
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
  const who = i.vendorId != null ? `${i.vendorId}:${i.productId}` : i.brand;
  return `skiu.finish.${who}.${i.variant || "generic"}`;
}

const storedId = computed(() => {
  version.value;
  const key = storageKey();
  try {
    return key ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
});

/** Couleur de l'illustration générique. */
export const finish = computed(() => FINISHES.find((f) => f.id === storedId.value) ?? FINISHES[0]);

/** Photo à afficher (coloris choisi) ou null si le modèle n'en a pas. */
export const photo = computed(() => {
  const img = device.info?.image;
  if (!img) return null;
  const colors = img.colors ?? [];
  if (!colors.length) return img.src ? img : null;
  const color = colors.find((c) => c.id === storedId.value) ?? colors[0];
  return { ...img, src: color.src, color };
});

/** Choix proposés dans Réglages : coloris des photos, sinon couleurs de coque. */
export const finishOptions = computed(() => {
  const colors = device.info?.image?.colors;
  if (colors?.length) return colors.map((c) => ({ id: c.id, label: tl(c.label), src: c.src }));
  return FINISHES.map((f) => ({ id: f.id, label: t(f.label), shell: f.shell }));
});

export const currentFinishId = computed(() => photo.value?.color?.id ?? finish.value.id);
export const finishLabel = computed(() => finishOptions.value.find((o) => o.id === currentFinishId.value)?.label ?? "");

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
