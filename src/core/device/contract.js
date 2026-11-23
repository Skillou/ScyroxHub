/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONTRAT DES PILOTES
 * ─────────────────────────────────────────────────────────────────────────────
 *  L'interface ne connaît AUCUNE marque. Elle affiche uniquement ce que le
 *  pilote déclare dans `capabilities`, et modifie la config via `apply(path)`.
 *  Ajouter une souris (ATK, VXE, Lamzu, Pulsar…) = écrire un pilote qui
 *  respecte ce contrat, puis l'enregistrer dans `src/drivers/index.js`.
 *
 * @typedef {Object} DriverDefinition
 * @property {string} id                     Identifiant unique ("scyrox", "atk"…)
 * @property {string} brand                  Nom de la marque affiché
 * @property {string} [description]
 * @property {boolean} [virtual]             Pilote sans matériel (démo)
 * @property {HIDDeviceFilter[]} filters     Filtres passés à navigator.hid.requestDevice
 * @property {(device: HIDDevice) => number} match  Score > 0 si le pilote gère ce périphérique
 * @property {(device?: HIDDevice) => DriverSession} create
 *
 * @typedef {Object} DriverSession
 * @property {() => Promise<void>} connect   Ouvre + handshake. Peut se terminer « hors ligne » (souris sans fil en veille).
 * @property {() => Snapshot} snapshot
 * @property {(path: string, value: any) => Promise<void>} apply  Écrit un réglage (voir chemins ci-dessous)
 * @property {(name: string, ...args: any[]) => Promise<void>} [action]  "factoryReset", "refresh"…
 * @property {(event: "update", fn: (s: Snapshot) => void) => () => void} on
 * @property {() => Promise<void>} dispose
 *
 * @typedef {Object} Snapshot
 * @property {DeviceInfo} info
 * @property {Capabilities} capabilities
 * @property {DeviceConfig|null} config      null tant que la souris n'est pas joignable
 * @property {{ online: boolean, battery: { level: number, charging: boolean } | null }} status
 *
 * @typedef {Object} DeviceInfo
 * @property {string} name
 * @property {string} brand
 * @property {boolean} wired
 * @property {{ device?: string|null, dongle?: string|null }} firmware
 * @property {number} [vendorId]
 * @property {number} [productId]
 * @property {boolean} [virtual]
 *
 * @typedef {Object} Capabilities           Toute clé absente / null = fonctionnalité masquée
 * @property {{ count: number }} [profiles]
 * @property {{ min: number, max: number, step: number, maxStages: number, colors: boolean }} [dpi]
 * @property {number[]} [pollingRates]
 * @property {{ value: number, label: string }[]} [lod]
 * @property {{ min: number, max: number, step: number }} [debounce]
 * @property {{ key: string, label: LabelLike, hint?: LabelLike }[]} [toggles]
 * @property {{ values: number[] }} [sleep]   durées en secondes
 * @property {boolean} [longRange]
 * @property {{ slots: ButtonSlot[], actions: string[], media: number[], maxKeys: number }} [buttons]
 * @property {boolean} [battery]
 * @property {boolean} [factoryReset]
 * @property {{ mode: "external"|"simulated", url?: string, site?: string, targets: FirmwareTarget[] }} [firmwareUpdate]
 *   "external" : l'app libère la souris et guide l'utilisateur dans l'outil officiel.
 *   "simulated" : mise à jour simulée par la session via action("firmwareUpdate", { target, progress }).
 *
 * @typedef {{ id: "device"|"dongle", kind?: "web"|"download", url?: string, site?: string, latest?: string|null }} FirmwareTarget
 *   Ce qui peut être mis à jour (souris, récepteur). `latest` : dernière version publiée connue.
 *
 * @typedef {{ role: string, label: LabelLike }} ButtonSlot
 *   role ∈ left | right | middle | back | forward | dpi | extra — sert au dessin de la souris
 *
 * @typedef {string | Record<string,string>} LabelLike
 *   Clé i18n ("toggles.motionSync") ou libellés { fr, en } fournis par le pilote.
 *
 * @typedef {Object} DeviceConfig
 * @property {number} [profile]
 * @property {number} [pollingRate]
 * @property {{ count: number, active: number, stages: { value: number, color: string }[] }} [dpi]
 * @property {number} [lod]
 * @property {number} [debounce]
 * @property {number} [sleep]
 * @property {boolean} [longRange]
 * @property {Record<string, boolean>} [toggles]
 * @property {ButtonAction[]} [buttons]
 *
 * @typedef {{ id: string, codes?: string[], usage?: number, bytes?: number[] }} ButtonAction
 *   id ∈ ACTION_IDS · "key" → codes (KeyboardEvent.code) · "media" → usage HID consumer · "raw" → octets inconnus conservés
 *
 *  Chemins acceptés par `apply()` :
 *    profile · pollingRate · dpi.count · dpi.active · dpi.stages.N.value · dpi.stages.N.color
 *    lod · debounce · sleep · longRange · toggles.<key> · buttons.N
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const ALL_POLLING_RATES = [125, 250, 500, 1000, 2000, 4000, 8000];

/** Options standards réutilisables par les pilotes. */
export const STANDARD_TOGGLES = {
  motionSync: { key: "motionSync", label: "toggles.motionSync", hint: "toggles.motionSyncHint" },
  angleSnap: { key: "angleSnap", label: "toggles.angleSnap", hint: "toggles.angleSnapHint" },
  ripple: { key: "ripple", label: "toggles.ripple", hint: "toggles.rippleHint" },
  highPerformance: { key: "highPerformance", label: "toggles.highPerformance", hint: "toggles.highPerformanceHint" },
};

export const STANDARD_BUTTON_SLOTS = [
  { role: "left", label: "buttons.slot.left" },
  { role: "right", label: "buttons.slot.right" },
  { role: "middle", label: "buttons.slot.middle" },
  { role: "back", label: "buttons.slot.back" },
  { role: "forward", label: "buttons.slot.forward" },
];
