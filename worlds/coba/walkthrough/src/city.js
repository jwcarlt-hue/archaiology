// Builds Cobá from site.json. Outlines and positions come from the data; this file gives them their shape.
import * as THREE from 'three';
import { Kit, inPoly } from './kit.js';
import { rnd, reseed } from './materials.js';
import { edge, WATER } from './terrain.js';
import { stelaMesh } from './stela.js';

const E = Math.PI/2, W = -Math.PI/2, N = Math.PI, BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 14, 10), DISC = new THREE.CylinderGeometry(1, 1, 1, 28);
export const PAINT = { body: 'red', edge: 'plaster', minor: 'plaster', temple: 'red' }; // INAH: thick stucco, sometimes painted red. Which surface was red is a guess.
const SHRINE_ROOF = (k, w, d, y) => { const r = (a, b) => k.rect(-a, a, -b, b); k.prism('thatch', r(w/2 + .7, d/2 + .7), r(w*.3, .12), y, y + d*.62, { ao: 0 }); };
const thatched = (k, w, d) => { k.box('red', -w/2, w/2, 0, 2.1, -d/2, -d/2 + .4); for (const e of [-1, 1]) { k.box('red', e > 0 ? w/2 - .4 : -w/2, e > 0 ? w/2 : -w/2 + .4, 0, 2.1, -d/2, d/2); k.box('red', e > 0 ? .8 : -w/2, e > 0 ? w/2 : -.8, 0, 2.1, d/2 - .4, d/2); } SHRINE_ROOF(k, w, d, 2); };

// Stepped body. `round` gives Cobá's rounded corners. Returns half sizes of the top.
function tiers(k, w, d, h, n, tw, td, { y0 = -2.5, body = PAINT.body, trim = PAINT.edge, round = 0, batter = .5, known = 9 } = {}) {
  const base = k.tier; for (let i = 0; i < n; i++) { const t = i/n, a = (w + (tw - w)*t)/2, b = (d + (td - d)*t)/2, lo = i ? h*t : y0, hi = h*(i + 1)/n, o = { batter: batter*Math.min(1, h/n/2), capMat: 'floor' }; k.tier = i < known ? base : 3;
    if (round) { k.oval(body, a, b, lo, hi, { ...o, p: round, seg: 64 }); k.oval(trim, a - o.batter + .22, b - o.batter + .22, hi - .42, hi + .01, { p: round, seg: 64, col: false, ao: 0, capMat: 'floor' }); }
    else { k.box(body, -a, a, lo, hi, -b, b, o); const q = a - o.batter + .18, r = b - o.batter + .18; k.box(trim, -q, q, hi - .34, hi + .01, -r, r, { col: false, ao: 0, capMat: 'floor' }); } } k.tier = base; const st = (d - td)/2/n; return [d/2 + st + .25, d/2 - st*(n - 1) - .12]; } // where a stair must start and end to clear every tier

function pyramid(k, t, i) { const big = t.h >= 6, n = t.tiers, tw = Math.max(5, t.w*.34), td = Math.max(4.6, t.d*.34), sw = Math.min(3.6, t.w*.17);
  k.tier = 1; if (t.h < 3.2) { k.box(PAINT.minor, -t.w/2, t.w/2, -2.5, t.h, -t.d/2, t.d/2, { batter: .3, capMat: 'floor' }); k.tier = 3; k.stair('plaster', -sw, sw, 0, t.h, t.d/2 + t.h*1.1, t.d/2 - .1, { floor: -1 }); if (t.w > 9 && t.w < 20) k.at(0, -.6, 0, t.h, () => thatched(k, t.w*.5, Math.min(4.4, t.d*.45))); return; }
  const [zb, zt] = tiers(k, t.w, t.d, t.h, n, tw, td, { body: big && i % 3 !== 1 ? PAINT.body : PAINT.minor, round: big ? 7 : 0, known: 1 }); k.tier = 3;
  k.stair('plaster', -sw, sw, 0, t.h, Math.max(zb, zt + t.h*.9), zt, { sides: .6, floor: -1 }); k.at(0, -.5, 0, t.h, () => tw > 6.5 ? k.range({ w: tw - .8, d: Math.min(5, td - 1.6), h: 3.7, n: 1, mat: PAINT.temple, frieze: false }) : thatched(k, tw - .8, td - 1.8)); }

