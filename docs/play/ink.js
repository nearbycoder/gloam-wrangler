export const TAU = Math.PI * 2;
export const { sin, cos, PI, min, max, abs, hypot, sqrt, atan2 } = Math;
export const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
export const mix = (a, b, t) => a + (b - a) * t;
export const distance = (a, b) => hypot(a.x - b.x, a.y - b.y);
export const ink = '#130f28', jade = '#57fce5', cream = '#fff1cb', sun = '#ffbc61';
export function random(seed) {
  let n = seed >>> 0;
  return () => ((n = (1664525 * n + 1013904223) >>> 0) / 4294967296);
}
const paths = new Map();
export function path(c, color, d, stroke = null, width = 1) {
  let p = paths.get(d);
  if (!p) { p = new Path2D(d); paths.set(d, p); }
  if (color) { c.fillStyle = color; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
}
export function poly(c, color, pts, stroke = null, width = 1) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i+1]);
  if (color) { c.closePath(); c.fillStyle = color; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export function line(c, color, width, ...pts) { poly(c, null, pts, color, width); }
export function oval(c, color, x, y, w, h, stroke = null, width = 1, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, TAU);
  if (color) { c.fillStyle = color; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export function arc(c, color, width, x, y, r, a, b) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
export function curl(c, color, width, ...p) {
  c.beginPath();
  c.moveTo(p[0],p[1]);
  for (let i = 2; i < p.length; i += 6) c.bezierCurveTo(...p.slice(i, i+6));
  c.lineWidth = width; c.strokeStyle = color; c.stroke();
}
export function grad(c, x, y, u, v, stops) {
  const g = c.createLinearGradient(x, y, u, v);
  for (const [t,col] of stops) g.addColorStop(t,col);
  return g;
}
export function glow(c, color, x, y, r, squash = 1) {
  const halo = c.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,color);
  halo.addColorStop(.42, color.slice(0,7) + Math.round(parseInt(color.slice(7) || 'ff',16) * .38).toString(16).padStart(2,'0'));
  halo.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle = halo;
  if (squash !== 1) {
    c.save(); c.translate(0,y*(1-squash)); c.scale(1,squash);
    c.fillRect(x-r,y-r,r*2,r*2); c.restore();
  } else c.fillRect(x-r,y-r,r*2,r*2);
}
export function star(c, x, y, r, fill = cream, ratio = .7) {
  poly(c, fill, [x,y-r,x+r*.19,y-r*.22,x+r*ratio,y,x+r*.18,y+r*.16,x,y+r,x-r*.15,y+r*.18,x-r*ratio,y,x-r*.18,y-r*.19]);
}
export function rounded(c, x, y, w, h, r, color, edge = null) {
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle = color; c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = 1; c.stroke(); }
}
export function canvas(w,h) {
  const buffer = document.createElement('canvas');
  buffer.width = Math.ceil(w); buffer.height = Math.ceil(h);
  return buffer;
}
export function place(c,x,y,scale=1,turn=0,sy=scale) {
  c.save();
  c.translate(x,y);
  if (turn) c.rotate(turn);
  c.scale(scale,sy);
}
