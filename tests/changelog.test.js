import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseChangelog } from "@/core/changelog.js";

const sample = `# Journal
## Non publié
- à venir
## 1.1.0 - 2026-01-02
### Ajouté
- Chose utile \`X\` (US-101, F-002).
- Cinq écrans (F-005 à F-009).
### Corrigé
- Un bug
## 1.0.0 - 2026-01-01
### Ajouté
- Début
`;

describe("journal des versions", () => {
  it("découpe les versions et leurs rubriques", () => {
    const [first, second] = parseChangelog(sample);
    expect(first).toEqual({
      version: "1.1.0",
      date: "2026-01-02",
      groups: [
        { title: "Ajouté", items: ["Chose utile X.", "Cinq écrans."] },
        { title: "Corrigé", items: ["Un bug"] },
      ],
    });
    expect(second.version).toBe("1.0.0");
  });

  it("accepte les fins de ligne Windows", () => {
    expect(parseChangelog(sample.replace(/\n/g, "\r\n"))).toEqual(parseChangelog(sample));
  });

  it("le vrai journal commence par la version de package.json", () => {
    const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    expect(parseChangelog(read("CHANGELOG.md"))[0].version).toBe(JSON.parse(read("package.json")).version);
  });
});
