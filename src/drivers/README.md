# Pilotes de souris

L'interface ne connaît aucune marque. Elle lit les **capacités** déclarées par un pilote
et lui envoie des modifications via `apply(path, value)`. Le contrat complet est
documenté dans [`src/core/device/contract.js`](../core/device/contract.js).

```
src/
├─ core/
│  ├─ hid/HidTransport.js     WebHID brut : open / send / onReport
│  ├─ device/contract.js      Contrat pilote + constantes partagées
│  ├─ device/registry.js      Enregistrement et détection des pilotes
│  ├─ device/store.js         État global (connexion, config, écriture optimiste)
│  ├─ device/actions.js       Catalogue d'actions de boutons (souris, DPI, média, clavier)
│  └─ keyboard/hidKeys.js     Table clavier HID standard
└─ drivers/
   ├─ index.js                ← enregistrer un nouveau pilote ici
   ├─ compx/                  Protocole Compx partagé (Scyrox, ATK, autres VID 0x3554)
   ├─ scyrox/                 Scyrox : VID 0x3554, DPI par pas de 50
   ├─ atk/                    ATK : VID 0x373B / 0x3710, DPI par pas de 10, veille ×10 s
   └─ demo/                   Souris virtuelle (exemple minimal du contrat)
```

## Ajouter une souris qui utilise un protocole déjà supporté

Si la souris utilise le chipset Compx (VID `0x3554`, report `0x08`), il suffit d'un fichier :

```js
// src/drivers/ma-marque/index.js
import { createCompxDriver } from "../compx/driver.js";

export default createCompxDriver({
  id: "ma-marque",
  brand: "Ma Marque",
  description: "Modèle X",
  vendorId: 0x3554,
  productIds: [0xf5f7],      // PID relevés dans chrome://device-log
  dpiMax: 26000,
  profiles: 3,               // ou omis s'il n'y a pas de profils embarqués
  buttons: [                 // ordre = ordre des boutons dans l'EEPROM
    { role: "left", label: "buttons.slot.left" },
    { role: "right", label: "buttons.slot.right" },
    { role: "middle", label: "buttons.slot.middle" },
    { role: "back", label: "buttons.slot.back" },
    { role: "forward", label: "buttons.slot.forward" },
    { role: "dpi", label: "buttons.slot.dpi" },
  ],
});
```

Puis l'ajouter dans `src/drivers/index.js`.

## Ajouter une marque avec un autre protocole (ATK, VXE, Lamzu, Pulsar…)

1. Créer `src/drivers/<marque>/` avec un `protocol.js` (format des paquets, checksum,
   commandes) et un `index.js` qui exporte une `DriverDefinition` :

   ```js
   export default {
     id: "atk",
     brand: "ATK",
     filters: [{ vendorId: 0x0000 }],          // VID réel de la marque
     match: (hid) => (hid.vendorId === 0x0000 && /* bonne interface */ true ? 10 : 0),
     create: (hid) => new AtkSession(hid),
   };
   ```

2. Implémenter la session : `connect()`, `snapshot()`, `apply(path, value)`,
   `action(name)`, `on("update", fn)`, `dispose()`. Le pilote `demo/` est le modèle le plus simple
   et `compx/driver.js` un exemple réel complet.

3. Déclarer uniquement les `capabilities` réellement supportées : les sections et
   réglages absents sont masqués automatiquement dans l'interface.

4. Pour une fonction propre à la marque, ajouter un interrupteur dans `capabilities.toggles`
   avec des libellés `{ fr, en }`. Il apparaît dans *Capteur* sans toucher à l'interface.

### Trouver le protocole d'une souris

- `chrome://device-log` affiche VID / PID et les collections HID.
- Le logiciel web officiel de la marque (s'il existe) : onglet *Sources* des DevTools,
  rechercher `sendReport` / `sendFeatureReport`.
- Wireshark + USBPcap pour capturer les échanges du logiciel officiel.

> Les codes « DPI suivant / DPI + / DPI − / désactivé » du protocole Compx sont à valider
> sur chaque modèle. Une fonction inconnue lue sur la souris est conservée telle quelle.
