/**
 * Génère docs/product/backlog.md depuis les fiches de docs/product/epics/.
 *   npm run docs         régénère le backlog
 *   npm run docs:check   échoue si le backlog est périmé, si un identifiant
 *                        cité n'existe pas ou si un lien interne est cassé
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { EPICS_DIR, PRIORITIES, ROOT, STATUSES, loadEpics, read } from "./stories.mjs";

const OUT = "docs/product/backlog.md";
const epics = loadEpics();
const stories = epics.flatMap((e) => e.stories);
const sum = (list) => list.reduce((n, s) => n + s.points, 0);
const done = (list) => list.filter((s) => s.status === "Terminé");
const compareVersions = (a, b) => a.localeCompare(b, "en", { numeric: true });

function progress(list) {
  const ratio = sum(done(list)) / sum(list);
  const filled = Math.floor(ratio * 10);
  return `${"█".repeat(filled)}${"░".repeat(10 - filled)} ${Math.floor(ratio * 100)} %`;
}
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const link = (s) => `[${s.id}](epics/${s.file})`;
const storyRow = (s) => [link(s), s.title, s.priority, s.points, `${STATUSES[s.status]} ${s.status}`, s.version];
const HEAD = ["ID", "User story", "Priorité", "Points", "Statut", "Version"];

const open = stories
  .filter((s) => s.status !== "Terminé")
  .sort((a, b) => compareVersions(a.version, b.version) || PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));
const versions = [...new Set(stories.map((s) => s.version))].sort(compareVersions);

const backlog = `# Backlog produit

> Fichier **généré** par \`npm run docs\` : ne pas le modifier à la main.
> Pour changer un statut, modifier la fiche dans [\`epics/\`](epics/), puis relancer la commande.

**Avancement** : ${done(stories).length} user stories terminées sur ${stories.length}, ${sum(done(stories))} points sur ${sum(stories)}.

## Reste à faire

${table(HEAD, open.map(storyRow))}

## Avancement par epic

${table(["Epic", "Stories", "Avancement (en points)"], epics.map((e) => [`[${e.id} · ${e.title}](epics/${e.file})`, `${done(e.stories).length} / ${e.stories.length}`, progress(e.stories)]))}

## Avancement par version

${table(["Version", "Stories", "Avancement (en points)"], versions.map((v) => {
  const list = stories.filter((s) => s.version === v);
  return [v, `${done(list).length} / ${list.length}`, progress(list)];
}))}

## Toutes les user stories

${epics.map((e) => `### ${e.id} · ${e.title}\n\n${table(HEAD, e.stories.map(storyRow))}`).join("\n\n")}
`;

if (!process.argv.includes("--check")) {
  writeFileSync(join(ROOT, OUT), backlog);
  console.log(`${OUT} généré (${stories.length} user stories)`);
} else {
  const errors = [];
  if (!existsSync(join(ROOT, OUT)) || read(OUT) !== backlog) errors.push(`${OUT} n'est pas à jour : lancer « npm run docs »`);

  const files = readdirSync(join(ROOT, "docs"), { recursive: true })
    .map((f) => `docs/${f.replaceAll("\\", "/")}`)
    .filter((f) => f.endsWith(".md"))
    .concat("README.md", "CHANGELOG.md", "CONTRIBUTING.md");
  const known = new Set(stories.map((s) => s.id));
  for (const m of read("docs/product/features.md").matchAll(/^\| (F-\d{3})/gm)) known.add(m[1]);

  for (const file of files) {
    const text = read(file);
    for (const [id] of text.matchAll(/\b(?:US|F)-\d{3}\b/g)) if (!known.has(id)) errors.push(`${file} : ${id} n'existe pas`);
    for (const [, target] of text.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)[^)]*\)/g)) {
      if (!existsSync(join(ROOT, dirname(file), target))) errors.push(`${file} : lien cassé vers ${target}`);
    }
  }
  if (errors.length) {
    console.error([...new Set(errors)].join("\n"));
    process.exit(1);
  }
  console.log(`Documentation cohérente : ${files.length} fichiers, ${stories.length} user stories (${EPICS_DIR})`);
}
