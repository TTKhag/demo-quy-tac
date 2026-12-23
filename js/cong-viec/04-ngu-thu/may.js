import T from './luat.js';
import { NGUOI_LON } from '../../du-lieu/nhan-vat.js';
import { chonCau } from '../../loi/cau-noi.js';

export const DS = ['khach', 'bep', 'tam', 'ngu', 'tre', 'kho'];
// Two rows of three rooms.
export const KE = { khach: ['bep', 'ngu'], bep: ['khach', 'tam', 'tre'], tam: ['bep', 'kho'], ngu: ['khach', 'tre'], tre: ['ngu', 'bep', 'kho'], kho: ['tre', 'tam'] };
const TEN = (r) => T.phong[r].ten;
const thuong = (r) => TEN(r).toLowerCase();
// Eight, not seven: with seven there was one lawful way to stand at the 5 o'clock chime that no last hour could mend.
export const SO_BUOC = 8;
const GIO_DAU = [2, 2, 1, 1, 24, 24, 23, 23, 23, 22]; // hour of the first chime (24 = midnight)
const gioTen = (h) => `${h % 24} giờ`;

/** Rooms where an old resident sits this hour. */
function coNguoiCu(l, R) {
  const m = new Map();
  if (l.ghe && R.has(2)) m.set(l.ghe, 'ghế quay mặt ra cửa');
  if (l.chan && R.has(5)) m.set(l.chan, (m.has(l.chan) ? `${m.get(l.chan)}, ` : '') + 'vết chân ướt chỉ đi vào');
  return m;
}

const dau = (d) => ({ o: d.o, den: { ...d.den }, cua: d.cua });
function buocToi(s, b) {
  if (b === 'den') return { ...s, den: { ...s.den, [s.o]: !s.den[s.o] } };
  if (b === 'cua') return { ...s, cua: !s.cua };
  return { ...s, o: b };
}
const duocCua = (o) => o === 'tre' || KE.tre.includes(o);

