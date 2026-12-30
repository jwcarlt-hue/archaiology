// Painted-in-code surfaces. Swap any of these for scanned PBR sets later.
import * as THREE from 'three';
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const reseed = s => { seed = s; };
const E2 = Math.PI/2, canvas = (s, fn) => { const c = document.createElement('canvas'); c.width = c.height = s; fn(c.getContext('2d'), s); return c; };
function blotch(g, s, n, r0, r1, col, a) { for (let i = 0; i < n; i++) { const x = rnd()*s, y = rnd()*s, r = r0 + rnd()*(r1-r0);
  for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { if (x+ox+r < 0 || x+ox-r > s || y+oy+r < 0 || y+oy-r > s) continue; const q = g.createRadialGradient(x+ox, y+oy, 0, x+ox, y+oy, r); q.addColorStop(0, `rgba(${col},${a*rnd()})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x+ox-r, y+oy-r, 2*r, 2*r); } } }
function grain(g, s, k) { const d = g.getImageData(0, 0, s, s); for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - .5) * k; d.data[i] += n; d.data[i+1] += n; d.data[i+2] += n; } g.putImageData(d, 0, 0); }
function plaster(base, stain, wear, worn) { return canvas(512, (g, s) => { g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, s, s);
  blotch(g, s, 60, 30, 120, stain, .3); blotch(g, s, 40, 20, 90, '255,250,235', .18); if (worn) blotch(g, s, 26 * worn, 4, 26, wear, .85);
  g.strokeStyle = 'rgba(70,50,35,.16)'; for (let i = 0; i < 9; i++) { let x = rnd()*s, y = rnd()*s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 12; k++) g.lineTo(x += (rnd()-.5)*26, y += (rnd()-.4)*20); g.stroke(); } grain(g, s, 16); }); }
const stone = canvas(512, (g, s) => { g.fillStyle = '#8e8270'; g.fillRect(0, 0, s, s); const rows = 10, h = s / rows;
  for (let r = 0; r < rows; r++) { const n = 6 + (r % 2), w = s / n; for (let i = -1; i <= n; i++) { const v = 165 + rnd()*45, x = i*w + (r % 2) * w/2; g.fillStyle = `rgb(${v+8},${v-4},${v-26})`; for (const o of [0, s, -s]) { g.beginPath(); g.roundRect(x+o+2, r*h+2, w-4, h-4, 5); g.fill(); } } }
  blotch(g, s, 60, 12, 70, '80,72,55', .35); grain(g, s, 26); });
// Coursed limestone under a thin worn limewash, and the rougher slab paving of the ball court aprons
// Returns a colour canvas and a matching height canvas, so joints sink and each stone has a rounded face
function courses(rows, per, gap, wob, { tint = [1, .93, .79], round = 6, wash = .95, spread = 34 } = {}) { const S = 1024, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, C = mk(), H = mk(), g = C.getContext('2d'), b = H.getContext('2d'), h = S/rows;
  g.fillStyle = `rgb(${tint.map(v => Math.round(v*146)).join()})`; g.fillRect(0, 0, S, S); b.fillStyle = '#383838'; b.fillRect(0, 0, S, S);
  for (let r = 0; r < rows; r++) { const e = [0]; while (e.at(-1) < S) e.push(e.at(-1) + S/per*(.65 + rnd()*.7)); const f = S/e.at(-1), o = rnd()*S;
    for (let i = 0; i + 1 < e.length; i++) { const x = (e[i]*f + o) % S, w = (e[i+1] - e[i])*f, v = 218 - spread + rnd()*spread*1.6, warm = 1 + (rnd() > .8 ? .05 : 0), up = 172 + rnd()*62, j = Array.from({ length: 8 }, () => (rnd() - .5)*wob), q = [[gap + j[0], gap + j[1]], [w - gap + j[2], gap + j[3]], [w - gap + j[4], h - gap + j[5]], [gap + j[6], h - gap + j[7]]];
      for (const dx of [0, -S]) for (const dy of r ? [0] : [0, S]) { const path = (k, s) => { k.beginPath(); const p = q.map(([a, c]) => [x + dx + a + (w/2 - a)*s, r*h + dy + c + (h/2 - c)*s]); for (let n = 0; n < 4; n++) { const A = p[n], B = p[(n+1) % 4], D = p[(n+3) % 4], l = Math.hypot(B[0]-A[0], B[1]-A[1]) || 1, m = Math.hypot(D[0]-A[0], D[1]-A[1]) || 1, u = Math.min(round, l/2, m/2); const s0 = [A[0] + (D[0]-A[0])/m*u, A[1] + (D[1]-A[1])/m*u], s1 = [A[0] + (B[0]-A[0])/l*u, A[1] + (B[1]-A[1])/l*u]; n ? k.lineTo(...s0) : k.moveTo(...s0); k.quadraticCurveTo(...A, ...s1); } k.closePath(); };
        path(g, 0); g.fillStyle = `rgb(${Math.min(255, v*tint[0]*warm)},${v*tint[1]},${v*tint[2]/warm})`; g.fill(); for (let n = 0; n < 4; n++) { path(b, n*.07); const z = 70 + (up - 70)*Math.sin((n + 1)/4*E2); b.fillStyle = `rgb(${z},${z},${z})`; b.fill(); } } } }
  blotch(g, S, 70, 20, 130, tint.map(v => Math.min(255, Math.round(v*228))).join(), wash); blotch(g, S, 90, 10, 60, tint.map(v => Math.round(v*110)).join(), .28); grain(g, S, 18); { const q = document.createElement('canvas'); q.width = q.height = 320; const u = q.getContext('2d'); u.imageSmoothingQuality = b.imageSmoothingQuality = 'high'; u.drawImage(H, 0, 0, 320, 320); b.drawImage(q, 0, 0, S, S); } blotch(b, S, 260, 4, 18, '90,90,90', .35); blotch(b, S, 260, 4, 18, '235,235,235', .3); return [C, H]; }
const thatch = canvas(512, (g, s) => { g.fillStyle = '#7d6a46'; g.fillRect(0, 0, s, s); for (let i = 0; i < 9000; i++) { const x = rnd()*s, y = rnd()*s, v = 70 + rnd()*110; g.strokeStyle = `rgba(${v+30},${v+10},${v*.62},.55)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd()-.5)*7, y + 18 + rnd()*30); g.stroke(); }
  for (let y = 0; y < s; y += 64) { const q = g.createLinearGradient(0, y, 0, y+18); q.addColorStop(0, 'rgba(30,20,8,.5)'); q.addColorStop(1, 'rgba(30,20,8,0)'); g.fillStyle = q; g.fillRect(0, y, s, 18); } });
