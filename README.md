# SkiuMouse

Configurateur de souris dans le navigateur (WebHID) : DPI, taux de rapport, capteur,
boutons, batterie, profils. Design SkiuMouse (verre dépoli, palette bleu → violet → rose → orange),
clair / sombre automatique, FR / EN.

Écrans : Vue d'ensemble · Boutons · Performance et DPI · Réglages · Profils.
Les profils peuvent être enregistrés dans le navigateur, exportés en `.skiumouse.json`
et réappliqués sur n'importe quelle souris compatible.

## Démarrer

```sh
npm install
npm run dev          # http://localhost:5173
```

- `http://localhost:5173/?demo` lance directement la souris virtuelle (pas besoin de matériel).
- WebHID nécessite Chrome, Edge ou Opera sur ordinateur, en `https` ou `localhost`.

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

Ajouter une marque (ATK, VXE, Lamzu…) : voir [`src/drivers/README.md`](src/drivers/README.md).
