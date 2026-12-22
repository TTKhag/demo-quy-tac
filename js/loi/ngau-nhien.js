// Seeded random generator (mulberry32): the same code always deals the same night.
export function taoRng(hat) {
  let a = hat >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.nguyen = (min, max) => min + Math.floor(r() * (max - min + 1));
  r.chon = (m) => m[Math.floor(r() * m.length)];
  r.co = (p) => r() < p;
  r.xao = (m) => {
    const b = m.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  r.lay = (m, n) => r.xao(m).slice(0, n);
  // Weighted pick: { key: weight }
  r.can = (o) => {
    const k = Object.keys(o).filter((x) => o[x] > 0);
    let s = k.reduce((t, x) => t + o[x], 0) * r();
    for (const x of k) { s -= o[x]; if (s <= 0) return x; }
    return k[k.length - 1];
  };
  return r;
}

export const hatMoi = () => Math.floor(Math.random() * 900000) + 100000;
