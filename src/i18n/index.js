import { ref } from "vue";
import fr from "./fr.js";
import en from "./en.js";

const messages = { fr, en };
export const LOCALES = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
];

const STORAGE_KEY = "hub.locale";
function initialLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && messages[saved]) return saved;
  } catch {
    /* stockage indisponible */
  }
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export const locale = ref(initialLocale());

export function setLocale(value) {
  if (!messages[value]) return;
  locale.value = value;
  document.documentElement.lang = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignoré */
  }
}

const lookup = (dict, key) => key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), dict);

/** t("dpi.stage", { n: 2 }) — retombe sur l'anglais, puis sur la clé. */
export function t(key, params) {
  let str = lookup(messages[locale.value], key) ?? lookup(messages.en, key) ?? key;
  if (typeof str !== "string") return key;
  if (params) str = str.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? "");
  return str;
}

/** Valeur brute (tableau, objet) d'une clé, ex. tm("polling.drain"). */
export function tm(key) {
  return lookup(messages[locale.value], key) ?? lookup(messages.en, key);
}

/** Formatage des nombres selon la langue (1 000 / 1,000). */
export const fmt = (n, options) => new Intl.NumberFormat(locale.value, options).format(n);

/** Libellé venant d'un pilote : clé i18n ou objet { fr, en }. */
export function tl(label) {
  if (!label) return "";
  if (typeof label === "string") return t(label);
  return label[locale.value] ?? label.en ?? Object.values(label)[0];
}
