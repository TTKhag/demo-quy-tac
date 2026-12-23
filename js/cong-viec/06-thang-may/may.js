import T from './luat.js';
import { NGUOI_LON, TRE, laTre, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';

const SO_TANG = [8, 9, 9, 10, 10, 11, 12, 12, 13, 14];
export const SUC_CHUA = 6;

function dauLa(p, R) {
  const v = [];
  if (R.has(3) && p.toi === null) v.push([3, `${p.ten} không nói được con số của tầng mình tới.`]);
  if (R.has(10) && !p.can) v.push([10, `Kim cân không nhích khi ${p.ten} bước lên.`]);
  if (R.has(11) && p.toi === 7 && !p.laoCong) v.push([11, `${p.ten} xin tới tầng 7, tầng đã bỏ trống, mà không mặc đồ lao công.`]);
  return v;
}
const la = (p, R) => (R.has(3) && p.toi === null) || (R.has(10) && !p.can) || (R.has(11) && p.toi === 7 && !p.laoCong);
/** Real floor reached by pressing a button at this hour. */
const tangThat = (bam, gio, R) => (R.has(8) && gio >= NUA_DEM ? (bam === 6 ? 9 : bam === 9 ? 6 : bam) : bam);
const nutCho = (tang, gio, R) => tangThat(tang, gio, R);

const may = {
  ...T, SUC_CHUA, tangThat, laLa: la,
  batDau(d) {
    d.tang = 1; d.trong = []; d.goi = []; d.gio = 23 * 60 + 25; d.tong = SO_TANG[d.dem - 1]; d.dung = [];
  },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: (n) => [[2, 4], [3, 6], [3, 7], [4, 8], [4, 8], [4, 9], [5, 10], [5, 11], [5, 12], [6, 12]][n - 1],
  soThu: 40,

  taoNguoi(d, tranh, gio, i) {
    const { rng, luat } = d;
    const co = new Set([...d.trong.map((p) => p.nv), ...tranh]);
    const tre = d.dem >= 4 && rng.co(0.2);
    let ds = (tre ? TRE : NGUOI_LON).filter((n) => !co.has(n.id) && !d.dung.includes(n.id));
    if (!ds.length) ds = NGUOI_LON.filter((n) => !co.has(n.id));
    const nv = rng.chon(ds);
    const p = { ...nv, nv: nv.id, id: `${nv.id}-${d.luot}-${i}`, dem: 0, can: true, laoCong: false };
    p.ao = rng.can({ den: 28, trang: 28, xam: 12, xanh: 12, nau: 10, do: 10 });
    // A child bound for floor 4 could never get out: rule 14 wants a grown-up aboard, rule 5 forbids stopping there with two guests.
    const khong4 = laTre(p) && luat.has(5) && luat.has(14);
    const tang = [1, 2, 3, 4, 5, 6, 8, 9].filter((t) => t !== d.tang && !(khong4 && t === 4));
    p.toi = rng.chon(tang);
    if (luat.has(11) && !laTre(p) && d.tang !== 7 && rng.co(0.1)) { p.toi = 7; p.laoCong = true; p.ao = 'xanh'; } else if (!laTre(p) && rng.co(0.05)) { p.laoCong = true; p.ao = 'xanh'; }
    if (luat.has(3) && !p.laoCong && rng.co(0.24 + d.dem * 0.012)) {
      const dau = ['noi'];
      if (luat.has(10)) dau.push('can', 'can');
      if (luat.has(11) && d.tang !== 7) dau.push('bay');
      const c = rng.chon(dau);
      if (c === 'noi') p.toi = null;
      if (c === 'can') p.can = false;
      if (c === 'bay') p.toi = 7;
    }
    p.mo = noi(chonCau(d, T.mo), p);
    p.nhin = [p.laoCong ? T.laoCong : `Mặc ${T.ao[p.ao]}.`, rng.co(0.5) ? chonCau(d, T.nhin) : rng.chon(p.net)];
    p.hoi = {
      tang: noi(p.toi === null ? chonCau(d, T.noiLa) : rng.chon(rng.co(0.15) ? T.noiVong : T.noiTang).replace(/\{t\}/g, p.toi), p),
      gap: noi(chonCau(d, laTre(p) ? T.gapTre : T.gap), p),
      tuoi: p.tuoi < 18 ? `Dạ, ${p.xung} ${p.tuoi} tuổi.` : `${p.tuoi} rồi.`,
      khuya: noi(chonCau(d, T.khuya), p),
    };
    p.soi = { can: noi(p.can ? T.can.co : T.can.khong, p) };
    return p;
  },

  deXuat(d) {
    const { rng, luat } = d;
    const gio = d.gio + (d.luot ? rng.nguyen(4, 8) : 0);
    const l = { loai: 'tang', tang: d.tang, gio, nguoi: [] };
    const daGoi = d.goi.includes(d.tang) || !d.luot;
    const cho = SUC_CHUA - d.trong.filter((p) => !(p.toi === d.tang && !la(p, luat)) && !(d.tang === 9 && la(p, luat))).length;
    const n = Math.min(cho, daGoi ? rng.nguyen(1, d.dem < 3 ? 2 : 3) : rng.nguyen(0, 2));
    const tranh = [];
    for (let i = 0; i < n; i++) { const p = may.taoNguoi(d, tranh, gio, i); tranh.push(p.nv); l.nguoi.push(p); }
    const con = d.goi.filter((t) => t !== d.tang);
    while (con.length < rng.nguyen(1, 3)) { const t = rng.nguyen(1, 9); if (t !== d.tang && t !== 7 && !con.includes(t)) con.push(t); }
    l.goi = con.sort((a, b) => a - b);
    l.xinRa = d.trong.filter((p) => p.toi === d.tang || (d.tang === 9 && luat.has(13) && la(p, luat))).map((p) => p.id);
    return l;
  },

  // Core check on the people inside when the doors close. nhanh = stop at first broken rule.
  xetChay(d, l, T2, bam, R, nhanh) {
    const v = [];
    const p = (so, f) => { v.push(nhanh ? so : { so, vi: f() }); return nhanh; };
    const dich = tangThat(bam, l.gio, R);
    const laK = T2.map((x) => la(x, R));
    const khach = T2.filter((x, i) => !(R.has(12) && laK[i]));
    const nguoiLa = T2.filter((x, i) => laK[i]);
    if (R.has(1) && khach.length === 3 && p(1, () => `Thang chạy với đúng ba khách: ${khach.map((x) => x.ten).join(', ')}.${nguoiLa.length && R.has(12) ? ` ${nguoiLa.map((x) => x.ten).join(', ')} là ${T.la}, không tính.` : ''}`)) return v;
    if (R.has(2)) {
      for (const x of khach) {
        if (x.toi === null) continue;
        if (x.toi === d.tang && p(2, () => `${x.ten} muốn ra ở tầng ${x.toi} mà cửa đã đóng, thang chạy tiếp.`)) return v;
        if (x.toi !== d.tang && (x.toi - d.tang) * (x.toi - dich) < 0 && p(2, () => `Thang chạy từ tầng ${d.tang} tới tầng ${dich}, qua mất tầng ${x.toi} của ${x.ten}.`)) return v;
      }
    }
    if (R.has(4) && T2.length === 2 && ((T2[0].ao === 'den' && T2[1].ao === 'trang') || (T2[0].ao === 'trang' && T2[1].ao === 'den')) && p(4, () => `Trong thang chỉ có ${T2[0].ten} và ${T2[1].ten}, một áo đen, một áo trắng.`)) return v;
    if (R.has(5) && dich === 4 && khach.length >= 2 && p(5, () => `Thang dừng ở tầng 4 với ${khach.length} khách.`)) return v;
    if (R.has(6)) {
      const ok = (t) => t !== d.tang && (l.goi.includes(t) || khach.some((x) => x.toi === t) || (t === 9 && nguoiLa.length > 0));
      if (!ok(dich)) {
        const lon = dich !== bam && ok(bam);
        if (p(lon ? 8 : 6, () => (lon ? `Đã ${gioChu(l.gio)}, bấm ${bam} thì thang tới tầng ${dich}.` : dich === d.tang ? `Thang đang ở tầng ${d.tang} rồi${dich !== bam ? `, vì qua 0 giờ bấm ${bam} là tới tầng ${dich}` : ''}.` : `Tầng ${dich} không có đèn gọi, cũng không có khách nào muốn tới.`))) return v;
      }
    }
    if (R.has(7)) for (const x of nguoiLa) if (x.dem + 1 > 3 && p(7, () => `${x.ten} là ${T.la}, đã ở trong thang ba lần đóng cửa, đây là lần thứ tư.`)) return v;
    if (R.has(14) && T2.some(laTre) && !T2.some((x, i) => !laK[i] && !laTre(x)) && p(14, () => `${T2.find(laTre).ten} đi thang mà không có khách người lớn nào đi cùng.`)) return v;
    return v;
  },

  xet(d, l, hd, R, nhanh = false) {
    const v = [];
    const ra = new Set(hd.ra);
    if (R.has(13)) {
      for (const p of d.trong) {
        if (!la(p, R)) continue;
        if (ra.has(p.id) && d.tang !== 9) { v.push({ so: 13, vi: `${dauLa(p, R)[0][1]} Đó là ${T.la}, không được ra ở tầng ${d.tang}.` }); if (nhanh) return v; }
        if (!ra.has(p.id) && d.tang === 9) { v.push({ so: 13, vi: `${p.ten} là ${T.la}, tới tầng 9 mà không được ra.` }); if (nhanh) return v; }
      }
    }
    const T1 = d.trong.filter((p) => !ra.has(p.id));
    const T2 = [...T1, ...l.nguoi.filter((p, i) => hd.vao[i])];
    v.push(...may.xetChay(d, l, T2, hd.bam, R, nhanh));
    if (nhanh && v.length) return v;
    if (R.has(9)) {
      for (let i = 0; i < l.nguoi.length; i++) {
        if (hd.vao[i] || T2.length >= SUC_CHUA) continue;
        const T3 = [...T2, l.nguoi[i]];
        for (let b = 1; b <= 9; b++) {
          if (!may.xetChay(d, l, T3, b, R, true).length) {
            v.push({ so: 9, vi: `${l.nguoi[i].ten} vẫn cho vào được, chẳng hạn rồi bấm tầng ${b}.` });
            break;
          }
        }
        if (nhanh && v.length) return v;
      }
    }
    return v;
  },

  raDung: (d, l, R) => l.xinRa.filter((id) => { const p = d.trong.find((x) => x.id === id); return la(p, R) && R.has(13) ? d.tang === 9 : true; }),
  lietKe(d, l, R = d.luat) {
    const goc = may.raDung(d, l, R);
    const bienRa = [goc, ...l.xinRa.map((id) => (goc.includes(id) ? goc.filter((x) => x !== id) : [...goc, id]))];
    const kq = [];
    for (const ra of bienRa) for (let m = 0; m < 1 << l.nguoi.length; m++) for (let b = 1; b <= 9; b++) kq.push({ ra, vao: l.nguoi.map((_, i) => !!(m >> i & 1)), bam: b });
    return kq;
  },
  phanTich(d, l) {
    const hds = may.lietKe(d, l, d.luat).filter((h) => d.trong.length - h.ra.length + h.vao.filter(Boolean).length <= SUC_CHUA);
    const tot = (h, R) => !may.xet(d, l, h, R, true).length && may.tot(d, l, h, R);
    const ok = hds.map((h) => tot(h, d.luat));
    const an = hds.filter((h, i) => ok[i]);
    if (!an.length) return null;
    const dinh = new Set();
    for (const r of d.luat) {
      const R = new Set(d.luat); R.delete(r);
      for (let i = 0; i < hds.length; i++) if (tot(hds[i], R) !== ok[i]) { dinh.add(r); break; }
    }
    return { an, dinh, tiLe: an.length / hds.length };
  },
  giai(d, l, chon) { const pt = may.phanTich(d, l); return pt ? pt.an[Math.floor(Math.random() * pt.an.length)] : null; },

  // Dead ends that can be foreseen: a stranger who cannot reach floor 9 within three closings.
  tot(d, l, hd, R = d.luat) {
    if (!R.has(7)) return true;
    const dich = tangThat(hd.bam, l.gio, R);
    if (dich === 9) return true;
    const T2 = [...d.trong.filter((p) => !hd.ra.includes(p.id)), ...l.nguoi.filter((p, i) => hd.vao[i])];
    const nguoiLa = T2.filter((x) => la(x, R));
    if (!nguoiLa.length) return true;
    const con = T2.filter((p) => !la(p, R) && p.toi !== dich);
    const giua = new Set(con.filter((k) => k.toi > dich && k.toi < 9).map((k) => k.toi));
    if (giua.has(4) && con.length >= 2) return false;
    return nguoiLa.every((p) => giua.size + 1 <= 3 - (p.dem + 1));
  },

  apDung(d, l, hd) {
    const ten = (id) => d.trong.find((p) => p.id === id).ten;
    const dich = tangThat(hd.bam, l.gio, d.luat);
    const vao = l.nguoi.filter((p, i) => hd.vao[i]);
    d.so.push(`${gioChu(l.gio)} · Tầng ${d.tang}${hd.ra.length ? `, ra: ${hd.ra.map(ten).join(', ')}` : ''}${vao.length ? `, vào: ${vao.map((p) => p.ten).join(', ')}` : ''}. Bấm ${hd.bam}.`);
    d.trong = [...d.trong.filter((p) => !hd.ra.includes(p.id)), ...vao];
    d.trong.forEach((p) => p.dem++);
    d.dung = [...d.dung, ...l.nguoi.map((p) => p.nv)].slice(-14);
    d.goi = l.goi;
    d.gio = l.gio;
    d.tang = dich;
    d.luot++;
  },
  xetNguoi: (d, l, p) => dauLa(p, d.luat),
  moTa(d, l, hd) {
    const ten = (id) => d.trong.find((p) => p.id === id).ten;
    const vao = l.nguoi.filter((p, i) => hd.vao[i]).map((p) => p.ten);
    return `${hd.ra.length ? `Cho ra: ${hd.ra.map(ten).join(', ')}. ` : ''}${vao.length ? `Cho vào: ${vao.join(', ')}. ` : 'Không cho ai vào. '}Bấm ${hd.bam}.`;
  },
};
export default may;
