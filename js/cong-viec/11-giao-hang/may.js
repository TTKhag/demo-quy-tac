import T from './luat.js';
import { NGUOI_LON, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM, HAI_GIO } from '../../loi/thoi-gian.js';

const SO_DON = [3, 3, 4, 4, 4, 5, 5, 5, 5, 6];
// Share of careless-but-legal routes that still work out, wanted per night.
const DE = [0.6, 0.45, 0.35, 0.3, 0.25, 0.2, 0.16, 0.12, 0.1, 0.07];
export const COT = 3;
const DI = 10;
const GHE = 4;
const SO_CHU = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const bang = (h) => { // all alleys of a h x 3 grid
  const kq = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < COT; c++) { const i = r * COT + c; if (c < COT - 1) kq.push([i, i + 1]); if (r < h - 1) kq.push([i, i + COT]); }
  return kq;
};
const chuan = (s) => s.trim().toLowerCase().normalize('NFC');

function dauLa(p, R, mua) {
  const v = [];
  if (R.has(6) && p.saiMa) v.push([6, `${p.ten} đọc ${p.doc}, trên nhãn ghi ${p.ma4}.`]);
  if (R.has(3) && p.docTruoc) v.push([3, `${p.ten} đọc mã đơn trước khi bạn hỏi.`]);
  if (R.has(9) && p.moi && !mua) v.push([9, `${p.ten} mời bạn vào nhà khi trời không mưa.`]);
  if (R.has(11) && p.giongAnh) v.push([11, `${p.ten} giống hệt người trong ảnh thờ.`]);
  return v;
}
const la = (p, R, mua) => dauLa(p, R, mua).length > 0;
const sang = (e, gio, R) => (R.has(7) && gio > HAI_GIO ? !e.den : e.den);
const nhaSang = (o, R) => o.sang && (!R.has(12) || o.bong);

