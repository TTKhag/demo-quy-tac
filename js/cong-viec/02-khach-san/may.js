import T from './luat.js';
import { NGUOI_LON, NV, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM, HAI_GIO, ngayBatDau, ngayLuc, ngayThang } from '../../loi/thoi-gian.js';

export const PHONG = [1, 2, 3].flatMap((t) => [1, 2, 3, 4].map((s) => `${t}0${s}`));
const tang = (p) => +p[0];
const so = (p) => +p[2];
const satVach = (p) => PHONG.filter((q) => tang(q) === tang(p) && Math.abs(so(q) - so(p)) === 1);
const SO_LUOT = [7, 7, 8, 8, 9, 9, 10, 10, 11, 12];

const coNguoi = (d, ph, R) => !!d.phong[ph] || (R.has(7) && ph === '203');

function dauLa(d, p, R) {
  const v = [];
  if (R.has(2)) {
    const nguoc = R.has(14) && p.gio >= HAI_GIO;
    if (nguoc ? p.bong : !p.bong) v.push([nguoc ? 14 : 2, nguoc ? `Đã ${gioChu(p.gio)}, gương nói ngược, mà ${p.ten} lại có bóng trong gương.` : `${p.ten} không có bóng trong gương.`]);
  }
  if (R.has(11) && p.sinh.slice(0, 5) === p.homNay) v.push([11, `${p.ten} khai sinh ngày ${p.sinh}, trùng với hôm nay, ${p.homNay}.`]);
  if (R.has(13) && p.doi && coNguoi(d, p.doi, R)) v.push([13, `${p.ten} đòi phòng ${p.doi}, phòng đang có người ở${p.doi === '203' ? ' (điều 7)' : ''}.`]);
  return v;
}

function xetPhong(d, p, ph, R, tt = d.phong) {
  const v = [];
  const coO = (q) => !!tt[q] || (R.has(7) && q === '203');
  const dau = dauLa(d, p, R);
  const la = dau.length > 0;
  const vi = la ? ` ${dau[0][1]}` : '';
  if (R.has(3) && p.gio >= NUA_DEM && p.conPhong) v.push({ so: 3, vi: `Đã ${gioChu(p.gio)}, ${p.ten} mở lời bằng câu “còn phòng không” mà vẫn được giao chìa khóa.` });
  if (R.has(7) && ph === '203') v.push({ so: 7, vi: 'Phòng 203 có người ở rồi.' });
  if (R.has(1) && p.soNguoi === 1 && so(ph) === 4) v.push({ so: 1, vi: `${p.ten} đi một mình mà nhận phòng ${ph}.` });
  if (R.has(4) && la && tang(ph) !== 3) v.push({ so: 4, vi: `${p.ten} là ${T.la} mà lại ở tầng ${tang(ph)}.${vi}` });
  if (R.has(6) && p.phongCu && ph !== p.phongCu) v.push({ so: 6, vi: `${p.ten} có tên trong sổ khách quen, phòng cũ là ${p.phongCu}.` });
  for (const q of satVach(ph)) {
    if (!R.has(8)) break;
    if (la && coO(q)) v.push({ so: 8, vi: `${p.ten} là ${T.la}, mà phòng ${q} sát vách đang có người.${vi}` });
    else if (!la && tt[q] && tt[q].la) v.push({ so: 8, vi: `Phòng ${q} sát vách đang có ${T.la} (${tt[q].ten}).` });
  }
  if (R.has(5)) {
    const o = PHONG.find((q) => tang(q) === tang(ph) && q !== ph && tt[q] && tt[q].ho === p.ho);
    if (o) v.push({ so: 5, vi: `Tầng ${tang(ph)} đã có khách họ ${p.ho} ở phòng ${o}.` });
  }
  if (R.has(12)) {
    const con = PHONG.filter((q) => tang(q) === tang(ph) && q !== ph && !tt[q]).length;
    if (!con) v.push({ so: 12, vi: `Tầng ${tang(ph)} không còn chìa khóa nào trên bảng.` });
  }
  return v;
}

