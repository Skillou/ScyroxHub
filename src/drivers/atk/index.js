import { createCompxDriver } from "../compx/driver.js";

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
   * Modèles connus : nom, visuel et boutons propres à chaque souris.
   * `image.hotspots` : position du bouton sur l'image (en % de sa largeur / hauteur),
   * `side` : côté de la bulle, `cardY` : hauteur de la bulle si elle doit être décalée.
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
        src: "/devices/atk-ghost-ultimate.png",
        width: 236,
        height: 466,
        hotspots: {
          left: { x: 23, y: 16, side: "left", cardY: 12 },
          forward: { x: 3, y: 37, side: "left" },
          back: { x: 3, y: 54, side: "left" },
          right: { x: 76, y: 16, side: "right", cardY: 5 },
          middle: { x: 49, y: 19, side: "right", cardY: 27 },
          dpi: { x: 73, y: 61, side: "right" },
        },
      },
    },
  ],
});
