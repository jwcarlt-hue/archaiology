// Carved stucco as height maps: each panel is drawn as shapes, then turned into real depth, shading and shadow.
// The big mask panel is traced from rectified photographs of Sak Xok Naah. One unit is about 3 cm on the wall.
import * as THREE from 'three';
import { evidence } from './materials.js';

const K = 9, P = pts => pts.map(p => p.join(' ')).join(' ');
// Drawing helpers. Heights run from 0 (deepest recess) to 1.2 (proudest detail), wall surface 1.
function pen(g) { const G = h => { const v = Math.round(h/1.25*255); return `rgb(${v},${v},${v})`; };
  const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? (p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p)); if (close) g.closePath(); };
  const o = { fill(pts, h) { path(pts, true); g.fillStyle = G(h); g.fill(); }, line(pts, w, h, close) { path(pts, close); g.lineWidth = w; g.strokeStyle = G(h); g.lineCap = g.lineJoin = 'round'; g.stroke(); },
    pit(pts, h = 0) { o.fill(pts, h); o.line(pts, .5, (h + 1)/2, true); }, cut(pts, w = .75, close) { o.line(pts, w, .66, close); }, slot(pts, w = 1.1) { o.line(pts, w, .1); },
    band(pts, w, h = 1) { o.line(pts, w, h); o.line(pts, w*.28, h - .14); }, rect(x0, y0, x1, y1, h = 0) { o.pit([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], h); }, dot(x, y, r, h = 1.1, ry = r) { g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fillStyle = G(h); g.fill(); },
    ring(x, y, r, w = .7, h = .66) { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = w; g.strokeStyle = G(h); g.stroke(); }, disc(x, y, r) { o.ring(x, y, r + .4, .9, .6); o.dot(x, y, r, 1.1); o.dot(x, y, r*.4, .85); },
    curl(x, y, r, s, w, h = 1, turn = 1.35, a0 = 0) { const q = []; for (let i = 0; i <= 26; i++) { const t = i/26, a = a0 + t*turn*6.283, d = r*(1 - t*.8); q.push([x + s*Math.cos(a)*d, y + Math.sin(a)*d]); } o.line(q, w, h); },
    cross(x0, y0, x1, y1) { o.cut([[x0-1.2, y0-1.2], [x1+1.2, y0-1.2], [x1+1.2, y1+1.2], [x0-1.2, y1+1.2]], .6, true); o.rect(x0, y0, x1, y1); for (const q of [[[x1-.6, y0+.6], [x0+.6, y1-.6]], [[x0+.6, y0+.6], [x1-.6, y1-.6]]]) { o.line(q, 3.2, .3); o.line(q, 2.4, .86); o.line(q, .5, .68); } } }; return o; }

