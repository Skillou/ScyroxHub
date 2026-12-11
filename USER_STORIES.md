# User stories SkiuMouse

Backlog produit. Les stories viennent de ce qu'offrent les logiciels de marque (ATK HUB, Razer Synapse,
Logitech G HUB, Scyrox Hub) et des besoins des joueurs. Les priorités vont de P1 (essentiel) à P3 (bonus).

Légende : ✅ fait · 🟡 partiel · ⬜ à faire

## Connexion et confiance

| | Story | Prio |
|---|---|---|
| ✅ | En tant que joueur, je branche ma souris (ou son récepteur) et je la configure sans rien installer. | P1 |
| ✅ | Je veux que l'app retrouve ma souris toute seule quand je reviens sur la page. | P1 |
| ✅ | Si ma souris n'apparaît pas, je veux pouvoir afficher tous les périphériques. | P1 |
| ✅ | Si ma souris est en veille, je veux qu'on me dise de la bouger au lieu d'afficher une erreur. | P1 |
| ✅ | Je veux essayer l'app sans souris (mode démo). | P2 |
| ✅ | Si aucun pilote ne reconnaît ma souris, je veux copier un rapport (VID:PID, interfaces HID, navigateur) pour demander sa prise en charge. | P2 |
| ⬜ | Sur Firefox ou Safari, je veux un lien direct pour ouvrir la page dans Chrome ou Edge. | P3 |

## Réglages

| | Story | Prio |
|---|---|---|
| ✅ | Je règle mes niveaux de DPI, leur nombre et la couleur du voyant. | P1 |
| ✅ | Je choisis le taux de rapport et je vois l'impact sur la batterie. | P1 |
| ✅ | Je règle la veille, l'anti-rebond, la hauteur de décollage, Motion Sync, etc. | P1 |
| ✅ | J'attribue à chaque bouton un clic, un raccourci clavier, une touche multimédia ou une fonction DPI. | P1 |
| ✅ | Si je me trompe, je veux annuler la dernière modification (`Ctrl+Z`) et pouvoir la rétablir. | P1 |
| ✅ | Je veux changer d'écran et de niveau de DPI au clavier, et retrouver la liste des raccourcis (`?`). | P2 |
| ⬜ | Je veux enregistrer des macros (suite de touches avec délais) sur un bouton. *(Bloqué : adresses de macros Compx à identifier sur du vrai matériel.)* | P2 |
| ⬜ | Je veux un mode « sniper » : DPI réduit tant que je maintiens un bouton. *(Bloqué : code d'action à identifier.)* | P3 |

## Jeu

| | Story | Prio |
|---|---|---|
| ✅ | Quand je change de DPI, je veux savoir quelle sensibilité mettre en jeu pour garder la même visée. | P1 |
| ✅ | Je veux connaître mon cm/360 et mon eDPI, et convertir ma sensibilité d'un jeu à l'autre. | P2 |
| ✅ | Je veux tester mes clics (double-clic involontaire) et mesurer le taux de rapport réel. | P2 |
| ⬜ | Je veux un profil par jeu, activé en un clic depuis une liste de jeux. | P3 |

## Profils et partage

| | Story | Prio |
|---|---|---|
| ✅ | Je bascule entre les profils stockés dans la souris. | P1 |
| ✅ | J'enregistre mes réglages sur l'ordinateur, je les exporte en fichier et je les importe ailleurs. | P1 |
| ✅ | Appliquer un profil complet s'annule en une seule fois. | P2 |
| ✅ | **Je veux partager mes réglages par un lien (profil compressé dans l'URL, sans serveur).** | P3 |

## Application

| | Story | Prio |
|---|---|---|
| ✅ | Thème clair, sombre ou automatique ; français ou anglais. | P1 |
| ✅ | Mise à jour du firmware guidée vers l'outil officiel. | P2 |
| ✅ | Je veux installer SkiuMouse comme une vraie application et l'ouvrir même sans Internet. | P2 |
| ✅ | Alerte dans la barre du haut quand la batterie passe sous 20 %. | P2 |
| ✅ | **Alerte quand la batterie passe sous 15 %, et notification système (optionnelle) si l'onglet est en arrière-plan.** | P3 |

En gras : stories livrées lors de la dernière itération.

## Prochaines étapes recommandées

1. Valider sur du vrai matériel (ATK Ghost Ultimate + récepteur) : codes des boutons DPI+/DPI−/désactivé,
   encodage de la hauteur de décollage ATK, nom USB du récepteur pour la détection automatique du modèle.
2. Macros, une fois le format identifié en capturant les échanges d'ATK HUB (onglet WebHID de `chrome://device-log`).
