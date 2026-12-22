import T from './luat.js';
import { NGUOI_LON, TRE, CHOAI, laTre } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, BA_GIO, ngayBatDau, ngayLuc, tenThu, THU } from '../../loi/thoi-gian.js';

const SO_LUOT = [7, 8, 8, 8, 9, 9, 10, 10, 11, 12];
// Chance that two lines ring at once, by night.
const HAI_DAY = [0, 0, 0, 0.35, 0.42, 0.48, 0.54, 0.6, 0.66, 0.72];
const benTay = (dia) => T.duong.tay.includes(dia.duong);
const diaChu = (dia) => `số ${dia.so}, ${dia.duong}`;
const cungNha = (a, b) => a.so === b.so && a.duong === b.duong;
const doiXung = (m) => { const c = m.slice(-4); return c[0] === c[3] && c[1] === c[2]; };

function dauLa(d, l, p, R) {
  const v = [];
  if (R.has(1) && !p.tho && !(R.has(8) && laTre(p))) v.push([1, `${p.ten} không có tiếng thở.`]);
  if (R.has(7) && l.troi === 'tạnh' && p.nen === 'mua') v.push([7, `${p.ten} có tiếng mưa, trong khi ngoài trời đang tạnh.`]);
  if (R.has(12) && doiXung(p.soMay)) v.push([12, `${p.ten}: bốn số cuối của số máy là ${p.soMay.slice(-4)}, đọc xuôi đọc ngược như nhau.`]);
  if (R.has(13) && p.thuNoi !== l.thu) v.push([13, `${p.ten} nói hôm nay là ${p.thuNoi.toLowerCase()}, nhưng lúc ${gioChu(l.gio)} đã là ${l.thu.toLowerCase()}.`]);
  return v;
}
/** Why a call must simply be held: line 9, a cold call, or an address already served. */
function phaiGiu(d, l, p, R) {
  if (p.duong9 && R.has(3)) return { so: 3, vi: `Đây là ${p.ten.toLowerCase()}, chỉ được nghe.` };
  const dau = dauLa(d, l, p, R);
  if (dau.length && R.has(4)) return { so: 4, vi: `${dau[0][1]} Đó là ${T.la}.` };
  if (!dau.length && R.has(6) && d.daCu.some((k) => cungNha(k, p.dia))) return { so: 6, vi: `Nhà ${diaChu(p.dia)} đã được cử xe một lần đêm nay.` };
  return null;
}
/** Rules broken by sending these cars at the same moment. ds: [[caller, car], ...] */
function xeSai(d, l, ds, R) {
  const v = [];
  if (!ds.length) return v;
  const con = d.xe.filter((k) => k === 0).length - ds.length;
  if (R.has(5) && con < 1 && !(R.has(10) && ds.some(([p]) => laTre(p)))) v.push({ so: 5, vi: `${ds.length > 1 ? 'Cử cả hai xe này' : 'Cử xe này'} đi thì trạm không còn chiếc nào.` });
  for (const [p, x] of ds) {
    if (R.has(9) && x === 2 && benTay(p.dia)) v.push({ so: 9, vi: `Xe số 2 phải qua cầu mới tới được ${p.dia.duong} (Bờ Tây).` });
    if (R.has(14) && l.gio >= BA_GIO && p.dia.so % 2 && x !== 1) v.push({ so: 14, vi: `Đã ${gioChu(l.gio)}, nhà ${diaChu(p.dia)} là số lẻ, chỉ xe số 1 tìm được.` });
  }
  return v;
}
/** A legal set of cars for all these callers together, or null. */
function chiaXe(d, l, ds, R) {
  const co = [1, 2, 3].filter((x) => d.xe[x - 1] === 0);
  const thu = (i, da) => {
    if (i === ds.length) return xeSai(d, l, da, R).length ? null : da;
    for (const x of co) { if (da.some(([, y]) => y === x)) continue; const k = thu(i + 1, [...da, [ds[i], x]]); if (k) return k; }
    return null;
  };
  return thu(0, []);
}
const soXe = (lam) => (lam && lam.startsWith('xe') ? +lam[2] : 0);

