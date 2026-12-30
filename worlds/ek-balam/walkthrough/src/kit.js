// Construction kit: solids, stairs and rooms that carry their own colliders.
import * as THREE from 'three';
import { panel, field } from './relief.js';

export class Kit {
  constructor() { this.parts = {}; this.cols = []; this.t = { x: 0, y: 0, z: 0, c: 1, s: 0, k: 1 }; this.stack = []; this.tier = 2; }
  // Place following solids at x,z, turned so that local +z (the front) faces: 0 south, PI/2 east, PI north, -PI/2 west
  at(x, z, rot, y, fn, k = 1) { // k scales the plan, not the height
    this.stack.push(this.t); const p = this.t; x *= p.k; z *= p.k;
    const wx = p.x + x * p.c + z * p.s, wz = p.z - x * p.s + z * p.c, a = Math.atan2(p.s, p.c) + rot;
    this.t = { x: wx, y: p.y + y, z: wz, c: Math.cos(a), s: Math.sin(a), k: p.k * k }; fn(); this.t = this.stack.pop();
  }
  w(x, y, z) { const t = this.t; x *= t.k; z *= t.k; return [t.x + x * t.c + z * t.s, t.y + y, t.z - x * t.s + z * t.c]; }
  part(m) { return this.parts[m] ||= { pos: [], nor: [], uv: [], col: [], tier: [] }; }
  tri(m, a, b, c, ua, ub, uc, out, shade) {
    let ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2], vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    nx /= l; ny /= l; nz /= l;
    if (nx*out[0] + ny*out[1] + nz*out[2] < 0) { [b, c, ub, uc] = [c, b, uc, ub]; nx = -nx; ny = -ny; nz = -nz; }
    const p = this.part(m);
    for (const [v, u] of [[a, ua], [b, ub], [c, uc]]) {
      p.pos.push(...v); p.nor.push(nx, ny, nz); p.uv.push(...u); const k = shade ? shade(v) : 1; p.col.push(k, k, k); p.tier.push(this.tier);
    }
  }
  // Convex solid from a bottom outline to a top outline, both lists of local [x,z]
  prism(m, bot, top, y0, y1, { capMat, ao = 1 } = {}) {
    const n = bot.length, mid = [0, 0]; for (const p of [...bot, ...top]) { mid[0] += p[0] / (2*n); mid[1] += p[1] / (2*n); }
    const C = this.w(mid[0], (y0 + y1) / 2, mid[1]), B = bot.map(p => this.w(p[0], y0, p[1])), T = top.map(p => this.w(p[0], y1, p[1]));
    const base = B[0][1], shade = v => 1 - 0.32 * ao * Math.exp(-(v[1] - base) * 1.6); let run = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, len = Math.hypot(B[j][0]-B[i][0], B[j][2]-B[i][2]);
      const q = [B[i], B[j], T[j], T[i]], f = [0, 1, 2].map(k => (q[0][k]+q[1][k]+q[2][k]+q[3][k]) / 4 - C[k]);
      const uv = [[run, B[i][1]], [run+len, B[j][1]], [run+len, T[j][1]], [run, T[i][1]]];
      // Split tall faces so the contact shading stays near the base
      if (y1 - y0 > 1.5) {
        const g = 0.8 / (y1 - y0), L = (a, b) => a.map((v, k) => v + (b[k] - v) * g);
        const mi = L(q[0], q[3]), mj = L(q[1], q[2]), ui = L(uv[0], uv[3]), uj = L(uv[1], uv[2]);
        this.quad(m, [q[0], q[1], mj, mi], [uv[0], uv[1], uj, ui], f, shade); this.quad(m, [mi, mj, q[2], q[3]], [ui, uj, uv[2], uv[3]], f, shade);
      } else this.quad(m, q, uv, f, shade);
      run += len;
    }
    for (let i = 1; i < n - 1; i++) {
      this.tri(capMat || m, T[0], T[i], T[i+1], ...[T[0], T[i], T[i+1]].map(v => [v[0], v[2]]), [0, 1, 0]);
      this.tri(m, B[0], B[i], B[i+1], ...[B[0], B[i], B[i+1]].map(v => [v[0], v[2]]), [0, -1, 0]);
    }
  }
  quad(m, q, uv, f, sh) { this.tri(m, q[0], q[1], q[2], uv[0], uv[1], uv[2], f, sh); this.tri(m, q[0], q[2], q[3], uv[0], uv[2], uv[3], f, sh); }
  rect(x0, x1, z0, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
  box(m, x0, x1, y0, y1, z0, z1, { batter = 0, col = true, ...o } = {}) {
    this.prism(m, this.rect(x0, x1, z0, z1), this.rect(x0+batter, x1-batter, z0+batter, z1-batter), y0, y1, o);
    if (col) this.collide('box', x0+batter/2, x1-batter/2, y0, y1, z0+batter/2, z1-batter/2);
  }
  collide(type, x0, x1, y0, y1, z0, z1, extra) {
    const c = this.w((x0+x1)/2, 0, (z0+z1)/2), t = this.t;
    this.cols.push({ type, x: c[0], z: c[2], c: t.c, s: t.s, hx: (x1-x0)/2 * t.k, hz: (z1-z0)/2 * t.k, y0: y0 + t.y, y1: y1 + t.y, ...extra });
  }
  oval(m, rx, rz, y0, y1, { batter = 0, x = 0, z = 0, p = 2, seg = 56, col = true, ...o } = {}) {
    const ring = (a, b) => Array.from({ length: seg }, (_, i) => { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      return [x + Math.sign(c) * Math.abs(c) ** (2/p) * a, z + Math.sign(s) * Math.abs(s) ** (2/p) * b]; });
    this.prism(m, ring(rx, rz), ring(rx-batter, rz-batter), y0, y1, o);
    if (col) this.collide('oval', x-rx+batter/2, x+rx-batter/2, y0, y1, z-rz+batter/2, z+rz-batter/2, { p });
  }
  // Rises from y0 at zb (front) to y1 at zt (back)
  stair(m, x0, x1, y0, y1, zb, zt, { rise = 0.27, sides, floor = y0 } = {}) {
    const n = Math.max(1, Math.round((y1-y0) / rise)), r = (y1-y0) / n, g = (zb-zt) / n;
    for (let i = 0; i < n; i++) this.box(m, x0, x1, Math.max(floor, y0 + r * i - 1.2), y0 + r * (i+1), zt - 0.02, zb - g * i, { col: false, ao: 0.55 });
    this.box(m, x0, x1, y1 - 0.3, y1, zt - 0.9, zt, { ao: 0, col: false }); this.climb(x0, x1, floor, y0, y1, zb, zt);
    if (sides) for (const [a, b] of [[x0-sides, x0], [x1, x1+sides]]) this.slope('plaster', a, b, floor, y0 + .3, y1 + .3, zb + .15, zt - .2);
  }
  ramp(m, x0, x1, y0, y1, zb, zt) {
    const A = [[x0,y0,zb],[x1,y0,zb],[x1,y1,zt],[x0,y1,zt]].map(p => this.w(...p)), u = A.map(p => [p[0], p[2]]);
    this.quad(m, A, u, [0, 1, 0]);
    for (const x of [x0, x1]) { const q = [[x,y0,zb],[x,y1,zt],[x,y0,zt]].map(p => this.w(...p)), o = this.w(x === x0 ? -1 : 1, 0, 0), c = this.w(0,0,0);
      this.tri(m, ...q, ...q.map(p => [p[0]+p[2], p[1]]), o.map((v, i) => v - c[i])); }
    this.climb(x0, x1, y0, y0, y1, zb, zt);
  }
  // Walkable incline with a flat landing at the top, so nobody drops into the joint behind the last step
  climb(x0, x1, floor, ya, yb, zb, zt) { this.collide('ramp', x0, x1, floor, yb, zt - .9, zb, { ya: ya + this.t.y, run: (zb - zt) * this.t.k }); }
  // Sloping balustrade beside a stair
  slope(m, x0, x1, floor, ya, yb, zb, zt) {
    const P = (x, y, z) => this.w(x, y, z), c = P(0, 0, 0), dir = (x, y, z) => P(x, y, z).map((v, i) => v - c[i]);
    const face = (q, uv, d) => this.quad(m, q, uv, d), q = [P(x0,ya,zb), P(x1,ya,zb), P(x1,yb,zt), P(x0,yb,zt)], l = Math.hypot(zb-zt, yb-ya);
    face(q, [[0,0],[x1-x0,0],[x1-x0,l],[0,l]], [0,1,0]); face([P(x0,floor,zb), P(x1,floor,zb), P(x1,ya,zb), P(x0,ya,zb)], [[0,0],[x1-x0,0],[x1-x0,ya-floor],[0,ya-floor]], dir(0,0,1)); face([P(x0,floor,zt), P(x1,floor,zt), P(x1,yb,zt), P(x0,yb,zt)], [[0,0],[x1-x0,0],[x1-x0,yb-floor],[0,yb-floor]], dir(0,0,-1));
    for (const x of [x0, x1]) face([P(x,floor,zb), P(x,ya,zb), P(x,yb,zt), P(x,floor,zt)], [[zb,floor],[zb,ya],[zt,yb],[zt,floor]], dir(x === x0 ? -1 : 1, 0, 0));
    this.climb(x0, x1, floor, ya, yb, zb, zt);
  }
  // Any three.js geometry, in local space, for sculpture
  geo(m, g, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    g = g.index ? g.toNonIndexed() : g; const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    const N = new THREE.Matrix3().getNormalMatrix(M), P = g.attributes.position, Q = g.attributes.normal, v = new THREE.Vector3(), p = this.part(m), t = this.t;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M); const w = this.w(v.x, v.y, v.z); p.pos.push(...w); p.uv.push(w[0] + w[2], w[1]);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); p.nor.push(v.x*t.c + v.z*t.s, v.y, -v.x*t.s + v.z*t.c); p.col.push(1, 1, 1); p.tier.push(this.tier);
    }
  }
  // Carved stucco panel drawn in relief.js, facing +z
  relief(name, x0, x1, y0, y1, z, o) {
    const q = panel(name, x0, x1, y0, y1, z, o), p = (this.reliefs ||= {})[name] ||= { pos: [], nor: [], uv: [], tier: [], idx: [] }, b = p.pos.length / 3, t = this.t;
    for (const v of q.pos) { p.pos.push(...this.w(...v)); p.nor.push(t.s, 0, t.c); p.tier.push(this.tier); } p.uv.push(...q.uv); for (const i of q.idx) p.idx.push(i + b);
  }
  // A vaulted masonry range, front to +z, floor at y 0. Every room has a doorway you can walk through.
  range({ w, d, h, n = 1, mat = 'red', trim = 'plaster', door = 1.35, back = false, wall = 0.6, frieze = true, plinth = 0, cross = false, roof: tile = trim, inside = 'inner', dado, colon = trim, lintel = 'wood', upper = mat, slim = false }) {
    const W = w/2, D = d/2, dh = Math.min(2.25, Math.max(1.9, h * 0.55)), sp = Math.max(dh + .02, h * 0.56), roof = h - 0.45, cell = (w - wall) / n;
    if (plinth) { this.box(trim, -W-0.5, W+0.5, 0, plinth, -D-0.4, D+0.9, { batter: 0.08 }); return this.at(0, 0, 0, plinth, () => this.range({ w, d, h: h - plinth, n, mat, trim, door, back, wall, frieze, cross, roof: tile, inside, dado, colon, lintel, upper, slim })); }
    const holes = Array.from({ length: n }, (_, i) => -W + wall/2 + cell * (i + 0.5));
    const pierced = (z0, z1, m) => { let x = -W;
      for (const c of holes) { this.box(m, x, c - door/2, 0, sp, z0, z1); this.box(m, c - door/2, c + door/2, dh, sp, z0, z1, { ao: 0 }); this.box(lintel, c - door/2 - 0.12, c + door/2 + 0.12, dh - 0.14, dh + 0.02, z0 - 0.01, z1 + 0.01, { col: false, ao: 0 }); x = c + door/2; }
      this.box(m, x, W, 0, sp, z0, z1); };
    pierced(D - wall, D, mat);
    if (back) pierced(-D, -D + wall, mat); else { this.box(mat, -W, W, 0, sp, -D, -D + wall); this.box(inside, -W + wall, W - wall, 0, sp, -D + wall, -D + wall + .03, { col: false }); }
    for (let i = 0; i <= n; i++) { const x = -W + wall/2 + cell * i, e = i === 0 || i === n;
      if (!e && cross) { this.box(inside, x - wall/2, x + wall/2, 0, sp, -D + wall, -0.55); this.box(inside, x - wall/2, x + wall/2, 0, sp, 0.55, D - wall); this.box(inside, x - wall/2, x + wall/2, dh, sp, -0.55, 0.55); }
      else this.box(e ? mat : inside, x - wall/2, x + wall/2, 0, sp, -D + wall, D - wall); }
    // Corbelled vault
    const R = this.rect.bind(this);
    this.prism(inside, R(-W + .02, W - .02, D-wall-0.02, D-wall), R(-W + .02, W - .02, 0.18, D-wall), sp, roof, { ao: 0 });
    this.prism(inside, R(-W + .02, W - .02, -D+wall, -D+wall+0.02), R(-W + .02, W - .02, -D+wall, -0.18), sp, roof, { ao: 0 });
    // Upper zone with mouldings
    for (const [z0, z1] of [[D - wall, D], [-D, -D + wall]]) this.box(upper, -W, W, sp, roof, z0, z1, { col: false, ao: 0 });
    for (const [x0, x1] of [[-W, -W + wall], [W - wall, W]]) this.box(upper, x0, x1, sp, roof, -D + wall, D - wall, { col: false, ao: 0 });
    this.box(trim, -W - 0.05, W + 0.05, roof, h, -D - 0.05, D + 0.05, { ao: 0, capMat: tile === trim ? 'floor' : tile });
    // Painted border round the inside walls, as recorded in Room 33
    if (dado) { const q = { col: false, ao: 0 }, a = W - wall, b = D - wall; this.box(dado, -a, a, .5, .72, -b, -b + .05, q); for (let i = 0; i < n; i++) { const c = -W + wall/2 + cell*(i + .5), e = (cell - wall)/2; this.box(dado, c - e, c - e + .04, .5, .72, -b, b, q); this.box(dado, c + e - .04, c + e, .5, .72, -b, b, q); } }
    const band = (y0, y1, o, m) => { for (const [z0, z1] of [[D, D + o], [-D - o, -D]]) this.box(m, -W - o, W + o, y0, y1, z0, z1, { col: false, ao: 0 });
      for (const [x0, x1] of [[-W - o, -W], [W, W + o]]) this.box(m, x0, x1, y0, y1, -D, D, { col: false, ao: 0 }); };
    if (!slim) { band(sp - 0.05, sp + 0.13, 0.16, trim); band(sp + 0.13, sp + 0.25, 0.09, trim); band(h - 0.5, h - 0.28, 0.12, trim); band(h - 0.28, h - 0.04, 0.24, tile); } band(0, 0.28, 0.08, trim);
    if (frieze) { const y0 = sp + 0.32, y1 = h - 0.56, s = y1 - y0; if (s > 0.45) for (let x = -W + 0.5; x < W - 0.3; x += 0.42) this.geo(colon, COLONNETTE, x, (y0+y1)/2, D + 0.02, { sy: s }); }
  }
  meshes(mats) {
    const carved = Object.entries(this.reliefs || {}).map(([n, p]) => { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p.pos, 3], ['normal', p.nor, 3], ['uv', p.uv, 2], ['tier', p.tier, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(p.idx); const m = new THREE.Mesh(g, field(n).mat); m.name = 'relief_' + n; m.castShadow = m.receiveShadow = true; return m; });
    return carved.concat(Object.entries(this.parts).map(([m, p]) => { const g = new THREE.BufferGeometry();
      for (const [k, a, n] of [['position', p.pos, 3], ['normal', p.nor, 3], ['uv', p.uv, 2], ['color', p.col, 3], ['tier', p.tier, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
      const mesh = new THREE.Mesh(g, mats[m]); mesh.name = 'mat_' + m; mesh.castShadow = mesh.receiveShadow = true; return mesh; }));
  }
}
const COLONNETTE = new THREE.CylinderGeometry(0.1, 0.1, 1, 7, 1, true);

// Spatial index over colliders for walking
export const sink = (hollows, x, z) => { let y = 0; for (const h of hollows) { const c = Math.cos(h.rot || 0), s = Math.sin(h.rot || 0), dx = x - h.x, dz = z - h.z, d = Math.hypot((dx*c - dz*s)/h.rx, (dx*s + dz*c)/h.rz); if (d < 1) y = Math.min(y, -h.depth*(.5 + .5*Math.cos(Math.PI*d))); } return y; };
export class Ground {
  constructor(cols, hollows = []) { this.hollows = hollows; this.g = new Map(); for (const c of cols) { const r = Math.hypot(c.hx, c.hz) + 0.5, ex = Math.min(r, Math.abs(c.hx*c.c) + Math.abs(c.hz*c.s) + 0.5), ez = Math.min(r, Math.abs(c.hx*c.s) + Math.abs(c.hz*c.c) + 0.5);
    for (let i = Math.floor((c.x-ex)/8); i <= Math.floor((c.x+ex)/8); i++) for (let j = Math.floor((c.z-ez)/8); j <= Math.floor((c.z+ez)/8); j++) { const k = i * 4096 + j; (this.g.get(k) || this.g.set(k, []).get(k)).push(c); } } }
  *tops(x, z) {
    for (const c of this.g.get(Math.floor(x/8) * 4096 + Math.floor(z/8)) || []) {
      const dx = x - c.x, dz = z - c.z, u = dx*c.c - dz*c.s, v = dx*c.s + dz*c.c;
      if (Math.abs(u) > c.hx || Math.abs(v) > c.hz) continue;
      if (c.type === 'oval' && Math.abs(u/c.hx) ** c.p + Math.abs(v/c.hz) ** c.p > 1) continue;
      yield [c.type === 'ramp' ? c.ya + (c.y1 - c.ya) * Math.min(1, (c.hz - v) / c.run) : c.y1, c.y0, c.type === 'ramp' ? .45 : 0];
    }
  }
  height(x, z, feet, step = 0.6) { let h = sink(this.hollows, x, z); for (const [t] of this.tops(x, z)) if (t <= feet + step && t > h) h = t; return h; }
  blocked(x, z, feet, r = 0.28, step = 0.6, tall = 1.7) {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const [t, b, steep] of this.tops(x + Math.cos(a)*r, z + Math.sin(a)*r)) if (t > feet + step + steep && b < feet + tall) return true; }
    return false;
  }
}