// Long building: the mapped mound is a fallen building on its platform, so a low platform and vaulted rooms stand in for it
function hall(k, r, land, i) { const [ax, az] = r.a, [bx, bz] = r.b, L = Math.hypot(bx - ax, bz - az), x = (ax + bx)/2, z = (az + bz)/2, rot = Math.atan2(-(bz - az), bx - ax) + (r.f > 0 ? 0 : N), y = land(x, z), h = r.kind === 'bare' ? r.h : Math.max(.9, r.h*.5), b = r.w/2, a = L/2;
  k.at(x, z, rot, y, () => { k.tier = 1; k.box(r.h < 2 ? 'stone' : 'plaster', -a, a, -2.5, h, -b, b, { batter: Math.min(.4, h*.2), capMat: 'floor' }); k.tier = 3; const s = Math.min(5, a*.5); k.stair('plaster', -s, s, 0, h, b + h*1.25, b - .1, { floor: -1 });
    if (r.kind !== 'bare') k.at(0, -.9, 0, h, () => k.range({ w: L - 2.4, d: Math.min(5.4, r.w - 3.4), h: 4, n: Math.max(1, Math.round(L/5.4)), mat: i % 4 === 1 ? 'plaster' : 'red', frieze: false, slim: i % 3 > 0 })); });
  return { x, z, r: a + 4, seg: [r.a, r.b], w: b + 4 }; }

function ballcourt(k) { const A = 3.6, L = 11.5; k.tier = 1; k.box('floor', -A, A, -.4, .03, -L - 3, L + 3, { ao: 0 });
  for (const e of [-1, 1]) k.at(e*A, 0, e > 0 ? W : E, 0, () => { k.tier = 1; k.box('ashlar', -L, L, -1, .95, -1.6, 0, { capMat: 'slab' }); k.slope('slab', -L, L, -.5, .95, 4.6, -1.6, -7.4); k.box('red', -L, L, 0, 5.75, -8.3, -7.4, { capMat: 'floor' }); k.box('plaster', -L - .1, L + .1, 4.6, 4.85, -7.45, -7.25, { col: false, ao: 0 }); k.box('plaster', -L, L, -1, 4.6, -13, -8.3, { capMat: 'floor' });
      k.tier = 2; for (const x of [-6.5, 0, 6.5]) for (const [m, s, t] of [['stone', 1.25, .1], ['glyph', 1.02, .16]]) k.geo(m, BOX, x, 2.75, -4.35, { rx: -1.01, sx: s, sy: s, sz: t }); // captive panels, as plain carved blocks
      k.at(0, -13, N, 0, () => { for (const x of e > 0 ? [-6, 6] : [0]) k.stair('ashlar', x - 2, x + 2, 0, 4.6, 5.4, 0, { floor: -1 }); }); k.tier = 3; if (e > 0) k.at(0, -10.6, N, 4.6, () => k.range({ w: 20, d: 4, h: 3.6, n: 3, mat: 'red', frieze: false, slim: true })); });
  k.tier = 2; k.geo('glyph', DISC, 0, .05, 0, { sx: .42, sy: .05, sz: .42 }); k.geo('glyph', DISC, 0, .05, 9.5, { sx: .5, sy: .05, sz: .5 }); k.geo('white', SPH, 0, .1, 0, { sx: .17, sy: .09, sz: .2 }); }