const may = {
  ...T, PHONG,
  batDau(d) {
    const { rng } = d;
    d.gio = 22 * 60 + 30;
    d.goc = ngayBatDau(rng);
    d.phong = {};
    d.tong = SO_LUOT[d.dem - 1];
    d.dung = new Set();
    const cu = rng.lay(PHONG.filter((p) => p !== '203'), 4);
    d.quen = d.luat.has(6) ? rng.lay(NGUOI_LON, 4).map((n, i) => ({ nv: n.id, ten: n.ten, phong: cu[i] })) : [];
    const san = [1, 2, 2, 2, 3, 3, 3, 3, 3, 3][d.dem - 1];
    for (const n of rng.lay(NGUOI_LON.filter((x) => !d.quen.some((q) => q.nv === x.id)), san)) {
      const ph = rng.chon(PHONG.filter((q) => !d.phong[q] && q !== '203' && tang(q) < 3));
      const ho = rng.chon(T.ho.filter((h) => !PHONG.some((q) => tang(q) === tang(ph) && d.phong[q] && d.phong[q].ho === h)));
      d.phong[ph] = { ten: n.ten, ho, nv: n.id, soNguoi: so(ph) === 4 ? 2 : rng.nguyen(1, 3), la: false };
      d.dung.add(n.id);
    }
    if (d.dem >= 5 && rng.co(0.6)) {
      const n = rng.chon(NGUOI_LON.filter((x) => !d.dung.has(x.id) && !d.quen.some((q) => q.nv === x.id)));
      d.phong[rng.chon(['301', '302', '303'])] = { ten: n.ten, ho: rng.chon(T.ho), nv: n.id, soNguoi: 1, la: true };
      d.dung.add(n.id);
    }
  },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: (n) => [n < 4 ? 2 : n < 8 ? 3 : 4, 12],
  // Keep "no room" from becoming the safe guess.
  heSo: (d, l, pt) => (l.loai === 'khach' ? 0.15 + pt.an.reduce((t, h) => t + h.filter((x) => x !== 'het').length / h.length, 0) / pt.an.length : 1),
  ngay: (d, gio = d.gio) => ngayLuc(d.goc, gio),

  taoKhach(d, gio, muonLa, tranh) {
    const { rng } = d;
    const homNay = ngayThang(ngayLuc(d.goc, gio));
    const trongKs = new Set([...Object.values(d.phong).map((x) => x.nv), ...tranh]);
    let quen = null;
    if (d.quen.length && rng.co(0.24)) quen = rng.chon(d.quen.filter((q) => !trongKs.has(q.nv) && !d.dung.has(q.nv))) || null;
    const ds = NGUOI_LON.filter((n) => !trongKs.has(n.id) && !d.dung.has(n.id) && !d.quen.some((q) => q.nv === n.id));
    const nv = quen ? NV[quen.nv] : rng.chon(ds.length ? ds : NGUOI_LON.filter((n) => !trongKs.has(n.id) && !d.quen.some((q) => q.nv === n.id)));
    const p = { ...nv, nv: nv.id, id: `${nv.id}-${d.luot}`, gio, homNay };
    p.ho = rng.chon(T.ho);
    p.hoTen = [p.ho, ...nv.hoTen.split(' ').slice(1)].join(' ');
    p.soNguoi = +rng.can({ 1: 55, 2: 25, 3: 13, 4: 7 });
    p.phongCu = quen ? quen.phong : null;
    const thuong = !(d.luat.has(14) && gio >= HAI_GIO);
    p.bong = thuong;
    // Birthday: near misses (yesterday, tomorrow) are only noise.
    const gan = [ngayThang(ngayLuc(d.goc, gio + 1440)), ngayThang(ngayLuc(d.goc, gio - 1440))];
    let nt;
    do { nt = `${String(rng.nguyen(1, 28)).padStart(2, '0')}/${String(rng.nguyen(1, 12)).padStart(2, '0')}`; } while (nt === homNay);
    if (d.luat.has(11) && rng.co(0.3)) nt = rng.chon(gan);
    const trong = PHONG.filter((q) => !coNguoi(d, q, d.luat));
    const ban = PHONG.filter((q) => coNguoi(d, q, d.luat));
    if (rng.co(d.luat.has(13) ? 0.34 : 0.15) && trong.length) p.doi = p.phongCu && trong.includes(p.phongCu) && rng.co(0.6) ? p.phongCu : rng.chon(trong);
    if (muonLa) {
      const dau = ['guong'];
      if (d.luat.has(11)) dau.push('sinh');
      if (d.luat.has(13) && ban.length) dau.push('doi');
      const chon = new Set([rng.chon(dau)]);
      if (rng.co(0.12)) chon.add(rng.chon(dau));
      if (chon.has('guong')) p.bong = !thuong;
      if (chon.has('sinh')) nt = homNay;
      if (chon.has('doi')) p.doi = d.luat.has(7) && rng.co(0.35) ? '203' : rng.chon(ban);
    }
    p.sinh = `${nt}/${2025 - nv.tuoi}`;
    p.conPhong = rng.co(gio >= NUA_DEM ? (d.luat.has(3) ? 0.3 : 0) : 0.4);
    const t = T.traLoi;
    p.mo = noi(chonCau(d, p.conPhong ? T.mo.con : T.mo.khac), p);
    const phongGia = rng.chon(PHONG);
    p.nhin = [chonCau(d, T.nhin), chonCau(d, p.net)];
    p.hoi = {
      nguoi: noi(chonCau(d, [t.mot, t.hai, t.ba, t.bon][p.soNguoi - 1]), p),
      giay: `Giấy tờ ghi: ${p.hoTen}, sinh ngày ${p.sinh}.`,
      quen: noi(chonCau(d, quen ? t.quen : d.luat.has(6) && rng.co(0.3) ? t.quenGia : t.lanDau).replace(/\{phong\}/g, quen ? p.phongCu : phongGia), p),
      phong: noi(p.doi ? chonCau(d, t.doi).replace(/\{phong\}/g, p.doi) : chonCau(d, t.phongNao), p),
      khuya: noi(chonCau(d, t.khuya), p),
    };
    p.soi = { guong: p.bong ? `Trong gương, ${p.ten} đứng quay lưng lại với bạn, tay đặt trên quầy.` : 'Trong gương chỉ có quầy lễ tân, bạn, và khoảng trống trước mặt bạn.' };
    return p;
  },

  deXuat(d) {
    const { rng } = d;
    const gio = d.luot ? d.gio + (d.dem === 10 ? rng.nguyen(22, 30) : rng.nguyen(12, 18)) : d.gio + rng.nguyen(0, 9);
    if (d.luat.has(10) && d.luot && d.loaiTruoc !== 'dien-thoai' && rng.co(0.2)) {
      const o = rng.co(0.3) && d.luat.has(7) ? '203' : rng.chon(PHONG);
      return { loai: 'dien-thoai', phong: o, gio, nguoi: [], loi: rng.chon(T.traLoi.goi), tin: d.tin };
    }
    const muonLa = () => rng.co(0.32 + d.dem * 0.012);
    const nguoi = [may.taoKhach(d, gio, muonLa(), [])];
    if (d.dem >= 4 && rng.co(0.12 + d.dem * 0.035)) nguoi.push(may.taoKhach(d, gio, muonLa(), [nguoi[0].nv]));
    return { loai: 'khach', gio, tin: d.tin, nguoi };
  },

  lietKe(d, l) {
    if (l.loai === 'dien-thoai') return ['dap', 'im', 'bo'];
    const chon = ['het', ...PHONG.filter((q) => !d.phong[q])];
    if (l.nguoi.length === 1) return chon.map((c) => [c]);
    return chon.flatMap((a) => chon.filter((b) => b === 'het' || b !== a).map((b) => [a, b]));
  },

  xet(d, l, hd, R) {
    if (l.loai === 'dien-thoai') {
      if (!R.has(10)) return [];
      const co = coNguoi(d, l.phong, R);
      const dung = co ? 'dap' : 'im';
      if (hd === dung) return [];
      const vi = co ? `Phòng ${l.phong} đang có người${l.phong === '203' && !d.phong['203'] ? ', dù chìa khóa còn treo trên bảng (điều 7)' : ''}. Phải nhấc máy và trả lời.` : `Phòng ${l.phong} đang trống. Phải nhấc máy mà không nói gì.`;
      return [{ so: 10, vi }];
    }
    const tt = { ...d.phong };
    l.nguoi.forEach((p, i) => { if (hd[i] !== 'het') tt[hd[i]] = { ten: p.ten, ho: p.ho, nv: p.nv, soNguoi: p.soNguoi, la: dauLa(d, p, R).length > 0 }; });
    const v = [];
    l.nguoi.forEach((p, i) => {
      if (hd[i] !== 'het') { v.push(...xetPhong(d, p, hd[i], R, tt)); return; }
      if ((R.has(3) && p.gio >= NUA_DEM && p.conPhong) || !R.has(9)) return;
      const con = PHONG.filter((q) => !tt[q] && !xetPhong(d, p, q, R, tt).length);
      if (con.length) v.push({ so: 9, vi: `Vẫn còn phòng xếp được cho ${p.ten}: ${con.join(', ')}.` });
    });
    return v;
  },

  apDung(d, l, hd) {
    d.gio = l.gio;
    d.luot++;
    d.loaiTruoc = l.loai;
    d.tin = null;
    if (l.loai === 'dien-thoai') { d.so.push(`${gioChu(l.gio)} · Phòng ${l.phong} gọi xuống.`); return; }
    const moi = [];
    const la = l.nguoi.map((p) => dauLa(d, p, d.luat).length > 0);
    l.nguoi.forEach((p, i) => {
      d.dung.add(p.nv);
      if (hd[i] === 'het') { d.so.push(`${gioChu(l.gio)} · ${p.ten}: hết phòng.`); return; }
      moi.push(hd[i]);
      d.phong[hd[i]] = { ten: p.ten, ho: p.ho, nv: p.nv, soNguoi: p.soNguoi, la: la[i] };
      d.so.push(`${gioChu(l.gio)} · ${p.ten} (họ ${p.ho}, ${p.soNguoi} người) nhận phòng ${hd[i]}.`);
    });
    // Somebody checks out in the middle of the night, so the board keeps changing.
    const o = PHONG.filter((q) => d.phong[q] && !moi.includes(q));
    if (o.length > 3 && d.rng.co(o.length > 5 ? 0.75 : 0.4)) {
      const q = d.rng.chon(o);
      d.tin = d.rng.chon(d.phong[q].la ? T.traLa : T.tra).replace('{phong}', q);
      delete d.phong[q];
      d.so.push(`${gioChu(l.gio)} · Phòng ${q} trả chìa khóa.`);
    }
  },

  xetNguoi: (d, l, p) => dauLa(d, p, d.luat),
  moTa(d, l, hd) {
    if (l.loai === 'dien-thoai') return { dap: 'Nhấc máy và trả lời.', im: 'Nhấc máy, không nói gì.', bo: 'Để chuông reo.' }[hd];
    return l.nguoi.map((p, i) => (hd[i] === 'het' ? `${p.ten}: nói hết phòng.` : `${p.ten}: giao phòng ${hd[i]}.`)).join(' ');
  },
  coNguoi, dauLa, xetPhong,
};
export default may;
