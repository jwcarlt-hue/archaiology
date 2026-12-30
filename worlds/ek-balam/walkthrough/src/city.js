// Builds Ek' Balam from site.json. Each builder draws one structure at its place, size and tier.
import * as THREE from 'three';
import { Kit, sink } from './kit.js';
import { evidence, rnd, reseed } from './materials.js';

const S = Math.PI, E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;
const CAP = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), SPH = new THREE.SphereGeometry(1, 14, 10), BOX = new THREE.BoxGeometry(1, 1, 1);
const FANG = new THREE.CapsuleGeometry(0.1, 0.26, 4, 8), RING = new THREE.TorusGeometry(1, 0.13, 8, 28);

function figure(k, m, x, y, z, h, { seated = false, wings = false } = {}) { // stucco person
  const [skin, dress, crown] = Array.isArray(m) ? m : [m, m, m], u = h / (seated ? 1.25 : 1.75), b = seated ? 0.35 : 0.85, g = (geo, X, Y, Z, o, mat = skin) => k.geo(mat, geo, x + X*u, y + Y*u, z + Z*u, { sx: u, sy: u, sz: u, ...o });
  g(CAP(0.17, 0.36), 0, b + 0.32, 0); g(SPH, 0, b + 0.86, 0.03, { sx: .14*u, sy: .17*u, sz: .15*u }); g(BOX, 0, b + 1.06, 0, { sx: .34*u, sy: .16*u, sz: .2*u }, crown); g(BOX, 0, b + 0.06, 0.02, { sx: .4*u, sy: .26*u, sz: .3*u }, dress);
  for (const s of [-1, 1]) { g(CAP(0.06, 0.36), s*0.25, b + 0.32, 0.06, { rz: s*0.25 });
    if (seated) g(CAP(0.09, 0.4), s*0.18, b - 0.05, 0.22, { rz: E, ry: s*0.7 }); else g(CAP(0.08, 0.62), s*0.11, 0.42, 0);
    if (wings) for (let i = 0; i < 6; i++) g(BOX, s*(0.42 + i*0.02), b + 0.5 - i*0.13, -0.08, { sx: (.5 - i*.04)*u, sy: .1*u, sz: .08*u, rz: s*(0.5 - i*0.17) }); }
}
function fret(k, m, x, y, z, s, f = 1) { // stepped spiral relief
  for (const [a, b, w, h] of [[0, .5, 1, .16], [.42, 0, .16, 1], [-.1, -.42, .8, .16], [-.42, -.15, .16, .5], [-.12, .06, .5, .14], [.06, -.12, .14, .3]]) k.geo(m, BOX, x + a*s*f, y + b*s, z, { sx: w*s, sy: h*s, sz: .22 });
}
const lattice = (k, m, x0, x1, y0, y1, z) => { for (let x = x0 + .3; x < x1; x += .6) for (let y = y0 + .3; y < y1; y += .6) for (const r of [.785, -.785]) k.geo(m, BOX, x, y, z, { sx: .74, sy: .09, sz: .12, rz: r }); };

const ROLL = new THREE.CylinderGeometry(1, 1, 1, 14).rotateZ(E);
const TUSK = (() => { const g = new THREE.SphereGeometry(1, 18, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i)*(1.04 - .14*y)); p.setZ(i, p.getZ(i)*(1 - .1*y) + .42*(1 - y*y) - .2); } g.computeVertexNormals(); return g; })(); // kidney-shaped tooth, bulging forward
// Sculpted stucco person with belt, skirt, headdress and optional feather back-rack
function carved(k, m, x, y, z, h, { seated = false, plumes = false, turn = 0 } = {}) { k.at(x, z, turn, y, () => { const u = h/(seated ? 1.42 : 1.95), b = seated ? .22 : .88, g = (G, X, Y, Z, sx, sy = sx, sz = sx, o = {}) => k.geo(m, G, X*u, Y*u, Z*u, { sx: sx*u, sy: sy*u, sz: sz*u, ...o });
    const limb = (a, c, r0, r1) => { const d = new THREE.Vector3(c[0]-a[0], c[1]-a[1], c[2]-a[2]), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const G = new THREE.CylinderGeometry(r1, r0, l, 10); k.geo(m, G, (a[0]+c[0])/2*u, (a[1]+c[1])/2*u, (a[2]+c[2])/2*u, { sx: u, sy: u, sz: u, rx: e.x, ry: e.y, rz: e.z }); g(SPH, c[0], c[1], c[2], r1*1.04); };
    g(SPH, 0, b + .12, 0, .19, .15, .14); g(SPH, 0, b + .3, .01, .155, .2, .12); g(SPH, 0, b + .48, .01, .215, .15, .135); g(SPH, 0, b + .82, .03, .105, .14, .12); g(SPH, 0, b + .8, .14, .024, .045, .04); g(CAP(.055, .06), 0, b + .64, .01, 1);
    g(BOX, 0, b + .95, .02, .3, .07, .25); g(BOX, 0, b + 1.02, .03, .22, .09, .2); g(SPH, 0, b + 1.03, .13, .06); for (let i = -3; i < 4; i++) g(SPH, i*.055, b + 1.16 + .05*Math.cos(i*.5), 0, .035, .13, .05, { rz: -i*.16 }); for (const s of [-1, 1]) g(SPH, s*.135, b + .8, .02, .04);
    for (let i = 0; i < 9; i++) g(SPH, Math.sin((i-4)*.36)*.15, b + .55 - .05*Math.cos((i-4)*.4), .1 + .05*Math.cos((i-4)*.36), .03); g(ROLL, 0, b + .13, 0, .4, .05, .15);
    for (const s of [-1, 1]) { const sh = [s*.21, b + .5, 0];
      if (seated) { limb([s*.1, b + .04, .02], [s*.36, b - .06, .24], .1, .075); limb([s*.36, b - .06, .24], [-s*.04, b - .12, .32], .07, .05); limb(sh, [s*.32, b + .24, .06], .065, .052); limb([s*.32, b + .24, .06], [s*.2, b + .06, .27], .05, .04); }
      else { limb([s*.1, b + .06, 0], [s*.12, .46, .05], .1, .07); limb([s*.12, .46, .05], [s*.12, .06, 0], .068, .045); g(SPH, s*.13, .035, .07, .055, .04, .12); g(ROLL, s*.12, .12, .01, .12, .06, .07); limb(sh, [s*.33, b + .24, .03], .065, .052); if (s > 0) limb([s*.33, b + .24, .03], [s*.2, b + .22, .24], .05, .04); else limb([s*.33, b + .24, .03], [s*.36, b, .13], .05, .04); } }
    if (!seated) { for (let i = -2; i < 3; i++) for (let j = 0; j < 3; j++) g(BOX, i*.075, b - .02 - j*.075, .13 - Math.abs(i)*.022, .055, .055, .03, { rz: .785 }); g(BOX, 0, b - .16, .13, .12, .34, .04); }
    if (plumes) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g(SPH, s*(.36 + i*.012), b + .7 - i*.13, -.1, .2 - i*.012, .045, .04, { rz: s*(.75 - i*.24) }); }); }

