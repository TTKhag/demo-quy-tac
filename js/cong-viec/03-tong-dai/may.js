import T from './luat.js';
import { NGUOI_LON, TRE, CHOAI, laTre } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, BA_GIO, ngayBatDau, ngayLuc, tenThu, THU } from '../../loi/thoi-gian.js';

const SO_LUOT = [7, 8, 8, 9, 9, 10, 10, 11, 12, 13];
const benTay = (dia) => T.duong.tay.includes(dia.duong);
const diaChu = (dia) => `số ${dia.so}, ${dia.duong}`;
const doiXung = (m) => { const c = m.slice(-4); return c[0] === c[3] && c[1] === c[2]; };

function dauLa(d, l, p, R) {
  const v = [];
  if (R.has(1) && !p.tho && !(R.has(8) && laTre(p))) v.push([1, 'Đầu dây bên kia không có tiếng thở.']);
  if (R.has(7) && l.troi === 'tạnh' && p.nen === 'mua') v.push([7, 'Bên kia có tiếng mưa, trong khi ngoài trời đang tạnh.']);
  if (R.has(12) && doiXung(l.may)) v.push([12, `Bốn số cuối của số máy là ${l.may.slice(-4)}, đọc xuôi đọc ngược như nhau.`]);
  if (R.has(13) && p.thuNoi !== l.thu) v.push([13, `Người gọi nói hôm nay là ${p.thuNoi.toLowerCase()}, nhưng lúc ${gioChu(l.gio)} đã là ${l.thu.toLowerCase()}.`]);
  return v;
}