const daub = canvas(256, (g, s) => { g.fillStyle = '#a5855c'; g.fillRect(0, 0, s, s); for (let x = 0; x < s; x += 11) { g.fillStyle = `rgba(70,48,26,${.25+rnd()*.35})`; g.fillRect(x, 0, 3, s); } blotch(g, s, 30, 10, 60, '196,164,118', .7); grain(g, s, 22); });
const wood = canvas(256, (g, s) => { g.fillStyle = '#5b412a'; g.fillRect(0, 0, s, s); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(25,14,6,${rnd()*.3})`; g.fillRect(0, rnd()*s, s, 1+rnd()*2); } });
const glyph = canvas(512, (g, s) => { g.fillStyle = '#b9ab92'; g.fillRect(0, 0, s, s); const n = 6, c = s / n; g.lineWidth = 4; g.strokeStyle = '#54452f'; g.fillStyle = '#cfc2a8';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i*c + 7, y = j*c + 7, w = c - 14; g.beginPath(); g.roundRect(x, y, w, w, 18); g.fill(); g.stroke();
    for (let k = 0; k < 4; k++) { g.beginPath(); const a = x + 14 + rnd()*(w-28), b = y + 14 + rnd()*(w-28); rnd() > .5 ? g.arc(a, b, 5 + rnd()*13, 0, 3 + rnd()*3.3) : g.roundRect(a-12, b-7, 24, 14, 6); g.stroke(); } } blotch(g, s, 40, 8, 50, '80,66,44', .4); grain(g, s, 20); });
const leaves = canvas(256, (g, s) => { for (let i = 0; i < 210; i++) { const a = rnd()*6.28, r = Math.sqrt(rnd()) * s*.43, v = .85 + rnd()*.75; g.save(); g.translate(s/2 + Math.cos(a)*r, s/2 + Math.sin(a)*r); g.rotate(rnd()*6.28); g.fillStyle = `rgb(${74*v},${112*v},${40*v})`; g.beginPath(); g.ellipse(0, 0, 15, 6, 0, 0, 6.3); g.fill(); g.restore(); } });
const tex = (c, m) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1/m, 1/m); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export const uEvidence = { value: 0 };
// Adds the "how sure are we" view to a material: green published, amber described, magenta filled in
export function evidence(mat) { mat.onBeforeCompile = s => { s.uniforms.uEvidence = uEvidence;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tier; varying float vTier;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTier = tier;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTier; uniform float uEvidence;')
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 tc = vTier < 1.5 ? vec3(.10,.55,.42) : vTier < 2.5 ? vec3(.95,.62,.10) : vec3(.72,.16,.46); diffuseColor.rgb = mix(diffuseColor.rgb, tc * (.45 + dot(diffuseColor.rgb, vec3(.6))), uEvidence);'); };
  mat.customProgramCacheKey = () => 'evidence'; return mat; }

export function makeMaterials(year) {
  reseed(7); const late = year >= 1000, k = late ? 3 : .3;
  const M = (c, m, o = {}) => { const t = tex(c, m); return evidence(new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.2, roughness: .93, vertexColors: true, ...o })); };
  const B = ([c, h], m, s = 5) => evidence(new THREE.MeshStandardMaterial({ map: tex(c, m), bumpMap: Object.assign(tex(h, m), { colorSpace: THREE.NoColorSpace }), bumpScale: s, roughness: .95, vertexColors: true }));
  const pl = plaster('226,212,184', '176,148,108', '150,132,104', late ? 2 : 0);
  return { plaster: M(pl, 5), white: M(plaster('252,247,234', '222,208,180', '200,188,164', 0), 5), red: M(plaster('152,60,42', '112,38,28', '214,190,158', k), 5), yellow: M(plaster('204,158,70', '164,116,46', '224,206,166', k), 5), green: M(plaster('78,130,92', '46,90,64', '200,196,160', k), 4), black: M(plaster('42,38,36', '22,20,20', '92,84,74', .4), 5),
    floor: M(plaster('214,200,172', '170,146,110', '150,132,100', late ? 3 : 1), 7), stone: M(stone, 4), thatch: M(thatch, 3, { side: THREE.DoubleSide }), daub: M(daub, 2.5), wood: (m => { m.map.rotation = Math.PI/2; return m; })(M(wood, 2)),
    ashlar: B(courses(12, 7, 3, 5), 3.2), slab: B(courses(9, 5, 5, 22, { round: 16 }), 3.6), redash: B(courses(12, 7, 3, 5, { tint: [.72, .33, .24], spread: 26, wash: .7 }), 3.2), rubble: B(courses(15, 7, 3, 14, { round: 24, spread: 48, wash: .55 }), 3.4), redrub: B(courses(15, 7, 3, 14, { tint: [.7, .33, .24], round: 24, spread: 30, wash: .6 }), 3.4), glyph: M(glyph, 2, { bumpScale: 4 }), inner: M(plaster('150,134,108', '110,92,66', '90,76,56', 1), 5), blue: M(plaster('70,142,154', '40,100,118', '200,190,160', k), 4),
    leaf: evidence(new THREE.MeshStandardMaterial({ map: Object.assign(new THREE.CanvasTexture(leaves), { colorSpace: THREE.SRGBColorSpace }), alphaTest: .45, side: THREE.DoubleSide, roughness: .9, vertexColors: true })) };
}
export const detailCanvas = canvas(512, (g, s) => { g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); blotch(g, s, 260, 4, 40, '40,40,40', .5); blotch(g, s, 260, 3, 26, '225,225,225', .5); grain(g, s, 70); });
