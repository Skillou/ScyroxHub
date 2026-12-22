/**
 * Lecture de CHANGELOG.md (format Keep a Changelog). Partagé par l'écran
 * « Nouveautés » de l'app et par scripts/release-notes.mjs.
 */

const HEADING = /^## (\d+\.\d+\.\d+)(?: - (\d{4}-\d{2}-\d{2}))?\s*$/;

/** @returns {{ version: string, date: string|null, body: string }[]} */
export function splitReleases(markdown) {
  const releases = [];
  let current = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("## ")) {
      const m = HEADING.exec(line);
      current = m ? { version: m[1], date: m[2] ?? null, lines: [] } : null;
      if (current) releases.push(current);
    } else current?.lines.push(line);
  }
  return releases.map(({ version, date, lines }) => ({ version, date, body: lines.join("\n").trim() }));
}

/** Retire les références internes « (US-101, F-002) » et le balisage du code. */
const readable = (text) =>
  text
    .replace(/\s*\((?:(?:US|F|BUG)-\d+(?:,\s*|\s+à\s+)?)+\)/g, "")
    .replace(/[`*]/g, "")
    .trim();

/** Versions avec leurs rubriques : [{ version, date, groups: [{ title, items }] }]. */
export function parseChangelog(markdown) {
  return splitReleases(markdown).map(({ version, date, body }) => {
    const groups = [];
    for (const line of body.split("\n")) {
      if (line.startsWith("### ")) groups.push({ title: line.slice(4).trim(), items: [] });
      else if (line.startsWith("- ")) groups.at(-1)?.items.push(readable(line.slice(2)));
    }
    return { version, date, groups };
  });
}
