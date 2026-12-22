/** Petit émetteur d'événements, sans dépendance. */
export function createEmitter() {
  const map = new Map();
  return {
    on(type, fn) {
      if (!map.has(type)) map.set(type, new Set());
      map.get(type).add(fn);
      return () => map.get(type)?.delete(fn);
    },
    emit(type, payload) {
      map.get(type)?.forEach((fn) => {
        try {
          fn(payload);
        } catch (err) {
          console.error(`[emitter:${type}]`, err);
        }
      });
    },
    clear() {
      map.clear();
    },
  };
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const clone = (value) =>
  value === undefined ? undefined : JSON.parse(JSON.stringify(value));

/** Lit `a.b.0.c` dans un objet. */
export function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Écrit `a.b.0.c` dans un objet (les parents doivent exister). */
export function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.reduce((o, k) => o[k], obj);
  parent[last] = value;
}

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const hex = (n, pad = 4) =>
  "0x" + Number(n).toString(16).toUpperCase().padStart(pad, "0");

/**
 * Chemin d'un fichier de `public/` qui fonctionne aussi quand l'app est servie
 * dans un sous-dossier (ex. GitLab Pages : /skiumouse/).
 */
export const asset = (path) => (path.startsWith("/") ? `${import.meta.env?.BASE_URL ?? "/"}${path.slice(1)}` : path);
