# Suivi des tâches

Version en préparation : **0.7.0**. Une tâche passe d'une section à l'autre au fil du travail ;
quand la version sort, les tâches terminées sont résumées dans le [journal](../../CHANGELOG.md) puis retirées.

## 🔵 En cours

| ID | Tâche | Story | Points |
| --- | --- | --- | --- |
| T-001 | Activer GitHub Pages dans les paramètres du dépôt, puis vérifier la première publication | US-802 | 1 |

## ⬜ À faire

| ID | Tâche | Story | Points |
| --- | --- | --- | --- |
| T-002 | Connecter la Ghost Ultimate par câble puis par récepteur et relever les noms USB | US-108 | 1 |
| T-003 | Vérifier DPI +, DPI −, « désactivé » et la hauteur de décollage sur la Ghost | US-108 | 2 |
| T-004 | Corriger le pilote ATK selon les relevés et ajouter les tests correspondants | US-108 | 2 |
| T-005 | Encoder et décoder les macros dans le pilote Compx, avec tests | US-303 | 5 |
| T-006 | Confirmer les paramètres du bouton de type 6 sur une vraie souris | US-303 | 2 |
| T-007 | Écran d'enregistrement et d'édition des macros | US-303 | 6 |
| T-008 | Installer Playwright et couvrir les parcours connexion, DPI, boutons et profils | US-806 | 4 |
| T-009 | Lancer ces parcours dans la CI | US-806 | 1 |

## ⛔ Bloqué

| ID | Tâche | Story | Ce qui manque |
| --- | --- | --- | --- |
| T-010 | Ajouter l'action « sniper » | US-304 | Le code d'action : à capturer avec le logiciel officiel |

## Definition of Ready

Une story peut commencer quand son besoin est clair, que ses critères sont vérifiables, qu'elle est
estimée et que rien ne la bloque.

## Definition of Done

- [ ] Critères d'acceptation remplis et cochés dans la fiche
- [ ] Lint, tests, documentation et build réussis dans la CI
- [ ] Logique nouvelle couverte par des tests
- [ ] Vérifié en clair, en sombre et sur un écran étroit
- [ ] Vérifié sur une vraie souris si le protocole change
- [ ] Textes en français et en anglais
- [ ] `CHANGELOG.md` complété et `npm run docs` lancé