const build = {
  iglesia(k) { k.tier = 1; const [, zt] = tiers(k, 46, 44, 20.4, 9, 13, 12, { round: 6 }); k.stair('plaster', -6.5, 6.5, 2, 20.4, 23.8, zt, { sides: .9, floor: 0 });
    k.box('plaster', -19, 19, -1, 5.2, 14, 20.5, { batter: .4, capMat: 'floor' }); // broad lower apron beside the stair, as in the photographs
    k.tier = 3; k.at(0, 1, 0, 20.4, () => k.range({ w: 10, d: 5, h: 3.6, n: 1, mat: 'red' })); },
  courtB: ballcourt, courtD: ballcourt,
  palace(k) { k.at(452, -240, 0, 0, () => { // world coordinates from here on
      const B = (m, x0, x1, z0, z1, h, o) => k.box(m, x0, x1, -2.5, h, z0, z1, { batter: .45, capMat: 'floor', ...o }), rooms = (x, z, r, y, w, d, n, m = 'red', h = 4) => { const t = k.tier; k.tier = 3; k.at(x, z, r, y, () => k.range({ w, d, h, n, mat: m, frieze: false, slim: n > 4 })); k.tier = t; }, steps = (x, z, r, y0, y1, w, run) => { const t = k.tier; k.tier = 3; k.at(x, z, r, 0, () => k.stair('plaster', -w/2, w/2, y0, y1, run, -.1, { sides: .5, floor: y0 - 1 })); k.tier = t; };
      k.tier = 1; B('plaster', -512, -385, 160, 322, 3.2); B('red', -473, -388, 185, 236, 5.2); B('plaster', -500, -447, 232, 320, 5.6); B('red', -498, -449, 236, 296, 8.6); B('red', -449, -388, 228, 250, 9); B('plaster', -402, -387, 189, 236, 8.6);
      steps(-430, 160, N, 0, 3.2, 14, 4.4); steps(-430, 185, N, 3.2, 5.2, 12, 2.6); steps(-430, 228, N, 5.2, 9, 9, 4.6); steps(-420, 250, 0, 3.2, 9, 9, 7); steps(-449, 268, E, 3.2, 8.6, 9, 6.6); steps(-385, 290, E, 0, 3.2, 10, 4.4);
      rooms(-418, 239, 0, 9, 54, 9, 7); rooms(-396, 212, W, 8.6, 42, 6, 6, 'plaster'); rooms(-474, 246, 0, 8.6, 40, 6.5, 6); rooms(-491, 268, E, 8.6, 32, 6, 5, 'plaster'); rooms(-474, 290, N, 8.6, 40, 6.5, 6, 'plaster'); rooms(-430, 311, N, 3.2, 38, 11, 6, 'red', 4.6); rooms(-507, 182, E, 3.2, 38, 6, 5); rooms(-464, 172, 0, 3.2, 14, 7, 2); rooms(-408, 171, 0, 3.2, 14, 7, 2);
      k.at(-482, 210, E, 3.2, () => { const [xb, xt] = tiers(k, 40, 36, 10.6, 5, 13, 11, { y0: 0, round: 7, known: 1 }); k.tier = 3; k.at(0, 0, 0, 0, () => k.stair('plaster', -3.4, 3.4, 2, 10.6, xb, xt, { sides: .7, floor: 0 })); k.at(0, -.4, 0, 10.6, () => k.range({ w: 9.5, d: 5, h: 3.8, n: 1, mat: 'red' })); k.tier = 1; });
      // Forecourt and the raised court south of La Iglesia
      B('plaster', -607, -566, 202, 262, 2); steps(-607, 222, W, 0, 2, 22, 2.8); B('plaster', -615, -572, 263, 299, 4); steps(-615, 280, W, 0, 4, 12, 5.2); rooms(-604, 290, 0, 4, 20, 6, 3); B('red', -575, -513, 245, 293, 7.2); steps(-575, 254, W, 2, 7.2, 9, 6.6); rooms(-568, 273, E, 7.2, 30, 5.4, 4); rooms(-520, 271, W, 7.2, 36, 5.4, 5, 'plaster'); rooms(-544, 287, N, 7.2, 38, 5.6, 5); }); },
  chumuc(k) { k.tier = 1; const [, zt] = tiers(k, 48, 42, 9, 3, 42, 36); k.tier = 3; k.stair('plaster', -5, 5, 0, 9, 28, zt, { sides: .8, floor: -1 }); k.at(0, -13, 0, 9, () => k.range({ w: 30, d: 7, h: 4, n: 5 })); k.at(-16, 2, E, 9, () => k.range({ w: 16, d: 6, h: 3.8, n: 2, frieze: false })); k.at(16, 2, W, 9, () => k.range({ w: 16, d: 6, h: 3.8, n: 2, frieze: false })); },
  pinturas(k, s) { k.tier = 1; const [zb, zt] = tiers(k, s.w, s.d, 8, 5, 11, 10, { known: 1 }); k.tier = 3; k.stair('plaster', -3, 3, 0, 8, zb, zt, { sides: .6, floor: -1 }); k.at(0, -.6, 0, 8, () => thatched(k, 8, 5)); },
  xaibe(k, s) { const A = s.w/2, D = s.d/2, H = [0, 4.9, 8.3, 10.7, 12]; k.tier = 1; [[1, 2.3], [.74, 1.5], [.5, 1], [.3, .5]].forEach(([f, b], i) => { const a = A*f, d = D*f; k.oval('red', a, d, i ? H[i] : -2, H[i+1], { batter: b, p: 2.25, capMat: 'floor' }); k.oval('plaster', a - b + .28, d - b + .28, H[i+1] - .55, H[i+1] + .02, { p: 2.25, col: false, ao: 0, capMat: 'floor' }); k.oval('plaster', a - b + .42, d - b + .42, H[i+1] - .3, H[i+1] - .1, { p: 2.25, col: false, ao: 0 }); k.tier = 2; }); },
  nohoch(k) { k.tier = 1; const H = 38, [, zt] = tiers(k, 62, 62, H, 7, 17, 15, { round: 5, batter: 1.4 }); k.tier = 2;
    k.stair('plaster', -10, 3, 0, H, 38, zt, { sides: 1, rise: .317, floor: -1 }); // about 120 steps
    k.box('red', -28, -11, -2.5, 10.8, 10, 27, { batter: .6, capMat: 'floor' }); k.stair('plaster', -26.5, -11.4, 0, 10.8, 38.5, 26.5, { rise: .3, floor: -1 }); // lower stair to the side platform
    k.box('red', 4.2, 27, -2.5, 10.8, 20, 29.5, { batter: .8, capMat: 'floor' }); k.at(15.5, 30, 0, 0, () => { k.box('plaster', -9, 9, -1, .5, -.6, 4.6, { capMat: 'floor' }); k.at(0, 1.5, 0, .5, () => k.range({ w: 15, d: 3.6, h: 3.6, n: 2, mat: 'plaster', frieze: false, slim: true })); }); // rooms at the foot, right of the stair
    k.tier = 3; k.at(0, 1.6, 0, H, () => k.range({ w: 14, d: 7, h: 4, n: 3, mat: 'red', upper: 'white' })); },
  c7(k, s) { k.tier = 1; const [, zt] = tiers(k, s.w, s.d, 17, 4, s.w - 16, s.d - 16, { body: 'plaster', trim: 'red', batter: 1.2 }); k.tier = 2; k.stair('plaster', -9, 9, 0, 17, zt + 17, zt, { sides: 1.2, floor: -1 }); k.tier = 3; k.at(0, 30, 0, 17, () => { k.box('plaster', -17, 17, 0, 1.2, -6, 6, { batter: .2, capMat: 'floor' }); k.stair('plaster', -3, 3, 0, 1.2, 7.4, 5.9); k.at(0, -1, 0, 1.2, () => k.range({ w: 30, d: 6, h: 4.2, n: 5 })); }); },
  s10(k) { k.tier = 1; k.box('plaster', -9.5, 9.5, -2.5, 3, -7.5, 4, { batter: .3, capMat: 'floor' }); k.tier = 2; for (const e of [-1, 1]) k.stair('ashlar', e > 0 ? 1.9 : -9, e > 0 ? 9 : -1.9, 0, 3, 7.4, 3.9, { floor: -1 }); k.box('slab', -1.9, 1.9, -1, .12, 3.9, 8.5, { ao: 0 }); k.at(0, -3.4, 0, 3, () => { k.tier = 3; k.range({ w: 15, d: 5, h: 3.8, n: 3, mat: 'red' }); }); },
  macanxoc(k, s) { k.tier = 1; const [zb, zt] = tiers(k, s.w, s.d, s.h, 6, 9.5, 9, { round: 7, known: 1 }); k.tier = 3; k.stair('plaster', -3.4, 3.4, 0, s.h, zb + 1, zt, { sides: .7, floor: -.5 }); k.at(0, -.5, 0, s.h, () => k.range({ w: 8.4, d: 5, h: 3.8, n: 1 })); },
  cross(k) { k.tier = 1; k.oval('plaster', 13, 13, -2, 1.5, { batter: .5, capMat: 'floor' }); k.tier = 2; k.oval('red', 8, 8, 1.5, 3, { batter: .5, capMat: 'floor' }); for (let i = 0; i < 4; i++) k.at(0, 0, i*E, 0, () => k.stair('plaster', -2.5, 2.5, 0, 3, 16.5, 7.2, { floor: -.5 })); },
};