// Projecting courses: a sloped underside, a square slab, and an optional second member, as on the standing walls
function cordon(k, W, D, y, { m = 'plaster', out = .2, h = .3, double = false, x = 0, z = 0 } = {}) { const q = { ao: 0 }, r = o => k.rect(x - W - o, x + W + o, z - D - o, z + D + o); k.prism(m, r(.01), r(out), y, y + h*.5, q); k.prism(m, r(out), r(out), y + h*.5, y + h, q); if (double) k.prism(m, r(out*.45), r(out*.45), y + h, y + h*1.7, q); }
const rounded = (hw, hd, r, n = 5) => { const o = []; for (const [sx, sz, a] of [[1, 1, 0], [-1, 1, E], [-1, -1, S], [1, -1, S + E]]) for (let i = 0; i <= n; i++) { const t = a + i/n*E; o.push([sx*(hw - r) + Math.cos(t)*r, sz*(hd - r) + Math.sin(t)*r]); } return o; };
// Battered terrace with rounded corners and a slab course along its top edge
function terrace(k, m, hw, hd, y0, y1, { b = .3, r = .9, cope = 'plaster', z = 0 } = {}) { const s = p => p.map(([a, c]) => [a, c + z]); k.prism(m, s(rounded(hw, hd, r)), s(rounded(hw - b, hd - b, r)), y0, y1 - .24, { capMat: 'floor' }); k.prism(cope, s(rounded(hw - b + .1, hd - b + .1, r)), s(rounded(hw - b + .1, hd - b + .1, r)), y1 - .24, y1, { capMat: 'slab', ao: 0 }); k.collide('box', -hw + b/2, hw - b/2, y0, y1, z - hd + b/2, z + hd - b/2); }

const PAINT = { mat: 'red', roof: 'yellow', colon: 'blue', dado: 'red' }; // red walls, yellow roofs and blue bands are recorded colours; where each one went is a reconstruction

