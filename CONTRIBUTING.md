# Contribuer

```sh
npm install
npm run dev     # http://localhost:5173/?demo pour la souris virtuelle
```

## Déroulement

1. Choisir une story dans le [backlog](docs/product/backlog.md) et passer sa fiche à « En cours ».
2. Créer une branche depuis `main` : `feat/US-303-macros`, `fix/carte-profil`, `docs/roadmap`.
3. Compléter `CHANGELOG.md` sous « Non publié ».
4. Ouvrir une pull request vers `main`. La CI doit réussir.

La [Definition of Done](docs/project/suivi.md#definition-of-done) dit quand une story est terminée.

## Commits

`type : Description en français`, au présent. Exemple : `feat : Renommage des profils (US-406)`.

| Type | Usage |
| --- | --- |
| `feat` | Fonctionnalité |
| `fix` | Correction |
| `docs` | Documentation |
| `test` | Tests |
| `refactor` | Code réorganisé, comportement identique |
| `chore` | Outils, dépendances, versions |

## Vérifier avant de pousser

```sh
npm run lint
npm test
npm run docs:check
npm run build
```
