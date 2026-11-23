import { HidTransport, hasOutputReport } from "@/core/hid/HidTransport.js";
import { keyByCode, keyByHid } from "@/core/keyboard/hidKeys.js";
import { MEDIA_USAGES } from "@/core/device/actions.js";
import {
  ALL_POLLING_RATES,
  STANDARD_BUTTON_SLOTS,
  STANDARD_TOGGLES,
} from "@/core/device/contract.js";
import { clamp, clone, createEmitter, setPath } from "@/core/utils/index.js";
import { CMD, CompxProtocol, ProtocolError, withCrc } from "./protocol.js";
import { thumbOf } from "../catalog.js";

/**
 * Pilote générique pour le protocole Compx, partagé par plusieurs marques
 * (Scyrox, ATK…). Tout ce qui varie d'une marque à l'autre est paramétré
 * par le « model » passé à createCompxDriver().
 */

/** Carte de l'EEPROM (commune aux firmwares connus). */
const ADDR = {
  POLLING: 0x00,
  DPI_COUNT: 0x02,
  DPI_ACTIVE: 0x04,
  LOD: 0x0a,
  DPI_VALUES: 0x0c, // N × 4 octets
  DPI_COLORS: 0x2c, // N × 4 octets (R, G, B, crc)
  BUTTONS: 0x60, // N × 4 octets (type, b1, b2, crc)
  DEBOUNCE: 0xa9,
  SHORTCUTS: 0x100, // N × 0x20 octets
};
const CONFIG_LENGTH = 0xc0;

/** Interrupteurs par défaut : clé → adresse EEPROM. */
const DEFAULT_TOGGLES = { motionSync: 0xab, angleSnap: 0xaf, ripple: 0xb1, highPerformance: 0xb5 };

/** Octet renvoyé par la commande ENCRYPTION → type de liaison. */
const DEVICE_TYPES = {
  0: { wired: false, maxRate: 1000 },
  1: { wired: false, maxRate: 4000 },
  2: { wired: true, maxRate: 1000 },
  3: { wired: true, maxRate: 8000 },
  4: { wired: false, maxRate: 2000 },
  5: { wired: false, maxRate: 8000 },
};

/**
 * Codes de fonction des boutons [type, b1, b2].
 * Souris : bitmask HID standard. DPI suivant confirmé sur ATK ;
 * DPI +/− et désactivé restent à valider. Un code inconnu est conservé ("raw").
 */
const BUTTON_CODES = {
  left: [0x01, 0x01, 0x00],
  right: [0x01, 0x02, 0x00],
  middle: [0x01, 0x04, 0x00],
  back: [0x01, 0x08, 0x00],
  forward: [0x01, 0x10, 0x00],
  dpiCycle: [0x02, 0x01, 0x00],
  dpiUp: [0x02, 0x02, 0x00],
  dpiDown: [0x02, 0x03, 0x00],
  disabled: [0x00, 0x00, 0x00],
};
const TYPE_SHORTCUT = 0x05;
const MAX_SHORTCUT_KEYS = 4;

// ── Encodages DPI ────────────────────────────────────────────────────────────
// Chaque codec : encode(dpi) → 4 octets, decode(bytes) → dpi, quantize(dpi) → dpi réellement stocké.

/** Scyrox : pas de 50 DPI, 10 bits. */
const DPI_STEP50 = {
  encode(value) {
    const raw = clamp(Math.round(value / 50) - 1, 0, 0x3ff);
    const low = raw & 0xff;
    const high = (raw >> 8) & 0x03;
    return withCrc([low, low, (high << 2) | (high << 6)]); // X = Y
  },
  decode([x, , mode]) {
    return (x + (((mode & 0x0c) >> 2) << 8) + 1) * 50;
  },
  quantize(value) {
    return this.decode(this.encode(value));
  },
};

