import T from './luat.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';
import { chonCau } from '../../loi/cau-noi.js';

export const PHONG = ['A', 'B', 'C'];
const SO_VONG = [3, 3, 4, 4, 4, 4, 5, 5, 5, 5];
const TONG_THUC = [3, 3, 4, 4, 5, 5, 5, 6, 6, 7];

export const tuThe = (x) => `Tay ${T.tay[x.tay]} ${T.viecTay[x.viec]}, mặt ${T.dau[x.dau]}`;
const daDoi = (t) => t.nay.tay !== t.goc.tay || t.nay.viec !== t.goc.viec || t.nay.dau !== t.goc.dau;
function dauLa(t, R) {
  const v = [];
  if (R.has(4) && t.chop) v.push([4, `${t.ten} vừa chớp mắt.`]);
  if (R.has(3) && t.sai) v.push([3, `Bảng tên ghi “${t.bang}”, danh mục ghi “${t.ten}”.`]);
  if (R.has(11) && t.am) v.push([11, `${t.ten} sờ vào thấy ấm.`]);
  return v;
}
const laThuc = (t, R) => (R.has(4) && t.chop) || (R.has(3) && t.sai) || (R.has(11) && t.am);

const may = {
  ...T, tuThe, daDoi, laThuc: (t, R) => laThuc(t, R),
  batDau(d) {
    const { rng } = d;
    const ten = rng.xao(T.tuong);
    // Child statues matter from night 8 on; keep 2-3 of them on the floor.
    const tre = ten.filter((x) => x[2]);
    const lon = ten.filter((x) => !x[2]);
    const soTre = d.dem >= 8 ? 3 : rng.nguyen(1, 3);
    const duPhong = d.dem === 1 ? 1 : TONG_THUC[d.dem - 1] + 1;
    const ds = rng.xao([...tre.slice(0, soTre), ...lon.slice(0, 12 - soTre)]);
    const kho = lon.slice(12 - soTre, 12 - soTre + duPhong);
    const tao = ([t, sai, tr], i, vt) => {
      const goc = { tay: rng.nguyen(0, 1), viec: rng.nguyen(0, 4), dau: rng.nguyen(0, 4) };
      return { id: `t${i}`, ten: t, saiChu: sai, tre: !!tr, bang: t, goc, nay: { ...goc }, chop: false, sai: false, am: false, vt, khan: false, quay: false, mat: rng.chon(T.mat.thuong), so: rng.chon(T.soTay.thuong) };
    };
    d.tuong = [...ds.map((x, i) => tao(x, i, PHONG[i >> 2])), ...kho.map((x, i) => tao(x, 12 + i, 'kho'))];
    // From night 6 one statue waiting in the storeroom may already be awake.
    if (d.dem >= 6 && d.tuong.length > 13) { const t = d.tuong[12 + rng.nguyen(0, kho.length - 1)]; t.sai = true; t.bang = t.saiChu; }
    d.den = { A: true, B: true, C: true };
    d.tong = SO_VONG[d.dem - 1];
    d.gio = NUA_DEM;
    d.daThuc = 0; d.daDoi = 0;
  },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: (n) => [[2, 4], [3, 5], [3, 6], [4, 8], [4, 8], [5, 9], [5, 9], [5, 10], [6, 11], [6, 12]][n - 1],
  soThu: 9,

  deXuat(d, i) {
    const { rng, luat } = d;
    const vong = d.luot + 1;
    const l = { loai: 'vong', vong, cuoi: vong === d.tong, gio: NUA_DEM + (vong - 1) * 50, nguoi: [], moi: { thuc: 0, doi: 0 } };
    l.tuong = d.tuong.map((t) => ({ ...t, nay: { ...t.nay } }));
    // Fresh harmless details every round, so nothing can be learned by routine.
    for (const t of l.tuong) {
      if (!t.chop) t.mat = t.quay ? T.mat.tuong : rng.chon(T.mat.thuong);
      if (!t.am) t.so = rng.chon(T.soTay.thuong);
    }
    const de = i > 26;      // last tries: an easy round, better than no round
    const con = TONG_THUC[d.dem - 1] - d.daThuc;
    const conVong = d.tong - d.luot;
    const soThuc = de ? 0 : Math.min(con, conVong === 1 ? rng.nguyen(1, 2) : rng.can({ 0: 1, 1: 5, 2: 4 }) * 1);
    const toiDaDoi = d.dem >= 5 ? 3 : 4;
    const soDoi = de ? 0 : Math.min(toiDaDoi - d.daDoi, rng.can({ 0: 3, 1: 5, 2: d.dem < 3 ? 1 : 3 }) * 1);
    // Something wandered off between two rounds. Odd, but no rule calls it awake.
    if (!de && rng.co(d.dem === 1 ? 0.75 : 0.4)) {
      const t = rng.chon(l.tuong.filter((x) => x.vt !== 'kho' && !x.khan));
      t.vt = rng.chon(PHONG.filter((p) => p !== t.vt));
      l.lac = [t.ten];
    }
    const trong = l.tuong.filter((t) => t.vt !== 'kho' && !t.khan && !laThuc(t, luat));
    const thuc = rng.lay(trong, soThuc);
    for (const t of thuc) {
      const kieu = [];
      if (!t.quay) kieu.push('chop');
      if (luat.has(3)) kieu.push('sai', 'sai');
      if (luat.has(11)) kieu.push('am', 'am');
      if (!kieu.length) continue;
      const k = rng.chon(kieu);
      if (k === 'chop') { t.chop = true; t.mat = rng.chon(T.mat.chop); }
      if (k === 'sai') { t.sai = true; t.bang = t.saiChu; }
      if (k === 'am') { t.am = true; t.so = rng.chon(T.soTay.am); }
      l.moi.thuc++;
      if (rng.co(luat.has(10) ? 0.45 : 0.25) && !daDoi(t)) may.doiTuThe(rng, t);
    }
    for (const t of rng.lay(trong.filter((x) => !thuc.includes(x) && !daDoi(x)), soDoi)) { may.doiTuThe(rng, t); l.moi.doi++; }
    return l;
  },
  doiTuThe(rng, t) {
    const k = rng.can({ tay: 5, dau: 4, viec: 2 });
    if (k === 'tay' && t.nay.viec !== 4) t.nay.tay = 1 - t.nay.tay;
    else if (k === 'viec') t.nay.viec = (t.nay.viec + rng.nguyen(1, 4)) % 5;
    else t.nay.dau = t.nay.dau < 2 ? 1 - t.nay.dau : (t.nay.dau + rng.nguyen(1, 4)) % 5;
  },

  // Starting position of a round, before the player touches anything.
  moiChon: (d, l) => ({
    vt: Object.fromEntries(l.tuong.map((t) => [t.id, t.vt])),
    khan: Object.fromEntries(l.tuong.map((t) => [t.id, t.khan])),
    quay: Object.fromEntries(l.tuong.map((t) => [t.id, t.quay])),
    den: { ...d.den }, moKho: 0,
  }),

  xet(d, l, hd, R) {
    const v = [];
    const cuoi = l.cuoi && R.has(14);
    const trong = l.tuong.filter((t) => hd.vt[t.id] !== 'kho');
    const cat = l.tuong.filter((t) => t.vt !== 'kho' && hd.vt[t.id] === 'kho');
    if (R.has(9)) {
      if (hd.moKho > 1) v.push({ so: 9, vi: `Vòng này bạn mở kho ${hd.moKho} lần.` });
      if (cat.length && !cuoi) v.push({ so: 9, vi: `Bạn cất ${cat[0].ten} vào kho. Kho chỉ mở để lấy tượng ra.` });
    }
    for (const t of trong) {
      const la = laThuc(t, R);
      const khan = hd.khan[t.id];
      const quay = hd.quay[t.id];
      if (R.has(7) && la && !khan) v.push({ so: 7, vi: `${dauLa(t, R)[0][1]} Nó là ${T.la} mà không được phủ khăn.` });
      if (R.has(10) && la && quay) v.push({ so: 10, vi: `${dauLa(t, R)[0][1]} Nó là ${T.la} mà bạn để nó quay mặt vào tường.` });
      else if (R.has(2) && daDoi(t) && !quay && !(khan && R.has(12)) && !(R.has(10) && la)) v.push({ so: 2, vi: `${t.ten}: danh mục ghi “${tuThe(t.goc)}”, giờ là “${tuThe(t.nay)}”. Chưa quay mặt vào tường.` });
    }
    const tat = PHONG.filter((p) => !hd.den[p]);
    for (const p of PHONG) {
      const o = trong.filter((t) => hd.vt[t.id] === p);
      const khan = o.filter((t) => hd.khan[t.id]);
      const tinh = R.has(12) ? o.filter((t) => !hd.khan[t.id]) : o;
      if (R.has(1) && tinh.length !== 4) v.push({ so: 1, vi: `Phòng ${p} có ${tinh.length} tượng${khan.length && R.has(12) ? ` (${khan.length} tượng phủ khăn không tính)` : ''}.` });
      const q = tinh.filter((t) => hd.quay[t.id]);
      if (R.has(13) && q.length > 1) v.push({ so: 13, vi: `Phòng ${p} có ${q.length} tượng quay mặt vào tường: ${q.map((t) => t.ten).join(', ')}.` });
      if (R.has(5) && khan.length && hd.den[p]) v.push({ so: 5, vi: `Phòng ${p} có tượng phủ khăn mà đèn vẫn sáng.` });
      if (R.has(5) && !khan.length && !hd.den[p]) v.push({ so: 5, vi: `Phòng ${p} không có tượng phủ khăn mà đèn lại tắt.` });
      const tre = o.find((t) => t.tre && !hd.khan[t.id]);
      if (R.has(6) && tre && khan.length) v.push({ so: 6, vi: `${tre.ten} đứng chung phòng ${p} với tượng phủ khăn (${khan[0].ten}).` });
      if (cuoi && khan.length) v.push({ so: 14, vi: `Vòng cuối rồi mà ${khan[0].ten} còn phủ khăn đứng trong phòng ${p}.` });
    }
    if (R.has(8) && tat.length === 3) v.push({ so: 8, vi: 'Cả ba phòng cùng tối.' });
    return v;
  },

  // Fewest-changes solution under rule set R, or null. This is what a careful player who knows
  // exactly these rules would do, so solving without rule r shows the mistake r is there to catch.
  giaiVong(d, l, R, nhieu = 0) {
    const cuoi = l.cuoi && R.has(14);
    const S = l.tuong;
    const kq = may.moiChon(d, l);
    const khan = [];
    const mon = [];
    for (const t of S) {
      const la = laThuc(t, R);
      let k = t.khan;
      if (t.vt !== 'kho' && la && R.has(7)) k = true;
      if (!R.has(9) && t.vt !== 'kho' && la) { kq.vt[t.id] = 'kho'; continue; }   // the tempting shortcut
      kq.khan[t.id] = k;
      const canQuay = R.has(2) && daDoi(t) && !(k && R.has(12)) && !(R.has(10) && la);
      kq.quay[t.id] = canQuay || (k && !(R.has(10) && la) && t.quay);
      if (t.vt === 'kho' && (la || k)) continue;
      if (k && cuoi) { kq.vt[t.id] = 'kho'; continue; }
      if (k) khan.push(t);
      if (!k || !R.has(12)) mon.push({ t, o: PHONG.indexOf(t.vt), q: kq.quay[t.id] ? 1 : 0, tre: t.tre && !k, k, r: PHONG.map(() => Math.random() * nhieu) });
    }
    if (R.has(13)) mon.sort((a, b) => b.q - a.q);
    let tot = null;
    const bo = khan.length ? [1, 2, 4, 3, 5, 6, 7] : [0];
    for (const b of bo) {
      if (R.has(8) && R.has(5) && b === 7) continue;
      const trongBo = (p) => !!(b >> p & 1);
      let gia = 0;
      const vtKhan = {};
      const dich = PHONG.findIndex((_, p) => trongBo(p));
      for (const t of khan) {
        const o = PHONG.indexOf(t.vt);
        vtKhan[t.id] = trongBo(o) ? o : dich;
        if (!trongBo(o)) gia += 1;
      }
      if (tot && gia >= tot.gia) continue;
      const x = may.xepCho(mon, b, vtKhan, R, l.cuoi && R.has(14));
      if (x && (!tot || gia + x.gia < tot.gia)) tot = { gia: gia + x.gia, x, vtKhan };
    }
    if (!tot) return null;
    for (const t of khan) kq.vt[t.id] = PHONG[tot.vtKhan[t.id]];
    mon.forEach((m, i) => { if (!m.k) kq.vt[m.t.id] = tot.x.cho[i] === 3 ? 'kho' : PHONG[tot.x.cho[i]]; });
    if (S.some((t) => (t.vt === 'kho') !== (kq.vt[t.id] === 'kho'))) kq.moKho = 1;
    if (R.has(5)) for (const p of PHONG) kq.den[p] = !S.some((t) => kq.vt[t.id] === p && kq.khan[t.id]);
    return kq;
  },
  // Dynamic programme over (statues in A, B, C) x (turned in A, B, C).
  xepCho(mon, b, vtKhan, R, coCat) {
    const N = 1000;
    let cu = new Float64Array(N).fill(1e9);
    cu[0] = 0;
    const vet = [];
    const dich4 = R.has(1);
    for (const m of mon) {
      const nay = new Float64Array(N).fill(1e9);
      const v = new Int16Array(N).fill(-1);
      for (let s = 0; s < N; s++) {
        const g = cu[s];
        if (g >= 1e9) continue;
        const dem = [s % 5, Math.floor(s / 5) % 5, Math.floor(s / 25) % 5];
        const q = Math.floor(s / 125);
        for (let p = 0; p < 4; p++) {
          let gia;
          let t = s;
          if (p === 3) {
            if (m.o >= 0 && !(coCat || !R.has(9))) continue;
            gia = m.o < 0 ? 0 : 1.5;
          } else {
            if (m.k && vtKhan[m.t.id] !== p) continue;
            if (m.tre && R.has(6) && (b >> p & 1)) continue;
            if (dich4 && dem[p] === 4) continue;
            if (m.q && R.has(13) && (q >> p & 1)) continue;
            gia = m.o === p ? 0 : m.o < 0 ? 2 + m.r[p] : 1 + m.r[p];
            if (dich4) t += [1, 5, 25][p];
            if (m.q && !(q >> p & 1)) t += 125 * (1 << p);
          }
          if (g + gia < nay[t]) { nay[t] = g + gia; v[t] = s * 4 + p; }
        }
      }
      vet.push(v);
      cu = nay;
    }
    let tot = -1;
    for (let s = 0; s < N; s++) if (cu[s] < 1e9 && (!dich4 || s % 125 === 124) && (tot < 0 || cu[s] < cu[tot])) tot = s;
    if (tot < 0) return null;
    const cho = Array(mon.length);
    const gia = cu[tot];
    for (let i = mon.length - 1, s = tot; i >= 0; i--) { const x = vet[i][s]; cho[i] = x & 3; s = x >> 2; }
    return { gia, cho };
  },

  phanTich(d, l) {
    const an = may.giaiVong(d, l, d.luat);
    if (!an || may.xet(d, l, an, d.luat).length) return null;
    const dinh = new Set();
    for (const r of d.luat) {
      if (r === 4 && !l.tuong.some((t) => t.chop)) continue;
      if (r === 3 && !l.tuong.some((t) => t.sai)) continue;
      if (r === 11 && !l.tuong.some((t) => t.am)) continue;
      const R = new Set(d.luat); R.delete(r);
      const h = r === 14 && !l.cuoi ? null : may.giaiVong(d, l, R);
      if (h && may.xet(d, l, h, d.luat).length) dinh.add(r);
    }
    const yen = !may.xet(d, l, may.moiChon(d, l), d.luat).length;
    return { an: [an], dinh, tiLe: yen ? 1 : 0.01 };
  },
  giai: (d, l) => may.giaiVong(d, l, d.luat),

  apDung(d, l, hd) {
    const viec = [];
    for (const t of l.tuong) {
      if (hd.khan[t.id] && !t.khan) viec.push(`phủ khăn ${t.ten}`);
      if (hd.vt[t.id] !== t.vt) viec.push(`${t.ten}: ${t.vt === 'kho' ? 'kho' : t.vt} → ${hd.vt[t.id]}`);
    }
    d.so.push(`${gioChu(l.gio)} · Vòng ${l.vong}. ${viec.length ? viec.join('; ') : 'Không đụng vào gì'}.`);
    d.tuong = l.tuong.map((t) => ({ ...t, vt: hd.vt[t.id], khan: !!hd.khan[t.id], quay: !!hd.quay[t.id] }));
    d.den = { ...hd.den };
    d.daThuc += l.moi.thuc; d.daDoi += l.moi.doi;
    d.gio = l.gio;
    d.luot++;
  },
  xetTuong: (d, t) => dauLa(t, d.luat),
  moTa(d, l, hd) {
    const c = [];
    const ten = (f) => l.tuong.filter(f).map((t) => t.ten);
    const a = ten((t) => hd.khan[t.id] && !t.khan);
    const b = ten((t) => hd.quay[t.id] && !t.quay);
    const q = ten((t) => !hd.quay[t.id] && t.quay);
    if (a.length) c.push(`Phủ khăn: ${a.join(', ')}.`);
    if (b.length) c.push(`Quay vào tường: ${b.join(', ')}.`);
    if (q.length) c.push(`Quay ra lại: ${q.join(', ')}.`);
    for (const t of l.tuong) if (hd.vt[t.id] !== t.vt) c.push(t.vt === 'kho' ? `Lấy ${t.ten} từ kho vào phòng ${hd.vt[t.id]}.` : hd.vt[t.id] === 'kho' ? `Cất ${t.ten} vào kho.` : `Chuyển ${t.ten} từ phòng ${t.vt} sang phòng ${hd.vt[t.id]}.`);
    const tat = PHONG.filter((p) => !hd.den[p]);
    c.push(tat.length ? `Tắt đèn phòng ${tat.join(', ')}, còn lại để sáng.` : 'Để sáng cả ba phòng.');
    return c.join(' ');
  },
};
export default may;