const may = {
  ...T,
  batDau(d) {
    const { rng } = d;
    d.gio = 22 * 60 + 40;
    d.goc = ngayBatDau(rng);
    d.thuDau = tenThu(ngayLuc(d.goc, 0));
    d.xe = [0, 0, 0];
    d.daCu = [];
    d.tong = SO_LUOT[d.dem - 1];
    d.dung = new Set();
    d.troi = Array(d.tong).fill('tạnh');
    if (d.luat.has(7)) { const a = rng.nguyen(1, d.tong - 3); for (let i = a; i < Math.min(d.tong, a + rng.nguyen(2, 4)); i++) d.troi[i] = 'mưa'; }
  },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: () => [2, 12],

  taoGoi(d, l, i) {
    const { rng } = d;
    const { gio, troi, thu } = l;
    const cuThu = tenThu(ngayLuc(d.goc, gio - 1440));
    const tre = d.dem >= 5 && rng.co(0.34);
    const nguon = tre ? TRE : rng.co(0.08) ? CHOAI : NGUOI_LON;
    const ban = l.nguoi.map((q) => q.nv);
    const ds = nguon.filter((n) => !d.dung.has(n.id) && !ban.includes(n.id));
    const nv = rng.chon(ds.length ? ds : nguon.filter((n) => !ban.includes(n.id)));
    const duong9 = d.luat.has(3) && !l.nguoi.some((q) => q.duong9) && rng.co(0.13);
    const duongDay = duong9 ? 9 : rng.chon([1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !l.nguoi.some((q) => q.duongDay === x)));
    const p = { ...nv, nv: nv.id, id: `goi-${d.luot}-${i}`, ten: `Đường dây số ${duongDay}`, tenThat: nv.ten, duong9, duongDay };
    const cu = (dia) => d.daCu.some((k) => cungNha(k, dia)) || l.nguoi.some((q) => cungNha(q.dia, dia));
    p.dia = { so: rng.nguyen(1, 98), duong: rng.chon(d.dem >= 4 ? [...T.duong.dong, ...T.duong.tay, ...T.duong.tay] : T.duong.dong) };
    const lap = d.daCu.length && d.luat.has(6) && rng.co(0.2);
    if (lap) p.dia = { ...rng.chon(d.daCu) };
    else if (d.daCu.length && d.luat.has(6) && rng.co(0.25)) { // near miss: same street, other number
      const c = rng.chon(d.daCu);
      p.dia = { so: c.so + rng.chon([-2, 2, 10, 1]), duong: c.duong };
    }
    if (p.dia.so < 1 || (!lap && cu(p.dia)) || l.nguoi.some((q) => cungNha(q.dia, p.dia))) return null;

    p.tho = !(d.luat.has(8) && laTre(p) && rng.co(0.6));
    p.nen = troi === 'mưa' && rng.co(0.6) ? 'mua' : 'khac';
    p.thuNoi = thu;
    let so;
    do { so = Array.from({ length: 4 }, () => rng.nguyen(0, 9)).join(''); } while (doiXung(so));
    if (rng.co(0.3)) { const a = rng.nguyen(1, 9), b = (a + rng.nguyen(1, 8)) % 10; so = rng.chon([`${a}${b}${a}${b}`, `${a}${a}${b}${b}`, `${a}${a}${b}${a}`]); }
    if (rng.co((l.hai ? 0.3 : 0.36) + d.dem * 0.01)) {
      const dau = [];
      if (!(d.luat.has(8) && laTre(p))) dau.push('tho');
      if (d.luat.has(7) && troi === 'tạnh') dau.push('nen');
      if (d.luat.has(12)) dau.push('may');
      if (d.luat.has(13)) dau.push('thu');
      if (!dau.length) return null;
      const chon = new Set([rng.chon(dau)]);
      if (rng.co(0.12)) chon.add(rng.chon(dau));
      if (chon.has('tho')) p.tho = false;
      if (chon.has('nen')) p.nen = 'mua';
      if (chon.has('may')) { const a = rng.nguyen(1, 9), b = rng.nguyen(0, 9); so = `${a}${b}${b}${a}`; }
      if (chon.has('thu')) p.thuNoi = gio >= 1440 && rng.co(0.75) ? cuThu : rng.chon(THU.filter((t) => t !== thu));
    }
    p.soMay = `09${rng.nguyen(0, 9)}${rng.nguyen(0, 9)} ${rng.nguyen(100, 999)} ${so}`;

    const giongTre = laTre(p) ? T.giong.tre : rng.co(0.1) ? T.giong.lonNhuTre : T.giong.lon;
    p.mo = chonCau(d, duong9 ? T.mo9 : laTre(p) ? T.moTre : T.mo).replace('Khang', d.ten);
    p.nhin = [rng.chon(giongTre), `Số máy ${p.soMay}.`];
    const thuong = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    p.hoi = {
      dia: `“${thuong(diaChu(p.dia))}.”`,
      chuyen: `“${chonCau(d, laTre(p) ? T.chuyenTre : T.chuyen)}”`,
      tuoi: `“${rng.chon(laTre(p) || p.tuoi < 18 ? T.tuoiTre : T.tuoiLon).replace('{tuoi}', p.tuoi).replace('{mai}', p.tuoi + 1)}”`,
      thu: `“${(p.thuNoi === thu && gio >= 1440 && rng.co(0.3) ? rng.chon(T.thuVap) : rng.chon(T.thuDung)).replace('{thu}', p.thuNoi).replace('{thuong}', p.thuNoi.toLowerCase()).replace('{cu}', cuThu)}”`,
      ten: `“${p.tenThat}.”`,
    };
    p.soi = { tho: rng.chon(p.tho ? T.tho.co : T.tho.khong), nen: chonCau(d, p.nen === 'mua' ? T.nen.mua : T.nen.khac) };
    return p;
  },

  deXuat(d) {
    const { rng } = d;
    const gio = d.gio + (d.luot ? (d.dem === 10 ? rng.nguyen(24, 31) : d.dem >= 7 ? rng.nguyen(13, 19) : rng.nguyen(9, 16)) : rng.nguyen(0, 8));
    const l = { loai: 'goi', gio, troi: d.troi[d.luot], thu: tenThu(ngayLuc(d.goc, gio)), nguoi: [], hai: rng.co(HAI_DAY[d.dem - 1]) };
    for (let i = 0; i < (l.hai ? 2 : 1); i++) { const p = may.taoGoi(d, l, i); if (!p) return null; l.nguoi.push(p); }
    return l;
  },
  // Two calls that can both be settled without touching a car are no better than one.
  heSo: (d, l) => (l.hai ? (l.nguoi.filter((p) => !phaiGiu(d, l, p, d.luat)).length === 2 ? 2.2 : 0.9) : 1),
  moiChon: (d, l) => ({ lam: l.nguoi.map(() => null), coDia: l.nguoi.map(() => false) }),

  lietKe(d, l) {
    const mot = [];
    for (const x of [1, 2, 3]) if (d.xe[x - 1] === 0) mot.push([`xe${x}`, true], [`xe${x}`, false]);
    mot.push(['chuyen', true], ['giu', true]);
    if (l.nguoi.length === 1) return mot.map(([a, b]) => ({ lam: [a], coDia: [b] }));
    return mot.flatMap(([a, x]) => mot.filter(([b, y]) => !(soXe(a) && a === b) && (x || y)).map(([b, y]) => ({ lam: [a, b], coDia: [x, y] })));
  },

  // Asking can already break a rule.
  xetHoi(d, l, cau, daHoi, p = l.nguoi[0], R = d.luat) {
    if (p.duong9 && R.has(3)) return [{ so: 3, vi: 'Đây là đường dây số 9. Chỉ được nghe, không được hỏi.' }];
    if (R.has(11) && cau !== 'dia' && !daHoi.includes('dia')) return [{ so: 11, vi: `Bạn hỏi “${T.cauHoi.find((c) => c.id === cau).chu}” trước khi hỏi địa chỉ.` }];
    return [];
  },

  xet(d, l, hd, R) {
    const v = [];
    const viec = (lam) => (soXe(lam) ? `cử xe số ${soXe(lam)}` : lam === 'chuyen' ? 'chuyển cho trạm bên' : 'giữ máy');
    const cu = [];
    l.nguoi.forEach((p, i) => {
      const lam = hd.lam[i];
      const giu = phaiGiu(d, l, p, R);
      if (giu) { if (lam !== 'giu') v.push({ so: giu.so, vi: `${giu.vi} Vậy mà bạn ${viec(lam)}.` }); return; }
      if (!R.has(4) && dauLa(d, l, p, R).length) return;
      if (soXe(lam)) {
        if (!hd.coDia[i] && R.has(11)) v.push({ so: 11, vi: `${p.ten}: cử xe khi chưa hỏi địa chỉ.` });
        cu.push([p, soXe(lam)]);
      }
    });
    v.push(...xeSai(d, l, cu, R));
    if (!R.has(2)) return v;
    l.nguoi.forEach((p, i) => {
      const lam = hd.lam[i];
      if (soXe(lam) || phaiGiu(d, l, p, R) || dauLa(d, l, p, R).length) return;
      const k = chiaXe(d, l, [...cu.map(([q]) => q), p], R);
      if (k) v.push({ so: 2, vi: `${p.ten} là người sống và vẫn có xe đi được: ${k.map(([q, x]) => `xe số ${x}${k.length > 1 ? ` cho ${q.ten.toLowerCase()}` : ''}`).join(', ')}. Bạn lại ${viec(lam)}.` });
      else if (lam === 'giu') v.push({ so: 2, vi: `${p.ten} là người sống. Hết xe thì phải chuyển cho trạm bên chứ không giữ máy.` });
    });
    return v;
  },

  apDung(d, l, hd) {
    d.gio = l.gio;
    d.luot++;
    d.xe = d.xe.map((k) => Math.max(0, k - 1));
    l.nguoi.forEach((p, i) => {
      d.dung.add(p.nv);
      const x = soXe(hd.lam[i]);
      if (x) { d.xe[x - 1] = 3; d.daCu.push({ ...p.dia }); }
      d.so.push(`${gioChu(l.gio)} · ${p.ten}: ${x ? `xe ${x} tới ${diaChu(p.dia)}` : hd.lam[i] === 'giu' ? 'giữ máy tới khi bên kia cúp' : 'chuyển cho trạm bên'}.`);
    });
  },

  xetNguoi: (d, l, p) => (p.duong9 && d.luat.has(3) ? [[3, 'Chỉ được nghe.']] : dauLa(d, l, p, d.luat)),
  moTa(d, l, hd) {
    return l.nguoi.map((p, i) => {
      const x = soXe(hd.lam[i]);
      const viec = x ? `hỏi địa chỉ, rồi cử xe số ${x}` : hd.lam[i] === 'giu' ? 'giữ máy tới khi bên kia cúp' : 'chuyển cho trạm bên';
      return l.nguoi.length > 1 ? `${p.ten}: ${viec}.` : `${viec.charAt(0).toUpperCase()}${viec.slice(1)}.`;
    }).join(' ');
  },
  diaChu, benTay, dauLa,
};
export default may;
