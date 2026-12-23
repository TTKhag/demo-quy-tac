import T from './luat.js';
import { NGUOI_LON, TRE, CHOAI, laTre, noi } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';
import { gioChu, NUA_DEM } from '../../loi/thoi-gian.js';

const canh = (g) => (g % 2 ? g + 1 : g - 1);
const MOT_GIO = NUA_DEM + 60;
const SO_TRAM = [6, 7, 7, 8, 8, 9, 9, 10, 10, 11];

/** Why this passenger counts as "khách quá giang" under rule set R. Empty = a real person. */
export function dauLa(p, R) {
  const v = [];
  if (R.has(5) && !p.bong && !(R.has(11) && laTre(p)) && !(R.has(9) && p.mua)) v.push([5, `${p.ten} không in bóng lên cửa kính.`]);
  if (R.has(2) && p.ve.gio > p.gioLen) v.push([2, `Vé của ${p.ten} in ${gioChu(p.ve.gio)}, mà lúc lên xe mới ${gioChu(p.gioLen)}.`]);
  if (R.has(13) && p.trung) v.push([13, `${p.ten} nói y hệt câu của ${p.trung}: “${p.cau}”`]);
  return v;
}
const la = (p, R) => dauLa(p, R).length > 0;

const canTrong = (gio, R) => (R.has(14) && gio >= MOT_GIO ? 2 : 1);
const trongXe = (d) => d.ghe.flatMap((g, i) => (g && g.nguoi ? g.nguoi.map((p) => ({ p, ghe: i })) : []));

/** Seats that must get off here, given rule set R. */
function phaiXuong(d, l, R) {
  const s = new Set();
  for (const { p, ghe } of trongXe(d)) {
    if (l.tram === null) { if (la(p, R) && l.xin.includes(p.id)) s.add(p.id); }
    else if (p.ve.tram === l.tram) s.add(p.id);
  }
  return s;
}

function sauKhiXuong(d, xuong) {
  return d.ghe.map((g) => {
    if (!g) return null;
    if (g.hanhLy) return g;
    const con = g.nguoi.filter((p) => !xuong.has(p.id));
    return con.length ? { nguoi: con } : null;
  });
}
// Luggage leaves with its owner.
function donHanhLy(ghe) {
  return ghe.map((g) => (g && g.hanhLy && !ghe.some((k) => k && k.nguoi && k.nguoi.some((p) => p.id === g.cua)) ? null : g));
}

function dem(ghe, R) {
  let nguoi = 0;
  const trong = [];
  for (let i = 1; i <= 8; i++) {
    const g = ghe[i];
    if (!g) { trong.push(`ghế ${i} không ai ngồi`); continue; }
    if (g.hanhLy) { if (R.has(6)) nguoi++; else trong.push(`ghế ${i} chỉ có hành lý`); continue; }
    if (R.has(10) && g.nguoi.every((p) => la(p, R))) trong.push(`ghế ${i} có ${T.la} (${g.nguoi.map((p) => p.ten).join(', ')})`);
    else nguoi++;
  }
  return { nguoi, trong };
}

