# Journal des versions

Toutes les évolutions notables de SkiuMouse sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte
le [versionnage sémantique](https://semver.org/lang/fr/) (voir [docs/project/versioning.md](docs/project/versioning.md)).
Chaque version correspond à un tag Git `vX.Y.Z` et à une [*release* GitHub](https://github.com/Skillou/ScyroxHub/releases),
dont la description est extraite de ce fichier.
Les identifiants entre parenthèses renvoient au [backlog](docs/product/backlog.md) (US-xxx) et au
[catalogue des fonctionnalités](docs/product/features.md) (F-xxx).

## Non publié

## 0.6.0 - 2026-12-22

### Ajouté
- Écran « Nouveautés » et numéro de version dans *Réglages › Application* (US-704, F-023).
- Liste des réglages qui vont changer, avec leur valeur avant et après, avant d'appliquer un profil (US-407, F-024).
- Renommage des profils enregistrés (US-406, F-010).
- Sous Firefox et Safari, bouton pour copier l'adresse et l'ouvrir dans Chrome ou Edge (US-107).
- GitHub Actions : vérifications à chaque pull request, publication sur GitHub Pages, releases créées depuis les tags (US-801, US-802, US-803).
- ESLint, avec `npm run lint` (US-804).
- Documentation projet dans `docs/` : vision, backlog, user stories, roadmap, suivi des tâches, décisions d'architecture (US-805).
- Modèles d'issues et de pull request.

### Modifié
- L'app peut être publiée dans un sous-dossier, par exemple sur GitHub Pages.
- Dépendances de développement mises à jour pour corriger des failles connues.

### Corrigé
- Les boutons d'un profil enregistré débordaient de sa carte.

## 0.5.0 - 2026-12-11

### Ajouté
- Annuler / rétablir chaque modification (`Ctrl+Z`, `Ctrl+Y`, bouton et toast) ; les écritures groupées s'annulent d'un coup (US-205, F-016).
- Raccourcis clavier : `Alt+1…5` pour les écrans, `[` `]` pour le niveau de DPI, `?` pour l'aide (US-206, F-017).
- Calculateur « Ta visée en jeu » : cm/360, eDPI, sensibilité par niveau de DPI, conversion entre jeux (US-501, US-502, F-018).
- Application installable (PWA) et utilisable hors ligne (US-702, F-019).
- Rapport de diagnostic copiable quand une souris n'est pas reconnue (US-106, F-020).
- Partage d'un profil par lien, sans serveur (US-404, F-021).
- Alerte de batterie faible et notification système optionnelle (US-604, F-022).

### Modifié
- Le paquet npm s'appelle désormais `skiumouse`.

## 0.4.0 - 2026-11-23

### Ajouté
- Mesure en direct du taux de rapport réel et testeur de clics (rebonds, double-clics) (US-503, F-012, F-013).
- Retour « Enregistré » dans la barre du haut après chaque écriture.
- Photos des souris ATK et Scyrox par coloris, choix du modèle et de la finition affichés (US-603, F-014).
- Assistant de mise à jour du firmware en trois étapes, pour la souris et pour le récepteur, avec les dernières versions connues (US-601, US-602, F-015).

### Testé
- Encodages du protocole Compx et application des profils (tests unitaires).

## 0.3.0 - 2026-11-21

### Ajouté
- Profils « sur cet ordinateur » : enregistrement, export / import `.skiumouse.json`, application sur toute souris compatible (US-402, US-403, F-010).
- Écriture groupée des réglages.
- Nouvelle identité visuelle SkiuMouse : verre dépoli, palette bleu → violet → rose → orange.
- Écrans Vue d'ensemble et Profils, restauration des boutons d'origine (US-302, F-009).

### Modifié
- README réécrit pour SkiuMouse.

## 0.2.0 - 2026-11-20

### Ajouté
- Architecture à pilotes : l'interface ne dépend plus d'une marque, chaque pilote déclare ses capacités (F-001).
- Prise en charge des souris ATK (Ghost, X1, F1, Y9…) en plus de Scyrox, via le protocole Compx partagé (US-101, F-002).
- Reconnexion automatique, détection du modèle et souris de démonstration (US-102, US-105, F-003, F-004).
- Écrans de réglage des boutons, du DPI, du capteur et de l'énergie (F-005, F-006, F-007, F-008).
- Interface en français et en anglais, thème clair, sombre ou automatique (US-701, F-011).

### Modifié
- Refonte complète de l'interface ; Element Plus retiré.

## 0.1.0 - 2025-10-30

### Ajouté
- Première version « Scyrox Hub » : connexion WebHID à une souris Scyrox, réglage du DPI, du taux de rapport et de l'anti-rebond.
- Page d'accueil.

### Corrigé
- Affichage du taux de rapport.

