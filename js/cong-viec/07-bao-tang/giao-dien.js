// Job 7 screen. Camera: a room (A, B, C, kho) with its statues in a row, or one statue up close.
// Every change is free until the round is confirmed.
import { h } from '../../loi/dom.js';
import { nutLui, nutLua, hinh } from '../../man-hinh/bo-phan.js';
import { veTuong } from '../../ve/tuong.js';

const PHONG = ['A', 'B', 'C'];
const tenPhong = (ph) => (ph === 'kho' ? 'Kho' : `Phòng ${ph}`);
const trong = (c, ph) => c.l.tuong.filter((t) => c.hd.vt[t.id] === ph);
const chuyen = (c, t, ph) => c.sua((x) => { x.vt[t.id] = ph; if (ph === 'kho') { x.khan[t.id] = false; x.quay[t.id] = false; } });
const veT = (c, t) => veTuong({ ...t, khan: c.hd.khan[t.id], quay: c.hd.quay[t.id] });
const tin = (c, t) => [['Bảng tên', t.bang], ['Danh mục', c.cv.tuThe(t.goc)], ['Đang đứng', c.cv.tuThe(t.nay)], ['Mắt', t.mat], ['Sờ vào', t.so]];
const nutKho = (c) => ({ chu: c.ui.mo ? 'Đóng kho' : 'Mở kho', phu: c.ui.mo ? 'đang mở' : `vòng này đã mở ${c.hd.moKho} lần`, chon: c.ui.mo, khi: () => { c.ui.mo = !c.ui.mo; c.sua((x) => { if (c.ui.mo) x.moKho++; }); } });

function phong(c, ph) {
  const { hd, ui } = c;
  const ds = trong(c, ph);
  const toi = ph !== 'kho' && !hd.den[ph];
  const tab = (q) => {
    const m = trong(c, q);
    return h('button', { type: 'button', class: `tab-phong${q === ph ? ' chon' : ''}${q !== 'kho' && !hd.den[q] ? ' toi' : ''}`, 'data-phong': q, 'aria-pressed': q === ph ? 'true' : 'false', onclick: () => c.nhin(q) }, h('b', null, tenPhong(q)), h('span', null, `${m.length} pho${q === 'kho' ? '' : hd.den[q] ? ', sáng' : ', tối'}`));
  };
  return {
    gan: true, thu: ph === 'kho' ? 3 : PHONG.indexOf(ph),
    canh: h('div', { class: `phong-tuong${toi ? ' toi' : ''}` },
      h('div', { class: 'cac-tab' }, [...PHONG, 'kho'].map(tab)),
      h('div', { class: `be-tuong${ds.length === 4 ? ' bon' : ''}`, style: { '--cot': ds.length < 5 ? Math.max(3, ds.length) : ds.length < 7 ? 3 : 4 } }, ds.map((t) => h('button', { type: 'button', class: 'o-tuong', 'data-tuong': t.id, onclick: () => c.nhin(`t:${t.id}`) }, h('span', { class: 'hinh-tuong', html: veT(c, t) }), h('b', null, t.ten), h('span', null, [t.tre && 'trẻ con', hd.khan[t.id] && 'phủ khăn', hd.quay[t.id] && 'quay vào tường'].filter(Boolean).join(', ')))), !ds.length && h('p', { class: 'mo' }, 'Không còn pho nào.'))),
    duoi: [
      h('p', { class: 'nhac' }, ph === 'kho' ? (ui.mo ? 'Kho đang mở. Lấy ra, cất vào xong thì đóng lại.' : 'Kho đang khóa.') : 'Bấm vào một pho để nhìn gần, phủ khăn, quay hay dời đi.'),
      nutLua([ph === 'kho' ? nutKho(c) : { chu: hd.den[ph] ? 'Tắt đèn phòng này' : 'Bật đèn phòng này', khi: () => c.sua((x) => { x.den[ph] = !x.den[ph]; }), lop: 'nut-den' }], { cot: 1 }),
    ],
  };
}