function sacbe(k, s, land) { k.tier = 1; for (let i = 0; i + 1 < s.pts.length; i++) { const [ax, az] = s.pts[i], [bx, bz] = s.pts[i+1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), cut = []; let u = 0; // longer pieces on level ground, short ones on slopes
    while (u < L - .1) { const y = land(ax + dx*u/L, az + dz*u/L); let l = Math.min(48, L - u); while (l > 6 && Math.abs(land(ax + dx*(u + l)/L, az + dz*(u + l)/L) - y) > .3 && y > -.1) l /= 2; cut.push([u, l]); u += l; }
    for (const [u, l] of cut) { const x = ax + dx*(u + l/2)/L, z = az + dz*(u + l/2)/L, y = Math.max(0, land(x, z)); k.at(x, z, Math.atan2(dx, dz), y, () => { k.box('floor', -s.w/2, s.w/2, -4, .8, -l/2 - .35, l/2 + .35, { batter: .18, ao: 0 }); k.collide('box', -s.w/2 - .9, s.w/2 + .9, -1, .4, -l/2 - 1.2, l/2 + 1.2); for (const e of [-1, 1]) k.box('stone', e > 0 ? s.w/2 - .1 : -s.w/2 - .45, e > 0 ? s.w/2 + .45 : -s.w/2 + .1, -4, .42, -l/2, l/2, { col: false, ao: 0 }); }); } } }
