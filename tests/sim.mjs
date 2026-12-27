import { readFileSync } from 'node:fs';
import { Engine } from '../docs/play/engine.js';

const module = new WebAssembly.Module(readFileSync(new URL('../docs/play/game.wasm', import.meta.url)));
export function fresh() { return new Engine(new WebAssembly.Instance(module)); }

export function ride(game, x, y, maxFrames = 1200, flags = 0) {
  const p = game.p;
  for (let i = 0; i < maxFrames && p.status === 1; i++) {
    const dx = x - p.player.pos.x, dy = y - p.player.pos.y;
    const d = Math.hypot(dx, dy);
    if (d < 5) return;
    const scale = Math.max(d, 14);
    game.tick(dx / scale, dy / scale, flags);
  }
}
export function circle(game, x, y, r, start = Math.PI, turns = 1.07, flags = 0) {
  for (let i = 0; i <= 40 * turns; i++) {
    const a = start + Math.PI * i / 20;
    ride(game, x + Math.cos(a) * r, y + Math.sin(a) * r, 70, flags);
  }
}