function motPho(c, t) {
  const { hd, ui } = c;
  const ph = hd.vt[t.id];
  const ds = trong(c, ph);
  const k = ds.indexOf(t);
  const trongKho = ph === 'kho';
  const khan = hd.khan[t.id];
  const quay = hd.quay[t.id];
  const ben = (x, phia) => x && h('button', { type: 'button', class: `ke-ben ${phia}`, 'aria-label': `Quay sang ${x.ten}`, onclick: () => c.nhin(`t:${x.id}`) }, h('span', { class: 'ke-ten' }, phia === 'trai' && hinh('lui'), h('span', null, x.ten), phia === 'phai' && hinh('toi')));
  return {
    gan: true, thu: k, phia: k < 2 ? -1 : 1,
    canh: h('div', { class: `canh-tuong${!trongKho && !hd.den[ph] ? ' toi' : ''}` },
      h('div', { class: 'khung-mat' }, ben(ds[k - 1], 'trai'), ben(ds[k + 1], 'phai'), h('div', { class: 'dung-day hinh-tuong', html: veT(c, t) })),
      h('div', { class: 'goc-tren' }, nutLui(c, { chu: tenPhong(ph), khoa: ph })),
      h('div', { class: 'loi-ta' }, h('h2', null, t.ten, t.tre && h('small', null, 'tượng trẻ con')), h('dl', { class: 'tin-tuong' }, tin(c, t).map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b)))))),
    duoi: [
      !trongKho && nutLua([
        { chu: khan ? 'Bỏ khăn ra' : 'Phủ khăn', chon: khan, khi: () => c.sua((x) => { x.khan[t.id] = !khan; }) },
        { chu: quay ? 'Quay ra lại' : 'Quay vào tường', chon: quay, khi: () => c.sua((x) => { x.quay[t.id] = !quay; }) },
      ]),
      nutLua([
        ...PHONG.filter((q) => q !== ph).map((q) => ({ chu: `Sang ${tenPhong(q).toLowerCase().replace(/ (.)$/, (m, x) => ` ${x.toUpperCase()}`)}`, tat: trongKho && !ui.mo, khi: () => chuyen(c, t, q) })),
        !trongKho && { chu: t.vt === 'kho' ? 'Trả lại kho' : 'Cất vào kho', tat: !ui.mo, khi: () => chuyen(c, t, 'kho') },
      ], { cot: 3 }),
      nutLua([nutKho(c)], { cot: 1, lop: 'phu' }),
    ],
  };
}

export default {
  tan: 44,
  vao(c) { c.ui.nhin = 'A'; c.ui.so = 'A'; c.ui.mo = false; },
  tinh: (c) => [`Vòng ${c.l.vong} trên ${c.d.tong}${c.l.cuoi ? ', vòng cuối' : ''}`, c.ui.mo && 'Kho đang mở'],
  canh(c) {
    const t = c.ui.nhin.startsWith('t:') && c.l.tuong.find((x) => x.id === c.ui.nhin.slice(2));
    return t ? motPho(c, t) : phong(c, c.ui.nhin);
  },
  cua: (c) => [{
    id: 'danh-muc', ten: 'Danh mục', tieuDe: 'Sổ danh mục', hinh: 'tuong',
    than: ({ ui, hd }) => {
      // Five statues to a page, so a page never scrolls: a full storeroom takes several.
      const trang = [...PHONG, 'kho'].flatMap((q) => { const m = trong(c, q); const n = Math.max(1, Math.ceil(m.length / 5)); return Array.from({ length: n }, (_, i) => ({ khoa: `${q}${i || ''}`, ten: q !== 'kho' ? q : n > 1 ? `Kho ${i + 1}` : 'Kho', ds: m.slice(Math.round(i * m.length / n), Math.round((i + 1) * m.length / n)) })); });
      const nay = trang.find((x) => x.khoa === ui.so) || trang[0];
      return [
        h('div', { class: 'chon-mat', role: 'group' }, trang.map((x) => h('button', { type: 'button', class: x === nay ? 'chon' : '', 'aria-pressed': x === nay ? 'true' : 'false', 'aria-label': x.ten.startsWith('Kho') ? x.ten : `Phòng ${x.ten}`, onclick: () => { ui.so = x.khoa; c.ve(); } }, x.ten))),
        h('div', { class: 'so-tuong' }, nay.ds.map((t) => h('section', null, h('p', null, h('b', null, t.ten), h('small', null, [t.tre && ' trẻ con', hd.khan[t.id] && ' phủ khăn', hd.quay[t.id] && ' quay vào tường'].filter(Boolean).join(',')), h('i', null, '  Bảng tên: '), t.bang), h('p', null, h('i', null, 'Mắt: '), `${t.mat} `, h('i', null, 'Sờ vào: '), t.so), h('p', null, h('i', null, 'Danh mục: '), c.cv.tuThe(t.goc)), h('p', null, h('i', null, 'Đang đứng: '), c.cv.tuThe(t.nay))))),
      ];
    },
  }],
  nut: (c) => (c.ui.mo ? { san: false, thieu: 'Đóng kho trước đã' } : { san: true }),
};