/** ATK : pas de 10 jusqu'à 10 000, puis 50, puis ×2 au-delà de 30 000. */
function atkAxis(dpi) {
  let d = clamp(Math.round(dpi), 50, 60000);
  let double = 0;
  if (d > 30000) {
    double = 1;
    d = Math.round(d / 2);
  }
  if (d > 10000 && d < 10050) d = 10000;
  if (d <= 10000) {
    const code = Math.floor(d / 10) - 1;
    return { byte: code & 0xff, nibble: ((code >> 8) << 2) | double };
  }
  const step = Math.floor((d - 10050) / 50);
  return { byte: step & 0xff, nibble: ((step >> 8) << 2) | 2 | double };
}
function atkAxisDecode(byte, nibble) {
  const val = (((nibble >> 2) & 3) << 8) | byte;
  const base = nibble & 2 ? 10050 + val * 50 : (val + 1) * 10;
  return nibble & 1 ? base * 2 : base;
}
const DPI_ATK = {
  encode(value) {
    const a = atkAxis(value);
    return withCrc([a.byte, a.byte, ((a.nibble & 0x0f) << 4) | (a.nibble & 0x0f)]);
  },
  decode([x, , mode]) {
    return atkAxisDecode(x, mode & 0x0f);
  },
  quantize(value) {
    return this.decode(this.encode(value));
  },
};

export const DPI_CODECS = { step50: DPI_STEP50, atk: DPI_ATK };

// ── Autres encodages ─────────────────────────────────────────────────────────

export const decodeRate = (v) => (v >= 0x10 ? (v / 0x10) * 2000 : v > 0 ? Math.round(1000 / v) : 1000);
export const encodeRate = (hz) => (hz <= 1000 ? Math.round(1000 / hz) : (hz / 2000) * 0x10);

