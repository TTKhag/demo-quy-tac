import T from './luat.js';
import { NHAN_VAT, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';

export const LOAI = ['den', 'nen', 'guong', 'luoc'];
const SO_KHACH = [6, 6, 7, 7, 8, 8, 9, 9, 10, 10];
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const CHU_SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm'];
const chuan = (s) => s.trim().toLowerCase().normalize('NFC');
export const donMua = (m) => LOAI.filter((k) => m[k]).map((k) => `${CHU_SO[m[k]]} ${T.donVi[k]}`).join(' với ');

function dauLa(p, R) {
  const v = [];
  if (R.has(2) && p.khongDau) v.push([2, `Nền ướt mà ${p.ten} không để lại dấu chân.`]);
  if (R.has(3) && p.traGia) v.push([3, `${p.ten} trả giá trước rồi mới hỏi giá.`]);
  if (R.has(11) && p.gapTu) v.push([11, `${p.ten} chìa ra tờ tiền gấp làm tư.`]);
  return v;
}
const la = (p, R) => (R.has(2) && p.khongDau) || (R.has(3) && p.traGia) || (R.has(11) && p.gapTu);

const may = {
  ...T, LOAI, donMua, laLa: la,
  batDau(d) {
    const { rng } = d;
    d.tong = SO_KHACH[d.dem - 1];
    d.gio = NUA_DEM + 110;
    d.sap = { den: rng.nguyen(3, 4), nen: rng.nguyen(3, 5), guong: rng.nguyen(2, 3), luoc: rng.nguyen(2, 4) };
    d.thung = { den: rng.nguyen(3, 4), nen: rng.nguyen(5, 7), guong: rng.nguyen(3, 4), luoc: rng.nguyen(4, 5) };
    d.do = [];       // traded things shown on the stall
    d.hop = [];      // traded things hidden in the box
    d.chay = d.luat.has(5) ? 1 : 0;
    d.gay = false;
    d.lucGay = d.luat.has(8) ? rng.nguyen(3, d.tong - 3) : 99;
    d.dung = [];
    if (may.demSap(d.sap, d.do.length, d.chay, d.luat) % 2) d.sap.nen++;
  },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: (n) => [[2, 5], [3, 6], [3, 6], [3, 7], [3, 7], [4, 8], [4, 8], [4, 9], [4, 9], [5, 10]][n - 1],
  soThu: 26,
  demSap: (sap, soDo, chay, R) => sap.den + sap.nen + sap.guong + sap.luoc + soDo - (R.has(5) ? chay : 0),

  deXuat(d) {
    const { rng, luat, dem } = d;
    const gio = d.gio + (d.luot ? rng.nguyen(7, 12) : 0);
    const gay = d.luot >= d.lucGay;
    const l = { loai: 'khach', gio, gay, moiGay: gay && !d.gay, uot: rng.co(0.75), coThap: luat.has(5) };
    l.tieng = l.moiGay ? 'Có tiếng gà gáy, một hồi dài.' : rng.co(0.35) ? chonCau(d, T.tieng) : '';
    const ds = NHAN_VAT.filter((x) => !d.dung.includes(x.id));
    const nv = rng.chon(ds);
    const p = { ...nv, nv: nv.id, id: `${nv.id}-${d.luot}`, khongDau: false, traGia: false, gapTu: false };
    const laLa = rng.co(0.46);
    if (laLa) {
      const dau = [];
      if (l.uot) dau.push('chan');
      if (luat.has(3)) dau.push('gia');
      if (luat.has(11)) dau.push('tu');
      if (!dau.length) return null;
      const k = rng.chon(dau);
      if (k === 'chan') p.khongDau = true;
      if (k === 'gia') p.traGia = true;
      if (k === 'tu') p.gapTu = true;
    }
    // Order: mostly 1-3 things, sometimes more than anyone may carry away.
    const n = rng.can({ 1: 5, 2: 5, 3: 3, 4: 1 }) * 1;
    const mua = {};
    const kieu = rng.lay(LOAI, n > 1 && rng.co(0.6) ? 2 : 1);
    for (let i = 0; i < n; i++) { const k = kieu[i % kieu.length]; mua[k] = (mua[k] || 0) + 1; }
    l.mua = mua;
    const tra = rng.can(laLa ? { ca: 6, tien: 3, do: p.gapTu ? 0 : 2 } : { tien: 6, do: 3, ca: 2 });
    l.tien = tra !== 'do';
    l.do = tra === 'tien' ? null : chonCau(d, T.do);
    // Whose candle: from night 5 your own name turns up now and then. Only night 10 has a rule for it.
    if (mua.nen) {
      p.trungTen = dem === 10 ? rng.co(0.4) : dem >= 5 && rng.co(0.08);
      p.ai = p.trungTen ? d.ten : rng.chon(T.ai.filter((x) => !chuan(x).endsWith(chuan(d.ten))));
    }
    const dm = donMua(mua);
    p.mo = noi(chonCau(d, p.traGia ? T.moTraGia : T.moThuong).replace('{mua}', dm).replace('{Mua}', hoa(dm)), p);
    if (!l.tien) p.mo += noi(` {X} không có tiền, đổi ${l.do} được không?`, p);
    else if (l.do) p.mo += noi(` Tiền hay ${l.do}, {g} lấy cái nào cũng được.`, p);
    p.nhin = [rng.co(0.6) ? chonCau(d, T.nhin) : rng.chon(p.net), `Muốn mua: ${dm}.`];
    const lam = LOAI.filter((k) => mua[k]).map((k) => rng.chon(T.lam[k]));
    p.hoi = {
      lam: noi((mua.nen ? [rng.chon(T.lam.nen).replace('{ai}', p.ai), ...LOAI.filter((k) => mua[k] && k !== 'nen').map((k) => rng.chon(T.lam[k]))] : lam).join(' '), p),
      dau: noi(chonCau(d, T.dau), p),
      khuya: noi(chonCau(d, T.khuya), p),
    };
    p.soi = {
      nen: rng.chon(!l.uot ? T.nen.kho : p.khongDau ? T.nen.uotKhong : T.nen.uotCo),
      tien: [l.tien ? rng.chon(p.gapTu ? T.tien.tu : T.tien.phang) : T.tien.khong, l.do ? `${hoa(l.do)}.` : ''].filter(Boolean).join(' '),
    };
    l.nguoi = [p];
    return l;
  },

  moiChon: (d, l) => ({ ban: null, nhan: l.tien && !l.do ? 'tien' : !l.tien ? 'do' : null, de: null, tang: null, chinh: null, chay: d.chay }),

  lietKe(d, l, R = d.luat) {
    const chinh = [null];
    for (const k of LOAI) { if (d.sap[k] > 0) chinh.push({ k, n: -1 }); for (const n of [1, 2]) if (d.thung[k] >= n) chinh.push({ k, n }); }
    const chay = l.coThap ? [d.chay, d.chay ? 0 : 1] : [0];
    const kq = [];
    const nhan = [...(l.tien ? [['tien', null]] : []), ...(l.do ? [['do', 'sap'], ['do', 'hop']] : [])];
    for (const c of chinh) for (const y of chay) {
      kq.push({ ban: false, nhan: null, de: null, tang: null, chinh: c, chay: y });
      for (const [n, de] of nhan) for (const t of [null, ...LOAI]) kq.push({ ban: true, nhan: n, de, tang: t, chinh: c, chay: y });
    }
    return kq.filter((h) => may.lamDuoc(d, l, h));
  },
  // Physical limits: you cannot hand over what is not on the stall.
  lamDuoc(d, l, h) {
    for (const k of LOAI) {
      const them = h.chinh && h.chinh.k === k ? h.chinh.n : 0;
      const co = d.sap[k] + Math.max(0, them) - (k === 'den' ? h.chay : 0);
      const dua = (h.ban ? l.mua[k] || 0 : 0) + (h.tang === k ? 1 : 0);
      if (co - dua + Math.min(0, them) < 0) return false;
    }
    return true;
  },

  xetNhanh(d, l, h, R) {
    const v = may.xet(d, l, h, R, true);
    return v.length === 0;
  },
  // Can this customer still be served without breaking anything?
  banDuoc(d, l, R) {
    return may.lietKe(d, l, R).find((h) => h.ban && !may.xet(d, l, h, R, true).length) || null;
  },
  xet(d, l, hd, R, nhanh = false) {
    const v = [];
    const p = l.nguoi[0];
    const them = (so, f) => { v.push(nhanh ? so : { so, vi: f() }); return nhanh; };
    const laDuoi = la(p, R);
    const lyDo = () => dauLa(p, R)[0][1];
    const dua = Object.fromEntries(LOAI.map((k) => [k, (hd.ban ? l.mua[k] || 0 : 0) + (hd.tang === k ? 1 : 0)]));
    const tong = LOAI.reduce((s, k) => s + dua[k], 0);
    if (hd.ban) {
      if (R.has(14) && l.mua.nen && p.trungTen && them(14, () => `${p.ten} mua nến thắp cho ${p.ai}, trùng tên với bạn.`)) return v;
      if (R.has(6) && laDuoi && hd.nhan === 'tien' && them(6, () => `${lyDo()} Bạn nhận tiền của ${T.la}.`)) return v;
      if (R.has(10) && laDuoi && (!hd.tang || l.mua[hd.tang]) && them(10, () => `${lyDo()} ${hd.tang ? `Bạn tặng ${T.mon[hd.tang]}, trùng loại họ mua.` : 'Bạn không tặng thêm món nào.'}`)) return v;
      if (R.has(12) && hd.nhan === 'do') {
        if (laDuoi && hd.de === 'sap' && them(12, () => `${lyDo()} Đồ của ${T.la} (${l.do}) mà bạn bày lên sạp.`)) return v;
        if (!laDuoi && hd.de === 'hop' && them(12, () => `${p.ten} là người thật. ${hoa(l.do)} phải bày lên sạp, bạn lại cất vào hộp.`)) return v;
      }
    }
    if (hd.ban || hd.tang) {
      if (R.has(4) && tong > 3 && them(4, () => `Bạn đưa cho ${p.ten} ${tong} món.`)) return v;
      if (R.has(13) && laDuoi && dua.guong && them(13, () => `${lyDo()} Bạn đưa gương cho ${T.la}.`)) return v;
      if (R.has(7)) {
        for (const k of LOAI) {
          if (!dua[k]) continue;
          const co = d.sap[k] + (hd.chinh && hd.chinh.k === k && hd.chinh.n > 0 ? hd.chinh.n : 0) - (k === 'den' && R.has(5) ? hd.chay : 0);
          if (co - dua[k] < 1 && them(7, () => `Bạn đưa đi ${T.donVi[k]} cuối cùng trên sạp${k === 'den' && hd.chay && R.has(5) ? ' (ngọn đang cháy không tính là một món)' : ''}.`)) return v;
        }
      }
    }
    if (R.has(5) && hd.chay > 1 && them(5, () => `Trên sạp có ${hd.chay} ngọn đèn cùng cháy.`)) return v;
    if (R.has(1)) {
      const sap = Object.fromEntries(LOAI.map((k) => [k, d.sap[k] - dua[k] + (hd.chinh && hd.chinh.k === k ? hd.chinh.n : 0)]));
      const so = may.demSap(sap, d.do.length + (hd.ban && hd.nhan === 'do' && hd.de === 'sap' ? 1 : 0), hd.chay, R);
      const le = R.has(8) && l.gay;
      if ((so % 2 === 1) !== le && them(le ? 8 : 1, () => `Khách quay đi, trên sạp còn ${so} món${hd.chay && R.has(5) ? ' (không tính ngọn đèn đang cháy)' : ''}. ${le ? 'Gà đã gáy, phải là số lẻ.' : 'Phải là số chẵn.'}`)) return v;
    }
    if (!hd.ban && R.has(9)) {
      const k = R === d.luat ? (l.banDuoc === undefined ? (l.banDuoc = may.banDuoc(d, l, R)) : l.banDuoc) : may.banDuoc(d, l, R);
      if (k && them(9, () => `Vẫn bán được cho ${p.ten}. Chẳng hạn: ${may.moTa(d, l, k)}`)) return v;
    }
    return v;
  },

  phanTich(d, l) {
    const { luat } = d;
    l.banDuoc = may.banDuoc(d, l, luat);
    const hds = may.lietKe(d, l, luat);
    // Refusals only differ from each other by parity, so the "could still sell" test runs once per rule set.
    const chay = (R) => {
      const con = R === luat ? l.banDuoc : may.banDuoc(d, l, R);
      const R9 = new Set(R); R9.delete(9);
      return hds.map((h) => (!h.ban && R.has(9) && con ? false : !may.xet(d, l, h, R9, true).length));
    };
    const ok = chay(luat);
    const an = hds.filter((h, i) => ok[i]);
    if (!an.length) return null;
    const dinh = new Set();
    for (const r of luat) {
      const R = new Set(luat); R.delete(r);
      const o2 = chay(R);
      if (o2.some((x, i) => x !== ok[i])) dinh.add(r);
    }
    return { an, dinh, tiLe: an.length / hds.length };
  },
  giai(d, l) {
    const an = may.lietKe(d, l).filter((h) => !may.xet(d, l, h, d.luat, true).length);
    if (!an.length) return null;
    // Prefer the simplest way, now and then a stranger one.
    const gia = (h) => (h.chinh ? Math.abs(h.chinh.n) : 0) + (h.tang ? 0.6 : 0) + (h.chay !== d.chay ? 0.8 : 0) + Math.random() * 0.9;
    return an.map((h) => [gia(h), h]).sort((a, b) => a[0] - b[0])[0][1];
  },

  apDung(d, l, hd) {
    const p = l.nguoi[0];
    for (const k of LOAI) d.sap[k] -= (hd.ban ? l.mua[k] || 0 : 0) + (hd.tang === k ? 1 : 0);
    if (hd.chinh) { d.sap[hd.chinh.k] += hd.chinh.n; d.thung[hd.chinh.k] -= hd.chinh.n; }
    if (hd.ban && hd.nhan === 'do') (hd.de === 'sap' ? d.do : d.hop).push(l.do);
    if (l.moiGay) d.so.push(`${gioChu(l.gio)} · Gà gáy.`);
    d.chay = hd.chay;
    d.gay = l.gay;
    d.dung = [...d.dung, p.nv].slice(-16);
    d.gio = l.gio;
    d.luot++;
    d.so.push(`${gioChu(l.gio)} · ${p.ten}: ${hd.ban ? `bán ${donMua(l.mua)}, nhận ${hd.nhan === 'tien' ? 'tiền' : l.do}${hd.tang ? `, tặng ${T.mon[hd.tang]}` : ''}` : 'không bán'}.`);
  },
  xetNguoi: (d, l, p) => dauLa(p, d.luat),
  moTa(d, l, hd) {
    const c = [];
    if (!hd.ban) c.push('Từ chối.');
    else {
      c.push(`Bán ${donMua(l.mua)}.`, hd.nhan === 'tien' ? 'Nhận tiền.' : `Nhận ${l.do}, ${hd.de === 'sap' ? 'bày lên sạp' : 'cất vào hộp'}.`);
    }
    if (hd.tang) c.push(`Tặng thêm ${T.donVi[hd.tang]}.`);
    if (hd.chinh) c.push(hd.chinh.n > 0 ? `Lấy ${CHU_SO[hd.chinh.n]} ${T.donVi[hd.chinh.k]} trong thúng bày lên sạp.` : `Cất bớt một ${T.donVi[hd.chinh.k]} vào thúng.`);
    if (l.coThap && hd.chay !== d.chay) c.push(hd.chay ? 'Thắp một ngọn đèn.' : 'Tắt ngọn đèn đang cháy.');
    return c.join(' ');
  },
};
export default may;
