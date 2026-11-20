import { createEmitter } from "@/core/utils/index.js";

/**
 * Protocole « Compx » (chipset utilisé notamment par Scyrox).
 * Paquets de 16 octets sur le report 0x08 :
 *   [0] commande  [1] statut  [2..3] adresse  [4] longueur  [5..14] données  [15] checksum
 * checksum = (0x55 - somme(octets 0..14) - reportId) & 0xFF
 */
export const CMD = {
  ENCRYPTION: 0x01,
  PC_STATE: 0x02,
  ONLINE: 0x03,
  BATTERY: 0x04,
  PAIR: 0x05,
  PAIR_STATE: 0x06,
  WRITE_FLASH: 0x07,
  READ_FLASH: 0x08,
  FACTORY_RESET: 0x09,
  STATUS_CHANGED: 0x0a,
  GET_PROFILE: 0x0e,
  SET_PROFILE: 0x0f,
  VERSION: 0x12,
  SET_LONG_RANGE: 0x16,
  GET_LONG_RANGE: 0x17,
  DONGLE_VERSION: 0x1d,
};

/** Octet de contrôle utilisé dans les blocs de données EEPROM. */
export const crc = (bytes) => (0x55 - bytes.reduce((s, b) => s + b, 0)) & 0xff;
export const withCrc = (bytes) => [...bytes, crc(bytes)];

export class ProtocolError extends Error {}

export class CompxProtocol {
  constructor(transport, { reportId = 0x08, timeout = 300, retries = 3 } = {}) {
    this.transport = transport;
    this.reportId = reportId;
    this.timeout = timeout;
    this.retries = retries;
    this.events = createEmitter();
    this.queue = Promise.resolve();
    this.pending = null;
    this.off = transport.onReport((id, data) => this.onReport(id, data));
  }

  on(type, fn) {
    return this.events.on(type, fn);
  }

  dispose() {
    this.off?.();
    this.events.clear();
    this.pending?.resolve(null);
    this.pending = null;
  }

  onReport(id, data) {
    if (id !== this.reportId) return;
    const p = this.pending;
    if (p && p.match(data)) {
      this.pending = null;
      p.resolve(data.slice());
      return;
    }
    // Notification spontanée de la souris (bouton DPI pressé, profil changé…)
    if (data[0] === CMD.STATUS_CHANGED) this.events.emit("status-changed", data[5]);
  }

  packet(cmd, { addr = 0, payload = [], len = payload.length } = {}) {
    const p = new Uint8Array(16);
    p[0] = cmd;
    p[2] = (addr >> 8) & 0xff;
    p[3] = addr & 0xff;
    p[4] = len;
    payload.slice(0, 10).forEach((b, i) => (p[5 + i] = b & 0xff));
    let sum = 0;
    for (let i = 0; i < 15; i++) sum += p[i];
    p[15] = (0x55 - sum - this.reportId) & 0xff;
    return p;
  }

  /** Toutes les requêtes sont sérialisées : une seule en vol à la fois. */
  enqueue(task) {
    const run = this.queue.then(task, task);
    this.queue = run.catch(() => {});
    return run;
  }

  exchange(packet, match, timeout = this.timeout) {
    return this.enqueue(async () => {
      for (let attempt = 0; attempt < this.retries; attempt++) {
        const response = await new Promise((resolve, reject) => {
          const done = (data) => {
            clearTimeout(timer);
            resolve(data);
          };
          const timer = setTimeout(() => {
            if (this.pending?.resolve === done) this.pending = null;
            resolve(null);
          }, timeout);
          this.pending = { match, resolve: done };
          this.transport.send(this.reportId, packet).catch((err) => {
            clearTimeout(timer);
            this.pending = null;
            reject(err);
          });
        });
        if (response) return response;
      }
      throw new ProtocolError(`Pas de réponse à la commande 0x${packet[0].toString(16)}`);
    });
  }

  /** Commande simple ; renvoie la réponse brute (octet [1] = statut, 0 = OK). */
  command(cmd, payload = [], { timeout } = {}) {
    const p = this.packet(cmd, { payload });
    return this.exchange(p, (d) => d[0] === cmd, timeout);
  }

  async readFlash(addr, len) {
    const p = this.packet(CMD.READ_FLASH, { addr, len });
    const res = await this.exchange(
      p,
      // Certains firmwares (ATK) répondent à une lecture avec l'opcode 0x07.
      (d) => (d[0] === CMD.READ_FLASH || d[0] === CMD.WRITE_FLASH) && d[2] === p[2] && d[3] === p[3] && d[4] === len
    );
    return Array.from(res.slice(5, 5 + len));
  }

  async readRange(addr, length) {
    const out = [];
    for (let off = 0; off < length; off += 10) {
      out.push(...(await this.readFlash(addr + off, Math.min(10, length - off))));
    }
    return out;
  }

  async writeFlash(addr, bytes) {
    for (let off = 0; off < bytes.length; off += 10) {
      const a = addr + off;
      const p = this.packet(CMD.WRITE_FLASH, { addr: a, payload: Array.from(bytes.slice(off, off + 10)) });
      const res = await this.exchange(p, (d) => d[0] === CMD.WRITE_FLASH && d[2] === p[2]);
      if (res[1] !== 0) throw new ProtocolError(`Écriture refusée à 0x${a.toString(16)}`);
    }
  }

  /** Un octet de réglage est toujours stocké avec son complément : [v, 0x55 - v]. */
  writeByte(addr, value) {
    return this.writeFlash(addr, [value & 0xff, (0x55 - value) & 0xff]);
  }
}
