# EP-01 · Connexion et détection

**Objectif** : Brancher une souris et la configurer sans rien installer.

[← Backlog](../backlog.md)

## US-101 · Connecter une souris Scyrox ou ATK

**Priorité** Must · **Points** 13 · **Statut** Terminé · **Version** 0.2.0

> **En tant que joueur**, je veux connecter ma souris ou son récepteur depuis le navigateur, afin de la régler sans installer de logiciel.

Critères d'acceptation :

- [x] Le sélecteur ne propose que les souris prises en charge
- [x] Un pilote est choisi automatiquement selon le VID, le PID et l'usage page
- [x] Un refus d'accès affiche un message compréhensible

## US-102 · Retrouver ma souris automatiquement

**Priorité** Must · **Points** 3 · **Statut** Terminé · **Version** 0.2.0

> **En tant que joueur**, je veux que l'app se reconnecte à une souris déjà autorisée, afin de ne pas la choisir à chaque visite.

Critères d'acceptation :

- [x] Reconnexion au chargement de la page
- [x] Reconnexion quand la souris est rebranchée
- [x] Retour à l'écran demandé après reconnexion

## US-103 · Afficher tous les périphériques

**Priorité** Should · **Points** 1 · **Statut** Terminé · **Version** 0.2.0

> **En tant que joueur**, je veux élargir la liste à tous les périphériques HID, afin de choisir une souris que l'app n'a pas proposée.

Critères d'acceptation :

- [x] Lien visible sous le bouton de connexion

## US-104 · Comprendre que ma souris est en veille

**Priorité** Must · **Points** 2 · **Statut** Terminé · **Version** 0.2.0

> **En tant que joueur**, je veux qu'on m'invite à bouger la souris quand elle dort, afin de ne pas croire à une panne.

Critères d'acceptation :

- [x] Écran dédié au lieu d'une erreur
- [x] La configuration s'affiche dès le réveil

## US-105 · Essayer sans souris

**Priorité** Should · **Points** 3 · **Statut** Terminé · **Version** 0.2.0

> **En tant que visiteur**, je veux explorer l'app avec une souris virtuelle, afin de me faire un avis avant d'acheter ou de brancher.

Critères d'acceptation :

- [x] Bouton « Essayer la démo »
- [x] Le mode démo est signalé en permanence

## US-106 · Signaler une souris non reconnue

**Priorité** Should · **Points** 2 · **Statut** Terminé · **Version** 0.5.0

> **En tant que joueur**, je veux copier un rapport technique, afin de demander la prise en charge de mon modèle.

Critères d'acceptation :

- [x] Le rapport contient le nom USB, le VID:PID, les interfaces HID et le navigateur
- [x] Aucune donnée personnelle
- [x] Un modèle d'issue GitHub accueille ce rapport

## US-107 · Être guidé sur un navigateur incompatible

**Priorité** Could · **Points** 1 · **Statut** Terminé · **Version** 0.6.0

> **En tant que visiteur sous Firefox ou Safari**, je veux savoir quel navigateur utiliser et copier l'adresse, afin de reprendre dans Chrome ou Edge.

Critères d'acceptation :

- [x] Message explicite
- [x] Bouton « Copier l'adresse »

## US-108 · Valider la prise en charge sur une vraie ATK Ghost Ultimate

**Priorité** Must · **Points** 5 · **Statut** À faire · **Version** 0.7.0

> **En tant que joueur**, je veux que chaque réglage écrit soit bien celui appliqué par ma souris, afin de faire confiance à l'app.

Critères d'acceptation :

- [ ] Connexion par câble et par récepteur
- [ ] Nom USB du récepteur relevé pour la détection du modèle
- [ ] Codes DPI +, DPI − et désactivé vérifiés
- [ ] Encodage de la hauteur de décollage vérifié
