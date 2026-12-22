# ADR-0001 · Des pilotes et des capacités

**Statut** : acceptée (0.2.0)

**Contexte.** La première version était écrite pour Scyrox. Ajouter ATK aurait multiplié les conditions
par marque dans les écrans.

**Décision.** Chaque pilote déclare ses capacités et respecte un [contrat](../../../src/core/device/contract.js) unique.
Les écrans n'affichent que ces capacités.

**Conséquences.**

- Une nouvelle marque au protocole connu demande un seul fichier.
- La souris de démonstration est un pilote comme un autre, donc toute l'interface se teste sans matériel.
- Un réglage propre à une marque doit d'abord entrer dans le contrat.
