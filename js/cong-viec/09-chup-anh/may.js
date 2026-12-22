import T from './luat.js';
import { NHAN_VAT, laTre, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM, HAI_GIO } from '../../loi/thoi-gian.js';

const SO_NHOM = [3, 3, 4, 4, 5, 5, 5, 6, 6, 7];
const SO_NGUOI = [[4, 4], [4, 5], [4, 5], [4, 5], [5, 5], [5, 6], [5, 6], [5, 6], [5, 6], [6, 6]];
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const HV = {};
/** All orders of n people, as index arrays. */
function hoanVi(n) {
  if (HV[n]) return HV[n];
  const kq = [];
  const di = (a, con) => { if (!con.length) kq.push(a); con.forEach((x, i) => di([...a, x], [...con.slice(0, i), ...con.slice(i + 1)])); };
  di([], [...Array(n).keys()]);
  return (HV[n] = kq);
}

function dauDu(p, R) {
  const v = [];
  if (R.has(2) && !p.hien) v.push([2, `${p.ten} không hiện trên màn hình máy ảnh.`]);
  if (R.has(7) && !p.nhac) v.push([7, `Cả nhà không ai nhắc tới ${p.ten}.`]);
  if (R.has(14) && p.trung) v.push([14, `${p.ten} với ${p.trung} cùng nhận là ${T.vai[p.vai].chu}, ${p.ten} trẻ hơn.`]);
  return v;
}
const laDu = (p, R) => (R.has(2) && !p.hien) || (R.has(7) && !p.nhac) || (R.has(14) && !!p.trung);

