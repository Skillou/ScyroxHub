/**
 * Crée une issue GitHub par user story ouverte, et ferme celles des stories terminées.
 * Relançable sans doublon : une issue est reconnue à son préfixe « US-xxx ».
 * Utilise la CLI `gh`. `--dry-run` affiche le plan sans contacter GitHub.
 */
import { execFileSync } from "node:child_process";
import { loadEpics } from "./stories.mjs";

const dry = process.argv.includes("--dry-run");
const gh = (...args) => execFileSync("gh", args, { encoding: "utf8" });
const run = (...args) => (dry ? console.log("gh", args.slice(0, 5).join(" ")) : gh(...args));

const COLORS = { Must: "D93F0B", Should: "FBCA04", Could: "C2E0C6" };
const epics = loadEpics();
const stories = epics.flatMap((e) => e.stories);

run("label", "create", "user-story", "--color", "5319E7", "--description", "User story du backlog", "--force");
run("label", "create", "bloqué", "--color", "B60205", "--description", "En attente d'une information ou de matériel", "--force");
for (const [name, color] of Object.entries(COLORS)) run("label", "create", `priorité:${name}`, "--color", color, "--force");
for (const e of epics) run("label", "create", e.id, "--color", "1D76DB", "--description", e.title, "--force");

const existing = new Map();
if (!dry) {
  const list = JSON.parse(gh("issue", "list", "--label", "user-story", "--state", "all", "--limit", "1000", "--json", "number,title,state"));
  for (const issue of list) existing.set(issue.title.slice(0, 6), issue);
}

for (const s of stories) {
  const issue = existing.get(s.id);
  if (s.status === "Terminé") {
    if (issue?.state === "OPEN") run("issue", "close", String(issue.number), "--comment", `Livrée en version ${s.version}.`);
    continue;
  }
  if (issue) continue;
  const labels = ["user-story", `priorité:${s.priority}`, s.epic, ...(s.status === "Bloqué" ? ["bloqué"] : [])];
  run("issue", "create", "--title", `${s.id} · ${s.title}`, "--label", labels.join(","), "--body", `${s.body}\n\n---\nFiche : \`docs/product/epics/${s.file}\``);
}
