# Vision

SkiuMouse remplace les logiciels de configuration de souris par une page web : on branche, on règle,
et les réglages restent dans la souris.

## Problème

Chaque marque impose son propre logiciel, souvent lourd et limité à Windows. Un joueur qui change de
souris recommence tout, sans pouvoir réutiliser ses réglages.

## Pour qui

| Profil | Besoin principal |
| --- | --- |
| Joueur compétitif | Régler finement, mesurer, garder la même visée partout |
| Joueur occasionnel | Changer un réglage en une minute, sans rien casser |
| Passionné de matériel | Une seule app pour toutes ses souris, y compris les marques peu connues |

## Principes

1. **Rien à installer, rien à envoyer** : tout se passe entre le navigateur et la souris.
2. **Aucun changement sans retour possible** : annulation, aperçu, confirmation des actions lourdes.
3. **N'afficher que ce que la souris sait faire**.
4. **Ajouter une marque ne touche pas à l'interface** : c'est un pilote de plus.

## Hors périmètre

- Écrire un firmware : trop risqué, l'outil officiel s'en charge ([ADR-0003](../technical/adr/0003-firmware-par-l-outil-officiel.md)).
- Compte utilisateur et synchronisation par un serveur.
- Navigateurs sans WebHID (Firefox, Safari) et mobiles.