const build = {
  acropolis(k, s, late) {
    // Terrace levels 5, 10, 16, 22 and 28 m; layout after the plan by Vargas and Castillo in Lacadena 2004
    const L = [0, 5, 10, 16, 22, 28], o = { batter: .5, capMat: 'floor' };
    k.at(0, 35, 0, 0, () => { // local z 0 is the front line, back is negative
      k.box('stone', -80, 80, 0, L[1], -70, -5, o);
      k.tier = 2;
      for (const x of [-46.5, 42.5]) k.at(x, -2.5, 0, 0, () => k.range({ ...PAINT, w: 61, d: 5.2, h: L[1], n: 5, mat: 'red' })); // ten ground rooms
      k.box('red', -16, -8.6, 0, L[1], -5, -1, o); k.box('red', .6, 12, 0, L[1], -5, -1, o);
      k.box('plaster', -17, 10, 0, .3, -1, 5.5); k.box('plaster', -16.2, 8.6, .3, .6, -1, 4.6);
      k.stair('plaster', -8, 0, .6, L[5], 1.6, -34.4, { sides: .6, floor: 0 });
      for (const x of [-12.3, 4.4]) for (const q of [-1, 1]) k.stair('plaster', x + q*2.4 - 1.25, x + q*2.4 + 1.25, .6, L[1], 3.4, -.9, { floor: 0 });
      // Second level: flanking ranges and the two raised courts
      k.box('red', -32, -8, L[1], L[2], -66, -11, o); k.box('red', 0, 34, L[1], L[2], -66, -11, o); k.box('stone', -9, 1, L[1], L[2], -66, -11, o);
      for (const x of [-12.6, 4.8]) k.at(x, -7, 0, L[1], () => k.range({ ...PAINT, w: 7, d: 4.4, h: 4.6, n: 1 }));
      k.at(-65.5, -35, E, L[1], () => k.range({ ...PAINT, inside: 'black', dado: 'blue', w: 39, d: 5, h: 4.8, n: 5 }));
      k.at(-48, -62, S - Math.PI, L[1], () => k.range({ ...PAINT, w: 24, d: 6, h: 5.2, n: 3 }));
      k.at(-46, -13, 0, L[1], () => k.range({ ...PAINT, w: 27, d: 5, h: 4.6, n: 3, back: true }));
      k.stair('plaster', -36, -30, L[1], L[1], -30, -30.1); k.at(-32, -35, W, L[1], () => k.stair('plaster', -3, 3, 0, 5, 7, 0, { sides: .5 }));
      k.oval('plaster', 2.2, 2.2, L[1], L[1] + .5, { x: -50, z: -31 });
      k.tier = 3; // unexcavated east court, mirrored
      k.at(71, -35, W, L[1], () => k.range({ ...PAINT, inside: 'black', dado: 'blue', w: 39, d: 5, h: 4.8, n: 5 })); k.at(52, -62, 0, L[1], () => k.range({ ...PAINT, w: 26, d: 6, h: 5.2, n: 3 }));
      k.at(50, -13, 0, L[1], () => k.range({ ...PAINT, w: 27, d: 5, h: 4.6, n: 3, back: true })); k.at(34, -35, E, L[1], () => k.stair('plaster', -3, 3, 0, 5, 7, 0, { sides: .5 }));
      k.oval('plaster', 2.2, 2.2, L[1], L[1] + .5, { x: 52, z: -31 }); k.tier = 2;
      // Third level
      for (const [a, b] of [[-29, -8], [0, 31]]) { k.box('red', a, b, L[2], L[3], -64, -13.4, o); k.box('plaster', a - .15, b + .15, L[3] - .5, L[3], -13.6, -13.2, { col: false }); } k.box('stone', -9, 1, L[2], L[3], -64, -19.5, o);
      for (const x of [-24.6, -19.6, 5.5, 11, 16.5, 22]) fret(k, x % 2 ? 'yellow' : 'blue', x, 13, -13.05, 2.4, x < 0 ? 1 : -1);
      // Fourth level: the row of temples beside Sak Xok Naah
      for (const [x, w, m] of [[7.5, 11, 'red'], [20, 11, 'red']]) k.at(x, -23.6, 0, L[3], () => { k.range({ w, d: 6, h: 6, n: 1, mat: m, frieze: false, roof: 'yellow', inside: 'inner', dado: 'red' }); lattice(k, 'blue', -w/2 + .6, w/2 - .6, 3.8, 5.3, 3.08); for (const q of [-1, 0, 1]) figure(k, ['red', 'green', 'yellow'], q * 3.4, 3.7, 3.3, 1.6, { seated: true }); });
      k.box('red', -29, -8, L[3], L[4], -62, -26.6, o); k.box('red', 0, 29, L[3], L[4], -62, -26.6, o); k.box('stone', -9, 1, L[3], L[4], -62, -27, o);
      // Fifth level and the summit
      k.box('red', -24, -8, L[4], L[5], -60, -34.4, o); k.box('red', 0, 27, L[4], L[5], -60, -34.4, o); k.box('stone', -9, 1, L[4], L[5], -60, -34.4, o);
      for (const x of [-16.5, 13.5]) k.at(x, -30.6, 0, L[4], () => k.range({ ...PAINT, w: 12, d: 4.6, h: 4.8, n: 2 }));
      k.at(-4, -47, 0, L[5], () => k.range({ ...PAINT, w: 13, d: 7, h: 5, n: 3, plinth: .5 }));
      k.at(-18, -46, 0, L[5], () => k.range({ ...PAINT, w: 7, d: 7, h: 3.8, n: 1 })); k.at(16, -46, 0, L[5], () => k.range({ ...PAINT, w: 14, d: 6, h: 3.8, n: 3 }));
    });
  },
  sakxoknaah(k) { // from photographs: mouth temple in the middle, a plain-walled temple either side, all unpainted
    k.at(0, -.6, 0, 16, () => { const m = 'white', F = 3, q = { col: false, ao: 0 }, roll = (x0, x1, y, z, r, o) => k.geo(m, ROLL, (x0+x1)/2, y, z, { sx: x1 - x0, sy: r, sz: r*1.25, ...o });
      const B = 1; // the whole row stands on a bench one metre high
      k.box(m, -10.4, 9.6, 0, B, -3, F + .7, { batter: .04 }); for (const [x0, x1] of [[-10.45, -3.9], [3.9, 9.65]]) { k.relief('frieze', x0 + .1, x1 - .1, .1, .74, F + .62, { repeat: Math.round((x1 - x0)/2.2) }); roll(x0, x1, .85, F + .66, .1); roll(x0, x1, .05, F + .7, .07); }
      k.at(0, 0, 0, B, () => { k.range({ w: 10, d: 6, h: 6, n: 1, mat: m, trim: m, lintel: m, door: 2, frieze: false });
        // Lower jaw platform: carved course, two rolled mouldings, then tusks set in a scalloped gum
        k.box(m, -3.8, 3.8, -B, 0, F + .3, F + 3.1, { batter: .06 }); k.relief('frieze', -3.86, 3.86, -.96, -.4, F + 3.03, { repeat: 4 }); roll(-3.95, 3.95, -.29, F + 3.06, .13); roll(-3.92, 3.92, -.08, F + 3.04, .1); roll(-3.95, 3.95, -.97, F + 3.1, .06);
        for (const s of [-1, 1]) k.at(s*3.8, 0, s*E, 0, () => { const a = s > 0 ? -5.95 : 5.1, b = s > 0 ? -5.1 : 5.95; k.relief('frieze', a, b, -.96, -.4, -.06, { repeat: .45 }); roll(a, b, -.29, 0, .12); });
        const gum = (n, pitch) => { const S = new THREE.Shape(), w = n*pitch/2; S.moveTo(-w, 0); for (let i = 0; i < n; i++) { const c = -w + (i + .5)*pitch; S.lineTo(c - pitch*.46, .46); S.quadraticCurveTo(c - pitch*.3, .44, c - pitch*.24, .2); S.quadraticCurveTo(c, .02, c + pitch*.24, .2); S.quadraticCurveTo(c + pitch*.3, .44, c + pitch*.46, .46); } S.lineTo(w, 0); return new THREE.ExtrudeGeometry(S, { depth: .5, bevelEnabled: true, bevelSize: .035, bevelThickness: .05, bevelSegments: 2, curveSegments: 6 }); };
        k.geo(m, gum(9, .84), 0, 0, F + 2.55, {}); k.collide('box', -3.8, 3.8, 0, .46, F + 2.5, F + 3.1); for (let i = 0; i < 9; i++) k.geo(m, TUSK, -3.36 + i*.84, .56, F + 2.84, { sx: .23, sy: .47, sz: .25, rx: .06, ry: (i % 3 - 1)*.06 });
        for (const s of [-1, 1]) { k.at(s*3.72, F + 2.2, s*E, 0, () => k.geo(m, gum(1, .62), 0, 0, -.42, {})); k.collide('box', s*3.6 - .25, s*3.6 + .25, 0, .46, F + 1.9, F + 2.5); k.geo(m, TUSK, s*3.6, .5, F + 2.2, { sx: .21, sy: .4, sz: .22, ry: s*E }); k.at(s*3.8, F + 1.3, s*E, -B, () => k.stair(m, -.58, .58, 0, B, 1.5, 0, { rise: .25 })); }
        // Doorway: deep plain frame, a column of tusks on each side, then the great mask panels
        roll(-3.6, 3.6, .06, F + .06, .06);
        for (const s of [-1, 1]) { k.box(m, s*1.3 - .28, s*1.3 + .28, 0, 3.35, F, F + .16, q); k.relief('mask', s*1.58, s*4.95, .1, 3.38, F - .02, { step: .023 });
          for (const v of [12, 27, 41, 58, 74, 91]) { const y = 3.38 - v/105*3.28; k.geo(m, TUSK, s*1.66, y, F + .3, { sx: .15, sy: .235, sz: .21, ry: -s*.5 }); k.geo(m, CAP(.12, .2), s*1.84, y + .02, F + .22, { rz: E, sz: 1.1 }); } }
        k.box(m, -1.6, 1.6, 2.3, 3.35, F, F + .1, q);
        // Upper jaw: rolled lip, hanging teeth, and the snout projecting over the door
        k.prism(m, k.rect(-5, 5, F - .1, F + .3), k.rect(-5.1, 5.1, F - .1, F + .56), 3.36, 3.62); roll(-5.12, 5.12, 3.68, F + .5, .1); k.box(m, -5, 5, 3.62, 6.5, F - .5, F + .02, q);
        for (const s of [-1, 1]) { k.relief('brow', 0, s*4.98, 3.74, 6.46, F, { step: .028 }); for (const u of [27.6, 34, 40.4]) { k.geo(m, TUSK, s*u*.0498, 4.2, F + .5, { sx: .125, sy: .25, sz: .15, rx: Math.PI - .1 }); k.geo(m, CAP(.09, .16), s*u*.0498, 4.42, F + .3, { rx: E }); } }
        for (let i = 0; i < 6; i++) k.box(m, -.86 - i*.05, .86 + i*.05, 3.8 + i*.17, 3.96 + i*.17, F, F + .42 + i*.1, { ...q, batter: .025 }); roll(-1.24, 1.24, 4.9, F + .6, .15, { sz: .5 }); k.geo(m, SPH, 0, 5.02, F + .3, { sx: 1.16, sy: .2, sz: .62 }); for (const s of [-1, 1]) { k.geo(m, TUSK, s*1.06, 4.46, F + .82, { sx: .11, sy: .25, sz: .12, rx: Math.PI }); k.geo(m, new THREE.TorusGeometry(.2, .075, 8, 18, 4.6), s*1.02, 4.86, F + 1.02, { sx: s }); }
        carved(k, m, 0, 5.12, F + .42, 1.42, { seated: true, plumes: true }); k.geo(m, RING, 0, 5.75, F + .16, { sx: .72, sy: .72, sz: 1.2 });
        for (const s of [-1, 1]) { carved(k, m, s*1.84, 5.58, F + .3, .86, { seated: true, turn: -s*.35 }); k.geo(m, SPH, s*3.47, 4.7, F + .42, { sx: .38, sy: .17, sz: .34 }); k.geo(m, SPH, s*3.47, 4.5, F + .36, { sx: .3, sy: .14, sz: .26 }); carved(k, m, s*3.47, 4.82, F + .46, 1.72, { plumes: true, turn: s*.12 });
          k.geo(m, new THREE.CylinderGeometry(.36, .2, .3, 18), s*4.72, 4.72, F + .4, {}); carved(k, m, s*4.72, 4.87, F + .44, 1.5, { turn: s*.5 }); }
        k.box(m, -5.1, 5.1, 6.46, 6.62, F - .6, F + .34, q); roll(-5.1, 5.1, 6.7, F + .28, .1); k.box(m, -5.05, 5.05, 6.62, 6.95, F - .6, F + .22, q); });
      // Neighbouring temples: smooth walls, sloping frieze with a colonnette band
      for (const [x, w] of [[-7.72, 5.2], [7.3, 4.4]]) k.at(x, -.55, 0, B, () => { k.range({ w, d: 5.4, h: 5.4, n: 1, mat: m, trim: m, lintel: m, door: 1.5, frieze: false }); const D = 2.7, a = w/2 - .02, t = Math.atan2(.62, 1.75);
        k.prism(m, k.rect(-a, a, D - .1, D + .5), k.rect(-a + .15, a - .15, D - .3, D - .12), 3.1, 4.95, { ao: 0 }); k.box(m, -a - .06, a + .06, 2.98, 3.14, D - .1, D + .62, q); const at = y => D + .5 - (y - 3.1)*.335;
        for (let u = -a + .2; u < a - .1; u += .17) k.geo(m, CAP(.05, .24), u, 3.38, at(3.38) + .02, { rx: -t }); k.box(m, -a + .06, a - .06, 3.6, 3.7, D - .1, at(3.65) + .1, q);
        for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) for (const r of [.785, -.785]) k.geo(m, BOX, s*(a - .55), 3.95 + i*.3, at(3.95 + i*.3) + .04, { sx: .5, sy: .06, sz: .09, rz: r, rx: -t }); fret(k, m, s*(a - 1.35), 4.25, at(4.25), .6, s); } k.geo(m, SPH, 0, 4.2, at(4.2) + .05, { sx: .42, sy: .22, sz: .3 }); k.box(m, -a, a, 4.95, 5.1, D - .5, D + .06, q); });
    });
  },
  serpents(k) { for (const [x, z] of [[-8.3, -1.2], [8.4, -1.45]]) { // masonry core behind the two carved monuments, which load as models
      k.prism('stone', k.rect(x - .8, x + .8, -2.2, z + (x < 0 ? 1.35 : .55)), k.rect(x - .8, x + .8, -2.2, x < 0 ? -1.3 : z + .15), 0, 4.4); k.collide('box', x - 1, x + 1, 0, 4.9, -2, x < 0 ? 1.2 : .4); } },
  s2(k, s) { k.at(0, 0, E, 0, () => { // broad platform, two long buildings along the west edge
      const hw = s.d/2, hd = s.w/2, n = 4, H = 13; terraces(k, hw, hd, 1.6, 1.6, n, H, s.tier); k.tier = 3; k.stair('plaster', -7, 7, 0, H, hd + 8, hd - 5.2, { sides: 1 });
      for (const x of [-16, 16]) { k.box('red', x - 14.5, x + 14.5, H, H + 3, -19, -7, { batter: .5, capMat: 'floor' }); k.stair('plaster', x - 3, x + 3, H, H + 3, -3.4, -7.4, { sides: .5 }); k.at(x, -14, 0, H + 3, () => k.range({ w: 25, d: 7, h: 5, n: 4 })); }
      k.at(33, 9, W, H, () => k.range({ w: 7, d: 5, h: 4, n: 1 })); }); },
  s3(k, s) { k.at(0, 0, W, 0, () => { const hw = s.d/2, hd = s.w/2, H = 19; terraces(k, hw, hd, 3.4, 2, 6, H, s.tier); k.tier = 3; k.stair('plaster', -10.5, 10.5, 0, H, hd + 13, hd - 10.4, { sides: 1.2 }); k.at(0, -2.5, 0, H, () => k.range({ w: 52, d: 7.5, h: 5, n: 7 })); }); },
  sweatbath(k) { k.box('plaster', -6, 6, 0, .9, -4, 4, { batter: .1, capMat: 'floor' }); k.at(0, 0, N, 0, () => { k.stair('plaster', -2.5, 2.5, 0, .9, 5, 4); k.at(0, -1.2, 0, .9, () => k.range({ w: 9, d: 4.4, h: 3, n: 1, mat: 'plaster', frieze: false })); });
    k.at(11, 0, 0, 0, () => { k.oval('stone', 3.6, 3.6, 0, .45, { batter: .1 }); k.oval('plaster', 2.8, 2.8, .45, 1.9, { batter: .15 }); k.geo('plaster', new THREE.SphereGeometry(2.65, 24, 10, 0, 7, 0, E), 0, 1.9, 0, { sy: .55 }); k.box('inner', -.45, .45, .45, 1.35, -2.95, -2.6, { col: false }); }); k.box('stone', 6.9, 8, 0, 1.1, 1, 2.2); },
  ballcourt(k) { // alley runs north to south; low bench, long paved apron, then a coursed vertical wall, as the standing court shows
    k.box('floor', -3.5, 3.5, 0, .06, -13, 13, { col: false });
    for (const s of [-1, 1]) k.at(s * 3.5, 0, s > 0 ? W : E, 0, () => { const L = 11, q = { col: false, ao: 0 }; // front faces the alley
      k.box('ashlar', -L, L, 0, 1.02, -4, 0, { batter: .03 }); k.box('ashlar', -L - .04, L + .04, .86, 1.04, -.5, .07, q);
      const A = (x, y, z) => k.w(x, y, z), c = A(0, 0, 0), up = [0, 1, 0]; k.quad('slab', [A(-L, 1.04, .05), A(L, 1.04, .05), A(L, 2.75, -5), A(-L, 2.75, -5)], [[0, 0], [2*L, 0], [2*L, 5.3], [0, 5.3]], up);
      for (const e of [-L, L]) k.tri('ashlar', A(e, 1.04, .05), A(e, 2.75, -5), A(e, 0, -5), [0, 1.04], [5, 2.75], [5, 0], A(Math.sign(e), 0, 0).map((v, i) => v - c[i])); for (const e of [-L, L]) k.tri('ashlar', A(e, 1.04, .05), A(e, 0, -5), A(e, 0, 0), [0, 1.04], [5, 0], [0, 0], A(Math.sign(e), 0, 0).map((v, i) => v - c[i]));
      k.climb(-L, L, 0, 1.04, 2.75, 0, -5); k.box('ashlar', -L, L, 0, 7.1, -5.9, -5, { batter: .06 }); k.box('plaster', -L - .1, L + .1, 6.85, 7.2, -6.1, -4.8, { ao: 0 }); k.box('red', -L, L, 3.6, 3.85, -5.1, -4.95, q);
      k.box('ashlar', -.2, .2, 5.86, 6.34, -5.05, -4.62, q); k.box('ashlar', -.27, .27, 5.7, 5.88, -5.05, -4.75, q); // tenon that holds the ring
      k.box('plaster', -L, L, 0, 3.1, -11.5, -5.9, { capMat: 'floor' }); k.at(0, -8.25, N, 3.1, () => k.range({ w: 18, d: 4.6, h: 3.9, n: 3 })); k.at(0, -11.5, N, 0, () => k.stair('plaster', s > 0 ? -5 : -3, s > 0 ? 5 : 3, 0, 3.1, 4, 0, { sides: .5 })); });
    for (const x of [-8.5, 8.5]) k.at(x, -13.4, N, 0, () => k.range({ w: 6, d: 4.4, h: 3.4, n: 1, mat: 'blue' })); k.box('plaster', -.75, .75, 0, .8, -24, -22.5); },
  twins(k) { k.at(0, 0, E, 0, () => { // two terraces, two stairs with flat ramps and paved landings, two temples, from photographs
      terrace(k, 'ashlar', 20, 8.5, 0, 2.1, { b: .3, r: .8 }); k.box('ashlar', -20.15, 20.15, 0, .35, -8.65, 8.65, { col: false, capMat: 'slab' }); terrace(k, 'redash', 19, 6.9, 2.1, 4, { b: .35, r: 1.1, z: -.9 });
      for (const [x, o, hw] of [[-10, 0, 3], [10, -.6, 2.2]]) { const c = x + o; k.stair('ashlar', c - hw, c + hw, 0, 4, 12, 6, { rise: .29 });
        for (const e of [-1, 1]) { const a = e > 0 ? c + hw : c - hw - .75; k.slope('ashlar', a, a + .75, 0, .32, 4.05, 12.15, 5.9); k.box('plaster', a - .06, a + .81, 0, .36, 12, 12.5, { ao: 0, col: false }); } k.box('slab', c - hw - 1, c + hw + 1, 0, .16, 12.1, 14.2, { ao: .3 }); // landing
        for (const e of [-1, 1]) { k.geo('red', RING, x + e*6, 3, 5.75, { sx: .5, sy: .5 }); k.geo('plaster', SPH, x + e*6, 3, 5.6, { sx: .42, sy: .55, sz: .4 }); }
        k.at(x, -1.6, 0, 4, () => { for (const z of [-2.1, 2.1]) k.at(0, z, 0, 0, () => k.range({ w: 13, d: 4.2, h: 5.6, n: 2, back: z > 0, cross: true, mat: 'ashlar', upper: 'redash', frieze: false, slim: true }));
          k.box('plaster', -6.65, 6.65, 0, .3, 4.18, 4.3, { col: false, ao: 0 }); cordon(k, 6.5, 4.2, 3.02, { double: true, out: .24, h: .34 }); cordon(k, 6.5, 4.2, 5.02, { double: true, out: .28, h: .34 }); k.box('plaster', -6.4, 6.4, 5.58, 5.75, -4.1, 4.1, { ao: 0, capMat: 'floor' });
          for (let u = -5.6; u < 5.8; u += 1.4) k.box('inner', u - .11, u + .11, 3.92, 4.14, 4.19, 4.22, { col: false, ao: 0 }); // small sockets left in the upper wall
          const t = k.tier; k.tier = 3; for (let u = -5.4; u < 5.5; u += 1.8) k.box('ashlar', u - .45, u + .45, 5.75, 7.3, -.35, .35, { batter: .05, ao: 0 }); k.box('redash', -5.9, 5.9, 7.3, 7.75, -.35, .35, { ao: 0 }); cordon(k, 5.9, .35, 7.75, { out: .12, h: .2 }); k.tier = t; }); } }); }, // roof comb: only stubs survive, height is a guess
  s10(k, s, late) { k.at(0, 0, W, 0, () => { const w = s.d/2, d = s.w/2; k.box('plaster', -w, w, 0, 2.5, -d, d, { batter: .7, capMat: 'floor' }); k.box('red', -w + 1.2, w - 1.2, 2.5, s.h, -d + 1, d - 1.6, { batter: .5, capMat: 'floor' }); k.stair('plaster', -7, 7, 0, s.h, d + 4.6, d - 1.6, { sides: 1 });
      for (const e of [-1, 1]) k.oval('stone', 3.4, 2.6, 0, 3.4, { x: e*(w - 2), z: d, batter: .4 }); k.box('plaster', -.9, .9, s.h, s.h + .7, d - 6, d - 4.6);
      if (late) k.at(0, -d + 5, 0, s.h, () => k.range({ w: 9, d: 5, h: 3.4, n: 1, mat: 'plaster', frieze: false })); }); },
  stela1(k, s, late) { k.box('plaster', -4, 4, 0, .5, -4, 4, { batter: .1, capMat: 'floor' }); k.box('plaster', -2.6, 2.6, .5, .95, -2.6, 2.6, { batter: .1, capMat: 'floor' }); if (late) { k.box('glyph', -.65, .65, .95, 3.9, -.24, .24, { batter: .03 }); k.box('stone', -.45, .45, .95, 1.4, 1.2, 1.9); } },
  oval(k, s) { k.at(0, 0, N, 0, () => { // drawn 44 wide, scaled to the surveyed footprint; faces north, onto the plaza
      const H = [3.8, 6.8, 9.6, 12.2, 14.2], cope = (a, b, y) => k.oval('plaster', a, b, y - .26, y + .01, { p: 2.7, z: -1, col: false, ao: 0, capMat: 'slab' }); k.box('rubble', -18, 18, 0, H[0], -13, 11, { capMat: 'slab' });
      const wing = (w, n) => { k.range({ w, d: 4.6, h: H[0], n, mat: 'ashlar', upper: 'redash', frieze: false, slim: true }); cordon(k, w/2, 2.3, 2.12, { double: true }); cordon(k, w/2, 2.3, 3.32, { out: .22, h: .28 }); };
      for (const x of [-12.8, 12.8]) k.at(x, 13.3, 0, 0, () => wing(12, 2)); k.at(-20, -1, W, 0, () => wing(24, 3)); k.at(20, -1, E, 0, () => wing(24, 3)); k.box('ashlar', -22.9, 22.9, 0, .42, 15.6, 16.7, { capMat: 'slab', ao: .4 });
      for (const x of [-20.4, 20.4]) { k.oval('rubble', 2.3, 2.6, 0, H[0], { x, z: 13.2, batter: .15, p: 3, capMat: 'slab' }); k.oval('plaster', 2.3, 2.6, H[0] - .25, H[0] + .01, { x, z: 13.2, p: 3, col: false, ao: 0, capMat: 'slab' }); } // rounded corners of the base
      k.box('redrub', -6.8, 6.8, 0, H[0], 11, 15.3, { capMat: 'slab' }); [[17, 12], [14.4, 10], [11.8, 8.2], [9.2, 6.4]].forEach(([a, b], i) => { k.oval(i % 2 ? 'rubble' : 'redrub', a, b, H[i], H[i+1], { batter: .6, p: 2.7, z: -1, capMat: 'slab' }); cope(a - .5, b - .5, H[i+1]); });
      k.stair('ashlar', -4.6, 4.6, 0, H[0], 21, 15.4); for (const e of [-1, 1]) { const a = e > 0 ? 4.6 : -5.5; k.slope('ashlar', a, a + .9, 0, .35, H[0] + .1, 21.2, 15.3); } k.box('slab', -6, 6, 0, .16, 21.1, 23, { ao: .3 }); k.box('ashlar', -4.6, 4.6, 0, H[0], 10, 15.5, { capMat: 'slab' });
      k.stair('ashlar', -3.4, 3.4, H[0], H[4], 14.2, 5.9, { sides: .6 }); // masonry blocks beside the upper stair
      for (const e of [-1, 1]) { const a = e > 0 ? 4.1 : -6.9; k.box('ashlar', a, a + 2.8, H[0], H[2] + .3, 5.5, 10.4, { batter: .1, capMat: 'slab' }); k.box('plaster', a - .1, a + 2.9, H[2], H[2] + .3, 5.4, 10.5, { ao: 0, col: false, capMat: 'slab' }); }
      k.at(0, -3, 0, H[4], () => { k.range({ w: 7, d: 5, h: 3.8, n: 1, mat: 'ashlar', upper: 'redash', frieze: false, slim: true }); cordon(k, 3.5, 2.5, 2.12, { double: true }); cordon(k, 3.5, 2.5, 3.3, { out: .24, h: .3 }); }); }, s.w / 44); },
  arch(k) { // four-way gate, from photographs: coursed walls, straight-sided vaults to a flat capstone, stepped round-cornered base, broad paved ramps
    for (const [r, y] of [[6.6, 0], [5.95, .35], [5.3, .7]]) { k.oval('rubble', r, r, y, y + .23, { p: 7, col: false, capMat: 'slab' }); k.oval('plaster', r + .06, r + .06, y + .2, y + .35, { p: 7, ao: 0, capMat: 'slab' }); }
    for (const a of [0, N]) k.at(0, 0, a, 0, () => { k.ramp('slab', -3.9, 3.9, 0, 1.05, 12, 5.2); for (const e of [-1, 1]) { const x = e > 0 ? 3.9 : -4.25; k.slope('ashlar', x, x + .35, 0, .12, 1.17, 12.1, 5.2); } }); for (const a of [E, W]) k.at(0, 0, a, 0, () => { k.stair('ashlar', -2.4, 2.4, 0, 1.05, 7.7, 5.2, { rise: .21 }); for (const e of [-1, 1]) { const x = e > 0 ? 2.4 : -2.95; k.slope('ashlar', x, x + .55, 0, .2, 1.2, 7.9, 5.2); } });
    k.at(0, 0, 0, 1.05, () => { const J = 1.3, V = 1.42, L = 4.5, Y = 2.5, T = 4.15, q = { ao: 0 }; k.box('slab', -J, J, 0, .1, -L, L, { ao: 0 }); k.box('slab', -L, L, 0, .1, -J, J, { ao: 0 });
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const R = g => { const a = [x*g, x*L].sort((m, n) => m - n), b = [z*g, z*L].sort((m, n) => m - n); return k.rect(...a, ...b); }, cx = x*(J + L)/2, cz = z*(J + L)/2, hw = (L - J)/2;
        k.box('ashlar', cx - hw, cx + hw, 0, Y - .22, cz - hw, cz + hw); k.box('plaster', cx - hw - .05, cx + hw + .05, 0, .26, cz - hw - .05, cz + hw + .05, { col: false, ao: 0 }); cordon(k, hw, hw, Y - .24, { x: cx, z: cz, out: .13, h: .26 });
        k.prism('ashlar', R(V), R(.24), Y, T, q); k.collide('box', cx - hw, cx + hw, Y, 5.4, cz - hw, cz + hw); }
      k.box('ashlar', -.6, .6, T, T + .2, -L + .05, L - .05, { ao: 0, col: false }); k.box('ashlar', -L + .05, L - .05, T, T + .2, -.6, .6, { ao: 0, col: false }); // capstones
      k.box('redash', -L, L, T + .18, 4.9, -L, L, q); k.box('red', -L - .02, L + .02, T + .1, T + .22, -L - .02, L + .02, { ao: 0, col: false }); cordon(k, L, L, 4.9, { double: true, out: .26, h: .36 }); k.box('plaster', -L + .1, L - .1, 5.4, 5.55, -L + .1, L - .1, { ao: 0, capMat: 'floor' }); }); }
};

