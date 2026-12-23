// Job 10 screen. Camera: 'khach' = the customer, 'sap' = your own stall, as it will be when they walk away.
import { h, hoa } from '../../loi/dom.js';
import { canhMat, loiNoi, hangHoi, nutLui, nutLua, goiY } from '../../man-hinh/bo-phan.js';
import { dongCua } from '../../man-hinh/cua-so.js';

const LOAI = ['den', 'nen', 'guong', 'luoc'];
const HINH = {
  den: '<path d="M8,30h14v5H8ZM11,30V22h8v8ZM10,22C6,14 10,8 15,4C20,8 24,14 20,22Z" fill="currentColor"/>',
  nen: '<path d="M10,36V16h10V36ZM15,14C11,10 14,6 15,3C17,6 19,10 15,14Z" fill="currentColor"/>',
  guong: '<ellipse cx="15" cy="13" rx="9" ry="11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15,24V37" stroke="currentColor" stroke-width="4"/><path d="M11,15L18,7" stroke="currentColor" stroke-width="2"/>',
  luoc: '<path d="M4,10H26V17H4Z" fill="currentColor"/><path d="M6,17V32M10,17V32M14,17V32M18,17V32M22,17V32" stroke="currentColor" stroke-width="2.4"/>',
  do: '<path d="M5,14L15,8L25,14V30L15,36L5,30Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M5,14L15,20L25,14M15,20V36" stroke="currentColor" stroke-width="2" fill="none"/>',
};
const hinh = (k, lop = '') => h('span', { class: `mon mon-${k} ${lop}`, html: `<svg viewBox="0 0 30 40" aria-hidden="true">${HINH[k]}</svg>` });
const NGON = ['Tắt hết đèn', 'Để cháy một ngọn', 'Để cháy hai ngọn'];
const chinhChu = (x, cv) => (!x ? 'Sạp để yên' : x.n < 0 ? `Cất bớt 1 ${cv.mon[x.k].toLowerCase()}` : `Bày thêm ${x.n} ${cv.mon[x.k].toLowerCase()}`);

function sapSau(c) {
  const { d, l, hd } = c;
  const s = Object.fromEntries(LOAI.map((k) => [k, d.sap[k] - (hd.ban ? l.mua[k] || 0 : 0) - (hd.ban && hd.tang === k ? 1 : 0) + (hd.chinh && hd.chinh.k === k ? hd.chinh.n : 0)]));
  return { s, do: [...d.do, ...(hd.ban && hd.nhan === 'do' && hd.de === 'sap' ? [l.do] : [])] };
}
const ban = (c, co) => c.sua((x) => { if (co) { if (x.ban !== true) { x.ban = true; x.nhan = !c.l.do ? 'tien' : !c.l.tien ? 'do' : null; } } else Object.assign(x, { ban: false, nhan: null, de: null, tang: null }); }, 'sap');

function khach(c) {
  const { l, hd, cv } = c;
  const p = l.nguoi[0];
  return {
    gan: true,
    canh: canhMat(c, p, { nen: 'cho', mua: c.l.uot && c.d.luot % 3 === 0, lui: { chu: 'Sạp hàng', khoa: 'sap' } }),
    duoi: [l.tieng && goiY(l.tieng), loiNoi(c, p), hangHoi(c, p),
      nutLua([{ chu: `Bán ${cv.donMua(l.mua)}`, chon: hd.ban === true, khi: () => ban(c, true) }, { chu: 'Không bán', chon: hd.ban === false, khi: () => ban(c, false) }])],
  };
}

