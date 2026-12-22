# EP-08 · Qualité et industrialisation

**Objectif** : Livrer souvent, sans régression.

[← Backlog](../backlog.md)

## US-801 · Vérifier chaque modification

**Priorité** Must · **Points** 3 · **Statut** Terminé · **Version** 0.6.0

> **En tant que mainteneur**, je veux que lint, tests, documentation et build tournent à chaque pull request, afin de ne pas intégrer de régression.

Critères d'acceptation :

- [x] Workflow GitHub Actions « CI »
- [x] Couverture affichée dans les journaux

## US-802 · Publier l'app en ligne

**Priorité** Should · **Points** 3 · **Statut** En cours · **Version** 0.6.0

> **En tant que mainteneur**, je veux que `main` soit publiée sur GitHub Pages, afin que chacun utilise l'app sans l'installer.

Critères d'acceptation :

- [x] Workflow « Pages »
- [x] L'app fonctionne dans un sous-dossier
- [ ] Pages activé dans les paramètres du dépôt
- [ ] Première publication vérifiée

## US-803 · Publier une release depuis un tag

**Priorité** Should · **Points** 3 · **Statut** Terminé · **Version** 0.6.0

> **En tant que mainteneur**, je veux qu'un tag crée la release avec ses notes, afin de ne rien recopier à la main.

Critères d'acceptation :

- [x] Notes extraites du CHANGELOG
- [x] Échec si le tag et package.json divergent

## US-804 · Garder un code homogène

**Priorité** Should · **Points** 2 · **Statut** Terminé · **Version** 0.6.0

> **En tant que mainteneur**, je veux une analyse statique du code, afin de repérer les erreurs tôt.

Critères d'acceptation :

- [x] ESLint sans erreur

## US-805 · Suivre le projet depuis le dépôt

**Priorité** Should · **Points** 5 · **Statut** Terminé · **Version** 0.6.0

> **En tant que mainteneur**, je veux un backlog, une roadmap et un suivi versionnés, afin de savoir où en est le projet.

Critères d'acceptation :

- [x] Backlog généré depuis les fiches
- [x] Création des issues GitHub depuis le backlog

## US-806 · Tester les parcours dans un navigateur

**Priorité** Should · **Points** 5 · **Statut** À faire · **Version** 0.7.0

> **En tant que mainteneur**, je veux des tests de bout en bout sur la souris de démo, afin de détecter les régressions d'interface.

Critères d'acceptation :

- [ ] Parcours connexion, DPI, boutons et profils
- [ ] Exécution dans la CI
