/**
 * Registre des pilotes. L'application ne connaît que ce registre :
 * un nouveau pilote enregistré ici devient automatiquement disponible.
 */
const drivers = [];

/** @param {import('./contract.js').DriverDefinition} driver */
export function registerDriver(driver) {
  if (drivers.some((d) => d.id === driver.id)) {
    throw new Error(`Pilote déjà enregistré : ${driver.id}`);
  }
  drivers.push(driver);
}

export function listDrivers({ includeVirtual = false } = {}) {
  return drivers.filter((d) => includeVirtual || !d.virtual);
}

export function getDriver(id) {
  return drivers.find((d) => d.id === id) ?? null;
}

/** Meilleur pilote pour un HIDDevice (score le plus élevé). */
export function findDriver(device) {
  let best = null;
  let bestScore = 0;
  for (const driver of drivers) {
    if (driver.virtual) continue;
    const score = driver.match(device) || 0;
    if (score > bestScore) {
      best = driver;
      bestScore = score;
    }
  }
  return best;
}

/** Parmi plusieurs interfaces HID (une souris en expose souvent 3–4), choisit celle qu'un pilote sait piloter. */
export function pickDevice(devices) {
  let best = null;
  for (const device of devices) {
    const driver = findDriver(device);
    if (!driver) continue;
    const score = driver.match(device);
    if (!best || score > best.score) best = { device, driver, score };
  }
  return best;
}

/** Union des filtres de tous les pilotes matériels. */
export function allFilters() {
  return listDrivers().flatMap((d) => d.filters ?? []);
}
