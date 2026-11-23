import { createCompxDriver } from "../compx/driver.js";
import { SCYROX_MODELS } from "../catalog.js";

/** Souris Scyrox (V8 et dérivés) — chipset Compx, VID 0x3554. */
export default createCompxDriver({
  id: "scyrox",
  brand: "Scyrox",
  description: "V8 · V6 · dongles 1K / 4K / 8K",
  vendorId: 0x3554,
  productIds: [0xf5f7, 0xf5f4, 0xf5f6],
  dpiMax: 30000,
  profiles: 3,
  score: 20,
  productName: (hid) => hid.productName || "Scyrox",
  updateUrl: "https://www.scyrox.net/",
  variants: SCYROX_MODELS,
});
