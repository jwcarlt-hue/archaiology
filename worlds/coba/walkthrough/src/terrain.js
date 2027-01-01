// Bare ground: flat limestone, the step up to the Nohoch Mul Group, a sinkhole and the lake beds.
import { inPoly } from './kit.js';
export const BOX = { x0: -1350, x1: 1050, z0: -900, z1: 1110, step: 6 }, WATER = -0.7;
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t*t*(3 - 2*t); };
export const edge = (pts, x, z, closed = true) => { let d = 1e9; for (let i = closed ? 0 : 1; i < pts.length; i++) { const [a, b] = pts[(i || pts.length) - 1], [c, e] = pts[i], p = c - a, q = e - b, u = Math.min(1, Math.max(0, ((x-a)*p + (z-b)*q)/(p*p + q*q))); d = Math.min(d, Math.hypot(x - a - u*p, z - b - u*q)); } return d; };
export function makeTerrain(site) {
  const line = site.ridge.line, up = [...line, [3000, -60], [3000, -3000], [379, -3000]], hole = site.sinkhole, { x0, x1, z0, z1, step } = BOX;
  const nx = Math.round((x1 - x0)/step) + 1, nz = Math.round((z1 - z0)/step) + 1, H = new Float32Array(nx*nz);
  const raw = (x, z) => { let y = 0; const d = edge(line, x, z, false)*(inPoly(up, x, z) ? 1 : -1); y = site.ridge.height*smooth((d + 40)/58);
    const r = Math.hypot(x - hole.x, z - hole.z)/hole.r; if (r < 1.25) y -= hole.depth*smooth((1.25 - r)/.7);
    for (const l of site.lakes) { const e = edge(l.pts, x, z)*(inPoly(l.pts, x, z) ? 1 : -1); if (e > -9) y = Math.min(y, -3*smooth((e + 9)/34) - .25*smooth((e + 9)/9)); } return y; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j*nx + i] = raw(x0 + i*step, z0 + j*step);
  return (x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x - x0)/step)), v = Math.min(nz - 1.001, Math.max(0, (z - z0)/step)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j*nx + i;
    return f + g < 1 ? H[k] + (H[k+1] - H[k])*f + (H[k+nx] - H[k])*g : H[k+nx+1] + (H[k+nx] - H[k+nx+1])*(1 - f) + (H[k+1] - H[k+nx+1])*(1 - g); }; // same triangles as the mesh
}
