# ADR-0003 · Firmware confié à l'outil officiel

**Statut** : acceptée (0.4.0)

**Contexte.** Un firmware mal écrit peut rendre une souris inutilisable.

**Décision.** SkiuMouse prépare la mise à jour, libère la souris, ouvre l'outil de la marque puis
compare les versions. Il n'écrit jamais de firmware.

**Conséquences.**

- Aucun risque de bloquer une souris par notre faute.
- L'utilisateur passe par une étape hors de l'app.
- Les dernières versions connues sont tenues à jour à la main dans [`catalog.js`](../../../src/drivers/catalog.js).