const may = {
  ...T, COT, laLa: la, sang, nhaSang,
  batDau(d) {
    const { rng, luat, dem } = d;
    const h = dem < 4 ? 2 : 3;
    const canh = bang(h);
    const nut = h * COT;
    d.gio0 = dem >= 8 ? NUA_DEM + rng.chon([61, 71, 81]) : NUA_DEM + 5;
    d.gio = d.gio0;
    d.muaTu = rng.co(0.5) ? rng.nguyen(0, 60) : 999;      // rain window, minutes after the start
    d.muaDen = d.muaTu + rng.nguyen(25, 60);
    const n = SO_DON[dem - 1];
    const coTen = luat.has(14) && rng.co(0.8);
    let tot = null;
    // Deal maps until one is solvable; keep the one whose difficulty is closest to what the night wants.
    for (let lan = 0, dat = 0; lan < 900 && dat < 14; lan++) {
      const bo = new Set(rng.lay([...canh.keys()], h === 2 ? rng.nguyen(0, 1) : rng.nguyen(0, 3)));
      const map = canh.filter((_, i) => !bo.has(i)).map(([a, b], i) => ({ i, a, b, den: rng.co(0.5), cho: rng.co(0.3) ? (rng.co(0.5) ? 'im' : 'sua') : null }));
      const dau = rng.chon(h === 2 ? [0, 2, 3, 5] : [0, 1, 2, 3, 5, 6, 7, 8]);
      const o = rng.lay([...Array(nut).keys()].filter((i) => i !== dau), Math.min(nut - 1, n + (coTen ? 1 : 0)));
      const soDo = n < 4 ? 1 : rng.nguyen(1, 2);
      const don = o.map((x, i) => ({ i, nut: x, do: i < soDo, tenBan: coTen && i === o.length - 1 }));
      if (coTen && rng.co(0.5)) don[don.length - 1].do = true;
      const s = { map, don, nut: dau, da: 0, xong: 0, vuaDo: false, chan: false, gio0: d.gio0 };
      if (!may.conDuong(s, luat)) continue;
      dat++;
      const lech = Math.abs(may.diBua(s, luat, rng) - DE[dem - 1]) * 5 - may.dungLuat(s, luat, rng, dem);
      if (!tot || lech < tot.lech) tot = { lech, s };
    }
    Object.assign(d, { map: tot.s.map, nut: tot.s.nut, da: 0, xong: 0, vuaDo: false, chan: false, cao: h });
    const ten = rng.xao(T.nut);
    d.tenNut = [...Array(nut).keys()].map((i) => (i === tot.s.nut ? 'Kho hàng' : ten[i]));
    const nv = rng.lay(NGUOI_LON.filter((x) => chuan(x.hoTen.split(' ').pop()) !== chuan(d.ten)), tot.s.don.length);
    d.don = tot.s.don.map((o, i) => {
      const ma = Array.from({ length: 8 }, () => rng.nguyen(0, 9)).join('');
      const s = rng.co(0.68);
      const bong = s && !(dem >= 5 && rng.co(dem === 10 ? 0.4 : 0.2));
      return { ...o, nv: nv[i].id, ten: o.tenBan ? d.ten : nv[i].hoTen, ma: `GH${ma}`, ma4: ma.slice(-4), sang: s, bong, nhin: rng.chon(!s ? T.nha.toi : bong ? T.nha.sangBong : T.nha.sangKhong) };
    });
    d.pha = 'duong';
    d.chanTruoc = false;
  },
  hetCa: (d) => d.pha === 'duong' && may.phaiGiao(d, d.luat) === 0,
  mucSau: () => [1, 12],
  soThu: 6,

  // ---- route logic on a light state { map, don, nut, da, xong, vuaDo, chan, gio0 } ----
  gioCua(s) {
    let k = 0; for (let m = s.da; m; m &= m - 1) k++;
    let g = 0; for (let m = s.xong; m; m &= m - 1) g++;
    return s.gio0 + k * DI + g * GHE;
  },
  phaiGiao: (s, R) => s.don.reduce((m, o) => (s.xong >> o.i & 1 || (R.has(14) && o.tenBan) ? m : m | 1 << o.i), 0),
  nuoc(s) {
    const kq = s.map.filter((e) => e.a === s.nut || e.b === s.nut).map((e) => ({ di: e.i }));
    const o = s.don.find((x) => x.nut === s.nut && !(s.xong >> x.i & 1));
    if (o) kq.push({ ghe: o.i });
    return kq;
  },
  loiDuong(s, h, R) {
    const v = [];
    const gio = may.gioCua(s);
    if (h.di !== undefined) {
      const e = s.map[h.di];
      if (R.has(1) && s.da >> e.i & 1) v.push(1);
      if (R.has(5) && s.vuaDo && !sang(e, gio, R)) v.push(R.has(7) && gio > HAI_GIO ? 7 : 5);
      if (R.has(10) && e.cho === 'im') v.push(10);
      return v;
    }
    const o = s.don[h.ghe];
    if (R.has(14) && o.tenBan) v.push(14);
    if (R.has(2) && !o.do && s.don.some((x) => x.do && !(s.xong >> x.i & 1) && !(R.has(14) && x.tenBan))) v.push(2);
    if (R.has(13) && s.chan) v.push(13);
    return v;
  },
  sau(s, h, R) {
    if (h.di !== undefined) {
      const e = s.map[h.di];
      return { ...s, nut: e.a === s.nut ? e.b : e.a, da: s.da | 1 << e.i, vuaDo: false, chan: s.chan && !sang(e, may.gioCua(s), R) };
    }
    return { ...s, xong: s.xong | 1 << h.ghe, vuaDo: s.don[h.ghe].do };
  },
  conDuong(s, R, nho = new Set(), buoc = { n: 0 }) {
    if (!may.phaiGiao(s, R)) return true;
    const k = `${s.nut}|${s.da}|${s.xong}|${+s.vuaDo}${+s.chan}`;
    if (nho.has(k) || buoc.n++ > 6000) return false;
    nho.add(k);
    const ds = may.nuoc(s).filter((h) => !may.loiDuong(s, h, R).length).sort((a, b) => (b.ghe !== undefined) - (a.ghe !== undefined));
    return ds.some((h) => (R.has(1) || h.ghe !== undefined || !(s.da >> h.di & 1)) && may.conDuong(may.sau(s, h, R), R, nho, buoc));
  },
  nuocTot: (s, R) => may.nuoc(s).filter((h) => !may.loiDuong(s, h, R).length && may.conDuong(may.sau(s, h, R), R)).map((h) => (h.di !== undefined ? `d${h.di}` : `g${h.ghe}`)),
  // How often a player who obeys every rule but never plans ahead still finishes.
  diBua(s0, R, rng) {
    let qua = 0;
    for (let k = 0; k < 40; k++) {
      let s = s0;
      for (;;) {
        if (!may.phaiGiao(s, R)) { qua++; break; }
        const ds = may.nuoc(s).filter((h) => !may.loiDuong(s, h, R).length);
        if (!ds.length) break;
        const ghe = ds.find((h) => h.ghe !== undefined);
        s = may.sau(s, ghe || rng.chon(ds), R);
      }
    }
    return qua / 40;
  },
  // Walks one good route and scores which route rules actually decide something on the way.
  dungLuat(s0, R, rng, dem) {
    const dem2 = {};
    let s = s0;
    for (let k = 0; k < 30 && may.phaiGiao(s, R); k++) {
      const g = may.nuocTot(s, R);
      if (!g.length) break;
      for (const r of [1, 2, 5, 7, 10, 14]) {
        if (!R.has(r) || dem2[r]) continue;
        const R2 = new Set(R); R2.delete(r);
        if (may.nuocTot(s, R2).join() !== g.join()) dem2[r] = 1;
      }
      const x = rng.chon(g);
      s = may.sau(s, x[0] === 'd' ? { di: +x.slice(1) } : { ghe: +x.slice(1) }, R);
    }
    return Object.keys(dem2).reduce((t, r) => t + (T.luat.find((x) => x.so === +r).tu === dem ? 1.6 : 0.6), 0);
  },
  gon: (d, chan) => ({ map: d.map, don: d.don, nut: d.nut, da: d.da, xong: d.xong, vuaDo: d.vuaDo, chan, gio0: d.gio0 }),
  dangMua: (d, gio = d.gio) => gio - d.gio0 >= d.muaTu && gio - d.gio0 < d.muaDen,

  deXuat(d, i) {
    const { rng, luat } = d;
    const gio = may.gioCua(may.gon(d, false)) + (d.pha === 'nguoi' ? 2 : 0);
    const mua = may.dangMua(d, gio);
    if (d.pha === 'duong') {
      if (i > 0) return null;
      const nha = d.don.find((o) => o.nut === d.nut && !(d.xong >> o.i & 1)) || null;
      const moi = luat.has(13) && !d.chan && !d.chanTruoc && d.da > 0 && rng.co(d.dem === 5 ? 0.8 : nha ? 0.5 : 0.25) && may.conDuong(may.gon(d, true), luat);
      const l = { loai: 'duong', gio, mua, nguoi: [], chan: d.chan || moi, moiChan: moi, nha };
      l.tieng = moi ? rng.chon(T.chan) : d.chan ? 'Tiếng bước chân vẫn còn sau lưng.' : rng.co(0.2) ? chonCau(d, T.tieng) : '';
      return l;
    }
    const o = d.don[d.dangGiao];
    const nv = NGUOI_LON.find((x) => x.id === o.nv);
    const p = { ...nv, nv: nv.id, id: `${nv.id}-${d.luot}`, ma4: o.ma4, doc: o.ma4, saiMa: false, docTruoc: false, moi: false, giongAnh: false };
    if (rng.co(0.5)) {
      const dau = ['ma', 'ma'];
      if (luat.has(3)) dau.push('truoc', 'truoc');
      if (luat.has(9) && !mua) dau.push('moi', 'moi');
      if (luat.has(11)) dau.push('anh', 'anh');
      const k = rng.chon(dau);
      if (k === 'ma') {
        const c = o.ma4.split('');
        const j = rng.nguyen(0, 2);
        if (rng.co(0.5) && c[j] !== c[j + 1]) [c[j], c[j + 1]] = [c[j + 1], c[j]]; else { const x = rng.nguyen(0, 3); c[x] = String((+c[x] + rng.nguyen(1, 9)) % 10); }
        p.doc = c.join(''); p.saiMa = true;
      }
      if (k === 'truoc') p.docTruoc = true;
      if (k === 'moi') p.moi = true;
      if (k === 'anh') p.giongAnh = true;
    }
    if (mua && !p.moi && rng.co(0.45)) p.moi = true;      // in the rain an invitation means nothing
    const docChu = (m) => m.split('').map((x) => SO_CHU[x]).join(', ');
    p.mo = noi(p.docTruoc ? rng.chon(T.moMa).replace('{ma}', o.ma4) : chonCau(d, T.mo), p);
    if (p.moi) p.mo += ` ${noi(rng.chon(T.moi), p)}`;
    p.nhin = [rng.chon(p.net)];
    p.hoi = {
      ma: rng.co(0.4) ? `${docChu(p.doc).replace(/^./, (x) => x.toUpperCase())}.` : `${p.doc}.`,
      ten: noi(rng.chon(T.xungTen).replace('{ht}', o.ten), p),
      khuya: noi(chonCau(d, T.khuya), p),
    };
    const kho = rng.can({ khac: 5, khong: 4 });
    p.soi = { tho: p.giongAnh ? rng.chon(T.tho.giong) : kho === 'khong' ? rng.chon(T.tho.khong) : rng.chon(T.tho.khac).replace('{ai}', rng.chon(T.ai[rng.co(0.5) ? 'nam' : 'nu'])) };
    return { loai: 'nguoi', gio, mua, don: o, nguoi: [p] };
  },

  lietKe(d, l) {
    if (l.loai === 'nguoi') return [{ lam: 'tay' }, { lam: 'dat' }];
    return may.nuoc(may.gon(d, l.chan)).flatMap((h) => (h.di !== undefined ? [h] : [{ ...h, cach: 'chuong' }, { ...h, cach: 'cua' }]));
  },
  tenHem: (d, i) => `hẻm ${i + 1}`,

  xet(d, l, hd, R) {
    if (l.loai === 'nguoi') {
      const p = l.nguoi[0];
      const x = la(p, R, l.mua);
      if (!R.has(8) || (hd.lam === 'dat') === x) return [];
      return [{ so: 8, vi: x ? `${dauLa(p, R, l.mua)[0][1]} Đó là ${T.la}, phải đặt hàng xuống đất rồi lùi lại.` : `${p.ten} là người thật, phải đưa hàng tận tay.` }];
    }
    const s = may.gon(d, l.chan);
    const v = may.loiDuong(s, hd, R).map((so) => {
      const e = hd.di !== undefined ? d.map[hd.di] : null;
      const con = d.don.find((x) => x.do && !(d.xong >> x.i & 1) && !x.tenBan);
      const vi = {
        1: () => `Bạn đã đi qua hẻm ${e.i + 1} một lần rồi.`,
        5: () => `Vừa giao xong đơn tem đỏ mà bạn đi vào hẻm ${e.i + 1}, hẻm tối.`,
        7: () => `Vừa giao xong đơn tem đỏ. Đã ${gioChu(l.gio)}, hẻm ${e.i + 1} ${e.den ? 'có đèn thì phải coi là hẻm tối' : 'tối'}.`,
        10: () => `Hẻm ${e.i + 1} có chó mà chó không sủa.`,
        14: () => `Đơn ghi tên ${d.ten}, không được giao.`,
        2: () => `Còn đơn tem đỏ của ${con ? con.ten : 'người khác'} chưa giao.`,
        13: () => 'Sau lưng còn tiếng bước chân mà bạn ghé vào nhà.',
      }[so];
      return { so, vi: vi() };
    });
    if (hd.ghe !== undefined && R.has(4)) {
      const o = d.don[hd.ghe];
      const bam = nhaSang(o, R);
      if (bam && hd.cach === 'cua') v.push({ so: 4, vi: 'Nhà sáng đèn, có người, mà bạn để hàng trước cửa.' });
      if (!bam && hd.cach === 'chuong') v.push(o.sang ? { so: 12, vi: 'Nhà sáng đèn nhưng trên rèm không có bóng người, phải coi như nhà tắt đèn. Bạn lại bấm chuông.' } : { so: 4, vi: 'Nhà tắt đèn mà bạn vẫn bấm chuông.' });
    }
    return v;
  },
  tot(d, l, hd) {
    if (l.loai === 'nguoi') return true;
    return may.conDuong(may.sau(may.gon(d, l.chan), hd, d.luat), d.luat);
  },
  phanTich(d, l) {
    const { luat } = d;
    const hds = may.lietKe(d, l);
    const tot = (h, R) => !may.xet(d, l, h, R).length && (l.loai === 'nguoi' || may.conDuong(may.sau(may.gon(d, l.chan), h, R), R));
    const ok = hds.map((h) => tot(h, luat));
    const an = hds.filter((h, i) => ok[i]);
    if (!an.length) return null;
    const dinh = new Set();
    for (const r of luat) {
      if (l.loai === 'duong' ? [3, 6, 8, 9, 11].includes(r) : ![3, 6, 8, 9, 11].includes(r)) continue;
      const R = new Set(luat); R.delete(r);
      if (hds.some((h, i) => tot(h, R) !== ok[i])) dinh.add(r);
    }
    return { an, dinh, tiLe: Math.min(0.99, an.length / hds.length) };
  },

  apDung(d, l, hd) {
    d.luot++;
    d.gio = l.gio;
    if (l.loai === 'nguoi') {
      d.so.push(`${gioChu(l.gio)} · ${l.nguoi[0].ten}: ${hd.lam === 'tay' ? 'đưa tận tay' : 'đặt xuống đất'}.`);
      d.pha = 'duong';
      return;
    }
    const s = may.sau(may.gon(d, l.chan), hd, d.luat);
    d.chanTruoc = l.chan;
    Object.assign(d, { nut: s.nut, da: s.da, xong: s.xong, vuaDo: s.vuaDo, chan: s.chan });
    if (hd.di !== undefined) d.so.push(`${gioChu(l.gio)} · Đi hẻm ${hd.di + 1} sang ${d.tenNut[d.nut]}.`);
    else {
      const o = d.don[hd.ghe];
      d.so.push(`${gioChu(l.gio)} · ${d.tenNut[d.nut]}, đơn của ${o.ten}: ${hd.cach === 'chuong' ? 'bấm chuông' : 'để trước cửa'}.`);
      if (hd.cach === 'chuong') { d.pha = 'nguoi'; d.dangGiao = hd.ghe; }
    }
  },
  xetNguoi: (d, l, p) => dauLa(p, d.luat, l.mua),
  moTa(d, l, hd) {
    if (l.loai === 'nguoi') return hd.lam === 'tay' ? 'Đưa hàng tận tay.' : 'Đặt hàng xuống đất rồi lùi lại.';
    if (hd.di !== undefined) { const e = d.map[hd.di]; return `Đi hẻm ${hd.di + 1} sang ${d.tenNut[e.a === d.nut ? e.b : e.a]}.`; }
    return `Ghé nhà ở ${d.tenNut[d.nut]}, ${hd.cach === 'chuong' ? 'bấm chuông' : 'để hàng trước cửa'}.`;
  },
};
export default may;