function terraces(k, hw, hd, ix, iz, n, H, tier) { for (let i = 0; i < n; i++) { k.tier = i ? 3 : tier; const y0 = H*i/n, y1 = H*(i+1)/n, a = hw - i*ix, b = hd - i*iz; k.box(i % 2 ? 'red' : 'plaster', -a, a, y0, y1, -b, b, { batter: .7, capMat: 'floor' }); k.box('plaster', -a + .4, a - .4, y1 - .4, y1, -b + .4, b - .4, { col: false, ao: 0, capMat: 'floor' }); } }

export const wallPoint = (w, a, g = 0) => [w.cx + (w.rx + g) * Math.cos(a), w.cz + (w.rz + g) * Math.sin(a)];
function wallLine(k, site, lines, h, t, mat) { k.tier = site.wall.tier; // surveyed line, broken where a causeway passes
  for (const l of lines) for (let i = 0; i + 1 < l.length; i++) { const [ax, az] = l[i], [bx, bz] = l[i+1], L = Math.hypot(bx-ax, bz-az), n = Math.max(1, Math.round(L / 6)), a = Math.atan2(-(bz-az), bx-ax);
    for (let j = 0; j < n; j++) { const u = (j + .5)/n, x = ax + (bx-ax)*u, z = az + (bz-az)*u; if (site.sacbes.some(s => segDist(x, z, s) < s.w/2 + 2)) continue; k.at(x, z, a, 0, () => k.box(mat, -L/n/2 - .3, L/n/2 + .3, 0, h, -t/2, t/2, { batter: .25, capMat: mat })); } } }
