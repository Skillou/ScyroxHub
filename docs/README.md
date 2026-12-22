# Documentation de SkiuMouse

| Je veux… | Document |
| --- | --- |
| Savoir ce qui reste à faire | [Backlog](product/backlog.md) |
| Suivre le travail en cours | [Suivi des tâches](project/suivi.md) |
| Voir ce que l'app sait faire | [Fonctionnalités](product/features.md) |
| Savoir où va le projet | [Roadmap](product/roadmap.md), [Vision](product/vision.md) |
| Lire l'historique des versions | [Journal des versions](../CHANGELOG.md) |
| Publier une version | [Versions et releases](project/versioning.md) |
| Contribuer | [Guide de contribution](../CONTRIBUTING.md) |
| Comprendre le code | [Architecture](technical/architecture.md), [Protocole Compx](technical/protocole-compx.md) |
| Ajouter une marque de souris | [Pilotes](../src/drivers/README.md) |

## Identifiants

| Préfixe | Sens | Où |
| --- | --- | --- |
| `EP-01` | Epic : un grand thème | [`product/epics/`](product/epics/) |
| `US-101` | User story : un besoin d'utilisateur (le premier chiffre est celui de l'epic) | [`product/epics/`](product/epics/) |
| `F-001` | Fonctionnalité livrée | [`product/features.md`](product/features.md) |
| `T-001` | Tâche concrète à réaliser | [`project/suivi.md`](project/suivi.md) |

## Mettre à jour

Les fiches de `product/epics/` sont la seule source des user stories. Après modification d'une fiche :

```sh
npm run docs         # régénère le backlog et les barres d'avancement
npm run docs:check   # vérifie identifiants, liens et backlog (lancé aussi par la CI)
```
