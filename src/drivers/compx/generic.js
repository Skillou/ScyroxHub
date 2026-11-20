import { createCompxDriver } from "./driver.js";

/**
 * Filet de sécurité : toute souris au VID 0x3554 exposant le report 0x08
 * est tentée avec le protocole Compx (score faible → un pilote de marque
 * plus précis passe toujours devant).
 */
export default createCompxDriver({
  id: "compx-generic",
  brand: "Compx",
  description: "Autres souris à chipset Compx",
  vendorId: 0x3554,
  score: 1,
});
