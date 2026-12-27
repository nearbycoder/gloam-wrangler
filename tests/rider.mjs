// A reproducible client, not a level selector. It reads the visible prairie,
// purchases equipment at camp, then steers only with the normal controls.
import { fresh } from './sim.mjs';
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const point = (at, radius, theta) => ({ x: at.x + Math.cos(theta) * radius, y: at.y + Math.sin(theta) * radius });
const copy = a => ({ x: a.x, y: a.y });

export function drive(g, onFrame = () => {}, strategy = 0) {
  const p = g.p;
  let iteration = 0;
  const tick = (x = 0, y = 0, buttons = 0) => {
    if (p.status !== 1) return;
    g.tick(x, y, buttons);
    onFrame(x, y, buttons);
  };
  const steer = (to, range = 6, duration = 485, buttons = 0) => {
    while (duration-- > 0 && p.status === 1) {
      const a = p.player.pos;
      const d = distance(a, to);
      if (d < range) return;
      const m = Math.max(d, 12);
      tick((to.x - a.x) / m, (to.y - a.y) / m, buttons);
    }
  };
  while (p.status === 1 && iteration++ < 48) {
    const goal = p.contract;
    const free = p.herd.slice(0, p.count).filter(a => a.state === 0);
    const idlePost = p.ranch.lamps.slice(0, goal.opens).filter(l => !l.lit);
    const finale = p.stage === 9;
    const miss = a => goal.kind === 4 ? p.kinds[a.kind] < goal.need : goal.kind === a.kind && p.kinds[a.kind] < goal.need;
    const candidates = free.map(a => copy(a.pos));
    for (const a of free) {
      const near = free.filter(b => distance(a.pos, b.pos) < 185);
      candidates.push({ x: near.reduce((s,b) => s + b.pos.x, 0) / near.length, y: near.reduce((s,b) => s + b.pos.y, 0) / near.length });
    }
    for (const l of idlePost) candidates.push(copy(l.pos));
    const needsLight = p.ranch.light < goal.lamps;
    if (!finale && p.following > 0 && (p.ranch.kit[0] === 0 || p.following >= 3 || p.delivered + p.following >= goal.target || free.length === 0)) {
      steer(p.home, 58);
      for (let k = 0; k < 24; k++) tick();
      continue;
    }
    if (p.hearts <= 1 && !p.shelter) {
      steer(p.home, 62);
      for (let k = 0; k < 380 && p.hearts < 3; k++) tick();
    }
    const radius = p.stage === 0 ? 149 : finale ? 120 : 145 + (strategy % 2) * 12;
    let highest = -Infinity, focus = null;
    for (let at of candidates) {
      at = { x: clamp(at.x, radius + 56, 1244 - radius), y: clamp(at.y, radius + 56, 744 - radius) };
      let merit = -distance(p.player.pos, at) / 290;
      for (const a of free) if (distance(a.pos, at) < radius - 18) merit += 2 + 3 * Number(miss(a));
      for (const l of idlePost) if (distance(l.pos, at) < radius - 8) merit += needsLight ? 14 : 1.75;
      if (merit > highest) { highest = merit; focus = at; }
    }
    if (p.stage === 0) focus = { x: 466, y: 395 };
    if (finale) focus = copy(p.spark);
    if (!focus) { steer(p.home, 60); for (let f = 0; f < 60; f++) tick(); continue; }
    const alpha = Math.atan2(p.player.pos.y - focus.y, p.player.pos.x - focus.x);
    const dir = (iteration + strategy) % 2 ? 1 : -1;
    const start = point(focus, radius, alpha);
    tick(0, 0, 4);
    steer(start, 10);
    tick(0, 0, 6);
    const before = p.strikes;
    for (let k = 1; k <= 43 && p.status === 1; k++) {
      const to = point(focus, radius, alpha + k * dir * Math.PI / 20);
      const spur = finale && p.pulse > 2.45 && p.pulse < 3.75 ? 1 : 0;
      steer(to, 6, 44, spur);
      if (p.strikes !== before) break;
    }
  }
  return p.status === 2 || p.status === 4;
}
export function campaign(assist = false, stop = 14, onRide = () => {}) {
  const game = fresh();
  const results = [];
  let attempts = 0;
  game.order(3, Number(assist));
  for (let i = 0; i < stop; i++) {
    const p = game.p;
    let k = 0;
    for (; k < 5; k++) {
      const inputs = [];
      game.order(k === 0 ? 0 : 1);
      attempts++;
      const ok = drive(game, (x,y,b) => inputs.push([x,y,b]), k);
      if (ok) {
        onRide(i, inputs, game);
        break;
      }
    }
    results.push({ night: i + 1, ok: k < 5, tries: k + 1, seconds: Math.round(p.time), caught: p.delivered, bestLoop: p.biggest, lamps: p.ranch.light, hand: p.ferry, bank: p.ranch.bank, hits: p.bruises, suns: p.strikes });
    if (k >= 5) break;
    if (p.status === 4) game.order(5);
    for (const idx of [0,4,1,2,3,4,0,3,1,2]) if (p.ranch.kit[idx] < 2) game.order(2, idx);
  }
  return { game, results, attempts };
}