export function segDist(x, z, s) { const [ax, az] = s.from, [bx, bz] = s.to, dx = bx-ax, dz = bz-az, u = Math.max(-.05, Math.min(1, ((x-ax)*dx + (z-az)*dz) / (dx*dx + dz*dz))); return Math.hypot(x-ax-u*dx, z-az-u*dz); }
export const inWall = (w, x, z, g = 0) => ((x-w.cx)/(w.rx+g))**2 + ((z-w.cz)/(w.rz+g))**2 < 1;

export function buildCity(site, mats, year, replaced = new Set()) {
  reseed(11); const k = new Kit(), late = year >= 1000;
  for (const s of site.structures) { k.tier = s.tier; if (!replaced.has(s.id)) k.at(s.x, s.z, s.rot || 0, 0, () => build[s.id]?.(k, s, late)); else k.at(s.x, s.z, s.rot || 0, 0, () => k.collide('box', -s.w/2, s.w/2, 0, s.h, -s.d/2, s.d/2)); }
  wallLine(k, site, site.wall.inner, site.wall.h, site.wall.t, 'plaster'); wallLine(k, site, site.wall.outer, site.wall.outerH, site.wall.outerT, 'stone');
  for (const m of site.minor) { k.tier = 2; k.at(m.x, m.z, m.rot, 0, () => { const a = m.w/2, b = m.d/2; k.box('stone', -a, a, 0, m.h, -b, b, { batter: Math.min(.4, m.h*.3), capMat: 'floor' }); if (m.stair) { const f = m.stair === 'E' ? E : N, r = m.stair === 'E' ? a : b; k.at(0, 0, f, 0, () => k.stair('plaster', -3, 3, 0, m.h, r + m.h*1.1, r - .1, { sides: .5 })); } else k.stair('plaster', -1.2, 1.2, 0, m.h, b + m.h*1.3, b); }); }
  if (late) for (const [x0, x1] of [[-60, -44], [-6, 72]]) { k.tier = 2; for (let x = x0; x < x1; x += 4) k.box('stone', x, Math.min(x+4.1, x1), 0, 1.3 + rnd()*.35, 92.6, 93.5); }
  for (const s of site.sacbes) { k.tier = 2; const dx = s.to[0]-s.from[0], dz = s.to[1]-s.from[1], l = Math.hypot(dx, dz); k.at((s.from[0]+s.to[0])/2, (s.from[1]+s.to[1])/2, Math.atan2(dx, dz), 0, () => k.box('floor', -s.w/2, s.w/2, -.6, .32, -l/2, l/2, { batter: .3, ao: .3 })); }
  const g = new THREE.Group(); g.name = "Ek' Balam " + year; g.add(...k.meshes(mats)); const cols = k.cols;
  const T = town(site, mats, year, cols); g.add(...T.meshes, ...forest(site, mats, T.plots, cols)); g.userData.plots = T.plots; return { group: g, cols, homes: T.homes, far: T.far };
}