const draw = {
  mask: { w: 105, h: 105, unit: .0314, depth: .34, fn(o) {
    for (const y of [19.5, 33.5, 50, 66, 83, 98]) o.cut([[0, y], [16, y]], 1); for (const y of [12, 27, 41, 58, 74, 91]) o.fill([[0, y-4.6], [6.5, y-4.4], [8.4, y], [6.6, y+5], [0, y+5.2]], .35);
    o.slot([[16.6, 0], [16.6, 105]], .9); // tall niches beside the teeth, with a plumed flower between them
    o.pit([[20.5, 9], [29.6, 9], [29.6, 36], [20.5, 36]], .45); o.pit([[21.6, 66], [32.2, 66], [32.2, 105], [21.6, 105]], .5); o.cut([[23.4, 105], [23.4, 68], [30.4, 68], [30.4, 105]], .5); o.cut([[33.8, 5], [33.8, 36]], .6);
    o.pit([[15, 40], [20, 36], [34, 36], [36.5, 41], [36, 57], [16, 57]], .22);
    for (let i = 0; i < 4; i++) { o.line([[21.6 - i*.4, 51 - i], [20.5 - i, 41 + i*.8, 14.4 + i*.5, 40.2 + i*2.6]], 1.5, 1.12 - i*.06); o.line([[28.6 + i*.4, 48 - i], [27.4 + i*1.4, 38 + i*.6, 35.6, 38.6 + i*2.6]], 1.5, 1.12 - i*.06); }
    o.line([[34.6, 44], [33.5, 52]], 2, 1); o.line([[24.6, 36.4], [25.2, 43]], 1.5, 1.05); o.fill([[23, 44], [26.6, 44], [28, 57], [22, 57]], 1.2); o.pit([[20, 58.5], [26, 55.6, 33, 58.5], [33, 62], [20, 62]], .05); o.dot(25.6, 62, 3.2, 1.1, 3.4); o.disc(14.2, 54, 1.7); o.disc(14.4, 58.6, 1.3); o.disc(34.2, 58.2, 1.3);
    o.dot(38.4, 51, 2.1, 1.1, 4.4); for (const y of [48.4, 51, 53.6]) o.ring(38.4, y, .8, .5);
    o.slot([[36.2, 0], [36.4, 24]], .9); o.slot([[35.6, 34], [37.2, 46]], 1.2); o.slot([[37.4, 62], [38.6, 78], [38.6, 105]], 1.2);
    // Upper brow: hooked scroll, serpent snout and the big C
    o.band([[38.6, 17], [38.6, 7.6], [45, 7.6], [45, 11.6]], 2.4); o.rect(40.4, 9.4, 43.6, 12.4, .1); o.pit([[43.4, 13.2], [49, 11.6], [52, 10], [60, 9.6], [60.4, 12], [54, 13], [48, 15]], .1); for (let i = 0; i < 6; i++) o.line([[48 + i*1.7, 8.6], [48 + i*1.7, 10.6]], 1, 1.05);
    o.pit([[52.4, 19], [55, 21], [55.4, 17], [61, 17], [61.2, 29.6], [43.6, 31], [43, 26], [50.6, 25.6]], 0); o.line([[52, 28.6], [51.4, 25.4, 55, 25], [58, 26, 56.6, 28.6]], 1.7, .95); o.line([[60, 18], [57.6, 21], [59, 25]], 1.8, .9); o.dot(45.6, 17, 2, .15); o.curl(45.8, 17.2, 2.2, 1, 1.2, 1.05, 1.1, 1);
    o.cut([[66.4, 27], [66.4, 33], [65.6, 35.6, 62, 35.8], [43, 36.2], [38.4, 35.6, 37.4, 29], [37.6, 21.6, 42, 20.8], [51, 20.6], [52, 24.6]]); o.slot([[60, 38], [50.6, 39.2], [41, 38.8], [36, 36, 34.6, 30]], .9); o.disc(35, 28, 1.6); o.cut([[41.4, 24], [41.4, 32.8], [62.8, 32.2]], .5);
    o.cross(66.4, 7, 78, 16.4); o.cut([[82.6, 0], [82.6, 16.6]], .8); o.cut([[86, 0], [86, 13]], .8);
    o.pit([[89, 11], [94.4, 10.6], [96, 13.6], [98.6, 13.2], [100.4, 10.4], [101, 15.4], [91.6, 16.6], [88.6, 15]], .05); o.band([[91.4, 14.6], [91.6, 11.8], [94.8, 12.2]], 1.6); o.cut([[80.6, 21], [81.6, 17.4, 86, 16.4], [92, 18.4, 101, 18]], .7); o.cut([[103.6, 17.6], [103.8, 8.4], [96.6, 7.6], [96.2, 10.6]], .6);
    o.pit([[82, 34], [82, 22], [86, 18.8, 90, 22], [90.4, 34]], .32); for (let i = 0; i < 6; i++) o.line([[83.2 + i*1.25, 24.6], [83.2 + i*1.25, 26.4]], 1, .9); o.cut([[79.8, 36], [79.8, 21]], .7);
    o.pit([[92, 23.6], [105, 22], [105, 27], [100.8, 32.2], [92.6, 31.6]], .05); o.line([[93.4, 30.6], [97, 25.6, 100, 29], [104, 26.6]], 2.4, .95); o.curl(97.6, 29.4, 1.8, 1, .8, .7);
    o.pit([[101.4, 33], [105, 31], [105, 43.4], [101.4, 43.4]], 0); o.cut([[91, 33.2], [99, 33.2], [99, 45.6], [105, 45.8]], .7); o.dot(85, 38, 5.4, .55, 2.6); o.dot(85, 38.2, 4, .95, 1.5); for (const x of [82.6, 85, 87.4]) o.cut([[x, 36.4], [x, 39.8]], .5); o.disc(79, 40.6, 2.1); o.cut([[79, 44], [87, 42.6, 95, 39.4], [96.4, 50], [105, 50.4]], .8);
    o.pit([[83, 46], [92, 45], [92, 54], [83, 53]], .22); o.band([[87, 51.6], [87.4, 54.6], [92.4, 54.4], [92.6, 46]], 1.9); o.pit([[94.6, 50.6], [99.4, 50.6], [99.4, 53], [94.6, 53]], .1); o.band([[94.6, 46], [95, 54.6], [101, 54.4], [101.4, 51.8]], 1.9);
    o.pit([[86.4, 57], [105, 55.4], [105, 58], [92, 59.4], [92, 67], [86.6, 67]], .1); o.band([[87.6, 66], [90.8, 66], [90.4, 63], [88.8, 63.6]], 1.4); o.cut([[82, 46], [82, 68], [82.4, 71.6, 86, 71.8], [105, 71.6]], .8); o.cut([[84.4, 57], [84.4, 69.4], [105, 69.2]], .6); o.dot(100.4, 64.6, 4.8, 1.12); o.curl(100.4, 64.6, 5, -1, 1, .55, 1.4, .4);
    // Middle: second crossed panel, flower, small scrolls
    o.cross(65.4, 50.4, 76.6, 62); o.pit([[41, 40.4], [50, 39.8], [50, 42], [44, 42.6]], 0); o.dot(45, 44.4, 3, 1.1); for (let i = 0; i < 5; i++) o.cut([[45, 44.4], [45 + 3*Math.cos(i*1.25), 44.4 + 3*Math.sin(i*1.25)]], .4); o.rect(54.6, 38, 61, 46.4, .25); o.line([[56, 40], [60, 40], [60, 45.4], [56, 45.4]], 1.2, 1, true);
    o.pit([[40, 46], [43.6, 46.6], [44.4, 53.6], [41.6, 53.4]], 0); o.cut([[44, 48.4], [49, 45, 54, 47.6], [62, 47.8]], .7); o.ring(60, 53.4, 2.6, 1, .6); o.ring(60, 53.4, 1.1, .7, .6); o.cut([[40, 57.6], [46, 57], [50, 55.6], [52, 52, 58, 52.6]], .8);
    o.pit([[45, 57.6], [49.6, 56.6], [49.8, 59], [46.6, 60.4]], 0); o.pit([[52.6, 54], [57.4, 54], [58, 59], [57, 70], [52.6, 69.4]], 0); o.band([[53.6, 58.6], [53.2, 55.6], [57, 56], [57.2, 61]], 1.6); o.band([[56.8, 62], [56.6, 68.6], [53.6, 68], [53.8, 65.8]], 1.5);
    o.cut([[60, 72.6], [46, 73.4], [42.6, 73, 42.6, 69], [42.8, 66, 46, 66], [49.4, 66.4], [49.2, 70.6], [46.4, 71]], .85); o.dot(46.6, 69, 1.4, .3); o.cut([[38.6, 62.4], [50, 62], [51.6, 63], [51.6, 72]], .8);
    for (const [d, w] of [[0, .85], [2.2, .55]]) o.cut([[38.6, 77.8 + d], [61, 77.8 + d], [65.6 + d*.4, 77 + d, 65.8 + d*.6, 72], [66 + d*.6, 67.8 + d, 69 + d*.3, 67.6 + d], [71.4, 71 + d], [74, 67.8 + d], [77.4 - d*.3, 67.6 + d], [77.6 - d*.3, 74.6, 81 - d*.3, 76.4 + d], [105, 76.4 + d]], w);
    // Lower jaw frame with paired scrolls and flames
    o.slot([[71.6, 76], [71.6, 87]], .9); o.fill([[71.6, 80], [70.2, 86], [66, 88.8], [78, 88.8], [73, 86]], .45); o.cut([[45, 94], [45, 85.6], [69, 84.4]], .9); o.cut([[74.6, 84.2], [102.6, 83.4], [102.4, 91.4], [99, 93.6], [99, 99.4], [90, 99.4]], .9); o.cut([[45, 94], [49, 95.6], [49, 100]], .9);
    o.pit([[47.4, 87.6], [59.6, 86.8], [59.6, 98.4], [51, 98.4], [51, 94], [47.4, 93.4]], .02); o.dot(54.6, 93, 3.4, .55); o.curl(54.4, 92.8, 3.8, 1, 2, 1.05, 1.15, 3.4);
    o.pit([[62.6, 105], [62.6, 91], [69.4, 89.6], [70.2, 105]], .3); o.pit([[74.6, 105], [74.4, 89.6], [82.6, 90.6], [83.4, 105]], .3); o.cut([[60.8, 105], [60.8, 88], [63.4, 87.2], [69, 88]], .7); o.cut([[75, 88], [83.6, 88.4], [84.6, 94]], .7); o.dot(63.6, 98, 2.2, 1.05); o.disc(84.2, 97.4, 2.2); for (const x of [68.8, 76.2]) o.line([[x, 105], [x - .8, 101, x, 97.6]], 2, 1); for (const [x, s] of [[66, 1], [80.4, -1]]) o.curl(x, 102.6, 2, s, 1.3, 1, 1, 1);
    o.slot([[86.2, 85], [86.4, 105]], .8); o.cut([[88, 86], [88, 99]], .6); o.pit([[89.6, 88], [100, 87], [100, 91.8], [96, 93.4], [95.6, 98], [90.4, 98]], .02); o.dot(92.6, 93.4, 2.6, .5); o.curl(92.6, 92.4, 2.9, -1, 1.7, 1.05, 1.1, 3.4); for (let i = 0; i < 4; i++) o.line([[96 + i*1.2, 91], [96 + i*1.2, 93]], .9, 1);
    for (const [x0, x1] of [[50.4, 55.6], [57, 61.6], [91.6, 97.6]]) o.rect(x0, 101, x1, 105, .1); o.dot(43, 103, 1.9, .1); o.curl(42.6, 102.4, 3.2, 1, 1.4, 1.05, .8, 2); o.curl(53, 103.4, 1.6, 1, 1.1, 1, 1); } },
  // Upper zone, right half, from the middle of the doorway outwards
  brow: { w: 100, h: 55, unit: .0495, depth: .3, fn(o) {
    o.cut([[0, 47.6], [100, 47.6]], .8); o.pit([[23, 36], [44.6, 36], [44.6, 42.4], [23, 42.4]], .15); for (const x of [27.6, 34, 40.4]) o.cut([[x - 3.2, 36], [x - 3.2, 42]], .7);
    o.cut([[22, 34.6], [46, 34.6]], .7); o.cut([[22, 20], [46, 20]], .7); o.cut([[24, 22], [44.6, 22], [44.6, 32.6], [24, 32.6]], .6, true); o.cross(27, 24.4, 33, 30.4); o.rect(36, 26, 42.6, 28.6, .15); o.pit([[29, 3], [45, 3], [45, 18], [29, 18]], .12); o.band([[43, 4.6], [43, 16.4], [36, 16.4]], 2.2, .9);
    for (const x of [46.6, 57.4]) o.slot([[x, 0], [x, 37]], .9); o.curl(52.2, 7, 4, -1, 1.1, .55, 1.4, 2.2); o.disc(52, 18.6, 1.9); o.disc(52, 26.6, 1.9); o.cut([[48.4, 12.6], [55.6, 12.6]], .6);
    o.dot(50.4, 43, 5.4, 1.12, 5); o.curl(50.4, 43, 4.6, 1, 1.2, .45, 1.5, .5); o.slot([[45, 37], [44.4, 48]], .8);
    o.pit([[59, 0], [81, 0], [81, 34.6], [59, 34.6]], .3); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = 5 + i*3.6; o.line([[70 + s*3.4, y], [70 + s*(8 + i*.2), y + 1, 70 + s*(9.6 - i*.35), y + 5.6]], 2, .84 - i*.02); o.cut([[70 + s*3.4, y + .4], [70 + s*7.4, y + 1.6]], .4); }
    o.pit([[58, 37], [82.6, 37], [82.6, 46], [58, 46]], .02); for (const [x, s] of [[61.6, 1], [69, -1], [76.6, 1]]) { o.band([[x - s*2.6, 45], [x - s*2.6, 39], [x + s*2, 38.6], [x + s*2.2, 42.6], [x - s*.2, 42.8]], 2); o.band([[x + s*2.4, 45.4], [x + s*4.4, 44.6]], 1.6); }
    o.slot([[83.6, 0], [83.6, 47]], .9); o.rect(86, 37.6, 96, 43.8, .05); o.cut([[84.8, 36], [98, 36], [98, 45.6], [84.8, 45.6]], .6, true); o.pit([[85, 0], [100, 0], [100, 33.6], [85, 33.6]], .32); o.curl(89.4, 25, 4, 1, 2, .95, 1.2, 1.6); o.band([[86.6, 21], [86.6, 4], [91, 3.6], [91, 9]], 2.2, .95); } },
  // Repeating course on the bench and jaw platform: mask, then interlocked hooks
  frieze: { w: 150, h: 50, unit: .015, depth: .16, tile: true, fn(o) {
    o.fill([[0, 0], [150, 0], [150, 50], [0, 50]], .02); for (const y of [2, 48]) o.line([[-4, y], [154, y]], 5, 1);
    o.dot(26, 27, 15, .7, 17); o.dot(26, 20, 12, 1, 9); for (const s of [-1, 1]) { o.dot(26 + s*6.4, 21, 4.4, .35); o.dot(26 + s*6.4, 21, 2.5, 1.1); o.curl(26 + s*17, 33, 6, s, 3.4, 1, 1.1, 3); o.line([[26 + s*11, 10], [26 + s*17, 6, 26 + s*20, 14]], 3.4, 1); } o.dot(26, 28, 3.4, 1.2, 4.6); o.line([[18, 36], [26, 40, 34, 36]], 3, .3); for (const x of [21, 24.4, 27.6, 31]) o.line([[x, 36.6], [x, 40]], 2.2, 1.1);
    const hook = (x, s) => { o.band([[x - s*13, 46], [x - s*13, 12], [x + s*6, 12], [x + s*6, 28], [x - s*4, 28], [x - s*4, 22]], 4.6); o.band([[x + s*14, 4], [x + s*14, 38], [x - s*3, 38]], 4.6); o.curl(x + s*4, 41, 2.6, s, 2, .95, .9); }; hook(66, 1); hook(98, -1); o.band([[118, 46], [118, 14], [138, 14], [138, 34], [127, 34], [127, 24]], 4.6); o.band([[146, 4], [146, 44], [128, 44]], 4.6); o.dot(110, 26, 3, 1); } }
};

