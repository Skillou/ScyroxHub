# Skillou Hub

Configurateur de souris dans le navigateur (WebHID) : DPI, taux de rapport, capteur,
boutons, batterie, profils. Interface inspirée des Human Interface Guidelines d'Apple,
clair / sombre automatique, FR / EN.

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
| `src/ui/` | Composants de base (groupes, interrupteurs, segmentés, feuilles…) |
| `src/views/` | Accueil, fenêtre appareil, sections (Performances, Capteur, Boutons, Énergie, Général) |
| `src/router/sections.js` | Liste des sections : ajouter une page = ajouter une entrée |
| `src/i18n/` | Traductions FR / EN |

Ajouter une marque (ATK, VXE, Lamzu…) : voir [`src/drivers/README.md`](src/drivers/README.md).