// One structure alone, centred on its own footprint, for export to Blender or as a scale template
export function buildOne(site, mats, id, year) { const s = site.structures.find(s => s.id === id), k = new Kit(); k.tier = s.tier; build[id]?.(k, { ...s }, year >= 1000); const g = new THREE.Group(); g.name = id; g.add(...k.meshes(mats)); return g; }

// House mounds from the 1994 survey maps: every platform stands where it was mapped. Heights come from the contour lines.
// The houses on top are filled in, except that each platform is given as many as its size allows.
function town(site, mats, year, cols) {
  const k = new Kit(), homes = { house: [], elite: [], stall: [] }, plots = [], late = year >= 1000;
  const put = (m, kind, lx, lz, r, sc, y) => { const c = Math.cos(m.rot || 0), s = Math.sin(m.rot || 0), x = m.x + lx*c + lz*s, z = m.z - lx*s + lz*c, a = r + (m.rot || 0), e = kind === 'elite'; homes[kind].push({ x, z, r: a, sc, y }); cols.push({ type: e ? 'box' : 'oval', p: 3, x, z, c: Math.cos(a), s: Math.sin(a), hx: (e ? .485 : .47)*sc, hz: (e ? .37 : .29)*sc, y0: y - .5, y1: y + sc*.5 }); };
  site.mounds.forEach((m, i) => { if (late && !m.kind && i % 5 > 1) m = { ...m, bare: true }; const a = m.w/2, b = m.d/2, toC = Math.atan2(site.precinct.cx - m.x, site.precinct.cz - m.z) - m.rot, f = Math.round(toC/E)*E, side = Math.abs(Math.sin(f)) > .5, r = side ? a : b, half = side ? b : a;
    k.tier = 1; plots.push({ x: m.x, z: m.z, r: Math.hypot(a, b) + 3 });
    k.at(m.x, m.z, m.rot, 0, () => {
      if (m.kind === 'temple') { const n = Math.max(2, Math.round(m.h/2)), st = Math.min(1.5, (Math.min(a, b) - 5)/n); for (let j = 0; j < n; j++) { k.tier = j ? 3 : 1; k.box(j % 2 ? 'red' : 'plaster', -a + j*st, a - j*st, j ? m.h*j/n : -2.5, m.h*(j+1)/n, -b + j*st, b - j*st, { batter: .35, capMat: 'floor' }); }
        k.tier = 3; const top = r - n*st, w = Math.min(3.4, half*.4); k.at(0, 0, f, 0, () => { k.stair('plaster', -w, w, 0, m.h, r + m.h*.35, Math.max(top, 2.4), { sides: .5, floor: -.5 }); k.at(0, -.6, 0, m.h, () => k.range({ w: Math.max(5, Math.min(12, (half - n*st)*1.6)), d: Math.min(5, Math.max(3.6, top*1.1)), h: 4, n: 1 })); }); return; }
      k.box(m.h > 1.1 ? 'plaster' : 'stone', -a, a, -2.5, m.h, -b, b, { batter: Math.min(.35, m.h*.25), capMat: 'floor' }); if (m.h > .5) k.at(0, 0, f, 0, () => k.stair('plaster', -1.6, 1.6, 0, m.h, r + m.h*1.25, r - .1, { floor: -.5 })); });
    if (m.kind === 'temple') return; if (m.bare) return; k.tier = 3; const y = m.h, area = m.w*m.d, lo = Math.min(m.w, m.d), hi = Math.max(m.w, m.d), long = m.d > m.w;
    if (m.kind === 'elite') { const ew = 15; if (hi > 30 && lo > 26) { put(m, 'elite', long ? -a + 7 : -hi*.24, long ? -hi*.22 : -b + 7, long ? E : 0, ew, y); put(m, 'elite', long ? 0 : hi*.27, long ? hi*.36 : 0, long ? N : -E, 13, y); } else put(m, 'elite', long ? -a + 6.4 : 0, long ? 0 : -b + 6.4, long ? E : 0, Math.min(ew, hi*.62), y); return; }
    const sc = 8.4 + (i % 4)*.5; if (area < 95) { put(m, 'house', 0, 0, long ? E : 0, Math.max(5.6, Math.min(8.2, hi)), y); return; }
    if (lo < 17) { const n = hi > 22 ? 2 : 1; for (let j = 0; j < n; j++) { const o = n > 1 ? (j ? 1 : -1)*hi*.25 : 0; put(m, 'house', long ? 0 : o, long ? o : 0, f, Math.min(sc, lo*.9, n > 1 ? hi*.45 : 99), y); } return; }
    const slots = [[0, -b + 3.4, 0], [-a + 3.4, 1.4, E], [a - 3.4, 1.4, -E], [0, b - 3.4, N]].filter(q => Math.abs(q[2] - f) % (2*Math.PI) > .1 || lo > 27), n = area < 420 ? 2 : area < 700 ? 3 : 4; slots.slice(0, n).forEach(q => put(m, 'house', q[0], q[1], q[2], Math.min(sc, lo*.42), y)); });
  for (const m of site.minor) for (let i = 0; i < m.house; i++) { const long = m.d > m.w, o = m.house > 1 ? (i ? 1 : -1)*Math.max(m.w, m.d)*.24 : 0; put(m, 'house', long ? 0 : o, long ? o : 0, long ? E : 0, Math.min(9.4, (Math.min(m.w, m.d) - .6)*1.45), m.h); }
  if (!late) for (const q of site.stalls || []) { homes.stall.push({ x: q[0], z: q[1], r: q[2], sc: 4.6, y: 0 }); market(k, q, cols); }
  const K = new Kit(); K.tier = 3; // distant house: one unit wide, matching the detailed model
  K.oval('stone', .5, .325, 0, .07, { p: 3, col: false }); K.oval('daub', .42, .25, .07, .27, { p: 3, col: false, ao: .1 }); K.box('inner', -.055, .055, .07, .24, .24, .256, { col: false }); 
  const ring = (a, b) => Array.from({ length: 24 }, (_, i) => { const t = i/24*2*S, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c)*Math.abs(c)**.6*a, Math.sign(s)*Math.abs(s)**.6*b]; }); K.prism('thatch', ring(.48, .31), ring(.3, .02), .24, .555, { ao: 0 });
  const far = K.meshes(mats).map(m => { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*9, uv.getY(i)*9); const I = new THREE.InstancedMesh(m.geometry, m.material, homes.house.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = 'houses_' + m.name; return I; });
  setInstances(far, homes.house); return { plots, homes, far, meshes: [...far, ...k.meshes(mats)] };
}
const iM = new THREE.Matrix4(), iQ = new THREE.Quaternion(), iU = new THREE.Vector3(0, 1, 0), iP = new THREE.Vector3(), iS = new THREE.Vector3();
export function setInstances(meshes, list) { for (const I of meshes) { I.count = list.length; list.forEach((h, i) => I.setMatrixAt(i, iM.compose(iP.set(h.x, h.y || 0, h.z), iQ.setFromAxisAngle(iU, h.r), iS.setScalar(h.sc)))); I.instanceMatrix.needsUpdate = true; } }
// Goods on mats in front of a stall. What was sold here is a guess: maize, pots, cloth, salt, obsidian.
function market(k, [x, z, r, kind = 0], cols) { k.tier = 3; k.at(x, z, r, 0, () => { const C = ['daub', 'red', 'yellow', 'green', 'white', 'blue'];
    for (const [X, Z] of [[-1.97, 1.5], [1.97, 1.5], [-1.97, -1.5], [1.97, -1.5]]) k.collide('box', X - .15, X + .15, 0, 2.2, Z - .15, Z + .15); k.collide('box', -2, 2, 0, 1.4, -1.6, -.75);
    for (const X of [-1.05, 1.05]) { k.box('thatch', X - .85, X + .85, 0, .03, .5, 1.9, { col: false, ao: 0 }); for (let i = 0; i < 6; i++) { const a = X - .55 + (i % 3)*.55, b = .85 + (i > 2 ? .6 : 0), j = (i + kind*2 + (X > 0 ? 3 : 0)) % 6;
        if ((kind + (X > 0)) % 3 === 0) { k.geo('daub', new THREE.LatheGeometry([[0, 0], [.12, 0], [.2, .14], [.17, .27], [.09, .33], [.13, .4]].map(p => new THREE.Vector2(...p)), 12), a, .03, b, { sx: 1 - (i % 2)*.25, sy: 1 - (i % 2)*.2, sz: 1 - (i % 2)*.25 }); }
        else if ((kind + (X > 0)) % 3 === 1) { k.geo('thatch', new THREE.CylinderGeometry(.24, .17, .2, 14), a, .13, b); k.geo(C[j], SPH, a, .22, b, { sx: .21, sy: .1, sz: .21 }); }
        else for (let l = 0; l < 3; l++) k.geo(C[(j + l) % 6], BOX, a, .06 + l*.06, b, { sx: .42, sy: .05, sz: .3, ry: (i + l)*.08 }); } } }); }