// Cars allowed to go for a living caller, with the reason each other car may not.
function xeCam(d, l, p, x, R) {
  const v = [];
  const oTram = d.xe.filter((k) => k === 0).length;
  if (R.has(5) && oTram - 1 < 1 && !(R.has(10) && laTre(p))) v.push({ so: 5, vi: 'Cử xe này đi thì trạm không còn chiếc nào.' });
  if (R.has(9) && x === 2 && benTay(p.dia)) v.push({ so: 9, vi: `Xe số 2 phải qua cầu mới tới được ${p.dia.duong} (Bờ Tây).` });
  if (R.has(14) && l.gio >= BA_GIO && p.dia.so % 2 && x !== 1) v.push({ so: 14, vi: `Đã ${gioChu(l.gio)}, nhà ${diaChu(p.dia)} là số lẻ, chỉ xe số 1 tìm được.` });
  return v;
}
const xeDuoc = (d, l, p, R) => [1, 2, 3].filter((x) => d.xe[x - 1] === 0 && !xeCam(d, l, p, x, R).length);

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

  deXuat(d) {
    const { rng } = d;
    const gio = d.gio + (d.luot ? (d.dem === 10 ? rng.nguyen(22, 28) : d.dem >= 7 ? rng.nguyen(13, 19) : rng.nguyen(9, 16)) : rng.nguyen(0, 8));
    const troi = d.troi[d.luot];
    const thu = tenThu(ngayLuc(d.goc, gio));
    const cuThu = tenThu(ngayLuc(d.goc, gio - 1440));
    const tre = d.dem >= 5 && rng.co(0.34);
    const nguon = tre ? TRE : rng.co(0.08) ? CHOAI : NGUOI_LON;
    const ds = nguon.filter((n) => !d.dung.has(n.id));
    const nv = rng.chon(ds.length ? ds : nguon);
    const p = { ...nv, nv: nv.id, id: `goi-${d.luot}`, ten: 'Người gọi', tenThat: nv.ten };
    const tatCa = [...T.duong.dong.map((x) => x), ...T.duong.tay, ...T.duong.tay];
    p.dia = { so: rng.nguyen(1, 98), duong: rng.chon(d.dem >= 4 ? tatCa : T.duong.dong) };
    const lap = d.daCu.length && d.luat.has(6) && rng.co(0.2);
    if (lap) p.dia = { ...rng.chon(d.daCu) };
    else if (d.daCu.length && d.luat.has(6) && rng.co(0.25)) { // near miss: same street, other number
      const c = rng.chon(d.daCu);
      p.dia = { so: c.so + rng.chon([-2, 2, 10, 1]), duong: c.duong };
      if (p.dia.so < 1 || d.daCu.some((k) => k.so === p.dia.so && k.duong === p.dia.duong)) return null;
    } else if (d.daCu.some((k) => k.so === p.dia.so && k.duong === p.dia.duong)) return null;

    p.tho = !(d.luat.has(8) && laTre(p) && rng.co(0.6));
    p.nen = troi === 'mưa' && rng.co(0.6) ? 'mua' : 'khac';
    p.thuNoi = thu;
    const l = { loai: 'goi', gio, troi, thu, nguoi: [p], duong9: false };
    let so;
    do { so = Array.from({ length: 4 }, () => rng.nguyen(0, 9)).join(''); } while (doiXung(so));
    if (rng.co(0.3)) { const a = rng.nguyen(1, 9), b = (a + rng.nguyen(1, 8)) % 10; so = rng.chon([`${a}${b}${a}${b}`, `${a}${a}${b}${b}`, `${a}${a}${b}${a}`]); }
    if (rng.co(0.36 + d.dem * 0.01)) {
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
    l.may = `09${rng.nguyen(0, 9)}${rng.nguyen(0, 9)} ${rng.nguyen(100, 999)}${rng.nguyen(0, 9)} ${so}`.replace(/(\d{4}) (\d{4}) (\d{4})/, '$1 $2 $3').slice(0, 5) + `${rng.nguyen(100, 999)} ${so}`;
    if (d.luat.has(3) && rng.co(0.14)) l.duong9 = true;
    l.duongDay = l.duong9 ? 9 : rng.nguyen(1, 8);

    const giongTre = laTre(p) ? T.giong.tre : rng.co(0.1) ? T.giong.lonNhuTre : T.giong.lon;
    p.mo = chonCau(d, l.duong9 ? T.mo9 : laTre(p) ? T.moTre : T.mo).replace('Khang', d.ten);
    p.nhin = [rng.chon(giongTre), `Số máy ${l.may}.`];
    const thuong = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    p.hoi = {
      dia: `“${thuong(diaChu(p.dia))}.”`,
      chuyen: `“${chonCau(d, laTre(p) ? T.chuyenTre : T.chuyen)}”`,
      tuoi: `“${rng.chon(laTre(p) || p.tuoi < 18 ? T.tuoiTre : T.tuoiLon).replace('{tuoi}', p.tuoi).replace('{mai}', p.tuoi + 1)}”`,
      thu: `“${(p.thuNoi === thu && gio >= 1440 && rng.co(0.3) ? rng.chon(T.thuVap) : rng.chon(T.thuDung)).replace('{thu}', p.thuNoi).replace('{thuong}', p.thuNoi.toLowerCase()).replace('{cu}', cuThu)}”`,
      ten: `“${p.tenThat}.”`,
    };
    p.soi = { tho: rng.chon(p.tho ? T.tho.co : T.tho.khong), nen: chonCau(d, p.nen === 'mua' ? T.nen.mua : T.nen.khac) };
    return l;
  },

  lietKe(d) {
    const o = [];
    for (const x of [1, 2, 3]) if (d.xe[x - 1] === 0) o.push({ lam: `xe${x}`, coDia: true }, { lam: `xe${x}`, coDia: false });
    return [...o, { lam: 'chuyen', coDia: true }, { lam: 'giu', coDia: true }];
  },

  // Asking can already break a rule.
  xetHoi(d, l, cau, daHoi, R = d.luat) {
    if (l.duong9 && R.has(3)) return [{ so: 3, vi: 'Đây là đường dây số 9. Chỉ được nghe, không được hỏi.' }];
    if (R.has(11) && cau !== 'dia' && !daHoi.includes('dia')) return [{ so: 11, vi: `Bạn hỏi “${T.cauHoi.find((c) => c.id === cau).chu}” trước khi hỏi địa chỉ.` }];
    return [];
  },

  xet(d, l, hd, R) {
    const p = l.nguoi[0];
    const { lam } = hd;
    const xe = lam.startsWith('xe') ? +lam[2] : 0;
    const ten = xe ? `cử xe số ${xe}` : lam === 'chuyen' ? 'chuyển cho trạm bên' : 'giữ máy';
    if (l.duong9 && R.has(3)) return lam === 'giu' ? [] : [{ so: 3, vi: `Cuộc gọi tới từ đường dây số 9 mà bạn ${ten}.` }];
    const v = [];
    if (xe && !hd.coDia && R.has(11)) v.push({ so: 11, vi: 'Cử xe khi chưa hỏi địa chỉ.' });
    const dau = dauLa(d, l, p, R);
    if (dau.length) {
      if (lam !== 'giu' && R.has(4)) v.push({ so: 4, vi: `${dau[0][1]} Đó là ${T.la}, vậy mà bạn ${ten}.` });
      return v;
    }
    if (R.has(6) && d.daCu.some((k) => k.so === p.dia.so && k.duong === p.dia.duong)) {
      if (lam !== 'giu') v.push({ so: 6, vi: `Nhà ${diaChu(p.dia)} đã được cử xe một lần đêm nay, vậy mà bạn ${ten}.` });
      return v;
    }
    if (xe) { v.push(...xeCam(d, l, p, xe, R)); return v; }
    const con = xeDuoc(d, l, p, R);
    if (R.has(2) && (lam === 'giu' || con.length)) {
      v.push({ so: 2, vi: con.length ? `Người gọi là người sống và vẫn còn xe đi được: xe số ${con.join(', ')}. Bạn lại ${ten}.` : 'Người gọi là người sống, hết xe thì phải chuyển cho trạm bên chứ không giữ máy.' });
    }
    return v;
  },

  apDung(d, l, hd) {
    const p = l.nguoi[0];
    d.gio = l.gio;
    d.luot++;
    d.dung.add(p.nv);
    d.xe = d.xe.map((k) => Math.max(0, k - 1));
    if (hd.lam.startsWith('xe')) {
      d.xe[+hd.lam[2] - 1] = 3;
      d.daCu.push({ ...p.dia });
      d.so.push(`${gioChu(l.gio)} · Xe ${hd.lam[2]} tới ${diaChu(p.dia)}.`);
    } else d.so.push(`${gioChu(l.gio)} · ${hd.lam === 'giu' ? 'Giữ máy tới khi bên kia cúp.' : 'Chuyển cho trạm bên.'}`);
  },

  xetNguoi: (d, l, p) => (l.duong9 && d.luat.has(3) ? [[3, 'Đường dây số 9: chỉ nghe.']] : dauLa(d, l, p, d.luat)),
  moTa(d, l, hd) {
    if (hd.lam === 'giu') return 'Giữ máy tới khi bên kia cúp.';
    if (hd.lam === 'chuyen') return 'Chuyển cho trạm bên.';
    return `Hỏi địa chỉ, rồi cử xe số ${hd.lam[2]}.`;
  },
  diaChu, benTay, dauLa,
};
export default may;
