/**
 * node scripts/release-notes.mjs 0.6.0   notes de cette version, extraites de CHANGELOG.md
 * node scripts/release-notes.mjs --list  versions du journal, de la plus ancienne à la plus récente
 */
import { splitReleases } from "../src/core/changelog.js";
import { read } from "./stories.mjs";

const releases = splitReleases(read("CHANGELOG.md"));
const arg = process.argv[2]?.replace(/^v/, "");

if (arg === "--list") {
  console.log(releases.map((r) => r.version).reverse().join("\n"));
} else {
  const release = releases.find((r) => r.version === arg);
  if (!release?.body) {
    console.error(`Aucune note pour la version « ${arg ?? ""} » dans CHANGELOG.md`);
    process.exit(1);
  }
  console.log(release.body);
}
