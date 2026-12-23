import T from './luat.js';
import { NHAN_VAT, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';

const HANG = [2, 2, 2, 2, 2, 3, 3, 3, 3, 3];
const SO_CA = [2, 2, 2, 3, 3, 3, 3, 3, 3, 3];
const SO_XIN = [1, 1, 1, 1, 1, 1, 1, 2, 2, 2];
export const COT = 3;
export const TEN_HANG = { 2: ['đầu', 'cuối'], 3: ['đầu', 'giữa', 'cuối'] };
const bit = (m, i) => !!(m >> i & 1);
const hang = (i) => Math.floor(i / COT);
const dem1 = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const keNhau = (i, j) => (hang(i) === hang(j) ? Math.abs(i - j) === 1 : Math.abs(i - j) === COT);

/** Truth value of a statement when mask m marks the strangers. */
function dung(c, m) {
  switch (c.k) {
    case 'la': return bit(m, c.a);
    case 'that': return !bit(m, c.a);
    case 'cung': return bit(m, c.a) === bit(m, c.b);
    case 'khac': return bit(m, c.a) !== bit(m, c.b);
    case 'hang': return dem1(m >> (c.h * COT) & 7) === c.n;
    default: return !bit(m, c.toi);
  }
}
const soLa = (ph, gio, R) => ph.so + (R.has(13) && gio >= NUA_DEM ? 1 : 0);

/** Every way of marking strangers that agrees with rule set R. */
function khaDi(ph, gio, R) {
  const n = ph.ban.length;
  const kq = [];
  for (let m = 0; m < 1 << n; m++) {
    if (R.has(3) && dem1(m) !== soLa(ph, gio, R)) continue;
    let ok = true;
    for (let i = 0; ok && i < n; i++) {
      const b = ph.ban[i];
      const la = bit(m, i);
      if (b.trong) { if (R.has(7) && !la) ok = false; } else {
        if (R.has(10) && b.viet && b.trang && !la) ok = false;
        if (R.has(1) && !(b.ho && R.has(4)) && dung(b.khai, m) === la) ok = false;
      }
      if (la && R.has(6)) for (let j = i + 1; j < n; j++) if (bit(m, j) && keNhau(i, j)) ok = false;
      if (R.has(14) && !b.trong) for (let j = i + 1; j < n; j++) if (!ph.ban[j].trong && ph.ban[j].ao === b.ao && la === bit(m, j)) ok = false;
    }
    if (ok) kq.push(m);
  }
  return kq;
}

const may = {
  ...T, COT, soLa,
  batDau(d) {
    d.ca = 0; d.tongCa = SO_CA[d.dem - 1]; d.phong = null; d.xin = 0; d.dung = [];
    // Night 6 on: midnight falls between two sessions, never inside one (a session lasts about 40 minutes).
    d.moc = d.dem >= 6 ? d.rng.chon([[22 * 60 + 15, 23 * 60 + 5, NUA_DEM + 5], [23 * 60 + 10, NUA_DEM + 5, NUA_DEM + 55]]) : [21 * 60 + 30, 22 * 60 + 20, 23 * 60 + 10];
    d.gio = d.moc[0];
  },
  hetCa: (d) => d.ca >= d.tongCa,
  mucSau: (n) => [[2, 5], [3, 6], [3, 8], [3, 9], [4, 9], [4, 10], [4, 11], [4, 12], [5, 13], [5, 14]][n - 1],
  soThu: 8,

  taoPhong(d, gio) {
    const { rng, luat, dem } = d;
    const n = HANG[dem - 1] * COT;
    let tot = null;
    let dat = 0;
    for (let lan = 0; lan < 500 && dat < 10; lan++) {
      const soThat = n === 6 ? rng.nguyen(1, dem < 2 ? 2 : 3) : rng.nguyen(2, 4);
      let m = 0;
      for (const i of rng.xao([...Array(n).keys()])) {
        if (dem1(m) === soThat) break;
        if (luat.has(6) && [...Array(n).keys()].some((j) => bit(m, j) && keNhau(i, j))) continue;
        m |= 1 << i;
      }
      if (dem1(m) !== soThat) continue;
      const lech = luat.has(13) && gio >= NUA_DEM ? 1 : 0;
      const ph = { so: soThat - lech, that: m, ban: [] };
      const ao = rng.xao(T.ao);
      const viTri = [...Array(n).keys()];
      const laO = rng.xao(viTri.filter((i) => bit(m, i)));
      const thatO = rng.xao(viTri.filter((i) => !bit(m, i)));
      const trong = luat.has(7) && laO.length > 1 && rng.co(0.6) ? laO[0] : -1;
      const viet = luat.has(10) && rng.co(0.6) ? laO.find((i) => i !== trong) : -1;
      const ho = luat.has(4) ? rng.lay(viTri.filter((i) => i !== trong), rng.nguyen(1, n === 6 ? 1 : 2)) : [];
      let capAo = null;
      if (luat.has(14) && rng.co(0.75)) { const a = laO.find((i) => i !== trong); if (a >= 0) capAo = [a, rng.chon(thatO)]; }
      for (const i of viTri) {
        const la = bit(m, i);
        const b = { i, trong: i === trong, ao: ao[i % ao.length], ho: ho.includes(i), viet: false, trang: false };
        if (b.trong) b.trang = rng.co(0.5);
        else if (i === viet) { b.viet = true; b.trang = true; } else if (luat.has(10)) { const k = rng.can({ chu: 6, trang: 2, viet: 2 }); b.trang = k === 'trang'; b.viet = k === 'viet'; }
        if (!b.trong) b.khai = may.taoKhai(rng, n, m, i, b.ho ? rng.co(0.5) : !la, dem);
        ph.ban.push(b);
      }
      if (capAo) ph.ban[capAo[1]].ao = ph.ban[capAo[0]].ao;
      if (ph.ban.some((b) => !b.trong && !b.khai)) continue;
      const kq = khaDi(ph, gio, luat);
      if (kq.length !== 1 || kq[0] !== m) continue;
      // Among valid rooms keep the one that really needs the rules used least tonight.
      const thu = may.giaiThu(ph, luat, m);
      if (!thu) continue;
      dat++;
      const quen = (r) => 1 / (1 + (d.demDinh[r] || 0));
      let diem = rng() * 0.4 + (thu.go ? thu.go * quen(2) : 0);
      ph.pn = {};
      for (const r of [1, 3, 4, 6, 7, 10, 13, 14]) {
        if (!luat.has(r)) continue;
        const R = new Set(luat); R.delete(r);
        ph.pn[r] = khaDi(ph, gio, R);
        if (ph.pn[r].length !== 1 || ph.pn[r][0] !== m) diem += quen(r);
      }
      if (!tot || diem > tot.diem) tot = { diem, ph };
    }
    return tot && tot.ph;
  },
  // A statement whose truth value is `that`, spoken from desk i.
  taoKhai(rng, n, m, i, that, dem) {
    const khac = [...Array(n).keys()].filter((j) => j !== i);
    for (let t = 0; t < 40; t++) {
      const k = rng.can({ la: 4, that: 3, cung: dem >= 2 ? 3 : 1, khac: dem >= 2 ? 3 : 1, hang: 3, toi: 1 });
      const [a, b] = rng.lay(khac, 2).sort((x, y) => x - y);
      const c = { k, a, b, h: rng.nguyen(0, n / COT - 1), n: rng.nguyen(0, 2), toi: i };
      if (dung(c, m) === that) return c;
    }
    return null;
  },
  noiKhai(rng, c, n, p) {
    const mau = c.k === 'hang' && c.n === 0 ? T.khai.hang0 : T.khai[c.k];
    return noi(rng.chon(mau).replace('{a}', c.a + 1).replace('{b}', c.b + 1).replace('{h}', TEN_HANG[n / COT][c.h]).replace('{k}', c.n), p);
  },
  datNguoi(d, ph) {
    const { rng } = d;
    const n = ph.ban.length;
    const ds = NHAN_VAT.filter((x) => x.tuoi >= 13 && !d.dung.includes(x.id));
    const nv = rng.lay(ds.length >= n ? ds : NHAN_VAT.filter((x) => x.tuoi >= 13), n);
    ph.ban.forEach((b, i) => {
      const g = T.giay;
      const giay = b.trong ? (b.trang ? g.banTrongTrang : g.banTrong) : b.viet ? (b.trang ? g.trangViet : g.chuViet) : b.trang ? g.trang : g.chu;
      if (b.trong) { b.p = { id: `ban${i}`, ten: `Bàn ${i + 1}`, trong: true, tuoi: 99, nhin: ['Ghế trống.'], hoi: {}, soi: { giay: chonCau(d, giay) } }; return; }
      const p = { ...nv[i], nv: nv[i].id, id: `ban${i}`, ban: i };
      p.mo = '';
      p.nhin = [T.ao.includes(b.ao) ? b.ao : '', b.ho ? chonCau(d, T.ho) : rng.co(0.6) ? chonCau(d, T.nhin) : rng.chon(p.net.filter((x) => !/áo/.test(x)))].filter(Boolean);
      p.hoi = { khai: may.noiKhai(rng, b.khai, n, p), bai: noi(chonCau(d, T.bai), p), thi: noi(chonCau(d, T.thi), p) };
      p.soi = { giay: chonCau(d, giay) };
      b.p = p;
    });
  },

  deXuat(d) {
    const { rng } = d;
    const gio = d.moc[d.ca] + (d.phong ? (d.xin + 1) * 9 : 0);
    let ph = d.phong;
    if (!ph) { ph = may.taoPhong(d, gio); if (!ph) return null; may.datNguoi(d, ph); }
    const nguoi = ph.ban.map((b) => b.p);
    if (d.phong && d.xin >= SO_XIN[d.dem - 1]) return { loai: 'thu', gio: d.moc[d.ca] + 38, ph, nguoi };
    // Someone wants something. Half of them are strangers.
    const o = ph.ban.filter((b) => !b.trong && !b.ra && !(d.daXin || []).includes(b.i));
    const muonLa = rng.co(0.5);
    const b = rng.chon(o.filter((x) => bit(ph.that, x.i) === muonLa).length ? o.filter((x) => bit(ph.that, x.i) === muonLa) : o);
    const goi = rng.can({ thay: 5, ten: 3, tay: 3, thayHoi: 1, tenHoi: 1 });
    const nguoiChoi = d.ten;
    return { loai: 'xin', gio, ph, nguoi, ai: b.i, goi, loi: noi(rng.chon(T.goi[goi]), b.p).replace(/\{nguoi\}/g, nguoiChoi) };
  },

  lietKe: (d, l) => (l.loai === 'xin' ? (l.goi.endsWith('Hoi') ? ['dap', 'lo'] : ['ra', 'ngoi', 'lo']) : [may.giaiThu(l.ph, d.luat, l.ph.that)].filter(Boolean)),

  xet: (d, l, hd, R) => may.xetVoi(d, l, hd, R, l.ph.that),
  // Judge an action, taking mask m as "who is a stranger".
  xetVoi(d, l, hd, R, m) {
    const v = [];
    const ph = l.ph;
    const ten = (i) => (ph.ban[i].trong ? `bàn trống số ${i + 1}` : `${ph.ban[i].p.ten} (bàn ${i + 1})`);
    const danh = () => `Thí sinh lạ là: ${ph.ban.filter((b) => bit(m, b.i)).map((b) => ten(b.i)).join(', ')}.`;
    if (l.loai === 'xin') {
      const la = bit(m, l.ai);
      const goiTen = l.goi === 'ten' || l.goi === 'tenHoi';
      if (R.has(8) && goiTen) return hd === 'lo' ? [] : [{ so: 8, vi: `${ten(l.ai)} gọi thẳng tên bạn mà bạn vẫn trả lời.` }];
      if (R.has(8) && l.goi.startsWith('thay') && hd === 'lo') return [{ so: 8, vi: `${ten(l.ai)} gọi bạn bằng “thầy” mà bạn lờ đi.` }];
      if (l.goi.endsWith('Hoi')) return [];
      if (R.has(11) && la && hd !== 'ra') return [{ so: 11, vi: `${ten(l.ai)} là ${T.la}, xin ra ngoài mà bạn không cho ra. ${danh()}` }];
      if (R.has(11) && !la && hd !== 'ngoi') return [{ so: 11, vi: `${ten(l.ai)} là thí sinh thật, xin ra ngoài thì phải bảo ngồi lại. ${danh()}` }];
      return v;
    }
    const n = ph.ban.length;
    const da = new Set();
    let truoc = null;
    let go = 0;
    for (const x of hd.thu) {
      if (x === 'go') { go++; if (R.has(2)) truoc = null; continue; }
      const i = x.ban;
      const la = bit(m, i);
      if (R.has(5) && !la) { const con = ph.ban.find((b) => bit(m, b.i) && !da.has(b.i) && !(b.trong && !R.has(7))); if (con && !v.some((y) => y.so === 5)) v.push({ so: 5, vi: `Bạn thu bài của ${ten(i)} khi chưa thu bài của ${ten(con.i)}. ${danh()}` }); }
      if (R.has(12) && truoc !== null && hang(truoc) === hang(i)) v.push({ so: 12, vi: `Bàn ${truoc + 1} và bàn ${i + 1} cùng hàng ngang mà bạn thu liền nhau.` });
      if (R.has(9)) {
        const canUp = la && !ph.ban[i].trang;
        if (canUp && !x.up) v.push({ so: 9, vi: `Bài của ${ten(i)} là bài của ${T.la}, phải úp mặt xuống.` });
        if (!canUp && x.up) v.push({ so: 9, vi: la ? `Bài của ${ten(i)} là giấy trắng, không được úp.` : `Bài của ${ten(i)} là bài thí sinh thật, phải để ngửa.` });
      }
      da.add(i);
      truoc = i;
    }
    if (R.has(2) && go > 2) v.push({ so: 2, vi: `Bạn đã gõ thước ${go} cái.` });
    for (let i = 0; i < n; i++) if (!da.has(i) && ph.ban[i].trong && R.has(7)) v.push({ so: 7, vi: `Bàn trống số ${i + 1} cũng phải thu bài.` });
    return v;
  },

  // Collecting order with the fewest knocks; null when two knocks are not enough.
  giaiThu(ph, R, m, toiDa = 2) {
    const n = ph.ban.length;
    const day = [...Array(n).keys()].filter((i) => !ph.ban[i].trong || R.has(7));
    const nhom = R.has(5) ? [day.filter((i) => bit(m, i)), day.filter((i) => !bit(m, i))] : [day];
    const up = (i) => R.has(9) && bit(m, i) && !ph.ban[i].trang;
    if (!R.has(12)) return { thu: nhom.flat().map((i) => ({ ban: i, up: up(i) })) };
    const go = R.has(2) ? toiDa : 0;
    let tot = null;
    const nho = new Map();
    const tim = (g, con, truoc, dung2, kq) => {
      if (tot && dung2 >= tot.go) return;
      if (!con.length) { if (g + 1 < nhom.length) tim(g + 1, nhom[g + 1], truoc, dung2, kq); else tot = { go: dung2, kq: kq.slice() }; return; }
      const k = `${g}|${con.join()}|${truoc === null ? -1 : hang(truoc)}`;
      if (nho.has(k) && nho.get(k) <= dung2) return;
      nho.set(k, dung2);
      for (const i of con) {
        const trung = truoc !== null && hang(truoc) === hang(i);
        if (trung && dung2 >= go) continue;
        if (trung) kq.push('go');
        kq.push(i);
        tim(g, con.filter((x) => x !== i), i, dung2 + (trung ? 1 : 0), kq);
        kq.pop();
        if (trung) kq.pop();
      }
    };
    tim(0, nhom[0], null, 0, []);
    return tot ? { thu: tot.kq.map((x) => (x === 'go' ? 'go' : { ban: x, up: up(x) })), go: tot.go } : null;
  },

  phanTich(d, l) {
    const { luat } = d;
    const ph = l.ph;
    const dinh = new Set();
    if (l.loai === 'xin') {
      const hds = may.lietKe(d, l);
      const ok = (R, m) => hds.map((h) => !may.xetVoi(d, l, h, R, m).length).join();
      const chuan = ok(luat, ph.that);
      for (const [r, ds] of Object.entries(ph.pn)) { const R = new Set(luat); R.delete(+r); if (!ds.length || ds.some((m) => ok(R, m) !== chuan)) dinh.add(+r); }
      for (const r of [8, 11]) { const R = new Set(luat); R.delete(r); if (ok(R, ph.that) !== chuan) dinh.add(r); }
      return { an: hds.filter((h) => !may.xet(d, l, h, luat).length), dinh, tiLe: 1 / hds.length };
    }
    for (const [r, ds] of Object.entries(ph.pn)) if (ds.length !== 1 || ds[0] !== ph.that) dinh.add(+r);
    for (const r of [2, 5, 7, 9, 12]) {
      if (!luat.has(r)) continue;
      const R = new Set(luat); R.delete(r);
      const h = may.giaiThu(ph, R, ph.that);
      if (!h || may.xet(d, l, h, luat).length) dinh.add(r);
    }
    return { an: may.lietKe(d, l), dinh, tiLe: 0.01 };
  },

  apDung(d, l, hd) {
    const ph = l.ph;
    d.gio = l.gio;
    d.luot++;
    if (l.loai === 'xin') {
      if (!d.phong) { d.phong = ph; d.xin = 0; d.daXin = []; d.dung = [...d.dung, ...ph.ban.filter((b) => b.p.nv).map((b) => b.p.nv)].slice(-14); d.so.push(`${gioChu(d.moc[d.ca])} · Ca thi ${d.ca + 1}. Góc bảng ghi số ${ph.so}.`); }
      d.xin++;
      d.daXin.push(l.ai);
      if (hd === 'ra') ph.ban[l.ai].ra = true;
      d.so.push(`Bàn ${l.ai + 1} (${ph.ban[l.ai].p.ten}): ${{ ra: 'cho ra ngoài', ngoi: 'bảo ngồi lại', dap: 'đã đáp lời', lo: 'lờ đi' }[hd]}.`);
      return;
    }
    d.so.push(`Thu bài: ${hd.thu.map((x) => (x === 'go' ? 'gõ thước' : x.ban + 1)).join(', ')}.`);
    d.phong = null; d.xin = 0; d.daXin = [];
    d.ca++;
  },

  xetNguoi(d, l, p) {
    const i = p.ban ?? +p.id.slice(3);
    if (!bit(l.ph.that, i)) return [];
    const b = l.ph.ban[i];
    if (b.trong) return [[7, 'Bàn trống.']];
    return b.viet && b.trang && d.luat.has(10) ? [[10, 'Viết không ngừng mà giấy trắng.']] : [[1, 'Suy ra từ lời khai của cả phòng.']];
  },
  moTa(d, l, hd) {
    const la = `Thí sinh lạ: bàn ${l.ph.ban.filter((b) => bit(l.ph.that, b.i)).map((b) => b.i + 1).join(', ')}.`;
    if (l.loai === 'xin') return `${{ ra: 'Cho ra ngoài.', ngoi: 'Bảo ngồi lại.', dap: 'Đáp lời.', lo: 'Lờ đi.' }[hd]} ${la}`;
    const u = d.luat.has(9);
    return `Thu theo thứ tự: ${hd.thu.map((x) => (x === 'go' ? '(gõ thước)' : `${x.ban + 1}${u ? (x.up ? ' úp' : ' ngửa') : ''}`)).join(' → ')}. ${la}`;
  },
};
export default may;