export const nearSacbe = (site, x, z, g) => site.sacbes.some(s => edge(s.pts, x, z, false) < s.w/2 + g);

export function buildCity(site, mats, land) {
  reseed(11); const k = new Kit(), area = []; // area: what trees and filled-in houses must keep clear of
  const onTerrace = (x, z) => site.terrace.some(p => inPoly(p, x, z)) ? 2 : 0, free = (x, z, g) => !area.some(a => a.seg ? edge(a.seg, x, z, false) < a.w + g : Math.hypot(a.x - x, a.z - z) < a.r + g) && !nearSacbe(site, x, z, g) && !site.lakes.some(l => inPoly(l.pts, x, z) || edge(l.pts, x, z) < 8 + g*.3) && !site.terrace.some(p => inPoly(p, x, z));
  for (const t of site.terrace) { k.tier = 1; k.at(0, 0, 0, land(t[0][0], t[0][1]), () => k.terrace('stone', t, -3, 2, { capMat: 'floor' })); }
  k.tier = 2; for (const [x, z, r] of [[335, 846, -2.39], [304, 900, W], [472, 1034, .36]]) k.at(x, z, r, land(x, z), () => k.stair('plaster', -6, 6, 0, 2, 2.9, -.6, { floor: -1 }));
  for (const s of site.structures) { if (s.place) continue; const y = land(s.x, s.z) + onTerrace(s.x, s.z); k.tier = s.tier; k.at(s.x, s.z, ['palace'].includes(s.id) ? 0 : s.rot, y, () => build[s.id]?.(k, s)); area.push(s.id === 'palace' ? { seg: [[-580, 245], [-410, 245]], w: 88 } : { x: s.x, z: s.z, r: Math.hypot(s.w, s.d)/2 + 6 }); }
  site.temples.forEach((t, i) => { k.at(t.x, t.z, t.rot, land(t.x, t.z) + onTerrace(t.x, t.z), () => pyramid(k, t, i)); area.push({ x: t.x, z: t.z, r: Math.max(t.w, t.d)*.62 + 3 }); });
  site.ranges.forEach((r, i) => area.push(hall(k, r, land, i))); for (const s of site.sacbes) sacbe(k, s, land);
  // Stelae on low platforms, each with a round altar
  const extra = []; const stela = (x, z, rot, h, v, y) => { const m = stelaMesh(v); m.scale.set(h*.92, h, h*.92); m.position.set(x, y - .04, z); m.rotation.y = rot; extra.push(m); k.at(x, z, rot, y, () => k.collide('box', -h*.24, h*.24, 0, h, -.25, .25)); };
  for (const s of site.stelae) { const y = land(s.x, s.z) + onTerrace(s.x, s.z), b = s.base ? .9 : .35; k.tier = 2; k.at(s.x, s.z, s.rot, y, () => { k.box('plaster', -3, 3, -1, b, -2.6, 2.6, { batter: .15, capMat: 'floor' }); k.stair('plaster', -1.4, 1.4, 0, b, 2.6 + b*1.2, 2.5); k.geo('stone', DISC, 0, b + .2, 1.5, { sx: .55, sy: .4, sz: .55 }); k.collide('oval', -.55, .55, 0, b + .4, .95, 2.05, { p: 2 }); }); stela(s.x - Math.sin(s.rot)*.9, s.z - Math.cos(s.rot)*.9, s.rot, s.h, s.v, y + b); }
  { const s = site.structures.find(s => s.id === 's10'), p = [s.x + Math.sin(s.rot)*5.2, s.z + Math.cos(s.rot)*5.2]; stela(...p, s.rot, 3.06, 0, land(...p) + .12); }
  // Houses on the mapped mounds, then filled-in ones between them at lower density
  const homes = { house: [], elite: [], stall: [] }, plots = [], lots = [...site.mounds]; for (const m of lots) area.push({ x: m.x, z: m.z, r: m.w*.75 + 9 });
  for (let i = 0, g = 0; i < 165 && g < 9000; g++) { const x = -1050 + rnd()*2050, z = -840 + rnd()*1880, w = 13 + rnd()*9; if (!free(x, z, w*.75 + 9) || site.plazas.some(p => inPoly(p.pts, x, z))) continue; lots.push({ x, z, w, d: w*(.75 + rnd()*.2), h: .7 + rnd()*.4, rot: (rnd() - .5)*.8, tier: 3 }); area.push({ x, z, r: w*.75 + 9 }); i++; }
  lots.forEach((m, i) => house(k, m, i, land(m.x, m.z), homes, plots));
  for (const [x, z, r, kind] of site.stalls) { homes.stall.push({ x, z, r, sc: 4.6, y: land(x, z) }); market(k, x, z, r, kind, land(x, z)); }
  for (const [x, z, r] of [[-545, 341, 1.3], [-538, 343, 1.1], [-470, 342, 1.7], [-250, 288, 1.2], [-430, 400, .6], [-690, 372, .8]]) canoe(k, x, z, r);
  const far = farHouse(mats, homes.house), g = new THREE.Group(); g.name = 'Cobá'; g.add(...k.meshes(mats), ...extra, ...far); const cols = k.cols; g.add(...forest(site, mats, free, plots, cols, land)); return { group: g, cols, homes, far, plots };
}

