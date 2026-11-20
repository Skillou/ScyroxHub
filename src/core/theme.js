import { ref } from "vue";

const STORAGE_KEY = "hub.theme";
let saved = "auto";
try {
  saved = localStorage.getItem(STORAGE_KEY) || "auto";
} catch {
  /* ignoré */
}

/** auto | light | dark */
export const theme = ref(saved);

export function applyTheme(value = theme.value) {
  theme.value = value;
  const root = document.documentElement;
  if (value === "auto") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", value);
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignoré */
  }
}