const may = {
  ...T,
  batDau(d) {
    d.gio = 23 * 60 + 40;
    const n = SO_TRAM[d.dem - 1];
    d.tuyen = d.rng.lay(T.tram, n);
    if (d.luat.has(4)) d.tuyen[d.rng.nguyen(3, n - 3)] = null;
    if (d.luat.has(4) && d.dem === 10) d.tuyen[n - 2] = null;
    d.troi = Array(n).fill('tạnh');
    if (d.luat.has(9)) { const a = d.rng.nguyen(2, 4); for (let i = a; i < Math.min(n, a + 4); i++) d.troi[i] = 'mưa'; }
    d.noi = [];
    d.dung = new Set();
    d.dungCau = new Set();
    d.ghe = Array(9).fill(null);
    const ghe = d.rng.xao([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 7);
    ghe.forEach((g, i) => {
      const p = may.taoKhach(d, { la: false, tre: d.luat.has(11) && d.rng.co(0.15), gio: d.gio, mua: false, san: true });
      if (i < 2) p.ve.tram = d.tuyen[0] || p.ve.tram;
      d.ghe[g] = { nguoi: [p] };
    });
  },
  hetCa: (d) => d.luot >= d.tuyen.length,

  // A later stop with few arrivals, or the end of the line.
  chonTram(d, hen = []) {
    const sau = d.tuyen.map((t, i) => [t, i]).filter(([t, i]) => t && i > d.luot);
    if (!sau.length || d.rng.co(0.22)) return 'Cuối tuyến';
    const tai = (t) => trongXe(d).filter(({ p }) => p.ve.tram === t).length + hen.filter((x) => x === t).length;
    // Shuffle first, then a stable sort: a random comparator would deal a different night in another browser.
    const con = d.rng.xao(sau.filter(([t]) => tai(t) < 3)).sort((a, b) => tai(a[0]) - tai(b[0])).slice(0, 4);
    return con.length ? d.rng.chon(con)[0] : 'Cuối tuyến';
  },

  taoKhach(d, o) {
    const { rng } = d;
    const ban = new Set([...trongXe(d).map(({ p }) => p.nv), ...(o.tranh || [])]);
    const nguon = o.tre ? TRE : rng.co(0.12) && d.dem >= 3 ? CHOAI : NGUOI_LON;
    let ds = nguon.filter((x) => !ban.has(x.id));
    const moi = ds.filter((x) => !d.dung.has(x.id));
    if (moi.length) ds = moi;
    if (!ds.length) ds = NGUOI_LON.filter((x) => !ban.has(x.id));
    const nv = rng.chon(ds);
    const p = { ...nv, nv: nv.id, id: `${nv.id}-${d.luot}-${o.san ? 's' : 'k'}`, gioLen: o.gio, mua: o.mua };
    if (o.san) { p.id += rng.nguyen(0, 99999); d.dung.add(nv.id); }
    const tre = laTre(p);
    p.bong = !((d.luat.has(11) && tre) || (d.luat.has(9) && o.mua));
    p.ve = { tram: may.chonTram(d, o.hen), gio: o.gio - rng.nguyen(4, 75) };
    // Each line is used once a night: an accidental repeat would look like rule 13. Out of lines: a nod.
    const kho = o.san ? [] : T.cau.map((_, i) => i).filter((i) => !d.dungCau.has(i) && !(o.tranhCau || []).includes(i));
    p.san = !!o.san;
    p.iCau = kho.length ? rng.chon(kho) : -1;
    p.cau = kho.length ? T.cau[p.iCau][0] : '';
    // Near twin of something already said: suspicious, but not word for word.
    if (!o.la && !o.san && d.luat.has(13) && rng.co(0.3)) {
      const g = d.noi.filter((x) => x.i < 10 && T.cau[x.i][1] && !d.noi.some((y) => y.cau === T.cau[x.i][1]));
      if (g.length) { const x = rng.chon(g); p.iCau = x.i; p.cau = T.cau[x.i][1]; }
    }
    if (o.la) {
      const dau = [];
      if (p.bong) dau.push('bong');
      if (d.luat.has(2)) dau.push('ve');
      if (d.luat.has(13) && d.noi.length) dau.push('cau', 'cau');
      if (!dau.length) return null;
      const chon = new Set([rng.chon(dau)]);
      if (rng.co(0.15)) chon.add(rng.chon(dau));
      if (chon.has('bong')) p.bong = false;
      if (chon.has('ve')) p.ve.gio = o.gio + rng.nguyen(7, 140);
      if (chon.has('cau')) { const x = rng.chon(d.noi); p.cau = x.cau; p.iCau = x.i; p.trung = x.ten; }
    }
    p.hanhLy = !!o.hanhLy;
    const t = T.traLoi;
    const tramNoi = p.ve.tram;
    p.mo = p.cau || (o.san ? '' : T.gat);
    p.nhin = [chonCau(d, p.hanhLy ? t.lon : t.nho), rng.co(0.5) ? chonCau(d, p.net) : chonCau(d, T.nhin)];
    p.hoi = {
      di: rng.co(0.12) ? 'Tới đâu hay tới đó.' : noi(chonCau(d, tramNoi === 'Cuối tuyến' ? t.cuoi : t.di).replace(/\{tram\}/g, tramNoi), p),
      ve: `Vé ghi: xuống ${p.ve.tram}, in lúc ${gioChu(p.ve.gio)}.`,
      do: noi(rng.chon(p.hanhLy ? t.lonNoi : t.nhoNoi), p),
      tuoi: p.tuoi < 18 ? `Dạ, ${p.xung} ${p.tuoi} tuổi.` : noi(rng.chon(['{X} ' + p.tuoi + '.', p.tuoi + ' rồi {g}.', '{X} ' + p.tuoi + ' tuổi, nhìn không ra hả?']), p),
      khuya: noi(chonCau(d, t.khuya), p),
    };
    p.soi = { bong: o.mua ? 'Nước mưa chảy nhòe kính. Không thấy bóng ai, kể cả bóng bạn.' : p.bong ? `Trên kính có bóng ${p.ten}, đứng ngay cạnh bóng bạn.` : 'Trên kính chỉ có một mình bạn.' };
    return p;
  },

  deXuat(d) {
    const { rng } = d;
    const tram = d.tuyen[d.luot];
    const troi = d.troi[d.luot];
    let gio = d.gio + (d.luot ? rng.nguyen(9, 15) : 0);
    const tren = trongXe(d);
    const l = { loai: 'tram', tram, troi, gio, xin: [], ngu: [], nguoi: [] };
    if (tram === null) {
      // Nobody boards here, so a stranger with big luggage stays aboard: with him goes the seat it fills.
      for (const { p } of tren) {
        if (la(p, d.luat)) { if (!(p.hanhLy && d.luat.has(6)) && rng.co(0.85)) l.xin.push(p.id); }
        else if (l.xin.length < 3 && rng.co(0.12)) l.xin.push(p.id);
      }
    } else {
      for (const { p } of tren) if (p.ve.tram === tram) (d.dem >= 4 && rng.co(0.25) ? l.ngu : l.xin).push(p.id);
      const sai = tren.filter(({ p }) => p.ve.tram !== tram);
      if (d.dem >= 2 && sai.length && rng.co(0.4)) l.xin.push(rng.chon(sai).p.id);
    }
    // The switch to two empty seats needs somebody real getting off at that stop.
    const xuong = phaiXuong(d, l, d.luat);
    const raThat = tren.filter(({ p }) => xuong.has(p.id) && !la(p, d.luat)).length;
    if (d.luat.has(14) && gio >= MOT_GIO && d.gio < MOT_GIO && !raThat) gio = Math.min(gio, Math.max(d.gio, MOT_GIO - 1));
    l.gio = gio;
    const con = dem(donHanhLy(sauKhiXuong(d, xuong)), d.luat).nguoi;
    const can = 8 - canTrong(gio, d.luat) - con;
    if (can < 0) return null;
    const n = tram === null ? rng.nguyen(1, 3) : Math.min(4, Math.max(1, can + rng.nguyen(d.dem < 3 ? 0 : 1, 2)));
    const tranh = [], tranhCau = [], hen = [];
    for (let i = 0; i < n; i++) {
      const p = may.taoKhach(d, {
        la: rng.co(tram === null ? 0.5 : 0.24 + d.dem * 0.022), tre: d.luat.has(11) && rng.co(0.26),
        hanhLy: d.luat.has(6) && rng.co(0.24), gio, mua: troi === 'mưa', tranh, tranhCau, hen,
      });
      if (!p) return null;
      if (p.cau && l.nguoi.some((q) => q.cau === p.cau)) { if (!p.trung) return null; }
      p.id = `${p.nv}-${d.luot}-${i}`;
      tranh.push(p.nv); tranhCau.push(p.iCau); hen.push(p.ve.tram);
      l.nguoi.push(p);
    }
    return l;
  },

  // Every way to seat the chosen people, tried seat by seat. thu(hd) returns true to stop.
  xepCho(d, l, xuong, mask, R, thu) {
    const goc = donHanhLy(sauKhiXuong(d, xuong));
    const xep = Array(l.nguoi.length).fill(0);
    const chay = (i, ghe) => {
      if (i === l.nguoi.length) return thu({ xuong: [...xuong], xep: xep.slice() });
      if (!(mask >> i & 1)) { xep[i] = 0; return chay(i + 1, ghe); }
      const p = l.nguoi[i];
      const lp = la(p, R);
      for (let g = 1; g <= 8; g++) {
        const o = ghe[g];
        if (o && !(R.has(8) && lp && o.nguoi && o.nguoi.every((q) => la(q, R)))) continue;
        if (p.hanhLy && R.has(6) && ghe[canh(g)]) continue;
        const k = ghe.slice();
        k[g] = { nguoi: [...(o ? o.nguoi : []), p] };
        if (p.hanhLy && !k[canh(g)]) k[canh(g)] = { hanhLy: true, cua: p.id };
        xep[i] = g;
        if (chay(i + 1, k)) return true;
      }
      xep[i] = 0;
      return false;
    };
    return chay(0, goc);
  },

  xet(d, l, hd, R) {
    const v = [];
    const xuong = new Set(hd.xuong);
    const tren = trongXe(d);
    const vedung = (p) => p.ve.tram === l.tram;
    for (const { p } of tren) {
      const cho = xuong.has(p.id);
      const xin = l.xin.includes(p.id);
      if (l.tram === null) {
        if (!R.has(4)) { if (cho && R.has(7)) v.push({ so: 7, vi: `${p.ten} xuống ở trạm không có trên vé.` }); continue; }
        if (cho && !la(p, R)) v.push({ so: 4, vi: `${p.ten} là người thật mà lại xuống ở trạm không có tên.` });
        if (!cho && xin && la(p, R)) v.push({ so: 4, vi: `${p.ten} là ${T.la}, xin xuống ở trạm không tên mà bị giữ lại.` });
      } else if (R.has(7)) {
        if (cho && !vedung(p)) v.push({ so: 7, vi: `Vé của ${p.ten} ghi ${p.ve.tram}, không phải ${l.tram}.` });
        if (!cho && vedung(p)) v.push({ so: 7, vi: `${p.ten} tới trạm mà chưa được xuống${l.ngu.includes(p.id) ? ', vì đang ngủ mà không ai gọi' : ''}.` });
      }
    }
    let ghe = donHanhLy(sauKhiXuong(d, xuong));
    ghe = ghe.slice();
    l.nguoi.forEach((p, i) => {
      const g = hd.xep[i];
      const lp = la(p, R);
      if (!g) {
        if (lp && R.has(3) && !(l.tram === null && R.has(4))) v.push({ so: 3, vi: `${dauLa(p, R)[0][1]} ${p.ten} là ${T.la}, vậy mà bị bỏ lại trạm.` });
        return;
      }
      if (l.tram === null && R.has(4)) v.push({ so: 4, vi: `${p.ten} lên xe ở trạm không có tên. Ở đó không ai là khách.` });
      const o = ghe[g];
      if (o) {
        if (o.hanhLy) v.push({ so: 6, vi: `${p.ten} ngồi lên hành lý ở ghế ${g}.` });
        else if (!lp || !o.nguoi.every((q) => la(q, R))) {
          const that = [...o.nguoi, p].find((q) => !la(q, R));
          v.push({ so: 8, vi: `Ở ghế ${g}, ${that.ten} là người thật, không ngồi chồng với ai được.` });
        } else if (!R.has(8)) v.push({ so: 8, vi: 'Hai người ngồi chung một ghế.' });
      }
      ghe[g] = { nguoi: [...(o && o.nguoi ? o.nguoi : []), p] };
    });
    l.nguoi.forEach((p, i) => {
      const g = hd.xep[i];
      if (!g || !p.hanhLy) return;
      const c = canh(g);
      if (ghe[c]) { if (R.has(6)) v.push({ so: 6, vi: `Hành lý lớn của ${p.ten} phải nằm ở ghế ${c}, nhưng ghế đó đã có ${ghe[c].hanhLy ? 'hành lý khác' : 'người'}.` }); }
      else ghe[c] = { hanhLy: true, cua: p.id };
    });
    if (R.has(12)) {
      for (let g = 1; g <= 8; g++) {
        const a = ghe[g], b = ghe[canh(g)];
        if (a && b && a.nguoi && b.nguoi && a.nguoi.some((p) => la(p, R)) && b.nguoi.some((p) => laTre(p) && !la(p, R))) {
          v.push({ so: 12, vi: `${b.nguoi[0].ten} ngồi cạnh ${a.nguoi.find((p) => la(p, R)).ten}, một ${T.la}.` });
        }
      }
    }
    const { trong } = dem(ghe, R);
    const can = canTrong(l.gio, R);
    if (trong.length !== can && (R.has(1) || (can === 2 && R.has(14)))) {
      v.push({ so: can === 2 ? 14 : 1, vi: `Lúc cửa đóng có ${trong.length} ghế trống${trong.length ? `: ${trong.join('; ')}` : ''}. Lúc ${gioChu(l.gio)} phải còn đúng ${can}.` });
    }
    return v;
  },

  phanTich(d, l) {
    const khoa = (R) => {
      const m = new Map();
      const dung = phaiXuong(d, l, R);
      const bien = [dung];
      for (const id of new Set([...l.xin, ...l.ngu])) { const s = new Set(dung); if (s.has(id)) s.delete(id); else s.add(id); bien.push(s); }
      bien.forEach((xuong, b) => {
        if (b && R.has(l.tram === null && R.has(4) ? 4 : 7)) return;
        for (let mask = 0; mask < 1 << l.nguoi.length; mask++) {
          let hd = null;
          may.xepCho(d, l, xuong, mask, R, (h) => { if (may.xet(d, l, h, R).length === 0) { hd = h; return true; } return false; });
          if (hd) m.set([...xuong].sort().join() + '|' + mask, hd);
        }
      });
      return m;
    };
    const goc = khoa(d.luat);
    if (!goc.size) return null;
    const dinh = new Set();
    for (const r of d.luat) {
      const R = new Set(d.luat);
      R.delete(r);
      const m = khoa(R);
      if (m.size !== goc.size || [...m.keys()].some((k) => !goc.has(k))) { dinh.add(r); continue; }
      if (r === 6 || r === 8 || r === 12) { // seat rules: does a careless seat break only this rule?
        for (const [k, hd] of goc) {
          const mask = +k.split('|')[1];
          if (may.xepCho(d, l, new Set(hd.xuong), mask, R, (h) => may.xet(d, l, h, R).length === 0 && may.xet(d, l, h, d.luat).length > 0)) { dinh.add(r); break; }
        }
      }
    }
    return { an: [...goc.values()], dinh, tiLe: goc.size / (1 << l.nguoi.length) / 2 };
  },
  giai: (d, l) => { const pt = may.phanTich(d, l); return pt ? pt.an[pt.an.length > 1 ? Math.floor(Math.random() * pt.an.length) : 0] : null; },
  lietKe(d, l) {
    const kq = [];
    const dung = phaiXuong(d, l, d.luat);
    for (let i = 0; i < 60; i++) {
      kq.push({ xuong: [...dung], xep: l.nguoi.map(() => (Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * 8))) });
    }
    return kq;
  },
  soThu: 26,

  apDung(d, l, hd) {
    let ghe = donHanhLy(sauKhiXuong(d, new Set(hd.xuong)));
    const len = [], tuChoi = [];
    l.nguoi.forEach((p, i) => {
      d.dung.add(p.nv);
      if (p.cau && !d.noi.some((x) => x.cau === p.cau)) { d.noi.push({ cau: p.cau, i: p.iCau, ten: p.ten }); }
      d.dungCau.add(p.iCau);
      if (p.cau) d.so.push(`${p.ten}: “${p.cau}”`);
      const g = hd.xep[i];
      if (!g) { tuChoi.push(p.ten); return; }
      len.push(p.ten);
      ghe[g] = { nguoi: [...(ghe[g] && ghe[g].nguoi ? ghe[g].nguoi : []), p] };
      if (p.hanhLy) ghe[canh(g)] = { hanhLy: true, cua: p.id };
    });
    d.ghe = ghe;
    d.gio = l.gio;
    d.luot++;
  },

  xetNguoi: (d, l, p) => dauLa(p, d.luat),
  tenGhe: (d, id) => trongXe(d).find(({ p }) => p.id === id),
  moTa(d, l, hd) {
    const ten = (id) => trongXe(d).find(({ p }) => p.id === id).p.ten;
    const x = hd.xuong.length ? `Cho xuống: ${hd.xuong.map(ten).join(', ')}. ` : 'Không cho ai xuống. ';
    const len = l.nguoi.map((p, i) => (hd.xep[i] ? `${p.ten} ghế ${hd.xep[i]}` : null)).filter(Boolean);
    const bo = l.nguoi.filter((p, i) => !hd.xep[i]).map((p) => p.ten);
    return x + (len.length ? `Cho lên: ${len.join(', ')}. ` : 'Không cho ai lên. ') + (bo.length ? `Từ chối: ${bo.join(', ')}.` : '');
  },
  dauLa, canTrong, trongXe, phaiXuong, dem, sauKhiXuong, donHanhLy, canh, laLa: la,
};
export default may;