const may = {
  ...T, DS, KE, SO_BUOC, gioTen, buocToi, duocCua, dauGio: dau, coNguoiCu,
  batDau(d) {
    const { rng } = d;
    const h0 = GIO_DAU[d.dem - 1];
    d.gioChuong = [];
    for (let h = h0 >= 22 ? h0 : h0 + 24; h <= 30; h++) d.gioChuong.push(h);
    d.o = rng.chon(['khach', 'bep', 'kho']);
    d.truoc = d.o;
    d.den = Object.fromEntries(DS.map((r) => [r, false]));
    const cap = DS.flatMap((a) => DS.filter((b) => b > a && !KE[a].includes(b)).map((b) => [a, b]));
    rng.chon(cap.filter((c) => !c.includes(d.o))).forEach((r) => (d.den[r] = true));
    d.cua = true; // nursery door closed
    d.mat = {};
  },
  hetCa: (d) => d.luot >= d.gioChuong.length,
  mucSau: (n) => [[2, 4], [3, 5], [4, 7], [4, 8], [5, 9], [5, 10], [6, 11], [6, 11], [6, 12], [7, 12]][n - 1],
  soThu: 40,

  // i = how many proposals have failed already. After a hundred the hour comes without its extra troubles.
  deXuat(d, i = 0) {
    const { rng, luat } = d;
    const l = { loai: 'gio', chuong: d.gioChuong[d.luot], cuoi: d.luot === d.gioChuong.length - 1, nguoi: [], tieng: [], khoc: false, ghe: null, chan: null, matMoi: null, sam: false, go: 0 };
    const soTieng = +rng.can({ 0: 25, 1: 50, 2: 25 });
    l.tieng = rng.lay(DS.filter((r) => r !== d.o), soTieng);
    if (luat.has(10) && rng.co(0.35) && d.o !== 'tre') { l.khoc = true; l.tieng = l.tieng.filter((r) => r !== 'tre'); }
    if (luat.has(2) && rng.co(0.6)) l.ghe = rng.chon(DS);
    if (luat.has(5) && rng.co(0.5)) l.chan = rng.chon(DS);
    if (luat.has(8) && rng.co(0.3)) l.sam = true;
    if (luat.has(11) && rng.co(0.45)) l.go = rng.chon([2, 3]);
    if (luat.has(13) && Object.keys(d.mat).length < 2 && rng.co(0.4)) l.matMoi = rng.chon(DS.filter((r) => !d.mat[r]));
    if (i >= 100) Object.assign(l, { tieng: [], ghe: null, chan: null, go: 0, matMoi: null });
    l.mat = { ...d.mat };
    if (l.matMoi) l.mat[l.matMoi] = rng.chon(T.phong[l.matMoi].do);
    // What each room looks and sounds like. Odd details that no rule mentions are noise.
    l.ta = {};
    for (const r of DS) {
      const coTieng = l.tieng.includes(r);
      const nhieu = 0.12 + d.dem * 0.03;
      const mon = rng.chon(T.phong[r].do.filter((x) => x !== l.mat[r]));
      const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      l.ta[r] = [
        l.ghe === r ? T.ghe.dau[0] : rng.chon(rng.co(nhieu) ? T.ghe.nhieu : T.ghe.thuong),
        l.chan === r ? T.san.dau[0] : rng.chon(rng.co(nhieu) ? T.san.nhieu.slice(luat.has(5) ? 0 : 2) : T.san.thuong),
        l.mat[r] ? (l.matMoi === r ? T.doDac.mat : T.doDac.van).replace('{do}', l.mat[r]) : hoa(rng.chon(rng.co(nhieu) ? T.doDac.nhieu : T.doDac.thuong).replace('{do}', mon)),
        l.khoc && r === 'tre' ? T.khoc : coTieng ? chonCau(d, T.tieng) : rng.chon(T.im),
      ];
    }
    if (l.go) {
      const g = T.goCua[l.go];
      const nv = rng.chon(NGUOI_LON);
      l.nguoi = [{ ...nv, nv: nv.id, id: `cua-${d.luot}`, ten: 'Người ngoài cửa', giau: true, mo: g.ke, nhin: [], hoi: { ai: chonCau(d, g.ai), viec: chonCau(d, g.viec), biet: chonCau(d, g.biet) }, soi: {} }];
    }
    return l;
  },

  cam: (l, R) => new Set(R.has(4) ? [...l.tieng, ...(l.khoc ? ['tre'] : [])] : l.khoc && R.has(10) ? ['tre'] : []),

  // All end states reachable within the step limit. Rooms in `cam` cannot be entered.
  toiDuoc(d, cam) {
    const khoa = (s) => `${s.o}|${DS.map((r) => +s.den[r]).join('')}|${+s.cua}`;
    const s0 = dau(d);
    const kq = new Map([[khoa(s0), { s: s0, buoc: [] }]]);
    let lop = [kq.get(khoa(s0))];
    for (let i = 0; i < SO_BUOC && lop.length; i++) {
      const sau = [];
      for (const { s, buoc } of lop) {
        const nuoc = [...KE[s.o].filter((r) => !cam.has(r)), 'den', ...(d.luat.has(10) && duocCua(s.o) ? ['cua'] : [])];
        for (const b of nuoc) {
          const t = buocToi(s, b);
          const k = khoa(t);
          if (!kq.has(k)) { const x = { s: t, buoc: [...buoc, b] }; kq.set(k, x); sau.push(x); }
        }
      }
      lop = sau;
    }
    return kq;
  },

  // nhanh = stop at the first broken rule, without building the message (used by the solver).
  xetCuoi(d, l, s, R, nhanh = false, cu = coNguoiCu(l, R)) {
    const v = [];
    const p = (so, f) => { v.push(nhanh ? so : { so, vi: f() }); return nhanh; };
    const sang = DS.filter((r) => s.den[r]);
    const can = R.has(8) && l.sam ? 1 : 2;
    const mat = R.has(13) ? l.mat : {};
    if (R.has(1) && sang.length !== can && p(can === 1 ? 8 : 1, () => `Có ${sang.length} phòng sáng đèn${sang.length ? ` (${sang.map(thuong).join(', ')})` : ''}${can === 1 ? ', cộng thêm chớp ngoài trời là ' + (sang.length + 1) : ''}. Phải đúng hai.`)) return v;
    if (R.has(3) && s.den[s.o] && p(3, () => `Bạn đứng ở ${thuong(s.o)}, mà đèn phòng đó đang sáng.`)) return v;
    if (R.has(6) && s.o === d.truoc && p(6, () => `Hồi chuông trước bạn cũng đứng ở ${thuong(s.o)}.`)) return v;
    if (R.has(14) && l.cuoi && s.o !== 'ngu' && p(14, () => `Hồi chuông 6 giờ điểm khi bạn đang ở ${thuong(s.o)}.`)) return v;
    if (R.has(7)) for (const [r, vi] of cu) if (!s.den[r] && !mat[r] && p(7, () => `${TEN(r)} có người nhà cũ (${vi}) mà đèn lại tắt.`)) return v;
    if (R.has(9)) for (const a of sang) { const b = KE[a].find((x) => x > a && s.den[x]); if (b && p(9, () => `${TEN(a)} và ${thuong(b)} sát vách nhau mà cùng sáng.`)) return v; }
    if (R.has(10)) {
      if (l.khoc && s.cua && p(10, () => 'Có tiếng khóc trong phòng trẻ con mà cửa vẫn đóng.')) return v;
      if (!l.khoc && !s.cua && p(10, () => 'Cửa phòng trẻ con để mở, trong khi không có tiếng khóc.')) return v;
    }
    if (R.has(11)) {
      if (l.go === 2 && s.o !== 'khach' && p(11, () => `Có hai tiếng gõ cửa mà lúc chuông điểm bạn lại ở ${thuong(s.o)}.`)) return v;
      if (l.go === 3 && s.o === 'khach' && p(11, () => 'Có ba tiếng gõ cửa mà lúc chuông điểm bạn lại ở phòng khách.')) return v;
    }
    if (R.has(12)) for (const [r, vi] of cu) if ((s.o === r || KE[s.o].includes(r)) && p(12, () => `Bạn đứng ở ${thuong(s.o)}, ${s.o === r ? 'chung phòng' : 'sát vách'} với người nhà cũ ở ${thuong(r)} (${vi}).`)) return v;
    if (R.has(13)) for (const r of Object.keys(l.mat)) if (s.den[r] && p(13, () => `${TEN(r)} đã mất ${l.mat[r]} mà đèn lại sáng.`)) return v;
    return v;
  },
  // Standing in the bedroom one chime early makes the 6 o'clock chime unwinnable.
  tot(d, l, hd) {
    if (d.luot !== d.gioChuong.length - 2 || !d.luat.has(6)) return true;
    const o = hd.buoc.filter((b) => KE[b]).pop() || d.o;
    return o !== 'ngu';
  },

  xet(d, l, hd, R) {
    let s = dau(d);
    const v = [];
    const cam = may.cam(l, R);
    for (const b of hd.buoc) {
      s = buocToi(s, b);
      if (KE[b] && cam.has(b) && !v.length) v.push(b === 'tre' && l.khoc ? { so: 10, vi: 'Có tiếng khóc trong phòng trẻ con mà bạn bước vào đó.' } : { so: 4, vi: `${TEN(b)} đang có tiếng động mà bạn bước vào.` });
    }
    return [...v, ...may.xetCuoi(d, l, s, R)];
  },

  phanTich(d, l) {
    const bang = {};
    const F = (R) => {
      const cam = may.cam(l, R);
      const kc = [...cam].sort().join();
      const m = bang[kc] || (bang[kc] = may.toiDuoc(d, cam));
      const cu = coNguoiCu(l, R);
      const o = new Map();
      for (const [k, x] of m) if (!may.xetCuoi(d, l, x.s, R, true, cu).length) o.set(k, x);
      return o;
    };
    const goc = F(d.luat);
    const an = [...goc.values()].map((x) => ({ buoc: x.buoc })).filter((h) => may.tot(d, l, h)).sort((a, b) => a.buoc.length - b.buoc.length);
    if (!an.length) return null;
    const dinh = new Set();
    for (const r of d.luat) {
      const R = new Set(d.luat); R.delete(r);
      const m = F(R);
      if (m.size !== goc.size || [...m.keys()].some((k) => !goc.has(k))) dinh.add(r);
    }
    const tat = bang[''] || may.toiDuoc(d, new Set());
    return { an, dinh, tiLe: goc.size / tat.size };
  },
  giai: (d, l) => { const pt = may.phanTich(d, l); return pt && pt.an[0]; },
  lietKe: (d) => [...may.toiDuoc(d, new Set()).values()].map((x) => ({ buoc: x.buoc })),

  apDung(d, l, hd) {
    let s = dau(d);
    for (const b of hd.buoc) s = buocToi(s, b);
    d.o = s.o; d.truoc = s.o; d.den = s.den; d.cua = s.cua; d.mat = l.mat;
    d.luot++;
    d.so.push(`${gioTen(l.chuong)}: đứng ở ${thuong(s.o)}, sáng ${DS.filter((r) => s.den[r]).map(thuong).join(' và ') || 'không phòng nào'}.`);
  },
  moTa(d, l, hd) {
    let s = dau(d);
    const b = hd.buoc.map((x) => { const t = x === 'den' ? `${s.den[s.o] ? 'tắt' : 'bật'} đèn` : x === 'cua' ? `${s.cua ? 'mở' : 'đóng'} cửa phòng trẻ con` : `sang ${thuong(x)}`; s = buocToi(s, x); return t; });
    return b.length ? `Từ ${thuong(d.o)}: ${b.join(', ')}. Rồi đợi chuông.` : 'Đứng yên, đợi chuông.';
  },
  TEN,
};
export default may;
