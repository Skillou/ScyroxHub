import { createCompxDriver } from "../compx/driver.js";
import { ATK_MODELS, COLOR_LABELS } from "../catalog.js";
import { asset } from "../../core/utils/index.js";

/**
 * Souris ATK (Ghost, X1, F1, Y9…) — même protocole que Compx avec quelques
 * différences de firmware. Paramètres repris du pilote open source ClickSync
 * (github.com/Nuitfanee/ClickSync, src/protocols/protocol_api_atk.js).
 *
 * Les modèles ATK au VID 0x3554 (chipset Compx) sont pris en charge par le
 * pilote générique Compx.
 */
export default createCompxDriver({
  id: "atk",
  brand: "ATK",
  description: "Ghost · X1 · F1 · Y9 et autres",
  updateUrl: "https://hub.atk.pro/",
  vendorIds: [0x373b, 0x3710],
  usagePage: 0xff02, // interface « vendeur » qui accepte les commandes
  score: 15,
  wireless: true,
  defaultMaxRate: 8000,

  // DPI : pas de 10 jusqu'à 10 000, pas de 50 au-delà, ×2 après 30 000.
  dpiCodec: "atk",
  dpiMax: 42000,
  dpiStep: 10,
  dpiStages: 6,

  // Hauteur de décollage : code = mm × 10 − 6
  lod: [
    { value: 1, label: "0,7 mm" },
    { value: 4, label: "1 mm" },
    { value: 14, label: "2 mm" },
  ],

  // Bloc 0xA9 : anti-rebond, motion sync, veille (×10 s), correction linéaire, ripple
  toggles: { motionSync: 0xab, angleSnap: 0xaf, ripple: 0xb1 },
  sleep: { addrs: [0xad], unit: 10, values: [30, 60, 120, 300, 600] },

  // Sur ATK, « avant » est à l'index 3 et « arrière » à l'index 4.
  buttons: [
    { role: "left", label: "buttons.slot.left", index: 0 },
    { role: "right", label: "buttons.slot.right", index: 1 },
    { role: "middle", label: "buttons.slot.middle", index: 2 },
    { role: "back", label: "buttons.slot.back", index: 4 },
    { role: "forward", label: "buttons.slot.forward", index: 3 },
  ],

  // Non documentés pour ATK : masqués par prudence.
  profiles: 0,
  factoryReset: false,

  /**
   * Modèles connus : nom, photo (coloris) et boutons propres à chaque souris.
   * `image.hotspots` : position du bouton sur la photo (en % de sa largeur / hauteur).
   * Le modèle est reconnu par le nom USB, ou choisi dans Réglages › Appareil.
   */
  variants: [
    {
      id: "ghost-ultimate",
      name: "ATK Ghost Ultimate",
      match: (hid) => /ghost/i.test(hid.productName ?? ""),
      dpiMax: 42000,
      buttons: [
        { role: "left", label: "buttons.slot.left", index: 0 },
        { role: "right", label: "buttons.slot.right", index: 1 },
        { role: "middle", label: "buttons.slot.middle", index: 2 },
        { role: "forward", label: "buttons.slot.forward", index: 3 },
        { role: "back", label: "buttons.slot.back", index: 4 },
        { role: "dpi", label: "buttons.slot.dpi", index: 5 },
      ],
      image: {
        hotspots: {
          left: { x: 23, y: 16 },
          forward: { x: 3, y: 37 },
          back: { x: 3, y: 54 },
          right: { x: 76, y: 16 },
          middle: { x: 49, y: 19 },
          dpi: { x: 73, y: 61 },
        },
        colors: [{ id: "red", label: COLOR_LABELS.red, src: asset("/devices/atk/ghost-ultimate/red.png") }],
      },
    },
    ...ATK_MODELS,
  ],
});
