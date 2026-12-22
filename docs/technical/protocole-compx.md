# Protocole Compx

Commun aux souris Scyrox et ATK. Le code de référence est
[`protocol.js`](../../src/drivers/compx/protocol.js) et [`driver.js`](../../src/drivers/compx/driver.js).

## Paquet

Report `0x08`, 16 octets : `[commande, état, adresse haute, adresse basse, longueur, 10 octets de données, contrôle]`.

- Contrôle : `(0x55 − somme des 15 premiers octets − 0x08) & 0xFF`.
- Dans la mémoire, une valeur simple est suivie de `0x55 − valeur`.

## Mémoire

| Adresse | Contenu |
| --- | --- |
| `0x00` | Taux de rapport |
| `0x02`, `0x04` | Nombre de niveaux de DPI, niveau actif |
| `0x0A` | Hauteur de décollage |
| `0x0C` + 4 × i | Valeurs de DPI |
| `0x2C` + 4 × i | Couleurs des niveaux |
| `0x60` + 4 × i | Boutons |
| `0xA9` | Anti-rebond |
| `0xAB`, `0xAF`, `0xB1`, `0xB5` | Synchronisation du mouvement, ligne droite, ondulations, haute performance |
| `0xAD`, `0xB7` | Veille (unité variable selon la marque) |
| `0x100` + 0x20 × i | Raccourcis clavier |
| `0x300` + 0x180 × i | Macros |

## Macros

Relevé dans la version 0.1.0 de l'app (`HIDHandle.js`, commit `9d4b862`), pour Scyrox. **Pas encore
implémenté dans les pilotes actuels, ni vérifié sur ATK.** Un bouton est lié à une macro quand son type vaut `6` ;
la macro utilisée porte le numéro du bouton. Le sens de ses deux paramètres reste à confirmer (T-006).

Chaque macro occupe `0x180` octets :

| Décalage | Taille | Contenu |
| --- | --- | --- |
| `0x00` | 1 | Longueur du nom, de 1 à 30 |
| `0x01` | 30 | Nom, un octet par caractère |
| `0x1F` | 1 | Nombre d'événements, de 2 à 70 |
| `0x20` + 5 × n | 5 | Événement |
| après le dernier événement | 1 | Contrôle, calculé depuis `0x1F` |

Un événement :

| Octet | Contenu |
| --- | --- |
| 0 | Bits 7-6 : `2` appui, `1` relâchement. Bits 3-0 : type |
| 1, 2 | Valeur, octet faible d'abord |
| 3, 4 | Délai, octet **fort** d'abord |