function house(k, m, i, y, homes, plots) { const a = m.w/2, b = m.d/2, f = [0, E, N, W][(i*7) % 4], side = Math.abs(Math.sin(f)) > .5, r = side ? a : b; plots.push({ x: m.x, z: m.z, r: Math.hypot(a, b) + 3 });
  const put = (kind, lx, lz, rr, sc) => { const c = Math.cos(m.rot), s = Math.sin(m.rot), x = m.x + lx*c + lz*s, z = m.z - lx*s + lz*c, q = rr + m.rot, e = kind === 'elite'; homes[kind].push({ x, z, r: q, sc, y: y + m.h }); k.cols.push({ type: e ? 'box' : 'oval', p: 3, x, z, c: Math.cos(q), s: Math.sin(q), hx: (e ? .485 : .47)*sc, hz: (e ? .37 : .29)*sc, y0: y + m.h - .5, y1: y + m.h + sc*.5 }); };
  k.at(m.x, m.z, m.rot, y, () => { k.tier = m.tier; k.box(m.h > 2 ? 'plaster' : 'stone', -a, a, -2.5, m.h, -b, b, { batter: .25, capMat: 'floor' }); k.tier = 3; k.at(0, 0, f, 0, () => k.stair('stone', -1.6, 1.6, 0, m.h, r + m.h*1.25, r - .1, { floor: -.5 }));
    const R = Math.hypot(a, b) + 7, n = 13; for (let j = 0; j < n; j++) { const t0 = (j + .3*Math.sin(i + j*2))/n*6.283, t1 = (j + 1 + .3*Math.sin(i + (j + 1)*2))/n*6.283; if (j === (i*5) % n || (i + j) % 11 === 0) continue; const P = t => { const q = R*(1 + .13*Math.sin(t*3 + i)); return [Math.cos(t)*q, Math.sin(t)*q*.86]; }, [x0, z0] = P(t0), [x1, z1] = P(t1 === n ? 0 : t1), l = Math.hypot(x1 - x0, z1 - z0); // dry-stone house-lot wall
      k.at((x0 + x1)/2, (z0 + z1)/2, Math.atan2(-(z1 - z0), x1 - x0), 0, () => k.box('rubble', -l/2 - .2, l/2 + .2, -1.2, .78 + .12*Math.sin(j*3 + i), -.34, .34, { batter: .14, ao: .4 })); } });
  if (m.h > 2 && m.w > 32) { put('elite', 0, -b + 7, 0, 15); put('elite', -a + 7, 4, E, 12); put('house', a - 5, 3, W, 8.6); return; }
  const sc = 8.2 + (i % 4)*.5; if (Math.min(m.w, m.d) < 16) put('house', 0, 0, f, Math.min(sc, m.d*.85)); else { put('house', 0, -b + 3.6, 0, sc); put('house', -a + 3.6, 2.2, E, sc*.92); if (m.w > 25) put('house', a - 3.6, 2.2, W, sc*.92); } }
