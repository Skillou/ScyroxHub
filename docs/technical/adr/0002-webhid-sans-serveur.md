# ADR-0002 · WebHID, sans serveur

**Statut** : acceptée (0.1.0)

**Contexte.** L'app doit parler à la souris sans rien faire installer.

**Décision.** Utiliser WebHID. Les profils restent dans le navigateur, et le partage passe par
l'adresse du lien.

**Conséquences.**

- Hébergement statique, aucune donnée personnelle à protéger.
- Fonctionne sous Chrome, Edge et Opera sur ordinateur, pas sous Firefox ni Safari.
- L'adresse doit être en `https` ou `localhost`.
- Vider les données du navigateur efface les profils non exportés.
