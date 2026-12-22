import T from './luat.js';
import { NGUOI_LON, NHAN_VAT, NV, laTre, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';

export const SO_TANG = 4;
const SO_HO_SO = [2, 2, 2, 3, 3, 3, 3, 3, 3, 3];
const LOAI = Object.keys(T.loai);
export const cauDong = (x) => `Khách ${T.loai[x.loai]} ${x.phai ? 'phải' : 'không được'} ở tầng ${x.tang}.`;
const trung = (a, b) => a.loai === b.loai && a.phai === b.phai && a.tang === b.tang;
const pham = (x, b) => b.dau.includes(x.loai) && (x.phai ? b.t !== x.tang : b.t === x.tang);

/** What a report really says once the rules in R are applied; null = throw it away. */
function doc(b, R) {
  if (R.has(8) && !b.ky && !b.mieng) return null;
  if (R.has(13) && b.doi && !b.moc) return null;
  let t = b.laMa && R.has(12) ? SO_TANG + 1 - b.ghi : b.ghi;
  if (R.has(2) && b.truc === 'thinh') t -= 1;
  const ch = R.has(4) && b.muc === 'do' ? !b.chuyen : b.chuyen;
  return { t, ch, dau: !b.cap ? b.dau : R.has(10) ? b.dau : [...b.dau, ...b.cap.dau], sau: b.gio >= NUA_DEM };
}
const soPham = (hs, con, x, R) => (R.has(1) ? con.filter((c) => pham(c, x)).length : 0) + (!R.has(7) || x.sau ? hs.filter((h) => pham(h, x)).length : 0);
/** Does report b agree with burnt lines hs? */
function khop(hs, con, b, R) {
  const x = doc(b, R);
  if (!x) return true;
  const n = soPham(hs, con, x, R);
  if (!x.ch) return !R.has(3) || n === 0;
  return R.has(5) ? n === 1 : n >= 1;
}

const may = {
  ...T, SO_TANG, cauDong, doc,
  batDau(d) { d.tong = SO_HO_SO[d.dem - 1]; d.gio = 22 * 60 + 30; d.nha = d.rng.lay(T.toaNha, d.tong); d.dung = []; },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: () => [2, 14],
  soThu: 4,

  tatCa(l, R = new Set([6, 11])) {
    const don = [];
    for (const loai of l.loaiDung) for (const phai of [false, true]) for (let tang = 1; tang <= SO_TANG; tang++) { const x = { loai, phai, tang }; if (!R.has(11) || !l.con.some((c) => trung(c, x))) don.push(x); }
    if (l.soChay === 1) return don.map((x) => [x]);
    const kq = [];
    for (let i = 0; i < don.length; i++) for (let j = i + 1; j < don.length; j++) if (!R.has(6) || don[i].loai !== don[j].loai) kq.push([don[i], don[j]]);
    return kq;
  },
  /** Hypotheses that survive every report under rule set R. */
  conLai(l, R, ds = may.tatCa(l, R)) {
    if (!R.has(14)) return ds.filter((h) => l.bao.every((b) => khop(h, l.con, b, R)));
    return ds.filter((h) => l.bao.reduce((n, b) => n + (khop(h, l.con, b, R) ? 0 : 1), 0) === 1);
  },

  deXuat(d) {
    const { rng, luat, dem } = d;
    const l = { loai: 'ho-so', gio: d.gio + (d.luot ? 45 : 0), nha: d.nha[d.luot], nguoi: [], bao: [] };
    l.soChay = luat.has(6) && rng.co(0.6) ? 2 : 1;
    l.loaiDung = rng.lay(LOAI, dem < 3 ? 4 : 5);
    const tao = (loai) => ({ loai, phai: rng.co(0.42), tang: rng.nguyen(1, SO_TANG) });
    const loaiX = rng.xao(l.loaiDung);
    l.con = loaiX.slice(0, dem < 3 ? 2 : rng.nguyen(2, 3)).map(tao);
    // The burnt line often talks about a guest type that a surviving line already mentions.
    const chay = rng.lay(l.loaiDung, l.soChay).map(tao);
    if (chay.some((x) => l.con.some((c) => trung(c, x)))) return null;
    if (chay.some((x) => l.con.some((c) => c.loai === x.loai && c.phai && x.phai))) return null;   // two different "must" floors can never both hold
    l.dung = chay;
    const gioDa = [];
    const nguoiTruc = NGUOI_LON.filter((x) => x.id !== 'thinh');
    // One truthful report, then the disguises that tonight's rules know how to undo.
    const taoBao = (gia) => {
      for (let k = 0; k < 60; k++) {
        const x = { t: rng.nguyen(1, SO_TANG) };
        const truoc = luat.has(7) && rng.co(0.22);
        const gio = truoc ? NUA_DEM - rng.nguyen(1, 11) * 10 : NUA_DEM + rng.nguyen(0, 26) * 10;
        if (gioDa.includes(gio)) continue;
        const so = rng.can({ 1: 3, 2: 5, 3: 2 }) * 1;
        let dau = rng.lay(l.loaiDung, so);
        const cap = luat.has(10) && rng.co(0.3);
        if (cap || dau.includes('tre')) dau = dau.filter((z) => z !== 'mot');
        if (!dau.length) continue;
        x.dau = dau; x.sau = gio >= NUA_DEM;
        const n = soPham(chay, l.con, x, luat);
        if (n > 1) continue;
        const muc = luat.has(4) && rng.co(dem === 3 ? 0.4 : 0.22) ? 'do' : 'xanh';
        // Red ink is written by the guest, so Thịnh's bad habit cannot apply to it.
        const thinh = muc === 'xanh' && luat.has(2) && x.t < SO_TANG && rng.co(dem === 4 ? 0.45 : 0.26);
        const laMa = luat.has(12) && rng.co(dem === 9 ? 0.45 : 0.3);
        let ghi = x.t + (thinh ? 1 : 0);
        if (laMa) ghi = SO_TANG + 1 - ghi;
        const that = n === 1;
        const b = { gio, truc: thinh ? 'thinh' : rng.chon(nguoiTruc).id, ghi, laMa, muc, chuyen: (muc === 'do' ? !that : that) !== !!gia, ky: true, moc: rng.co(0.5), doi: false, dau: l.loaiDung.filter((z) => dau.includes(z)) };
        if (cap) b.cap = { dau: rng.lay(l.loaiDung.filter((z) => z !== 'mot' && !dau.includes(z)), 1) };
        if (cap && !b.cap.dau.length) delete b.cap;
        if (gia) b.bia = true;
        return b;
      }
      return null;
    };
    if (luat.has(14)) { const b = taoBao(true); if (!b) return null; gioDa.push(b.gio); l.bao.push(b); }
    // Under rule 14 a hypothesis survives with at most one clash while the file is being filled.
    const loc = (ds) => (luat.has(14) ? ds.filter((h) => l.bao.reduce((n, b) => n + (khop(h, l.con, b, luat) ? 0 : 1), 0) <= 1) : ds.filter((h) => l.bao.every((b) => khop(h, l.con, b, luat))));
    let con = loc(may.tatCa(l));
    const toiDa = l.soChay === 2 ? 11 : 9;
    while (con.length > 1 && l.bao.length < toiDa) {
      let tot = null;
      for (let k = 0; k < 9; k++) {
        const b = taoBao(false);
        if (!b) continue;
        const sot = luat.has(14) ? con.filter((h) => { let n = khop(h, l.con, b, luat) ? 0 : 1; for (const y of l.bao) n += khop(h, l.con, y, luat) ? 0 : 1; return n <= 1; }).length : con.filter((h) => khop(h, l.con, b, luat)).length;
        const la = (b.muc === 'do' ? 1 : 0) + (b.truc === 'thinh' ? 1 : 0) + (b.laMa ? 1 : 0) + (b.gio < NUA_DEM ? 0.4 : 0) + (b.cap ? 0.6 : 0);
        const diem = sot * (1 - la * 0.08) + rng();
        if (!tot || diem < tot.diem) tot = { b, diem };
      }
      if (!tot) return null;
      gioDa.push(tot.b.gio);
      l.bao.push(tot.b);
      con = loc(con);
    }
    if (con.length !== 1) return null;
    const that = l.bao.filter((b) => !b.bia);
    // An early shift that would have broken the burnt line, had it existed by then.
    if (luat.has(7) && rng.co(dem === 2 ? 0.9 : 0.45)) {
      for (let k = 0; k < 40; k++) {
        const b = taoBao(false);
        if (!b || b.gio >= NUA_DEM) continue;
        const x = doc(b, luat);
        if (!chay.some((h) => pham(h, x))) continue;
        gioDa.push(b.gio); l.bao.push(b);
        break;
      }
    }
    // Papers that must be thrown away.
    if (luat.has(8) && rng.co(dem === 5 ? 1 : 0.6)) { const b = taoBao(true); if (b) { b.ky = false; b.bia = false; gioDa.push(b.gio); l.bao.push(b); } }
    if (luat.has(13) && rng.co(dem === 6 ? 1 : 0.6)) {
      const g = rng.chon(that);
      const b = { ...g, dau: g.dau.slice(), truc: rng.chon(nguoiTruc).id, muc: 'xanh', chuyen: rng.co(0.5), ghi: rng.nguyen(1, SO_TANG), laMa: false, doi: true, moc: false, ky: true };
      delete b.cap;
      g.doi = true; g.moc = true;
      l.bao.push(b);
    }
    l.bao.sort((a, b) => a.gio - b.gio || a.ghi - b.ghi);
    if (may.conLai(l, luat).length !== 1) return null;
    // Someone who worked there sits at the desk and tells one of the shifts by mouth.
    const ung = l.bao.filter((b) => b.muc === 'xanh' && b.ky && !b.doi && !b.cap && !b.laMa && !d.dung.includes(b.truc));
    if (!ung.length) return null;
    const m = rng.chon(ung);
    m.mieng = true;
    const nv = NV[m.truc];
    const p = { ...nv, nv: nv.id, id: `ke-${d.luot}` };
    p.mo = noi(chonCau(d, T.mo), p);
    p.nhin = [rng.co(0.5) ? chonCau(d, T.nhin) : rng.chon(p.net)];
    p.hoi = {
      gio: noi(rng.chon(T.gio).replace('{t}', gioChu(m.gio)), p),
      khach: noi(rng.chon(T.khach).replace('{d}', may.taDau(m.dau)), p),
      tang: noi(rng.chon(T.tang).replace('{t}', m.ghi), p),
      sao: noi(rng.chon(m.chuyen ? T.sao.chuyen : T.sao.thuong), p),
    };
    p.soi = {};
    l.nguoi = [p];
    const khach = rng.xao(NHAN_VAT.filter((x) => !laTre(x) && x.id !== m.truc && x.tuoi >= 18));
    l.bao.forEach((b, i) => {
      b.i = i + 1;
      // Take the next guest who is not the one on duty, then send them to the back of the queue.
      const lay = () => { const k = khach.splice(khach.findIndex((x) => x.id !== b.truc), 1)[0]; khach.push(k); return k.ten; };
      b.khach = lay();
      if (b.cap) b.cap.ten = lay();
    });
    return l;
  },
  taDau: (dau) => dau.map((z) => T.loai[z]).join(', '),
  chuTang: (b) => (b.laMa ? T.laMa[b.ghi] : String(b.ghi)),

  moiChon: (d, l) => ({ dong: Array.from({ length: l.soChay }, () => ({ loai: null, phai: null, tang: null })) }),
  lietKe: (d, l, R = d.luat) => may.tatCa(l, new Set([...(R.has(6) ? [6] : []), ...(R.has(11) ? [11] : [])])).map((dong) => ({ dong })),

  xet(d, l, hd, R) {
    const v = [];
    const noiDong = hd.dong.map((x) => `“${cauDong(x)}”`).join(' và ');
    if (R.has(11)) { const t = hd.dong.find((x) => l.con.some((c) => trung(c, x))); if (t) return [{ so: 11, vi: `“${cauDong(t)}” vẫn còn nguyên trên tờ giấy. Dòng cháy phải là dòng khác.` }]; }
    if (R.has(6) && hd.dong.length === 2 && hd.dong[0].loai === hd.dong[1].loai) return [{ so: 6, vi: `Hai dòng bạn viết cùng nói về khách ${T.loai[hd.dong[0].loai]}.` }];
    const trai = l.bao.filter((b) => !khop(hd.dong, l.con, b, R));
    if (R.has(14)) {
      if (trai.length === 1) return v;
      if (!trai.length) return [{ so: 14, vi: `Với ${noiDong}, báo cáo nào cũng khớp. Vậy báo cáo bịa ở đâu?` }];
      const [a, b] = trai;
      return [{ so: 14, vi: `Với ${noiDong}, có tới ${trai.length} báo cáo không khớp (số ${trai.map((x) => x.i).join(', ')}). Chỉ được có một báo cáo bịa. ${may.giaiThich(l, hd, a, R)} ${may.giaiThich(l, hd, b, R)}` }];
    }
    if (trai.length) { const b = trai[0]; v.push({ so: may.luatCua(b, R), vi: `Bạn đóng dấu ${noiDong}. ${may.giaiThich(l, hd, b, R)}` }); }
    return v;
  },
  luatCua(b, R) {
    const x = doc(b, R);
    if (b.truc === 'thinh' && R.has(2)) return 2;
    if (b.muc === 'do' && R.has(4)) return 4;
    if (b.laMa && R.has(12)) return 12;
    if (b.cap && R.has(10)) return 10;
    if (R.has(7) && !x.sau) return 7;
    return x.ch ? 5 : 3;
  },
  giaiThich(l, hd, b, R) {
    const x = doc(b, R);
    const n = soPham(hd.dong, l.con, x, R);
    const doi = [];
    if (b.truc === 'thinh' && R.has(2)) doi.push('Thịnh ghi cao hơn một tầng');
    if (b.laMa && R.has(12)) doi.push('số La Mã đếm từ trên xuống');
    if (b.muc === 'do' && R.has(4)) doi.push('mực đỏ phải hiểu ngược');
    if (b.cap && R.has(10)) doi.push('chỉ xét người đứng tên');
    if (R.has(7) && !x.sau) doi.push('trước 0 giờ dòng cháy chưa có');
    return `Báo cáo số ${b.i} (${gioChu(b.gio)}): khách ${may.taDau(x.dau)}, thật ra ở tầng ${x.t}, ${x.ch ? 'có chuyện' : 'bình thường'}${doi.length ? ` (${doi.join('; ')})` : ''}. Theo tờ giấy của bạn thì ca đó phạm ${n === 0 ? 'không dòng nào' : `${n} dòng`}.`;
  },

  phanTich(d, l) {
    const { luat } = d;
    const an = may.conLai(l, luat);
    if (an.length !== 1) return null;
    const khoa = JSON.stringify(an);
    const dinh = new Set();
    for (const r of luat) {
      if (r === 9) continue;
      const R = new Set(luat); R.delete(r);
      if (r === 11 || r === 6 || JSON.stringify(may.conLai(l, R, may.tatCa(l))) !== khoa) {
        if ((r === 11 || r === 6) && may.conLai(l, R).length === 1) continue;
        dinh.add(r);
      }
    }
    return { an: [{ dong: an[0] }], dinh, tiLe: 1 / may.tatCa(l).length };
  },
  giai: (d, l) => { const an = may.conLai(l, d.luat); return an.length ? { dong: an[0] } : null; },

  apDung(d, l, hd) {
    d.gio = l.gio;
    d.luot++;
    d.dung.push(l.nguoi[0].nv);
    d.so.push(`${gioChu(l.gio)} · ${l.nha}: ${hd.dong.map(cauDong).join(' ')}`);
  },
  xetNguoi: () => [],
  moTa: (d, l, hd) => `${hd.dong.length > 1 ? 'Hai dòng cháy' : 'Dòng cháy'}: ${hd.dong.map((x) => `“${cauDong(x)}”`).join(' và ')}${d.luat.has(14) ? ` Báo cáo bịa là số ${l.bao.filter((b) => !khop(hd.dong, l.con, b, d.luat)).map((b) => b.i).join(', ')}.` : ''}`,
};
export default may;