const may = {
  ...T, laDu, dauDu,
  batDau(d) { d.tong = SO_NHOM[d.dem - 1]; d.gio = d.dem === 10 ? NUA_DEM + 35 : 22 * 60 + 45; d.vua = []; },
  hetCa: (d) => d.luot >= d.tong,
  mucSau: (n) => [[2, 4], [3, 6], [3, 7], [4, 9], [4, 9], [5, 10], [5, 11], [5, 12], [6, 12], [6, 13]][n - 1],
  soThu: 26,

  taoNhom(d) {
    const { rng, luat, dem } = d;
    const [a, b] = SO_NGUOI[dem - 1];
    const n = rng.nguyen(a, b);
    const soDu = !luat.has(2) ? 0 : dem >= 9 && rng.co(0.25) ? 2 : rng.co(0.72) ? 1 : 0;
    const that = n - soDu;
    const nhom = [];
    const co = (v) => nhom.some((p) => p.vai === v);
    const them = (v, loc = () => true) => {
      const x = T.vai[v];
      const ds = NHAN_VAT.filter((c) => (!x.gioi || c.gioi === x.gioi) && c.tuoi >= x.tu && c.tuoi <= x.den && !nhom.some((p) => p.nv === c.id) && loc(c));
      const moi = ds.filter((c) => !d.vua.includes(c.id));
      if (!ds.length) return null;
      const c = rng.chon(moi.length ? moi : ds);
      const p = { ...c, nv: c.id, id: `anh-${d.luot}-${nhom.length}`, vai: v, hien: true, nhac: true, trung: '' };
      nhom.push(p);
      return p;
    };
    const cap = rng.can({ bo: 6, ong: 3, '': 1 });
    if (cap) { them(cap); them(T.vai[cap].cap); }
    if (luat.has(4) ? rng.co(0.65) : rng.co(0.4)) them(rng.chon(['trai', 'gai']));
    const con = rng.xao(['ong', 'ba', 'bac', 'chu', 'cau', 'co', 'di', 'trai', 'gai', 'be'].filter((v) => !co(v)));
    for (const v of con) {
      if (nhom.length >= that) break;
      const c = T.vai[v].cap;
      if (c && co(c)) continue;
      if (v === 'be' && rng.co(0.5)) continue;
      if (!nhom.some((p) => p.tuoi > 21) && T.vai[v].den < 22) continue;
      them(v);
    }
    if (nhom.length !== that) return null;
    const giaNhat = Math.max(...nhom.map((p) => p.tuoi));
    if (giaNhat < 22) return null;
    // Extras: one sign is enough, the rest looks right.
    const du = [];
    for (let i = 0; i < soDu; i++) {
      const dau = ['man'];
      if (luat.has(7)) dau.push('quen', 'quen');
      if (luat.has(14)) dau.push('vai', 'vai');
      let k = rng.chon(dau);
      if (du.length && k === 'vai' && du[0].trung) k = 'man';
      let p;
      if (k === 'vai') {
        const goc = rng.xao(nhom.filter((q) => !du.includes(q) && !laTre(q) && q.tuoi > 24));
        for (const g of goc) { p = them(g.vai, (c) => c.tuoi < g.tuoi && c.tuoi >= 12); if (p) { p.trung = g.ten; break; } }
        if (!p) k = 'man';
      }
      if (!p) p = them(rng.chon(['bac', 'chu', 'cau', 'co', 'di'].filter((v) => !co(v))) || 'chu', (c) => c.tuoi < giaNhat);
      if (!p) return null;
      if (k === 'man') p.hien = false;
      if (k === 'quen') p.nhac = false;
      du.push(p);
    }
    return { nhom, du };
  },

  deXuat(d) {
    const { rng, luat, dem } = d;
    const x = may.taoNhom(d);
    if (!x) return null;
    const { nhom, du } = x;
    const n = nhom.length;
    const gio = d.gio + (d.luot ? rng.nguyen(14, 24) : 0);
    const mau = rng.lay(Object.keys(T.mau5).filter((m) => m !== 'trang'), dem < 3 ? 2 : 3).concat('trang');
    const that = nhom.filter((p) => !du.includes(p));
    for (const p of nhom) {
      p.ao = rng.chon(mau);
      p.kinh = luat.has(9) ? rng.co(0.3) : rng.co(0.07);
      p.ngo = rng.co(0.6);
    }
    // Real members introduce each other in a ring, so every one of them is named by family.
    const vong = rng.xao(that);
    for (const p of nhom) p.ke = [];
    vong.forEach((p, i) => p.ke.push(vong[(i + 1) % vong.length]));
    for (const p of du) {
      p.ke.push(rng.chon(that));
      if (p.nhac) rng.chon(that).ke.push(p);
    }
    for (const p of that) if (p.ke.length < 2 && rng.co(0.25)) { const q = rng.chon(that.filter((y) => y !== p && !p.ke.includes(y))); if (q) p.ke.push(q); }
    const tien = (c, q) => c.replace('{b}', q.ten).replace('{vb}', T.vai[q.vai].chu).replace('{Vb}', hoa(T.vai[q.vai].chu));
    const thuTuoi = rng.xao(nhom);
    for (const p of nhom) {
      const vai = T.vai[p.vai].chu;
      p.mo = noi(chonCau(d, T.mo).replace('{vai}', vai).replace('{Vai}', hoa(vai)), p);
      p.nhin = [`Áo ${T.mau5[p.ao]}.`, p.kinh ? T.kinhDen : rng.co(0.55) ? chonCau(d, T.nhin) : rng.chon(p.net.filter((c) => !/áo|kính/i.test(c)).concat('Đứng yên chờ.'))];
      const ke = rng.xao(p.ke);
      // Some ages are only given relative to someone who says theirs plainly.
      const truoc = thuTuoi.slice(0, thuTuoi.indexOf(p)).filter((q) => q.noiThang);
      const doi = truoc.length && rng.co(dem < 3 ? 0.2 : 0.45) ? rng.chon(truoc) : null;
      p.noiThang = !doi;
      p.hoi = {
        nha: ke.map((q, i) => tien(i ? rng.chon(T.nhac2) : rng.chon(T.nhac), q)).join(' '),
        tuoi: doi ? rng.chon(p.tuoi > doi.tuoi ? T.hon : T.kem).replace('{b}', doi.ten).replace('{k}', Math.abs(p.tuoi - doi.tuoi)) : noi(rng.chon(p.tuoi < 15 ? T.tuoi.slice(0, 2) : T.tuoi).replace('{t}', p.tuoi), p),
        cho: noi(chonCau(d, T.cho), p),
        dip: noi(chonCau(d, T.dip), p),
      };
      p.soi = { man: noi(rng.chon(p.hien ? T.man.co : T.man.khong), p) };
      delete p.ke;
    }
    const l = { loai: 'nhom', gio, nguoi: rng.xao(nhom), coDen: luat.has(10), coDo: luat.has(13) };
    l.lat = luat.has(15) && gio >= HAI_GIO;
    return l;
  },

  moiChon: (d, l) => ({ thuTu: l.nguoi.map((p) => p.id), ngo: Object.fromEntries(l.nguoi.map((p) => [p.id, p.ngo])), den: l.coDen ? null : 'chop' }),

  // Position rules only. a = people in order, left to right.
  xetHang(l, a, R, nhanh) {
    const v = [];
    const n = a.length;
    const du = a.map((p) => laDu(p, R));
    const them = (so, f) => { v.push(nhanh ? so : { so, vi: f() }); return nhanh; };
    if (R.has(1)) {
      let g = 0;
      for (let i = 1; i < n; i++) if (a[i].tuoi > a[g].tuoi) g = i;
      const giua = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2];
      if (!giua.includes(g) && them(1, () => `${a[g].ten} lớn tuổi nhất (${a[g].tuoi} tuổi) mà không đứng giữa.`)) return v;
    }
    for (let i = 0; i + 1 < n; i++) {
      if (R.has(3) && a[i].ao === a[i + 1].ao && them(3, () => `${a[i].ten} và ${a[i + 1].ten} cùng mặc áo ${T.mau5[a[i].ao]} mà đứng cạnh nhau.`)) return v;
      if (R.has(12) && ((laTre(a[i]) && du[i + 1]) || (laTre(a[i + 1]) && du[i])) && them(12, () => { const [t, k] = laTre(a[i]) && du[i + 1] ? [a[i], a[i + 1]] : [a[i + 1], a[i]]; return `${t.ten} đứng sát ${k.ten}. ${dauDu(k, R)[0][1]}`; })) return v;
    }
    if (R.has(6)) for (const i of [0, n - 1]) if (du[i] && them(6, () => `${a[i].ten} đứng ở đầu hàng. ${dauDu(a[i], R)[0][1]}`)) return v;
    if (R.has(8)) {
      for (const [x, y] of [['bo', 'me'], ['ong', 'ba']]) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (a[i].vai !== x || a[j].vai !== y || du[i] || du[j]) continue;
            let ok = true;
            for (let k = Math.min(i, j) + 1; k < Math.max(i, j); k++) if (!du[k]) ok = false;
            if (!ok && them(8, () => `${a[i].ten} và ${a[j].ten} là vợ chồng mà không đứng cạnh nhau.`)) return v;
          }
        }
      }
    }
    if (R.has(11)) {
      const lat = R.has(15) && l.gio >= HAI_GIO;
      const i = lat ? n - 1 : 0;
      if (a[i].ao === 'trang' && them(lat ? 15 : 11, () => `${a[i].ten} mặc áo trắng, đứng ngoài cùng bên ${lat ? 'phải. Đã qua 2 giờ, trong ảnh đó là bên trái' : 'trái'}.`)) return v;
    }
    return v;
  },
  denDuoc(l, R) {
    const coDu = l.nguoi.some((p) => laDu(p, R));
    const coTre = l.nguoi.some(laTre);
    const cam = { chop: R.has(10) && coDu, toi: R.has(4) && coTre };
    const kq = ['chop', 'toi'].filter((x) => !cam[x]);
    if (l.coDo && (!R.has(13) || !kq.length)) kq.push('do');
    return kq;
  },
  dem: (l, ngo, R) => l.nguoi.filter((p) => ngo[p.id] && !laDu(p, R) && !(R.has(9) && p.kinh)),

  xet(d, l, hd, R) {
    const a = hd.thuTu.map((id) => l.nguoi.find((p) => p.id === id));
    const v = may.xetHang(l, a, R, false);
    if (R.has(5)) {
      const nhin = may.dem(l, hd.ngo, R);
      if (nhin.length % 2 === 0) {
        const kinh = R.has(9) ? l.nguoi.filter((p) => hd.ngo[p.id] && p.kinh && !laDu(p, R)) : [];
        const du = l.nguoi.filter((p) => hd.ngo[p.id] && laDu(p, R));
        v.push({ so: 5, vi: `Có ${nhin.length} người nhìn vào ống kính, là số chẵn.${kinh.length ? ` ${kinh.map((p) => p.ten).join(', ')} đeo kính đen, không tính.` : ''}${du.length ? ` ${du.map((p) => p.ten).join(', ')} là ${T.la}, không tính.` : ''}` });
      }
    }
    if (l.coDen) {
      const du = l.nguoi.find((p) => laDu(p, R));
      const tre = l.nguoi.find(laTre);
      const duoc = may.denDuoc(l, R);
      if (!duoc.includes(hd.den)) {
        if (hd.den === 'chop') v.push({ so: 10, vi: `Bạn bật đèn chớp khi có ${T.la}. ${dauDu(du, R)[0][1]}` });
        else if (hd.den === 'toi') v.push({ so: 4, vi: `Bạn chụp trong bóng tối khi trong nhóm có trẻ con (${tre.ten}, ${tre.tuoi} tuổi).` });
        else v.push({ so: 13, vi: `Vẫn còn cách khác: ${duoc.map((x) => ({ chop: 'bật đèn chớp', toi: 'chụp trong bóng tối' }[x])).join(' hoặc ')}. Không được dùng đèn đỏ.` });
      }
    }
    return v;
  },

  hangDung(l, R) {
    const n = l.nguoi.length;
    return hoanVi(n).filter((h) => !may.xetHang(l, h.map((i) => l.nguoi[i]), R, true).length);
  },
  ngoDung(l, R, rng = Math.random) {
    const ngo = Object.fromEntries(l.nguoi.map((p) => [p.id, p.ngo]));
    if (R.has(5) && may.dem(l, ngo, R).length % 2 === 0) {
      const ds = l.nguoi.filter((p) => !laDu(p, R) && !(R.has(9) && p.kinh));
      if (!ds.length) return null;
      const p = ds[Math.floor(rng() * ds.length)];
      ngo[p.id] = !ngo[p.id];
    }
    return ngo;
  },
  phanTich(d, l) {
    const { luat } = d;
    const goc = may.hangDung(l, luat);
    const den = may.denDuoc(l, luat);
    if (!goc.length || !den.length || !may.ngoDung(l, luat)) return null;
    const khoa = goc.join('|');
    const demGoc = l.nguoi.filter((p) => !laDu(p, luat) && !(luat.has(9) && p.kinh)).map((p) => p.id).join();
    const dinh = new Set();
    for (const r of luat) {
      const R = new Set(luat); R.delete(r);
      if (r === 5) { if (may.dem(l, Object.fromEntries(l.nguoi.map((p) => [p.id, p.ngo])), luat).length % 2 === 0) dinh.add(5); continue; }
      if (l.coDen && may.denDuoc(l, R).join() !== den.join()) { dinh.add(r); continue; }
      if (r === 4 || r === 10 || r === 13) continue;
      if (l.nguoi.filter((p) => !laDu(p, R) && !(R.has(9) && p.kinh)).map((p) => p.id).join() !== demGoc) { dinh.add(r); continue; }
      if (r !== 9 && may.hangDung(l, R).join('|') !== khoa) dinh.add(r);
    }
    return { an: goc, dinh, tiLe: goc.length / hoanVi(l.nguoi.length).length * 0.5 };
  },
  giai(d, l) {
    const h = may.hangDung(l, d.luat);
    const den = may.denDuoc(l, d.luat);
    if (!h.length || !den.length) return null;
    return { thuTu: h[Math.floor(Math.random() * h.length)].map((i) => l.nguoi[i].id), ngo: may.ngoDung(l, d.luat), den: l.coDen ? den[0] : 'chop' };
  },

  apDung(d, l, hd) {
    const ten = hd.thuTu.map((id) => l.nguoi.find((p) => p.id === id).ten);
    d.so.push(`${gioChu(l.gio)} · Tấm ${d.luot + 1}: ${ten.join(', ')}${l.coDen ? ` (${{ chop: 'đèn chớp', toi: 'trong bóng tối', do: 'đèn đỏ' }[hd.den]})` : ''}.`);
    d.vua = [...d.vua, ...l.nguoi.map((p) => p.nv)].slice(-13);
    d.gio = l.gio;
    d.luot++;
  },
  xetNguoi: (d, l, p) => dauDu(p, d.luat),
  moTa(d, l, hd) {
    const ten = (id) => l.nguoi.find((p) => p.id === id).ten;
    const nhin = l.nguoi.filter((p) => hd.ngo[p.id] && !laDu(p, d.luat)).map((p) => p.ten);
    return `Từ trái qua phải: ${hd.thuTu.map(ten).join(', ')}. Nhìn ống kính: ${nhin.join(', ')}.${l.coDen ? ` ${{ chop: 'Bật đèn chớp.', toi: 'Chụp trong bóng tối.', do: 'Dùng đèn đỏ.' }[hd.den]}` : ''}`;
  },
};
export default may;