function treeGeo(cards, spread, hgt, size) { const pos = [], nor = [], uv = [], col = [], tier = [], c = new THREE.Vector3(0, hgt, 0);
  for (let i = 0; i < cards; i++) { const a = rnd()*6.28, e = rnd()*1.9 - .6, d = new THREE.Vector3(Math.cos(a)*Math.cos(e), Math.sin(e)*.85, Math.sin(a)*Math.cos(e)), ctr = c.clone().addScaledVector(d, spread*(.45 + rnd()*.55)), s = size*(.75 + rnd()*.5), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*3, rnd()*6, rnd()*3)), v = .62 + .38*Math.max(0, d.y + .4) + rnd()*.14;
    const p = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x, y]) => new THREE.Vector3(x*s, y*s, 0).applyQuaternion(q).add(ctr)); for (const j of [0,1,2,0,2,3]) { pos.push(...p[j].toArray()); nor.push(d.x, Math.abs(d.y) + .35, d.z); uv.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); col.push(v, v, v); tier.push(3); } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3], ['tier', tier, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); return g; }
function forest(site, mats, plots, cols) {
  const spots = [], w = site.precinct; let guard = 0;
  while (spots.length < (site.trees || 4680) && guard++ < 40000) { const a = rnd()*2*S, r = 24 + rnd()**.66 * 860, [x, z] = wallPoint(w, a, r); if (site.sacbes.some(s => segDist(x, z, s) < s.w/2 + 5) || plots.some(p => Math.hypot(p.x-x, p.z-z) < p.r + 2)) continue; if (r < 560 && rnd() < .5 && !sink(site.rejolladas, x, z)) continue; spots.push([x, z, .65 + rnd()*.75]); }
  for (const [x, z] of [[-70, 128], [40, 118], [100, 170], [-86, 190], [45, 20], [-52, 6], [120, 100], [-130, 40], [-140, -10], [130, -30], [40, -110],
    [28, 121], [37, 127], [31, 136], [42, 141], [34, 149], [28, 160], [39, 168], [22, 172], [45, 118], [3, 121], [2, 97], [-40, 74], [-44, 88], [50, 72], [47, 90], [10, 84], [-48, 28], [52, 16], // central plaza trees, after the photographs
    [-150, 70], [-145, 110], [-125, 165], [-60, 192], [70, 192], [120, 160], [145, 60], [150, 15], [110, -45], [-60, -92], [-135, -45], [-150, 20]]) spots.push([x, z, .85 + (Math.abs(x*7 + z) % 10)/25]); // shade trees inside the precinct
  for (const h of site.rejolladas) for (let i = 0; i < h.rx*h.rz/54; i++) { const a = rnd()*2*S, r = Math.sqrt(rnd())*.85, c = Math.cos(h.rot || 0), q = Math.sin(h.rot || 0), u = Math.cos(a)*r*h.rx, v = Math.sin(a)*r*h.rz; spots.push([h.x + u*c + v*q, h.z - u*q + v*c, .8 + rnd()*.5]); } // moist hollows, where trees grow best
  const kinds = [[treeGeo(58, 3.7, 6.2, 1.55), 5], [treeGeo(42, 2.7, 3.7, 1.3), 3], [treeGeo(80, 5.2, 9, 1.95), 8]], out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  kinds.forEach(([g, th], i) => { const all = spots.filter((_, j) => j % 3 === i), T = new Kit(); T.tier = 3; const ring = (r, o) => Array.from({ length: 8 }, (_, a) => [Math.cos(a*S/4)*r + o, Math.sin(a*S/4)*r]); T.prism('wood', ring(.34, 0), ring(.17, .3), 0, th, { ao: .5 });
    const trunk = T.meshes(mats)[0].geometry, cells = {}; for (const q of all) (cells[Math.floor(q[0]/260) + '_' + Math.floor(q[1]/260)] ||= []).push(q); // squares, so trees out of view cost nothing
    for (const list of Object.values(cells)) for (const [geo, mat] of [[g, mats.leaf], [trunk, mats.wood]]) { const I = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, s], j) => I.setMatrixAt(j, M.compose(new THREE.Vector3(x, sink(site.rejolladas, x, z), z), q.setFromAxisAngle(up, x*7), new THREE.Vector3(s, s, s)))); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); I.name = 'trees'; out.push(I); }
    for (const [x, z, s] of all) cols.push({ type: 'oval', p: 2, x, z, c: 1, s: 0, hx: .35*s, hz: .35*s, y0: -15, y1: 8 }); }); return out;
}
