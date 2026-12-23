import T from './luat.js';
import { NGUOI_LON } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';

// How a night is filled: real answers, dead-end questions, strangers, dishes, cold dishes, toasts.
// From night 5 a dish may arrive together with a question; that uses up one entry of each kind.
const KE_HOACH = [
  { dap: 4, kep: 2 }, { dap: 4, kep: 3 }, { dap: 5, kep: 2, la: 2 }, { dap: 5, kep: 1, la: 2, mon: 4 }, { dap: 5, kep: 3, la: 2, mon: 4 },
  { dap: 5, kep: 2, la: 4, mon: 4 }, { dap: 6, kep: 2, la: 3, mon: 4 }, { dap: 6, kep: 2, la: 3, mon: 4, nguoi: 2 },
  { dap: 6, kep: 2, la: 3, mon: 4, nguoi: 2, ly: 2 }, { dap: 7, kep: 2, la: 4, mon: 4, nguoi: 2, ly: 2 },
];
const SO_CHU_DE = [3, 3, 3, 4, 4, 4, 5, 5, 5, 5];
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const phanAn = (hd) => (typeof hd === 'string' ? hd : hd.an);
const phanNoi = (hd) => (typeof hd === 'string' ? hd : hd.noi);

/** Signs that make p an uninvited guest. goi = p says the bride's name in this very question. */
function dauLa(p, R, goi = false) {
  const v = [];
  if (R.has(3) && p.ben === 'phai') v.push([3, `Hoa của ${p.ten} cài bên ngực phải.`]);
  if (R.has(8) && (p.daGoi || goi)) v.push([8, `${p.ten} gọi thẳng tên cô dâu.`]);
  return v;
}
const laDen = (p, R) => R.has(14) && p.den;
const laNguoiNha = (p, R) => p.mau === 'trang' && !laDen(p, R) && !dauLa(p, R).length;
const laThue = (p, R) => p.mau === 'do' && !laDen(p, R) && !dauLa(p, R).length;
/** What everyone at the table can see on this guest. Rewrite it whenever the flower changes. */
const taHoa = (p) => `Cài hoa ${p.mau === 'trang' ? 'trắng' : 'đỏ'} bên ngực ${p.ben === 'phai' ? 'phải' : 'trái'}${p.den ? ', mặc đồ đen' : ''}.`;
/** Two benches facing each other: seats 0..a-1 on one side, a..n-1 on the other. */
const nuaBan = (n) => Math.ceil(n / 2);
function satBen(ban, p) {
  const i = ban.findIndex((q) => q.id === p.id);
  const a = nuaBan(ban.length);
  return [i - 1, i + 1].filter((j) => j >= 0 && j < ban.length && (j < a) === (i < a)).map((j) => ban[j]);
}

