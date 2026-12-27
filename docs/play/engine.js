import { records, sizes } from './layout.js';

const bytes = sizes.Prairie * 8;
const playtestBytes = 2295 * 8;
export const saveKey = 'nearbycoder.gloam-wrangler.v1';

// Blood exports a C record. This view never owns any part of the simulation.
// All counters and indices are small non-negative u64s, so their low words
// are safe to read without allocating a BigInt at each draw call.
function view(kind, at, numbers, words) {
  const value = {};
  for (const [name, type, offset, count] of records[kind]) {
    const start = at + offset;
    const field = (target, key, i) => {
      if (type === 'f64') {
        Object.defineProperty(target, key, { enumerable: true, get: () => numbers[i] });
      } else if (type === 'u64') {
        Object.defineProperty(target, key, { enumerable: true, get: () => words[i * 2] });
      } else {
        target[key] = view(type, i, numbers, words);
      }
    };
    if (!count) field(value, name, start);
    else {
      const items = [];
      for (let i = 0; i < count; i++) field(items, i, start + sizes[type] * i);
      value[name] = items;
    }
  }
  return value;
}

function valid(p) {
  if (p.status > 4 || p.stage > 13 || p.assist > 1 || p.ranch.frontier > 10 ||
      p.count > 24 || p.knots > 320 || p.corners > 322 || p.hazardCount > 9 ||
      p.contract.kind > 4 || p.contract.opens > 5 || p.ranch.light > 5 ||
      p.ranch.kit.some(k => k > 2) || p.herd.some(a => a.kind > 3 || a.state > 4) ||
      p.ranch.jobs.some(k => k > 2) || p.ranch.veteran.some(k => k > 4) ||
      p.ranch.lamps.some(l => l.trade > 2 || l.rank > 4) || p.ranch.gift > 4 ||
      p.seats.some(h => h.partner > 23) || p.time < 0 || p.weather > 3 ||
      p.album.kept.some(k => k > 1) || p.album.total !== p.album.kept.reduce((a,b)=>a+b,0) ||
      p.album.tier > 5 || p.hearts > p.capacity || p.capacity > 9) return false;
  return p.status !== 1 || (p.knots >= 1 && p.hearts > 0 && p.count > 0);
}

// Detect accidental truncation or a corrupt write before loading the record.
function checksum(data) {
  let sum = 5381;
  for (const byte of data) sum = ((sum * 33) ^ byte) >>> 0;
  return sum.toString(36);
}

export class Engine {
  static async open(file = new URL('game.wasm', import.meta.url)) {
    const response = await fetch(file);
    if (!response.ok) throw Error('Game download failed (' + response.status + ')');
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
    return new Engine(instance);
  }
  constructor(instance) {
    this.api = instance.exports;
    this.api.__wasm_call_ctors?.();
    this.ptr = this.api.blood_alloc(bytes, 16) >>> 0;
    if (!this.ptr) throw Error('Could not allocate prairie');
    this.init();
  }
  refresh() {
    const buffer = this.api.memory.buffer;
    if (buffer === this.buffer) return;
    this.buffer = buffer;
    this.raw = new Uint8Array(buffer, this.ptr, bytes);
    this.numbers = new Float64Array(buffer, this.ptr, sizes.Prairie);
    this.p = view('Prairie', 0, this.numbers, new Uint32Array(buffer, this.ptr, bytes / 4));
  }
  init() {
    this.api.gloam_init(this.ptr);
    this.refresh();
  }
  order(action, value = 0) {
    const result = this.api.gloam_order(this.ptr, action, value);
    this.refresh();
    return Boolean(result);
  }
  quote(slot) { return this.api.gloam_quote(this.ptr, slot); }
  reach(slot) { return this.api.gloam_reach(this.ptr, slot); }
  ford(x) { return this.api.gloam_ford(this.p.stage,x); }
  get inWater() { return Boolean(this.api.gloam_splash(this.ptr)); }
  tick(x = 0, y = 0, buttons = 0) {
    this.api.gloam_step(this.ptr, x, y, buttons);
    this.refresh();
  }
  snapshot() {
    return { v: 1, sum: checksum(this.raw), data: btoa(String.fromCharCode(...this.raw)) };
  }
  restore(record) {
    if (!record || record.v !== 1 || typeof record.data !== 'string' || record.data.length > bytes * 2) return false;
    let candidate;
    try { candidate = Uint8Array.from(atob(record.data), c => c.charCodeAt(0)); }
    catch { return false; }
    if (![bytes,playtestBytes].includes(candidate.length) || checksum(candidate) !== record.sum) return false;
    const old = this.raw.slice();
    // The original playtest record is a prefix. Finish an old ride as it
    // began, then let Blood place keepsakes and weather on the next ride.
    if (candidate.length === playtestBytes) this.raw.fill(0);
    this.raw.set(candidate);
    if (!this.numbers.every(Number.isFinite) || !valid(this.p)) {
      this.raw.set(old);
      return false;
    }
    return true;
  }
  release() { this.api.blood_free(this.ptr, bytes); }
}
