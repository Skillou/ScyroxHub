import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const EPICS_DIR = "docs/product/epics";
export const STATUSES = { "Terminé": "✅", "En cours": "🔵", "À faire": "⬜", "Bloqué": "⛔" };
export const PRIORITIES = ["Must", "Should", "Could"];

export const read = (file) => readFileSync(`${ROOT}/${file}`, "utf8").replace(/\r\n/g, "\n");

const META = /^\*\*Priorité\*\* (.+?) · \*\*Points\*\* (\d+) · \*\*Statut\*\* (.+?) · \*\*Version\*\* (\d+\.\d+\.\d+)$/m;

/** Lit toutes les fiches. Lève une erreur précise si l'une d'elles est mal formée. */
export function loadEpics() {
  const seen = new Set();
  return readdirSync(`${ROOT}/${EPICS_DIR}`)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const text = read(`${EPICS_DIR}/${file}`);
      const head = /^# (EP-\d+) · (.+)$/m.exec(text);
      if (!head) throw new Error(`${file} : titre « # EP-XX · Nom » introuvable`);
      const stories = text
        .split(/^## /m)
        .slice(1)
        .map((block) => {
          const [title, ...rest] = block.split("\n");
          const body = rest.join("\n").trim();
          const id = /^(US-\d{3}) · (.+)$/.exec(title);
          const meta = META.exec(body);
          if (!id || !meta) throw new Error(`${file} : fiche mal formée « ${title} »`);
          const [, priority, points, status, version] = meta;
          if (seen.has(id[1])) throw new Error(`${id[1]} existe en double`);
          seen.add(id[1]);
          if (!STATUSES[status]) throw new Error(`${id[1]} : statut inconnu « ${status} »`);
          if (!PRIORITIES.includes(priority)) throw new Error(`${id[1]} : priorité inconnue « ${priority} »`);
          if (status === "Terminé" && body.includes("- [ ]")) throw new Error(`${id[1]} est terminée mais il reste des critères non cochés`);
          return { id: id[1], title: id[2], priority, points: Number(points), status, version, body, file, epic: head[1] };
        });
      return { id: head[1], title: head[2], file, stories };
    });
}