const may = {
  ...T,
  batDau(d) {
    const { rng } = d;
    d.gio = 19 * 60 + 30;
    d.dau = rng.chon(T.coDau);
    d.chuDe = rng.lay(Object.keys(T.chuDe), SO_CHU_DE[d.dem - 1]);
    d.thiep = Object.fromEntries(d.chuDe.map((k) => [k, rng.chon(T.chuDe[k].tl)]));
    const kh = KE_HOACH[d.dem - 1];
    d.soCau = kh.dap;
    d.keHoach = rng.xao(Object.entries({ ...kh, dap: kh.dap - 1 }).flatMap(([k, n]) => Array(n).fill(k)));
    d.keHoach.unshift(d.keHoach.splice(d.keHoach.indexOf('dap'), 1)[0]);
    d.keHoach.push('dap');
    d.dap = 0;
    d.daNoi = {};
    d.mon = 0;
    d.tongMon = 0;
    d.ban = [];
    const n = d.dem < 4 ? 4 : d.dem < 8 ? 5 : 6;
    for (let i = 0; i < n; i++) d.ban.push(may.taoNguoi(d, i));
    // The table always opens with at least one plain white and one plain red flower.
    const ep = (p, mau) => { Object.assign(p, { mau, ben: 'trai', den: false }); p.nhin[0] = taHoa(p); };
    if (!d.ban.some((p) => p.mau === 'trang' && p.ben === 'trai' && !p.den)) ep(d.ban[0], 'trang');
    if (!d.ban.some((p) => p.mau === 'do' && p.ben === 'trai' && !p.den)) ep(d.ban.find((p, i) => i && !(p.mau === 'trang' && p.ben === 'trai' && !p.den && d.ban.filter((q) => q.mau === 'trang' && q.ben === 'trai' && !q.den).length === 1)), 'do');
  },
  taoNguoi(d, i) {
    const { rng, luat } = d;
    const co = new Set(d.ban.map((p) => p.nv));
    const nv = rng.chon(NGUOI_LON.filter((n) => !co.has(n.id) && !(d.roi || []).includes(n.id)));
    const p = { ...nv, nv: nv.id, id: `ban-${i}-${d.luot}`, mau: rng.co(0.52) ? 'trang' : 'do', ben: luat.has(3) && rng.co(0.24) ? 'phai' : 'trai', den: luat.has(14) && rng.co(0.18), khoe: {}, hoiRoi: [], loiHoi: {}, nguoc: false, daGoi: false };
    if (d.dem >= 2 && rng.co(luat.has(11) ? 0.75 : 0.5)) {
      const k = rng.chon(d.chuDe);
      const da = d.ban.map((q) => q.khoe[k]);
      const v = rng.chon(T.chuDe[k].tl.filter((x) => !da.includes(x)));
      p.khoe[k] = v;
    }
    p.nhin = [taHoa(p), rng.chon(rng.co(0.5) ? p.net.filter((x) => !/đen/.test(x)) : T.nhin)];
    p.mo = '';
    const kh = Object.entries(p.khoe)[0];
    p.chuyen = kh ? `“${T.khoe[kh[0]].replace('{v}', kh[1])}”` : rng.chon(['Người này chỉ cười, không kể gì.', '“Đồ ăn lên chậm quá.”', '“Bàn này đủ người chưa nhỉ?”']);
    p.hoi = {}; p.soi = {};
    return p;
  },
  hetCa: (d) => !!d.ve,
  mucSau: () => [2, 12],
  soThu: 90,
  soUng: 16,
  // Guest + topic pairs that can still be given a real answer.
  dapDuoc(d) {
    const R = d.luat;
    const kq = [];
    for (const p of d.ban) {
      if (laDen(p, R) || dauLa(p, R).length) continue;
      for (const k of d.chuDe) {
        if (R.has(9) && p.hoiRoi.includes(k)) continue;
        const ung = d.daNoi[k] ? [d.daNoi[k]] : p.mau === 'trang' ? [d.thiep[k]] : T.chuDe[k].tl;
        if (p.mau === 'trang' && satBen(d.ban, p).some((q) => laThue(q, R))) continue;
        if (ung.some((x) => (p.mau === 'trang') === (x === d.thiep[k]) && !(R.has(11) && d.ban.some((q) => q.id !== p.id && q.khoe[k] === x)))) kq.push([p, k]);
      }
    }
    return kq;
  },

  // The plan fixes the kind of turn; among those, prefer the ones where more rules pull at once.
  heSo(d, l, pt) {
    const sau = (1 + Math.min(d.dem, 8) * 0.12) ** (pt.dinh.size - 2);
    const coDap = pt.an.some((x) => x !== 've' && String(phanNoi(x)).startsWith('dap'));
    const kieu = l.kem || l.kieu;
    if (l.kem && pt.an.some((x) => phanAn(x) === 'an')) return sau; // mouth full: whatever was asked, the answer is silence
    if (kieu === 'dap') return coDap ? sau : 0.02;
    return kieu === 'kep' && coDap ? sau * 0.1 : sau;
  },

  deXuat(d) {
    const { rng, luat } = d;
    const gio = d.gio + rng.nguyen(6, 14);
    const het = d.dap >= d.soCau;
    let kieu = het ? 'kep' : d.keHoach[0] || 'dap';
    // Nobody from the family at the table: "even or odd" would be a trick question about zero.
    if (kieu === 'ly' && !d.ban.some((q) => laNguoiNha(q, luat))) kieu = 'la';
    if (kieu === 'ly') { const p = rng.chon(d.ban); return { loai: 'ly', kieu, gio, loi: rng.chon(T.moiLy), ai: p.id, nguoi: [p] }; }
    if (kieu !== 'mon' && kieu !== 'nguoi') return may.taoHoi(d, { kieu, gio, het });
    const nguoi = kieu === 'nguoi';
    const mon = { mon: chonCau(d, T.mon), nguoiNgat: nguoi, ta: rng.chon(nguoi ? T.monNguoi : T.monNong), thu: d.mon + (nguoi ? 0 : 1) };
    // Somebody asks at the same moment. A dish that must stay on the plate goes with a real question.
    if (luat.has(15) && rng.co(0.85)) {
      const con = d.keHoach.slice(1, -1);
      const boQua = (nguoi && luat.has(12)) || mon.thu === 3;
      const kem = boQua ? (con.includes('dap') ? 'dap' : 'kep') : rng.chon(con.includes('la') ? ['la', 'kep', 'dap'] : ['kep', 'dap']);
      return { ...may.taoHoi(d, { kieu: kem, gio, het }), ...mon, kieu, kem };
    }
    return { loai: 'mon', kieu, gio, ...mon, nguoi: [] };
  },
  taoHoi(d, { kieu, gio, het }) {
    const { rng, luat } = d;
    const cap = het ? [] : may.dapDuoc(d);
    const laLung = d.ban.filter((p) => laDen(p, luat) || dauLa(p, luat).length);
    let muonGoi = false;
    let doi;
    if (kieu === 'dap' && cap.length) doi = rng.chon(cap);
    else if (kieu === 'la') {
      const that = d.ban.filter((p) => !laLung.includes(p));
      if (luat.has(8) && that.length > 2 && (!laLung.length || rng.co(0.4))) { doi = [rng.chon(that), rng.chon(d.chuDe)]; muonGoi = true; } else doi = [rng.chon(laLung.length ? laLung : d.ban), rng.chon(d.chuDe)];
    } else { if (kieu === 'dap') kieu = 'kep'; doi = [rng.chon(d.ban), rng.chon(d.chuDe)]; }
    const [p, k] = doi;
    const goi = muonGoi || (luat.has(8) && p.daGoi && rng.co(0.4));
    const c = T.chuDe[k];
    const da = d.ban.map((q) => q.khoe[k]).filter(Boolean);
    const chac = [...new Set([d.thiep[k], d.daNoi[k], ...(rng.co(0.8) ? da.slice(0, 1) : [])].filter(Boolean))];
    const them = rng.xao(c.tl.filter((x) => !chac.includes(x))).slice(0, Math.max(0, 4 - chac.length));
    return { loai: 'hoi', kieu, gio, het, ai: p.id, goi, chuDe: k, cau: (goi ? rng.chon(c.hoiTen) : p.loiHoi[k] || rng.chon(c.hoi)).replace('{dau}', d.dau), chon: rng.xao([...chac, ...them]), nguoi: [p] };
  },

  // An action is a word, or { an, noi } when a dish and a question arrive together.
  lietKe(d, l) {
    if (l.loai === 'mon') return ['an', 'khong', 've'];
    if (l.loai === 'ly') return ['nang', 'up', 've'];
    const noi = [...l.chon.map((x) => `dap:${x}`), 'nguoc', 'im'];
    return [...(l.mon ? ['an', 'khong'].flatMap((an) => noi.map((x) => ({ an, noi: x }))) : noi), 've'];
  },

  xetMon(d, l, an, R) {
    if (l.nguoiNgat && R.has(12)) return an === 'an' ? [{ so: 12, vi: `Món ${l.mon} đã nguội ngắt mà bạn vẫn gắp.` }] : [];
    if (!R.has(6)) return [];
    const thu = d.mon + 1 + (R.has(12) ? 0 : d.nguoiTruoc || 0);
    if (thu === 3) return an === 'an' ? [{ so: 6, vi: `Món ${l.mon} là món thứ ba${R.has(12) && d.nguoiTruoc ? ', vì món nguội không tính' : ''}.` }] : [];
    return an === 'an' ? [] : [{ so: 6, vi: `Món ${l.mon} là món thứ ${thu === 4 ? 'tư' : thu}, phải gắp một miếng.` }];
  },
  xetLy(d, hd, R) {
    if (!R.has(13)) return [];
    const nha = d.ban.filter((p) => laNguoiNha(p, R));
    const chan = nha.length % 2 === 0;
    if ((hd === 'nang') === chan) return [];
    return [{ so: 13, vi: `Trong bàn có ${nha.length} người nhà${nha.length ? ` (${nha.map((p) => p.ten).join(', ')})` : ''}, là số ${chan ? 'chẵn, phải nâng ly' : 'lẻ, phải úp ly'}.` }];
  },
  xetNoi(d, l, hd, R) {
    const p = l.nguoi[0];
    const k = l.chuDe;
    if (laDen(p, R)) return hd === 'im' ? [] : [{ so: 14, vi: `${p.ten} mặc đồ đen, bông hoa trên áo là cài nhầm. Phải im lặng.` }];
    const dau = dauLa(p, R, l.goi);
    if (dau.length && R.has(7)) return hd === 'nguoc' ? [] : [{ so: 7, vi: `${dau[0][1]} Đó là ${T.la}, chỉ được đáp bằng một câu hỏi.` }];
    if (R.has(9) && p.hoiRoi.includes(k)) return hd === 'im' ? [] : [{ so: 9, vi: `${p.ten} đã hỏi đúng câu này rồi. Lần này phải im lặng.` }];
    if (hd === 'im') return R.has(10) ? [{ so: 10, vi: 'Không có điều nào bảo im mà bạn lại im lặng.' }] : [];
    if (hd === 'nguoc') return p.nguoc && R.has(10) ? [{ so: 10, vi: `Bạn đã hỏi ngược ${p.ten} một lần rồi.` }] : [];
    const x = hd.slice(4);
    const v = [];
    if (R.has(1) && p.mau === 'trang' && x !== d.thiep[k]) v.push({ so: 1, vi: `${p.ten} cài hoa trắng, là người nhà. Thiệp ghi “${d.thiep[k]}”, bạn lại nói “${x}”.` });
    if (R.has(5) && x === d.thiep[k]) {
      if (laThue(p, R)) v.push({ so: 5, vi: `${p.ten} cài hoa đỏ, là người được thuê, mà bạn nói đúng điều trong thiệp.` });
      else { const q = satBen(d.ban, p).find((y) => laThue(y, R)); if (q) v.push({ so: 5, vi: `${q.ten} cài hoa đỏ, ngồi sát bên ${p.ten}, nghe hết điều trong thiệp.` }); }
    }
    if (R.has(2) && d.daNoi[k] && x !== d.daNoi[k]) v.push({ so: 2, vi: `Trước đó bạn đã đáp “${d.daNoi[k]}”, giờ lại đáp “${x}”.` });
    if (R.has(11)) { const o = d.ban.find((q) => q.id !== p.id && q.khoe[k] === x); if (o) v.push({ so: 11, vi: `${o.ten} đã nhận “${x}” trước bạn.` }); }
    return v;
  },
  xet(d, l, hd, R) {
    const het = d.dap >= d.soCau;
    if (R.has(4)) {
      if (hd === 've') return het ? [] : [{ so: 4, vi: `Thiệp ghi ${d.soCau} câu, bạn mới đáp ${d.dap} mà đã đứng dậy về.` }];
      if (het) return [{ so: 4, vi: `Đã đáp đủ ${d.soCau} câu mà bạn vẫn còn ngồi lại.` }];
    } else if (hd === 've') return [];
    if (l.loai === 'ly') return may.xetLy(d, hd, R);
    const v = l.mon ? may.xetMon(d, l, phanAn(hd), R) : [];
    if (l.loai !== 'hoi') return v;
    if (l.mon && phanAn(hd) === 'an' && R.has(15)) {
      if (phanNoi(hd) !== 'im') v.push({ so: 15, vi: `Miệng còn món ${l.mon} mà bạn đã ${phanNoi(hd) === 'nguoc' ? 'hỏi ngược lại' : 'trả lời'}.` });
      return v;
    }
    return [...v, ...may.xetNoi(d, l, phanNoi(hd), R)];
  },

  apDung(d, l, hd) {
    d.gio = l.gio;
    d.luot++;
    d.keHoach.shift();
    d.tinBan = null;
    if (hd === 've') { d.ve = true; d.so.push('Đứng dậy ra về.'); return; }
    const an = l.mon && phanAn(hd);
    const noi = l.loai === 'hoi' ? phanNoi(hd) : null;
    if (l.mon) {
      if (l.nguoiNgat) d.nguoiTruoc = (d.nguoiTruoc || 0) + 1; else d.mon++;
      d.so.push(`Dọn món ${l.mon}${l.nguoiNgat ? ', nguội ngắt' : ''}. ${an === 'an' ? 'Đã gắp.' : 'Không động đũa.'}`);
    }
    if (l.loai === 'ly') { d.so.push(hd === 'nang' ? 'Nâng ly.' : 'Úp ly.'); return; }
    if (!noi) return;
    // Keep the plan honest: a question that came with a dish uses up its own entry, an unanswered one goes back.
    const dap = noi.startsWith('dap');
    if (l.kem) {
      const i = d.keHoach.slice(0, -1).indexOf(l.kem);
      if (i >= 0 && (l.kem !== 'dap' || dap)) d.keHoach.splice(i, 1);
      else if (dap && l.kem !== 'dap' && d.keHoach.slice(0, -1).includes('dap')) d.keHoach.splice(d.keHoach.indexOf('dap'), 1);
    } else if (l.kieu === 'dap' && !dap) d.keHoach.push('dap');
    const p = d.ban.find((q) => q.id === l.ai);
    if (l.goi) p.daGoi = true;
    if (!p.hoiRoi.includes(l.chuDe)) { p.hoiRoi.push(l.chuDe); p.loiHoi[l.chuDe] = l.cau; } // asked again: word for word
    const ten = T.chuDe[l.chuDe].ten;
    if (noi === 'nguoc') { p.nguoc = true; d.so.push(`${p.ten} hỏi: ${ten}? Bạn hỏi ngược lại.`); } else if (noi === 'im') d.so.push(`${p.ten} hỏi: ${ten}? Bạn im lặng.`);
    else { d.daNoi[l.chuDe] = noi.slice(4); d.dap++; d.so.push(`${p.ten} hỏi: ${ten}? Bạn đáp: ${noi.slice(4)}.`); }
    may.doiCho(d, p);
  },
  // Guests come and go: a used-up seat changes hands, sooner when nobody is left to answer.
  doiCho(d, p) {
    const it = d.dap < d.soCau && may.dapDuoc(d).length < 2;
    if (!it && !(d.dem >= 3 && d.rng.co(0.25))) return;
    let i = d.ban.findIndex((q) => q.id !== p.id && (q.nguoc || q.hoiRoi.length > 1 || (it && (dauLa(q, d.luat).length || laDen(q, d.luat)))));
    if (i < 0 && it) i = d.ban.findIndex((q) => q.id !== p.id);
    if (i < 0) return;
    const cu = d.ban[i];
    d.roi = [...(d.roi || []), cu.nv].slice(-9);
    d.ban.splice(i, 1);
    let tot = null;
    for (let n = 0; n < (it ? 14 : 1); n++) {
      const moi = may.taoNguoi(d, i);
      if (it && n > 6) { moi.khoe = {}; moi.chuyen = '“Ghế này còn trống phải không?”'; }
      d.ban.splice(i, 0, moi);
      const so = it ? may.dapDuoc(d).length : 0;
      d.ban.splice(i, 1);
      if (!tot || so > tot.so) tot = { moi, so };
      if (so >= 3) break;
    }
    d.ban.splice(i, 0, tot.moi);
    d.tinBan = `${cu.ten} đứng dậy đi đâu đó. ${tot.moi.ten} ngồi vào chỗ trống.`;
    d.so.push(d.tinBan);
  },

  xetNguoi: (d, l, p) => (laDen(p, d.luat) ? [[14, `${p.ten} mặc đồ đen.`]] : dauLa(p, d.luat, l.goi && l.ai === p.id)),
  moTa(d, l, hd) {
    if (hd === 've') return 'Đứng dậy ra về.';
    const mot = (x) => ({ an: 'Gắp một miếng', khong: 'Không động đũa', nang: 'Nâng ly', up: 'Úp ly xuống', nguoc: 'Hỏi ngược lại', im: 'Im lặng' }[x] || `Đáp: “${hoa(x.slice(4))}.”`);
    if (typeof hd === 'string') return mot(hd).replace(/([^”])$/, '$1.');
    const noi = mot(hd.noi);
    return `${mot(hd.an)}, rồi ${noi.charAt(0).toLowerCase()}${noi.slice(1)}`.replace(/([^”])$/, '$1.');
  },
  satBen, nuaBan,
  laNguoiNha, dauLa,
};
export default may;