function farHouse(mats, list) { const K = new Kit(); K.tier = 3; K.oval('stone', .5, .325, 0, .07, { p: 3, col: false }); K.oval('daub', .42, .25, .07, .27, { p: 3, col: false, ao: .1 }); K.box('inner', -.055, .055, .07, .24, .24, .256, { col: false });
  const ring = (a, b) => Array.from({ length: 24 }, (_, i) => { const t = i/24*2*N, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c)*Math.abs(c)**.6*a, Math.sign(s)*Math.abs(s)**.6*b]; }); K.prism('thatch', ring(.48, .31), ring(.3, .02), .24, .555, { ao: 0 });
  const far = K.meshes(mats).map(m => { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*9, uv.getY(i)*9); const I = new THREE.InstancedMesh(m.geometry, m.material, list.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = 'houses'; return I; }); setInstances(far, list); return far; }
const iM = new THREE.Matrix4(), iQ = new THREE.Quaternion(), iU = new THREE.Vector3(0, 1, 0), iP = new THREE.Vector3(), iS = new THREE.Vector3();
export function setInstances(meshes, list) { for (const I of meshes) { I.count = list.length; list.forEach((h, i) => I.setMatrixAt(i, iM.compose(iP.set(h.x, h.y || 0, h.z), iQ.setFromAxisAngle(iU, h.r), iS.setScalar(h.sc)))); I.instanceMatrix.needsUpdate = true; } }
function market(k, x, z, r, kind, y) { k.tier = 3; k.at(x, z, r, y, () => { const C = ['daub', 'red', 'yellow', 'green', 'white', 'blue']; k.collide('box', -2, 2, 0, 1.4, -1.6, -.75); // goods are a guess: pots, baskets of food, cloth
    for (const X of [-1.05, 1.05]) { k.box('thatch', X - .85, X + .85, 0, .03, .5, 1.9, { col: false, ao: 0 }); for (let i = 0; i < 6; i++) { const a = X - .55 + (i % 3)*.55, b = .85 + (i > 2 ? .6 : 0), j = (i + kind*2 + (X > 0 ? 3 : 0)) % 6, q = (kind + (X > 0)) % 3;
        if (q === 0) k.geo('daub', new THREE.LatheGeometry([[0, 0], [.12, 0], [.2, .14], [.17, .27], [.09, .33], [.13, .4]].map(p => new THREE.Vector2(...p)), 12), a, .03, b, { sx: 1 - (i % 2)*.25, sy: 1 - (i % 2)*.2, sz: 1 - (i % 2)*.25 });
        else if (q === 1) { k.geo('thatch', new THREE.CylinderGeometry(.24, .17, .2, 14), a, .13, b); k.geo(C[j], SPH, a, .22, b, { sx: .21, sy: .1, sz: .21 }); }
        else for (let l = 0; l < 3; l++) k.geo(C[(j + l) % 6], BOX, a, .06 + l*.06, b, { sx: .42, sy: .05, sz: .3, ry: (i + l)*.08 }); } } }); }