const toHex = (f, a) => "#" + [f[a], f[a + 1], f[a + 2]].map((b) => (b ?? 0).toString(16).padStart(2, "0")).join("");
function encodeColor(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return withCrc([(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff]);
}

export function decodeShortcut(b) {
  const count = b?.[0];
  if (!count || count > MAX_SHORTCUT_KEYS * 2 + 2) return null;
  const ctx = [];
  for (let i = 0; i < count / 2; i++) {
    ctx.push({ type: b[1 + i * 3] & 0x0f, value: (b[3 + i * 3] << 8) | b[2 + i * 3] });
  }
  if (ctx.length === 1 && ctx[0].type === 2) return { id: "media", usage: ctx[0].value };
  const codes = ctx.map((c) => keyByHid(c.type, c.value)?.code).filter(Boolean);
  return codes.length ? { id: "key", codes } : null;
}
export function encodeShortcut(codes) {
  const keys = codes.map(keyByCode).filter(Boolean).slice(0, MAX_SHORTCUT_KEYS);
  const out = [keys.length * 2];
  for (const k of keys) out.push(k.type | 0x80, k.usage & 0xff, (k.usage >> 8) & 0xff); // appui
  for (const k of [...keys].reverse()) out.push(k.type | 0x40, k.usage & 0xff, (k.usage >> 8) & 0xff); // relâchement
  return withCrc(out);
}
export const encodeMedia = (u) => withCrc([0x02, 0x82, u & 0xff, u >> 8, 0x42, u & 0xff, u >> 8]);

export function decodeButton(code, shortcut) {
  for (const [id, c] of Object.entries(BUTTON_CODES)) {
    if (c[0] === code[0] && c[1] === code[1] && c[2] === code[2]) return { id };
  }
  if (code[0] === TYPE_SHORTCUT) {
    const decoded = decodeShortcut(shortcut);
    if (decoded) return decoded;
  }
  return { id: "raw", bytes: code };
}

const version = (major, minor) => `${major}.${minor.toString(16).padStart(2, "0")}`;
const rand = () => Math.floor(Math.random() * 256);

class OfflineError extends Error {
  offline = true;
}

// ── Session ──────────────────────────────────────────────────────────────────

const variantKey = (hid) => `hub.variant.${hid.vendorId}:${hid.productId}`;

class CompxSession {
  constructor(hid, base) {
    this.hid = hid;
    this.base = base;
    this.events = createEmitter();
    this.transport = new HidTransport(hid);
    this.protocol = null;
    this.timers = {};
    this.handshaking = false;
    this.supportsOnline = true;
    this.link = { maxRate: base.defaultMaxRate ?? 1000, wireless: true };
    this.info = {
      name: base.brand,
      brand: base.brand,
      wired: false,
      firmware: { device: null, dongle: null },
      vendorId: hid.vendorId,
      productId: hid.productId,
      productName: hid.productName || null,
      variants: base.variants?.map((v) => ({ id: v.id, name: v.name, thumb: thumbOf(v) })) ?? [],
    };
    this.config = null;
    this.status = { online: false, battery: null };
    this.applyVariant(this.detectVariant());
  }

  /** Modèle choisi manuellement (mémorisé) sinon détecté via le nom USB. */
  detectVariant() {
    const variants = this.base.variants ?? [];
    let saved = null;
    try {
      saved = localStorage.getItem(variantKey(this.hid));
    } catch {
      /* ignoré */
    }
    if (saved !== null) return variants.some((v) => v.id === saved) ? saved : "";
    return variants.find((v) => v.match?.(this.hid))?.id ?? "";
  }

  /** Fusionne la variante (nom, image, boutons…) avec le modèle de base. */
  applyVariant(id) {
    const variant = this.base.variants?.find((v) => v.id === id) ?? null;
    const model = variant ? { ...this.base, ...variant } : this.base;
    this.model = model;
    this.dpiCodec = DPI_CODECS[model.dpiCodec ?? "step50"];
    this.toggleAddr = model.toggles ?? DEFAULT_TOGGLES;
    this.slots = (model.buttons ?? STANDARD_BUTTON_SLOTS).map((s, i) => ({ ...s, index: s.index ?? i }));
    this.info.variant = variant?.id ?? "";
    this.info.image = model.image ?? null;
    this.info.name = variant?.name ?? model.productName?.(this.hid) ?? this.hid.productName ?? model.brand;
    this.capabilities = this.buildCapabilities(this.link.maxRate, this.link.wireless);
  }

  buildCapabilities(maxRate, wireless) {
    const m = this.model;
    const sleep = m.sleep ?? { values: [60, 120, 180, 300, 600, 900] };
    return {
      profiles: m.profiles ? { count: m.profiles } : null,
      dpi: {
        min: 50,
        max: m.dpiMax ?? 26000,
        step: m.dpiStep ?? 50,
        maxStages: m.dpiStages ?? 8,
        colors: m.dpiColors !== false,
      },
      pollingRates: ALL_POLLING_RATES.filter((r) => r <= maxRate),
      lod: m.lod ?? [
        { value: 1, label: "1 mm" },
        { value: 2, label: "2 mm" },
      ],
      debounce: { min: 0, max: 30, step: 1 },
      toggles: Object.keys(this.toggleAddr).map((k) => STANDARD_TOGGLES[k]).filter(Boolean),
      sleep: wireless && sleep.values?.length ? { values: sleep.values } : null,
      longRange: wireless,
      buttons: {
        slots: this.slots.map(({ role, label }) => ({ role, label })),
        actions: [...Object.keys(BUTTON_CODES), "key", "media"],
        media: MEDIA_USAGES.map((x) => x.usage),
        maxKeys: MAX_SHORTCUT_KEYS,
      },
      battery: wireless,
      factoryReset: m.factoryReset !== false,
      // Mise à jour : faite par l'outil officiel de la marque (protocole de flash non reproduit).
      firmwareUpdate: this.firmwareUpdateSpec(wireless),
    };
  }

  /**
   * Cibles de mise à jour : la souris, et le récepteur en sans-fil.
   * `kind` : "web" (outil dans le navigateur) ou "download" (programme à installer).
   */
  firmwareUpdateSpec(wireless) {
    const m = this.model;
    if (!m.updateUrl) return null;
    const site = m.updateSite ?? new URL(m.updateUrl).host;
    const web = { kind: "web", url: m.updateUrl, site };
    const targets = [
      m.firmware?.tool
        ? { id: "device", kind: "download", url: m.firmware.tool, site, latest: m.firmware.device ?? null }
        : { id: "device", ...web, latest: m.firmware?.device ?? null },
    ];
    if (wireless) targets.push({ id: "dongle", ...web, latest: m.firmware?.dongle ?? null });
    return { mode: "external", url: m.updateUrl, site, targets };
  }

  /** Veille : adresses et unité dépendent du firmware. Valeurs UI en secondes. */
  get sleepSpec() {
    return { addrs: [0xb7, 0xad], unit: 60, ...this.model.sleep };
  }

  on(type, fn) {
    return this.events.on(type, fn);
  }

  snapshot() {
    return clone({
      info: this.info,
      capabilities: this.capabilities,
      config: this.config,
      status: this.status,
    });
  }

  publish() {
    this.events.emit("update", this.snapshot());
  }

  async connect() {
    await this.transport.open();
    this.protocol = new CompxProtocol(this.transport, { reportId: this.model.reportId ?? 0x08 });
    this.protocol.on("status-changed", (bits) => this.onStatusChanged(bits).catch(console.warn));
    try {
      const r = await this.protocol.command(CMD.DONGLE_VERSION);
      if (r[1] === 0) this.info.firmware.dongle = version(r[5], r[6]);
    } catch {
      /* commande absente ou filaire */
    }
    if (await this.isOnline()) {
      try {
        await this.handshake();
        return;
      } catch (err) {
        if (!(err instanceof ProtocolError)) throw err;
        console.warn("[compx] souris injoignable, attente…", err);
      }
    }
    this.pollUntilOnline();
  }

  /** Certains firmwares (ATK) ne répondent pas à ONLINE : on suppose alors la souris joignable. */
  async isOnline() {
    if (!this.supportsOnline) return true;
    try {
      const r = await this.protocol.command(CMD.ONLINE);
      this.status.online = r[5] === 1;
    } catch (err) {
      if (err instanceof ProtocolError) {
        this.supportsOnline = false;
        return true;
      }
      this.status.online = false;
    }
    return this.status.online;
  }

  /** Souris sans fil en veille : on attend qu'elle se réveille. */
  pollUntilOnline() {
    clearInterval(this.timers.battery);
    this.status.online = false;
    if (this.timers.online) return;
    this.publish();
    this.timers.online = setInterval(async () => {
      if (this.handshaking || !(await this.isOnline())) return;
      clearInterval(this.timers.online);
      this.timers.online = null;
      await this.handshake().catch((err) => {
        console.warn(err);
        this.pollUntilOnline();
      });
    }, 2000);
  }

  async handshake() {
    this.handshaking = true;
    try {
      const p = this.protocol;
      await p.command(CMD.PC_STATE, [1]).catch(() => null);
      const enc = await p.command(CMD.ENCRYPTION, [rand(), rand(), rand(), rand(), 0, 0, 0, 0]).catch(() => null);
      const type =
        (enc?.[1] === 0 && DEVICE_TYPES[enc[11]]) || {
          wired: this.model.wireless === false,
          maxRate: this.model.defaultMaxRate ?? 1000,
        };
      this.info.wired = type.wired;
      this.link = { maxRate: type.maxRate, wireless: !type.wired };
      this.capabilities = this.buildCapabilities(type.maxRate, !type.wired);

      await this.readConfig();

      const v = await p.command(CMD.VERSION).catch(() => null);
      if (v?.[1] === 0) this.info.firmware.device = version(v[5], v[6]);

      if (!type.wired) {
        const lr = await p.command(CMD.GET_LONG_RANGE).catch(() => null);
        if (lr?.[1] === 0) this.config.longRange = lr[5] === 1;
        else this.capabilities.longRange = false;
        await this.readBattery();
        clearInterval(this.timers.battery);
        this.timers.battery = setInterval(() => this.tickBattery(), 15000);
      }
      this.status.online = true;
      this.publish();
    } finally {
      this.handshaking = false;
    }
  }

  async readConfig() {
    const p = this.protocol;
    const f = await p.readRange(0, CONFIG_LENGTH);
    const profile = this.model.profiles ? await p.command(CMD.GET_PROFILE).catch(() => null) : null;

    const buttons = [];
    for (const slot of this.slots) {
      const a = ADDR.BUTTONS + slot.index * 4;
      const code = [f[a], f[a + 1], f[a + 2]];
      const shortcut =
        code[0] === TYPE_SHORTCUT
          ? await p.readRange(ADDR.SHORTCUTS + slot.index * 0x20, 0x20).catch(() => null)
          : null;
      buttons.push(decodeButton(code, shortcut));
    }

    const stages = this.capabilities.dpi.maxStages;
    const sleep = this.sleepSpec;
    this.config = {
      profile: profile?.[1] === 0 ? profile[5] : 0,
      pollingRate: decodeRate(f[ADDR.POLLING]),
      dpi: {
        count: clamp(f[ADDR.DPI_COUNT] || 1, 1, stages),
        active: clamp(f[ADDR.DPI_ACTIVE] ?? 0, 0, stages - 1),
        stages: Array.from({ length: stages }, (_, i) => {
          const a = ADDR.DPI_VALUES + i * 4;
          return {
            value: this.dpiCodec.decode(f.slice(a, a + 4)),
            color: toHex(f, ADDR.DPI_COLORS + i * 4),
          };
        }),
      },
      lod: f[ADDR.LOD],
      debounce: f[ADDR.DEBOUNCE],
      sleep: f[sleep.addrs[0]] * sleep.unit,
      longRange: this.config?.longRange ?? false,
      toggles: Object.fromEntries(Object.entries(this.toggleAddr).map(([k, a]) => [k, f[a] === 1])),
      buttons,
    };
  }

  async readBattery() {
    try {
      const r = await this.protocol.command(CMD.BATTERY);
      if (r[5] <= 100) this.status.battery = { level: r[5], charging: r[6] === 1 };
    } catch {
      /* ignoré */
    }
  }

  async tickBattery() {
    if (this.handshaking) return;
    if (!(await this.isOnline())) return this.pollUntilOnline();
    await this.readBattery();
    this.publish();
  }

  async onStatusChanged(bits) {
    if (!this.config || this.handshaking) return;
    if (bits & 0x04) {
      await this.readConfig(); // profil changé depuis la souris
    } else {
      if (bits & 0x01) this.config.dpi.active = (await this.protocol.readFlash(ADDR.DPI_ACTIVE, 2))[0];
      if (bits & 0x02) this.config.pollingRate = decodeRate((await this.protocol.readFlash(ADDR.POLLING, 2))[0]);
      if (bits & 0x40) await this.readBattery();
    }
    this.publish();
  }

  async apply(path, value) {
    if (!this.config) throw new OfflineError("offline");
    if (!this.info.wired && this.supportsOnline && !(await this.isOnline())) {
      this.pollUntilOnline();
      throw new OfflineError("offline");
    }
    const p = this.protocol;
    let m;
    if (path === "pollingRate") await p.writeByte(ADDR.POLLING, encodeRate(value));
    else if (path === "dpi.count") await p.writeByte(ADDR.DPI_COUNT, value);
    else if (path === "dpi.active") await p.writeByte(ADDR.DPI_ACTIVE, value);
    else if ((m = path.match(/^dpi\.stages\.(\d)\.value$/))) {
      await p.writeFlash(ADDR.DPI_VALUES + Number(m[1]) * 4, this.dpiCodec.encode(value));
      value = this.dpiCodec.quantize(value);
    } else if ((m = path.match(/^dpi\.stages\.(\d)\.color$/))) await p.writeFlash(ADDR.DPI_COLORS + Number(m[1]) * 4, encodeColor(value));
    else if (path === "lod") await p.writeByte(ADDR.LOD, value);
    else if (path === "debounce") await p.writeByte(ADDR.DEBOUNCE, value);
    else if (path === "sleep") {
      const { addrs, unit } = this.sleepSpec;
      for (const a of addrs) await p.writeByte(a, Math.max(1, Math.round(value / unit)));
    } else if ((m = path.match(/^toggles\.(\w+)$/)) && m[1] in this.toggleAddr) await p.writeByte(this.toggleAddr[m[1]], value ? 1 : 0);
    else if (path === "longRange") await p.command(CMD.SET_LONG_RANGE, [value ? 1 : 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    else if ((m = path.match(/^buttons\.(\d+)$/))) await this.writeButton(this.slots[Number(m[1])].index, value);
    else if (path === "profile") {
      await p.command(CMD.SET_PROFILE, [value]);
      await this.readConfig();
      this.config.profile = value;
      this.publish();
      return;
    } else throw new Error(`Réglage non supporté : ${path}`);
    setPath(this.config, path, clone(value));
    // La valeur réellement stockée peut différer (arrondi DPI) : on la renvoie à l'UI.
    if (path.endsWith(".value")) this.publish();
  }

  async writeButton(index, action) {
    const p = this.protocol;
    let code;
    if (action.id === "key") {
      await p.writeFlash(ADDR.SHORTCUTS + index * 0x20, encodeShortcut(action.codes ?? []));
      code = [TYPE_SHORTCUT, 0, 0];
    } else if (action.id === "media") {
      await p.writeFlash(ADDR.SHORTCUTS + index * 0x20, encodeMedia(action.usage));
      code = [TYPE_SHORTCUT, 0, 0];
    } else if (action.id === "raw") {
      code = action.bytes;
    } else {
      code = BUTTON_CODES[action.id];
    }
    if (!code) throw new Error(`Action inconnue : ${action.id}`);
    await p.writeFlash(ADDR.BUTTONS + index * 4, withCrc(code));
  }

  async action(name, arg) {
    if (name === "factoryReset") {
      await this.protocol.command(CMD.FACTORY_RESET, [], { timeout: 1500 });
      await this.readConfig();
      this.publish();
    } else if (name === "refresh") {
      await this.readConfig();
      this.publish();
    } else if (name === "setVariant") {
      const id = arg ?? "";
      try {
        localStorage.setItem(variantKey(this.hid), id);
      } catch {
        /* ignoré */
      }
      const longRange = this.capabilities.longRange;
      this.applyVariant(id);
      this.capabilities.longRange = longRange; // détecté au handshake, indépendant du modèle
      if (this.config) await this.readConfig(); // nombre / ordre des boutons peut changer
      this.publish();
    } else {
      throw new Error(`Action inconnue : ${name}`);
    }
  }

  async dispose() {
    Object.values(this.timers).forEach(clearInterval);
    this.timers = {};
    this.events.clear();
    this.protocol?.dispose();
    await this.transport.close().catch(() => {});
  }
}

/**
 * Fabrique un pilote pour une souris à protocole Compx.
 * @param {{
 *   id: string, brand: string, description?: string,
 *   vendorIds?: number[], vendorId?: number, productIds?: number[], usagePage?: number,
 *   score?: number, reportId?: number, wireless?: boolean, defaultMaxRate?: number,
 *   dpiCodec?: 'step50'|'atk', dpiMax?: number, dpiStep?: number, dpiStages?: number, dpiColors?: boolean,
 *   profiles?: number, factoryReset?: boolean,
 *   toggles?: Record<string, number>,                    // clé STANDARD_TOGGLES → adresse
 *   sleep?: { addrs: number[], unit: number, values: number[] },  // unit en secondes
 *   buttons?: { role: string, label: any, index?: number }[],    // index = position EEPROM
 *   lod?: { value: number, label: string }[],
 *   productName?: (hid: HIDDevice) => string,
 *   variants?: { id: string, name: string, match?: (hid: HIDDevice) => boolean, image?: object, buttons?: object[] }[],
 * }} model
 * @returns {import('@/core/device/contract.js').DriverDefinition}
 */
export function createCompxDriver(model) {
  const reportId = model.reportId ?? 0x08;
  const vendorIds = model.vendorIds ?? [model.vendorId ?? 0x3554];
  const extra = model.usagePage ? { usagePage: model.usagePage } : {};
  const filters = vendorIds.flatMap((vendorId) =>
    model.productIds?.length
      ? model.productIds.map((productId) => ({ vendorId, productId, ...extra }))
      : [{ vendorId, ...extra }]
  );

  return {
    id: model.id,
    brand: model.brand,
    description: model.description,
    variants: model.variants ?? [],
    filters,
    match(device) {
      if (!vendorIds.includes(device.vendorId)) return 0;
      if (model.productIds?.length && !model.productIds.includes(device.productId)) return 0;
      if (model.usagePage && !device.collections?.some((c) => c.usagePage === model.usagePage)) return 0;
      if (!hasOutputReport(device, reportId)) return 0;
      return model.score ?? 10;
    },
    create: (hid) => new CompxSession(hid, model),
  };
}
