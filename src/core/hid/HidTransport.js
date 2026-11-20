/**
 * Enveloppe minimale autour d'un HIDDevice (WebHID).
 * Aucun protocole ici : uniquement ouvrir / fermer / envoyer / écouter.
 * Chaque pilote construit son propre protocole par-dessus.
 */
export class HidTransport {
  /** @param {HIDDevice} device */
  constructor(device) {
    this.device = device;
    this.listeners = new Set();
    this.handleInput = (event) => {
      const { data } = event;
      const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      for (const fn of this.listeners) fn(event.reportId, bytes);
    };
  }

  get opened() {
    return this.device.opened;
  }

  async open() {
    if (!this.device.opened) await this.device.open();
    this.device.addEventListener("inputreport", this.handleInput);
  }

  async close() {
    this.device.removeEventListener("inputreport", this.handleInput);
    this.listeners.clear();
    if (this.device.opened) await this.device.close();
  }

  /** @returns {() => void} fonction de désinscription */
  onReport(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  send(reportId, data) {
    return this.device.sendReport(reportId, data);
  }

  sendFeature(reportId, data) {
    return this.device.sendFeatureReport(reportId, data);
  }

  receiveFeature(reportId) {
    return this.device.receiveFeatureReport(reportId);
  }
}

export const isWebHidSupported =
  typeof navigator !== "undefined" && "hid" in navigator;

/** Vrai si l'une des collections du périphérique expose ce report de sortie. */
export function hasOutputReport(device, reportId) {
  return device.collections?.some((c) =>
    c.outputReports?.some((r) => r.reportId === reportId)
  );
}