function canoe(k, x, z, r) { k.tier = 3; const o = (a, b) => Array.from({ length: 20 }, (_, i) => { const t = i/20*2*N; return [Math.cos(t)*a*(1 - .35*Math.sin(t)**4), Math.sin(t)*b]; }); k.at(x, z, r, WATER, () => { k.prism('wood', o(.26, 2.3), o(.42, 2.9), -.2, .26, { ao: 0 }); k.prism('inner', o(.33, 2.55), o(.33, 2.55), .255, .262, { ao: 0 }); }); }

function treeGeo(cards, spread, hgt, size) { const pos = [], nor = [], uv = [], col = [], tier = [], c = new THREE.Vector3(0, hgt, 0);
  for (let i = 0; i < cards; i++) { const a = rnd()*6.28, e = rnd()*1.9 - .6, d = new THREE.Vector3(Math.cos(a)*Math.cos(e), Math.sin(e)*.85, Math.sin(a)*Math.cos(e)), ctr = c.clone().addScaledVector(d, spread*(.45 + rnd()*.55)), s = size*(.75 + rnd()*.5), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*3, rnd()*6, rnd()*3)), v = .62 + .38*Math.max(0, d.y + .4) + rnd()*.14;
    const p = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x, y]) => new THREE.Vector3(x*s, y*s, 0).applyQuaternion(q).add(ctr)); for (const j of [0,1,2,0,2,3]) { pos.push(...p[j].toArray()); nor.push(d.x, Math.abs(d.y) + .35, d.z); uv.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); col.push(v, v, v); tier.push(3); } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3], ['tier', tier, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); return g; }
function forest(site, mats, free, plots, cols, land) { const spots = [], want = site.trees || 7400; let g = 0; const plaza = (x, z) => site.plazas.some(p => inPoly(p.pts, x, z));
  for (const p of plots) for (let i = 0; i < 4; i++) { const a = rnd()*6.28, r = p.r + 1.5 + rnd()*3; spots.push([p.x + Math.cos(a)*r, p.z + Math.sin(a)*r*.9, .55 + rnd()*.4]); } // fruit trees inside the house lots
  while (spots.length < want && g++ < 90000) { const x = -1500 + rnd()*2700, z = -1050 + rnd()*2300, out = x < -1000 || x > 900 || z < -780 || z > 1060; if (!out && rnd() < .3) continue; if (!free(x, z, 2) || plaza(x, z)) continue; spots.push([x, z, .65 + rnd()*.75]); }
  const kinds = [[treeGeo(58, 3.7, 6.2, 1.55), 5], [treeGeo(42, 2.7, 3.7, 1.3), 3], [treeGeo(80, 5.2, 9, 1.95), 8]], out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion();
  kinds.forEach(([geo, th], i) => { const all = spots.filter((_, j) => j % 3 === i), T = new Kit(); T.tier = 3; const ring = (r, o) => Array.from({ length: 7 }, (_, a) => [Math.cos(a*2*N/7)*r + o, Math.sin(a*2*N/7)*r]); T.prism('wood', ring(.34, 0), ring(.17, .3), -.5, th, { ao: .5 });
    const trunk = T.meshes(mats)[0].geometry, cells = {}; for (const s of all) (cells[Math.floor(s[0]/300) + '_' + Math.floor(s[1]/300)] ||= []).push(s);
    for (const list of Object.values(cells)) for (const [a, mat] of [[geo, mats.leaf], [trunk, mats.wood]]) { const I = new THREE.InstancedMesh(a, mat, list.length); list.forEach(([x, z, s], j) => I.setMatrixAt(j, M.compose(new THREE.Vector3(x, land(x, z), z), q.setFromAxisAngle(iU, x*7), new THREE.Vector3(s, s, s)))); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); I.name = 'trees'; out.push(I); }
    for (const [x, z, s] of all) cols.push({ type: 'oval', p: 2, x, z, c: 1, s: 0, hx: .35*s, hz: .35*s, y0: -9, y1: 14 }); }); return out; }
