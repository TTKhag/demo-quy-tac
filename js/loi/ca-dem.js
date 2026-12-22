// Night engine shared by all twelve jobs. No DOM here, so it also runs in Node.
//
// A job ("công việc") provides:
//   luat        [{ so, tu, chu }]        rule number, first night it applies, text
//   batDau(d)                            fills the shift state d
//   deXuat(d, i)                         proposes a random turn l, or null
//   lietKe(d, l, R)                      candidate actions for the turn
//   xet(d, l, hd, R)                     broken rules: [{ so, vi }]
//   apDung(d, l, hd)                     moves the shift state forward
//   hetCa(d)                             true when the night is over
//   moTa(d, l, hd)                       plain words for one action
// Optional: phanTich(d, l), tot(d, l, hd) (false when the action leads to a dead end),
//           chuanBi(d, l), soThu, mucSau(dem), heSo(d, l, pt) (weight of a proposal),
//           soUng (how many good proposals to compare before choosing one)
import { taoRng } from './ngau-nhien.js';

// How many rules should be tangled in one turn, by night.
const MUC = [[2, 3], [2, 4], [3, 5], [3, 5], [4, 6], [4, 7], [5, 8], [5, 9], [6, 10], [6, 12]];

export function batDauCa(cv, dem, hat, ten = 'Khang') {
  const d = { cv: cv.id, dem, hat, rng: taoRng(hat), luat: luatDem(cv, dem), ten, luot: 0, so: [], demDinh: {}, kyDinh: {} };
  cv.batDau(d);
  return d;
}

export const luatDem = (cv, dem) => new Set(cv.luat.filter((x) => x.tu <= dem).map((x) => x.so));
export const luatMoi = (cv, dem) => cv.luat.filter((x) => x.tu === dem).map((x) => x.so);

// Which rules really decide this turn: drop one rule, see whether the set of safe actions changes.
export function phanTich(cv, d, l) {
  if (cv.phanTich) return cv.phanTich(d, l);
  const hds = cv.lietKe(d, l, d.luat);
  const ok = hds.map((h) => cv.xet(d, l, h, d.luat).length === 0);
  const an = hds.filter((h, i) => ok[i] && (!cv.tot || cv.tot(d, l, h)));
  if (!an.length) return null;
  const dinh = new Set();
  for (const r of d.luat) {
    const R = new Set(d.luat);
    R.delete(r);
    for (let i = 0; i < hds.length; i++) {
      if ((cv.xet(d, l, hds[i], R).length === 0) !== ok[i]) { dinh.add(r); break; }
    }
  }
  return { an, dinh, tong: hds.length, tiLe: ok.filter(Boolean).length / hds.length };
}

export function sinhLuot(cv, d) {
  if (cv.hetCa(d)) return null;
  const [min, max] = (cv.mucSau || ((n) => MUC[n - 1]))(d.dem);
  const moi = luatMoi(cv, d.dem);
  const soThu = cv.soThu || 50;
  const soUng = cv.soUng || 6;
  // Every other turn aims at a rule that has not been used much tonight, so simple but nasty
  // rules (the ones that overrule a long deduction) also get their turn.
  const it = [...d.luat].map((r) => [r, (d.demDinh[r] || 0) + (moi.includes(r) ? -1 : 0) + d.rng() * 0.9]).sort((x, y) => x[1] - y[1]);
  const nham = d.rng.co(0.5) ? it[Math.floor(d.rng() * Math.min(3, it.length))][0] : null;
  const ung = [];      // turns of the right depth, or hitting the rule we aim at
  let tam = null;      // best fallback
  let bi = null;       // last turn without any safe action
  for (let i = 0; i < soThu * 4; i++) {
    if (ung.length >= soUng || (i >= soThu && (ung.length || tam))) break;
    d.dangNoi = [];
    const l = cv.deXuat(d, i);
    if (!l) continue;
    l.raw = d.dangNoi;
    const pt = phanTich(cv, d, l);
    if (!pt) { bi = l; continue; }
    const n = pt.dinh.size;
    const choi = pt.tiLe < 0.999;               // false = nothing at stake
    const trung = nham && pt.dinh.has(nham);
    let nang = trung ? 6 : 1;
    for (const r of pt.dinh) nang += (moi.includes(r) ? 2.5 : 0.6) / (1 + (d.demDinh[r] || 0));
    const ky = [...pt.dinh].sort((x, y) => x - y).join();
    nang /= 1 + 2 * (d.kyDinh[ky] || 0);        // do not repeat the same tangle all night
    if (cv.heSo) nang *= cv.heSo(d, l, pt);     // job-specific balance
    if (choi && (trung || (n >= min && n <= max))) ung.push({ l, pt, nang });
    const diem = (n < min ? (n - min) * 3 : n > max ? (max - n) * 2 : 0) + (choi ? 0 : -8);
    if (!tam || diem > tam.diem) tam = { l, pt, diem };
  }
  let tot = tam;
  if (ung.length) {
    let s = d.rng() * ung.reduce((t, x) => t + x.nang, 0);
    tot = ung.find((x) => (s -= x.nang) <= 0) || ung[ung.length - 1];
  }
  // Dead end: an earlier move closed every way out. Deal the turn anyway, the player dies in it.
  if (!tot) return bi ? Object.assign(bi, { ket: true, dinh: [], raw: undefined }) : { ket: true };
  const l = tot.l;
  l.dinh = [...tot.pt.dinh].sort((x, y) => x - y);
  for (const r of l.dinh) d.demDinh[r] = (d.demDinh[r] || 0) + 1;
  const k = l.dinh.join();
  d.kyDinh[k] = (d.kyDinh[k] || 0) + 1;
  d.vuaNoi = [...(d.vuaNoi || []), ...l.raw].slice(-70);
  if (cv.chuanBi) cv.chuanBi(d, l);
  return l;
}

// One safe action, used by the "answer" panel, the death screen and the simulator.
export function giai(cv, d, l, chon = (m) => m[0]) {
  if (cv.giai) return cv.giai(d, l);
  const an = cv.lietKe(d, l, d.luat).filter((h) => cv.xet(d, l, h, d.luat).length === 0);
  const tot = cv.tot ? an.filter((h) => cv.tot(d, l, h)) : an;
  return tot.length ? chon(tot) : an.length ? chon(an) : null;
}