function sap(c) {
  const { d, l, hd, cv } = c;
  const { s, do: doi } = sapSau(c);
  const day = (k) => h('div', { class: 'ngan' }, h('div', { class: 'mon-day' }, Array.from({ length: Math.max(0, s[k]) }, (_, i) => hinh(k, k === 'den' && i < hd.chay ? 'chay' : ''))), h('b', null, hoa(cv.mon[k])), h('small', null, `thúng còn ${d.thung[k] - (hd.chinh && hd.chinh.k === k ? hd.chinh.n : 0)}`));
  return {
    canh: [
      h('div', { class: 'dau-sap' }, nutLui(c, { chu: l.nguoi[0].ten, khoa: 'khach' }), h('span', { class: 'nhac' }, hd.ban === null ? 'Trên sạp lúc này' : 'Sạp lúc khách quay đi')),
      h('div', { class: 'sap' }, h('div', { class: 'cac-ngan' }, LOAI.map(day)),
        doi.length > 0 && h('div', { class: 'do-doi' }, doi.map((x) => h('span', null, hinh('do'), x))),
        h('p', { class: 'hop' }, d.hop.length ? `Trong hộp: ${d.hop.join(', ')}.` : 'Hộp dưới gầm sạp đang trống.')),
    ],
    duoi: [
      nutLua([{ chu: `Bán ${cv.donMua(l.mua)}`, chon: hd.ban === true, khi: () => ban(c, true) }, { chu: 'Không bán', chon: hd.ban === false, khi: () => ban(c, false) }]),
      nutLua([
        hd.ban && { chu: hd.nhan ? (hd.nhan === 'tien' ? 'Nhận tiền' : `Nhận ${l.do}`) : 'Nhận gì?', phu: l.tien && l.do ? 'bấm để đổi' : null, lop: `nut-nhan${hd.nhan ? '' : ' hoi'}`, tat: !(l.tien && l.do), khi: () => c.sua((x) => { x.nhan = x.nhan === 'tien' ? 'do' : 'tien'; if (x.nhan === 'tien') x.de = null; }) },
        hd.ban && hd.nhan === 'do' && { chu: hd.de ? (hd.de === 'sap' ? 'Bày nó lên sạp' : 'Cất nó vào hộp') : `Để ${l.do} ở đâu?`, phu: 'bấm để đổi', lop: `de${hd.de ? '' : ' hoi'}`, khi: () => c.sua((x) => { x.de = x.de === 'sap' ? 'hop' : 'sap'; }) },
        hd.ban && { chu: hd.tang ? `Tặng thêm 1 ${cv.mon[hd.tang].toLowerCase()}` : 'Không tặng gì', phu: 'bấm để chọn', lop: 'tang', khi: () => c.moCua('tang') },
        { chu: chinhChu(hd.chinh, cv), phu: 'bấm để sửa sạp', lop: 'chinh', khi: () => c.moCua('chinh') },
        l.coThap && { chu: NGON[hd.chay], phu: 'bấm để đổi', lop: 'chay', khi: () => c.sua((x) => { x.chay = (x.chay + 1) % 3; }) },
      ]),
    ],
  };
}
// Windows opened from the stall, not from the dock.
const chonXong = (c, f) => { dongCua(); c.sua(f); };

export default {
  tan: 62,
  mua: (c) => c.l.uot && c.d.luot % 3 === 0,
  vao(c) { c.ui.nhin = 'khach'; },
  tinh: (c) => [c.l.uot ? 'Nền chợ ướt' : 'Nền chợ khô', `Khách ${c.d.luot + 1} trên ${c.d.tong}`],
  canh: (c) => (c.ui.nhin === 'sap' ? sap(c) : khach(c)),
  cuaPhu: (c) => [{
    id: 'tang', ten: 'Tặng thêm một món',
    than: ({ hd, cv }) => nutLua([{ chu: 'Không tặng gì', chon: !hd.tang, khi: () => chonXong(c, (x) => { x.tang = null; }) }, ...LOAI.map((k) => ({ chu: hoa(cv.mon[k]), chon: hd.tang === k, khi: () => chonXong(c, (x) => { x.tang = k; }) }))]),
  }, {
    id: 'chinh', ten: 'Sửa sạp một lần',
    than: ({ d, hd, cv }) => [
      nutLua([{ chu: 'Để yên, không sửa', chon: !hd.chinh, khi: () => chonXong(c, (x) => { x.chinh = null; }) }], { cot: 1 }),
      h('div', { class: 'bang-chinh' }, LOAI.map((k) => h('div', null, h('span', null, hoa(cv.mon[k]), h('small', null, `thúng còn ${d.thung[k]}`)), [[-1, 'Cất 1'], [1, 'Bày 1'], [2, 'Bày 2']].map(([n, chu]) => h('button', { type: 'button', class: `lua${hd.chinh && hd.chinh.k === k && hd.chinh.n === n ? ' chon' : ''}`, disabled: n < 0 ? d.sap[k] < 1 : d.thung[k] < n, onclick: () => chonXong(c, (x) => { x.chinh = { k, n }; }) }, chu))))),
    ],
  }],
  nut(c) {
    const { d, l, hd, cv } = c;
    if (hd.ban === null) return { san: false, thieu: 'Bán hay không bán?' };
    if (hd.ban && !hd.nhan) return { san: false, thieu: 'Nhận tiền hay nhận đồ?' };
    if (hd.ban && hd.nhan === 'do' && !hd.de) return { san: false, thieu: `Để ${l.do} ở đâu?` };
    if (!cv.lamDuoc(d, l, hd)) return { san: false, thieu: 'Trên sạp không đủ món để đưa' };
    return { san: true };
  },
};
