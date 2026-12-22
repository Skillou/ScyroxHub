# Versions et releases

SkiuMouse suit le [versionnage sémantique](https://semver.org/lang/fr/) : `MAJEUR.MINEUR.CORRECTIF`.

| Changement | Exemple | Version |
| --- | --- | --- |
| Correction sans nouveauté | Un bouton mal aligné | 0.6.0 → 0.6.**1** |
| Nouvelle fonctionnalité | Les macros | 0.6.0 → 0.**7**.0 |
| Rupture : un profil exporté n'est plus lisible, une souris n'est plus prise en charge | | 1.4.0 → **2**.0.0 |

Avant la 1.0.0, une rupture augmente seulement le numéro mineur.

Une version, c'est toujours quatre éléments identiques : `package.json`, la section du
[`CHANGELOG.md`](../../CHANGELOG.md), le tag `vX.Y.Z` et la release GitHub.

## Publier une version

1. Sur `main` à jour, renommer « Non publié » en `X.Y.Z - AAAA-MM-JJ` dans `CHANGELOG.md`
   et remettre une section « Non publié » vide au-dessus.
2. Vérifier que les stories livrées sont « Terminé », mettre à jour la [roadmap](../product/roadmap.md)
   et le [suivi](suivi.md), puis :

   ```sh
   npm run docs
   npm version X.Y.Z --no-git-tag-version
   npm run lint && npm test && npm run docs:check && npm run build
   git commit -am "chore : Version X.Y.Z"
   git tag -a vX.Y.Z -m "SkiuMouse X.Y.Z"
   git push origin main
   git push origin vX.Y.Z
   ```

3. Le workflow **Release** refait les vérifications et crée la release avec les notes du journal.
   Il échoue si le tag et `package.json` ne correspondent pas.

Un tag publié ne se déplace jamais : en cas d'erreur, sortir un correctif.

## Historique

| Version | Commit | Comparaison |
| --- | --- | --- |
| v0.6.0 | Dernière version | [v0.5.0…v0.6.0](https://github.com/Skillou/ScyroxHub/compare/v0.5.0...v0.6.0) |
| v0.5.0 | `ffc33c7` | [v0.4.0…v0.5.0](https://github.com/Skillou/ScyroxHub/compare/v0.4.0...v0.5.0) |
| v0.4.0 | `1a48bf8` | [v0.3.0…v0.4.0](https://github.com/Skillou/ScyroxHub/compare/v0.3.0...v0.4.0) |
| v0.3.0 | `c5426b0` | [v0.2.0…v0.3.0](https://github.com/Skillou/ScyroxHub/compare/v0.2.0...v0.3.0) |
| v0.2.0 | `20c6c3a` | [v0.1.0…v0.2.0](https://github.com/Skillou/ScyroxHub/compare/v0.1.0...v0.2.0) |
| v0.1.0 | `9d4b862` | |

Les versions 0.1.0 à 0.5.0 ont été numérotées après coup, le 22/12/2026 : leur `package.json` indique encore `0.0.0`.
