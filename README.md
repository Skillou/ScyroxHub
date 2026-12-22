# SkiuMouse

[![CI](https://github.com/Skillou/ScyroxHub/actions/workflows/ci.yml/badge.svg)](https://github.com/Skillou/ScyroxHub/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/tag/Skillou/ScyroxHub?label=version)](CHANGELOG.md)

Configurateur de souris dans le navigateur (WebHID) : DPI, taux de rapport, capteur,
boutons, batterie, profils. Design SkiuMouse (verre dépoli, palette bleu → violet → rose → orange),
clair / sombre automatique, FR / EN.

Écrans : Vue d'ensemble · Boutons · Performance et DPI · Réglages · Profils.
Les profils peuvent être enregistrés dans le navigateur, exportés en `.skiumouse.json`
et réappliqués sur n'importe quelle souris compatible.

Aussi :

- **Annuler / rétablir** chaque modification (`Ctrl+Z`, `Ctrl+Y`, bouton dans la barre du haut,
  bouton dans le toast). Les écritures groupées (profil, restauration des boutons) s'annulent d'un coup.
- **Raccourcis clavier** : `Alt+1…5` pour changer d'écran, `[` `]` pour le niveau de DPI, `?` pour l'aide.
- **Ta visée en jeu** (Performance et DPI) : cm/360, eDPI, sensibilité à régler sur chaque niveau
  de DPI pour garder la même visée, conversion entre jeux (CS2, Valorant, Apex, Overwatch 2…).
- **Partage par lien** : un profil enregistré se partage en un lien (profil compressé dans l'URL,
  aucun serveur) ; l'ouvrir l'ajoute aux profils « Sur cet ordinateur ».
- **Batterie faible** : alerte sous 15 % et notification système optionnelle (*Réglages › Énergie*).
- **Installable** (PWA) et utilisable hors ligne en production : *Réglages › Application › Installer*.

**Suivi du projet** : [backlog](docs/product/backlog.md) · [tâches](docs/project/suivi.md) ·
[roadmap](docs/product/roadmap.md) · [versions](CHANGELOG.md) · [toute la documentation](docs/README.md)

## Démarrer

```sh
npm install
npm run dev          # http://localhost:5173
```

- `http://localhost:5173/?demo` lance directement la souris virtuelle (pas besoin de matériel).
- WebHID nécessite Chrome, Edge ou Opera sur ordinateur, en `https` ou `localhost`.

## Modèles et photos

`src/drivers/catalog.js` décrit les modèles reconnus (ATK, VXE, Scyrox) : photos vue de dessus
par coloris (`public/devices/`), position des boutons sur la photo. Le modèle est détecté par le
nom USB ou choisi dans **Réglages › Appareil**. Les images appartiennent à leurs fabricants.

## Mise à jour du firmware

Assistant en 3 étapes (Préparer · Mettre à jour · Vérifier). Pour les vraies souris, le flash est
confié à l'outil officiel de la marque (hub.atk.pro, scyrox.net) : SkiuMouse libère la souris,
suit ses redémarrages puis compare les versions avant / après. Le protocole de flash n'est pas
reproduit volontairement, pour ne pas risquer de bloquer une souris. En démo, la mise à jour est simulée.

On choisit d'abord quoi mettre à jour : la souris ou le récepteur 2.4 GHz (en sans-fil), chacun avec
sa version installée, la dernière version connue et une liste de vérifications adaptée. Pour les
Scyrox V8 et V6, la dernière version publiée (`cfg.json` de scyrox.net) et le lien de l'outil Windows
officiel sont dans `src/drivers/catalog.js` : à mettre à jour quand Scyrox publie un nouveau firmware.

## Tests

```sh
npm test                 # tests unitaires
npm run lint             # analyse du code
npm run docs:check       # cohérence de la documentation
```

## Architecture

L'interface est **indépendante de la marque**. Chaque souris est gérée par un *pilote*
qui déclare ses capacités ; les écrans n'affichent que ce qui est supporté.

| Dossier | Rôle |
| --- | --- |
| `src/core/` | Transport WebHID, contrat des pilotes, registre, store, i18n clavier |
| `src/drivers/` | Un dossier par protocole / marque (`compx`, `scyrox`, `demo`) |
| `src/styles/main.css` | Tokens du design (couleurs, verre, halos, rayons) + utilitaires |
| `src/ui/` | Composants de base (segmentés, interrupteurs, stepper, schéma de souris, feuilles…) |
| `src/views/` | Accueil, shell (barre du haut, menu), écrans de configuration |
| `src/router/sections.js` | Liste des sections : ajouter une page = ajouter une entrée |
| `src/i18n/` | Traductions FR / EN |

Schémas et décisions : [docs/technical/architecture.md](docs/technical/architecture.md).

Ajouter une marque (ATK, VXE, Lamzu…) : voir [`src/drivers/README.md`](src/drivers/README.md).
