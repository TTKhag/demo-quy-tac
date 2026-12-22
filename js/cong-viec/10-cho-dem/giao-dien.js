// Job 10 screen: the stall. You see what will be left on it, counting is up to you.
import { h } from '../../loi/dom.js';
import { theNguoi, chonMot, goiY } from '../../man-hinh/bo-phan.js';

const LOAI = ['den', 'nen', 'guong', 'luoc'];
const HINH = {
  den: '<path d="M8,30h14v5H8ZM11,30V22h8v8ZM10,22C6,14 10,8 15,4C20,8 24,14 20,22Z" fill="currentColor"/>',
  nen: '<path d="M10,36V16h10V36ZM15,14C11,10 14,6 15,3C17,6 19,10 15,14Z" fill="currentColor"/>',
  guong: '<ellipse cx="15" cy="13" rx="9" ry="11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15,24V37" stroke="currentColor" stroke-width="4"/><path d="M11,15L18,7" stroke="currentColor" stroke-width="2"/>',
  luoc: '<path d="M4,10H26V17H4Z" fill="currentColor"/><path d="M6,17V32M10,17V32M14,17V32M18,17V32M22,17V32" stroke="currentColor" stroke-width="2.4"/>',
  do: '<path d="M5,14L15,8L25,14V30L15,36L5,30Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M5,14L15,20L25,14M15,20V36" stroke="currentColor" stroke-width="2" fill="none"/>',
};
const hinh = (k, lop = '') => h('span', { class: `mon mon-${k} ${lop}`, html: `<svg viewBox="0 0 30 40" aria-hidden="true">${HINH[k]}</svg>` });

function sapSau(c) {
  const { d, l, hd } = c;
  const s = Object.fromEntries(LOAI.map((k) => [k, d.sap[k] - (hd.ban ? l.mua[k] || 0 : 0) - (hd.ban && hd.tang === k ? 1 : 0) + (hd.chinh && hd.chinh.k === k ? hd.chinh.n : 0)]));
  return { s, do: [...d.do, ...(hd.ban && hd.nhan === 'do' && hd.de === 'sap' ? [l.do] : [])] };
}

export default {
  tan: 62,
  mua: (c) => c.l.uot && c.d.luot % 3 === 0,
  sauDien() {},
  tinh: (c) => [c.l.uot ? 'Nền chợ ướt' : 'Nền chợ khô', `Khách ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { d, l, hd, cv } = c;
    const p = l.nguoi[0];
    const { s, do: doi } = sapSau(c);
    const chinh = hd.chinh ? `${hd.chinh.k}${hd.chinh.n}` : 'khong';
    const day = (k) => h('div', { class: 'ngan' }, h('div', { class: 'mon-day' }, Array.from({ length: Math.max(0, s[k]) }, (_, i) => hinh(k, k === 'den' && i < hd.chay ? 'chay' : ''))), h('span', { class: 'ten-ngan' }, cv.mon[k]), h('small', null, `thúng còn ${d.thung[k] - (hd.chinh && hd.chinh.k === k ? hd.chinh.n : 0)}`));
    return [
      l.tieng && goiY(l.tieng),
      h('div', { class: 'sap' }, h('p', { class: 'nhan' }, hd.ban === null ? 'Trên sạp lúc này' : 'Trên sạp lúc khách quay đi'), h('div', { class: 'cac-ngan' }, LOAI.map(day)),
        doi.length > 0 && h('div', { class: 'do-doi' }, doi.map((x) => h('span', null, hinh('do'), x))),
        d.hop.length > 0 && h('p', { class: 'mo-ta-nho' }, `Trong hộp: ${d.hop.join(', ')}.`)),
      theNguoi(c, p, {
        duoi: h('div', { class: 'quay-ban' },
          h('div', { class: 'quyet' }, h('button', { type: 'button', class: `lua to${hd.ban === true ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.ban = true; x.nhan = !l.do ? 'tien' : !l.tien ? 'do' : null; }) }, `Bán ${cv.donMua(l.mua)}`), h('button', { type: 'button', class: `lua to${hd.ban === false ? ' chon' : ''}`, onclick: () => c.sua((x) => { Object.assign(x, { ban: false, nhan: null, de: null, tang: null }); }) }, 'Không bán')),
          hd.ban && chonMot('Nhận', [l.tien && { id: 'tien', chu: 'Tiền' }, l.do && { id: 'do', chu: l.do }], hd.nhan, (k) => c.sua((x) => { x.nhan = k; if (k === 'tien') x.de = null; })),
          hd.ban && hd.nhan === 'do' && chonMot(`Để ${l.do}`, [{ id: 'sap', chu: 'Bày lên sạp' }, { id: 'hop', chu: 'Cất vào hộp' }], hd.de, (k) => c.sua((x) => { x.de = k; })),
          hd.ban && chonMot('Tặng thêm', [{ id: null, chu: 'Không tặng' }, ...LOAI.map((k) => ({ id: k, chu: cv.mon[k] }))], hd.tang, (k) => c.sua((x) => { x.tang = k; })),
          h('div', { class: 'chon-mot sua-sap' }, h('span', { class: 'nhan' }, 'Sửa sạp'), h('div', { class: 'day' }, h('button', { type: 'button', class: `lua${chinh === 'khong' ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.chinh = null; }) }, 'Để yên'),
            LOAI.map((k) => h('span', { class: 'cum' }, h('span', null, cv.mon[k]), [[-1, 'cất 1'], [1, 'bày 1'], [2, 'bày 2']].map(([n, chu]) => h('button', { type: 'button', class: `lua nho${chinh === `${k}${n}` ? ' chon' : ''}`, disabled: n < 0 ? d.sap[k] < 1 : d.thung[k] < n, onclick: () => c.sua((x) => { x.chinh = { k, n }; }) }, chu)))))),
          l.coThap && chonMot('Đèn đang cháy', [{ id: 0, chu: 'Tắt hết' }, { id: 1, chu: 'Một ngọn' }, { id: 2, chu: 'Hai ngọn' }], hd.chay, (k) => c.sua((x) => { x.chay = k; }))),
      }),
    ];
  },
  nut(c) {
    const { d, l, hd, cv } = c;
    if (hd.ban === null) return { san: false, thieu: 'Bán hay không bán?' };
    if (hd.ban && !hd.nhan) return { san: false, thieu: 'Nhận tiền hay nhận đồ?' };
    if (hd.ban && hd.nhan === 'do' && !hd.de) return { san: false, thieu: `Để ${l.do} ở đâu?` };
    if (!cv.lamDuoc(d, l, hd)) return { san: false, thieu: 'Trên sạp không đủ món để đưa' };
    return { san: true };
  },
};
