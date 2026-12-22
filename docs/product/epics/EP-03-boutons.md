# EP-03 · Boutons et macros

**Objectif** : Donner à chaque bouton l'action voulue.

[← Backlog](../backlog.md)

## US-301 · Attribuer une action à un bouton

**Priorité** Must · **Points** 8 · **Statut** Terminé · **Version** 0.2.0

> **En tant que joueur**, je veux attribuer un clic, un raccourci, une touche multimédia ou une fonction DPI, afin d'adapter la souris à mes usages.

Critères d'acceptation :

- [x] Choix du bouton sur la photo ou dans la liste
- [x] Capture d'un raccourci au clavier
- [x] Avertissement avant de perdre le clic gauche

## US-302 · Restaurer les boutons d'origine

**Priorité** Should · **Points** 2 · **Statut** Terminé · **Version** 0.3.0

> **En tant que joueur**, je veux remettre tous les boutons par défaut, afin de repartir d'une base saine.

Critères d'acceptation :

- [x] Une seule action
- [x] Annulable

## US-303 · Enregistrer une macro

**Priorité** Should · **Points** 13 · **Statut** À faire · **Version** 0.7.0

> **En tant que joueur**, je veux enregistrer une suite de touches avec délais sur un bouton, afin d'automatiser une action répétitive.

Critères d'acceptation :

- [x] Format des macros documenté ([protocole Compx](../../technical/protocole-compx.md#macros))
- [ ] Paramètres du bouton de type 6 confirmés sur une vraie souris
- [ ] Encodage et décodage couverts par des tests
- [ ] Enregistrement, relecture et modification
- [ ] Avertissement : certains jeux interdisent les macros

## US-304 · Réduire le DPI tant qu'un bouton est maintenu

**Priorité** Could · **Points** 5 · **Statut** Bloqué · **Version** 0.8.0

> **En tant que joueur**, je veux un bouton « sniper », afin de viser plus précisément ponctuellement.

Critères d'acceptation :

- [ ] Code d'action identifié sur du vrai matériel
- [ ] Valeur de DPI réglable
