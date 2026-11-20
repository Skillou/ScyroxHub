import { registerDriver } from "@/core/device/registry.js";
import scyrox from "./scyrox/index.js";
import atk from "./atk/index.js";
import compxGeneric from "./compx/generic.js";
import demo from "./demo/index.js";

/**
 * Point d'enregistrement unique des pilotes.
 * Pour ajouter une marque : créer `src/drivers/<marque>/index.js` puis l'ajouter ici.
 * Voir src/drivers/README.md.
 */
[scyrox, atk, compxGeneric, demo].forEach(registerDriver);