function blur(a, w, h, r, wrap) { const b = new Float32Array(a.length), n = 2*r + 1; for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) { let s = 0; const at = x => a[y*w + (wrap ? (x + w) % w : Math.min(w-1, Math.max(0, x)))]; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < w; x++) { b[y*w + x] = s/n; s += at(x + r + 1) - at(x - r); } }
    for (let x = 0; x < w; x++) { let s = 0; const at = y => b[Math.min(h-1, Math.max(0, y))*w + x]; for (let y = -r; y <= r; y++) s += at(y); for (let y = 0; y < h; y++) { a[y*w + x] = s/n; s += at(y + r + 1) - at(y - r); } } } return a; }
const cache = {};
export function field(name) { if (cache[name]) return cache[name]; const d = draw[name], w = Math.round(d.w*K), h = Math.round(d.h*K), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = 'rgb(204,204,204)'; g.fillRect(0, 0, w, h); g.scale(K, K); d.fn(pen(g)); const px = g.getImageData(0, 0, w, h).data, raw = new Float32Array(w*h); for (let i = 0; i < raw.length; i++) raw[i] = px[i*4]/255*1.25;
  const a = blur(raw.slice(), w, h, 1, d.tile), soft = blur(raw.slice(), w, h, 4, d.tile), wide = blur(raw.slice(), w, h, 15, d.tile), H = a.map((v, i) => v*.55 + soft[i]*.45), m = d.unit/K; // metres per pixel
  const nrm = new ImageData(w, h), col = new ImageData(w, h); let q = 5; const rnd = () => (q = q*16807 % 2147483647)/2147483647;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y*w + x, L = d.tile ? (x + w - 1) % w : Math.max(0, x-1), R = d.tile ? (x + 1) % w : Math.min(w-1, x+1), gx = (H[y*w + R] - H[y*w + L])*d.depth/(2*m), gy = (H[Math.min(h-1, y+1)*w + x] - H[Math.max(0, y-1)*w + x])*d.depth/(2*m), l = 1/Math.hypot(gx, gy, 1);
    nrm.data.set([128 - gx*l*127, 128 + gy*l*127, 128 + l*127, 255], i*4); const ao = Math.min(1.04, Math.max(.42, .62 + .38*Math.min(1, H[i]) + (H[i] - wide[i])*.34)), n = 1 + (rnd() - .5)*.05; col.data.set([255*ao*n, 249*ao**1.08*n, 233*ao**1.2*n, 255], i*4); }
  const tex = (img, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return cache[name] = { H, w, h, d, mat: evidence(new THREE.MeshStandardMaterial({ map: tex(col, true), normalMap: tex(nrm), roughness: .92 })) }; }

// Local vertex list for one panel: x0 to x1 along the wall (x1 < x0 mirrors it), y0 to y1 up, z the wall face
export function panel(name, x0, x1, y0, y1, z, { repeat = 1, step = .021, depth } = {}) { const f = field(name), D = depth ?? f.d.depth, nx = Math.max(2, Math.round(Math.abs(x1 - x0)/step)), ny = Math.max(2, Math.round((y1 - y0)/step)), pos = [], uv = [], idx = [], flip = x1 < x0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i/nx, v = j/ny, X = Math.round(u*repeat*f.w) % f.w, Y = Math.min(f.h-1, Math.round((1 - v)*(f.h-1))), rim = i === 0 || j === 0 || i === nx || j === ny; pos.push([x0 + (x1 - x0)*u, y0 + (y1 - y0)*v, rim ? z - .02 : z + D*f.H[Y*f.w + (u*repeat >= repeat ? f.w-1 : X)]]); uv.push(u*repeat, v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j*(nx+1) + i, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(...(flip ? [a, c, b, b, c, e] : [a, b, c, b, e, c])); } return { pos, uv, idx }; }
