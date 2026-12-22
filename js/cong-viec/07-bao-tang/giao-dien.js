// Job 7 screen: three rooms and a storeroom. Every change is free until the round is confirmed.
import { h } from '../../loi/dom.js';
import { veTuong } from '../../ve/tuong.js';

const PHONG = ['A', 'B', 'C'];

export default {
  tan: 44,
  vao(c) { c.ui.phong = 'A'; c.ui.mo = false; },
  tinh: (c) => [`Vòng ${c.l.vong} trên ${c.d.tong}${c.l.cuoi ? ', vòng cuối' : ''}`],

  than(c) {
    const { l, hd, ui, cv } = c;
    const o = (ph) => l.tuong.filter((t) => hd.vt[t.id] === ph);
    const chuyen = (t, ph) => c.sua((x) => { x.vt[t.id] = ph; if (ph === 'kho') { x.khan[t.id] = false; x.quay[t.id] = false; } });
    const the = (t) => {
      const trongKho = hd.vt[t.id] === 'kho';
      const khan = hd.khan[t.id];
      const quay = hd.quay[t.id];
      return h('article', { class: `the-tuong${khan ? ' khan' : ''}${quay ? ' quay' : ''}` },
        h('div', { class: 'hinh-tuong', html: veTuong({ ...t, khan, quay }) }),
        h('div', { class: 'tin-tuong' }, h('h4', null, t.ten, t.tre && h('small', null, ' (tượng trẻ con)')),
          h('dl', null, [['Bảng tên', t.bang], ['Danh mục', cv.tuThe(t.goc)], ['Đang đứng', cv.tuThe(t.nay)], ['Mắt', t.mat], ['Sờ vào', t.so]].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b))))),
        h('div', { class: 'day' },
          !trongKho && h('button', { type: 'button', class: `lua${khan ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.khan[t.id] = !khan; }) }, khan ? 'Bỏ khăn ra' : 'Phủ khăn'),
          !trongKho && h('button', { type: 'button', class: `lua${quay ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.quay[t.id] = !quay; }) }, quay ? 'Quay ra lại' : 'Quay vào tường'),
          PHONG.filter((ph) => ph !== hd.vt[t.id]).map((ph) => h('button', { type: 'button', class: 'lua', disabled: trongKho && !ui.mo, onclick: () => chuyen(t, ph) }, trongKho ? `Đưa vào ${ph}` : `Sang ${ph}`)),
          !trongKho && ui.mo && h('button', { type: 'button', class: 'lua', onclick: () => chuyen(t, 'kho') }, t.vt === 'kho' ? 'Trả lại kho' : 'Cất vào kho')));
    };
    const tab = (ph) => {
      const ds = o(ph);
      const khan = ds.filter((t) => hd.khan[t.id]).length;
      const quay = ds.filter((t) => hd.quay[t.id]).length;
      return h('button', { type: 'button', class: `tab-phong${ui.phong === ph ? ' chon' : ''}${ph !== 'kho' && !hd.den[ph] ? ' toi' : ''}`, 'aria-pressed': ui.phong === ph ? 'true' : 'false', onclick: () => { ui.phong = ph; c.ve(); } },
        h('b', null, ph === 'kho' ? 'Kho' : `Phòng ${ph}`), h('span', null, `${ds.length} pho`), ph !== 'kho' && h('span', null, hd.den[ph] ? 'đèn sáng' : 'đèn tắt'), khan > 0 && h('span', null, `${khan} phủ khăn`), quay > 0 && h('span', null, `${quay} quay lưng`));
    };
    const ph = ui.phong;
    return [
      h('div', { class: 'cac-tab' }, [...PHONG, 'kho'].map(tab)),
      ph === 'kho'
        ? h('div', { class: 'dau-phong' }, h('p', null, ui.mo ? 'Kho đang mở. Lấy bao nhiêu tượng cũng được rồi đóng lại.' : `Kho đang khóa. Vòng này đã mở ${hd.moKho} lần.`),
          h('button', { type: 'button', class: 'lua', onclick: () => { ui.mo = !ui.mo; c.sua((x) => { if (ui.mo) x.moKho++; }); } }, ui.mo ? 'Đóng kho' : 'Mở kho'))
        : h('div', { class: 'dau-phong' }, h('p', null, `Phòng ${ph}, ${hd.den[ph] ? 'đèn đang sáng' : 'đèn đã tắt'}.`), h('button', { type: 'button', class: 'lua', onclick: () => c.sua((x) => { x.den[ph] = !x.den[ph]; }) }, hd.den[ph] ? 'Tắt đèn phòng này' : 'Bật đèn phòng này')),
      h('div', { class: `cac-tuong${ph !== 'kho' && !hd.den[ph] ? ' toi' : ''}` }, o(ph).map(the), !o(ph).length && h('p', null, 'Không còn pho nào.')),
    ];
  },
  nut: (c) => (c.ui.mo ? { san: false, thieu: 'Đóng kho trước đã' } : { san: true }),
};
