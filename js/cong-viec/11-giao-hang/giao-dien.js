// Job 11 screen: the alley map. Tap an alley next to you, or the house you are standing at.
import { h } from '../../loi/dom.js';
import { gioChu, HAI_GIO } from '../../loi/thoi-gian.js';
import { theNguoi, goiY } from '../../man-hinh/bo-phan.js';

const X = [60, 195, 330];
const Y = [54, 184, 314];

export default {
  tan: 55,
  mua: (c) => c.l.mua,
  moiChon: () => null,
  tinh: (c) => [c.l.mua ? 'Trời mưa' : 'Trời không mưa', `Đã giao ${c.d.don.filter((o) => c.d.xong >> o.i & 1).length} trên ${c.d.don.length} đơn`],

  than(c) {
    const { d, l, hd } = c;
    const xy = (i) => [X[i % 3], Y[Math.floor(i / 3)]];
    const di = l.loai === 'duong';
    const canh = d.map.map((e) => {
      const [x1, y1] = xy(e.a); const [x2, y2] = xy(e.b);
      const ke = di && (e.a === d.nut || e.b === d.nut);
      const da = d.da >> e.i & 1;
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
      const ngang = y1 === y2;
      return h('g', { class: `hem${e.den ? ' co-den' : ''}${ke ? ' ke' : ''}${da ? ' da-di' : ''}${hd && hd.di === e.i ? ' chon' : ''}`, ...(ke ? { role: 'button', tabindex: '0', 'aria-label': `Hẻm ${e.i + 1}, ${e.den ? 'có đèn' : 'tối'}${e.cho ? `, có chó ${e.cho === 'sua' ? 'đang sủa' : 'không sủa'}` : ''}${da ? ', đã đi qua' : ''}`, onclick: () => c.dat({ di: e.i }), onkeydown: (x) => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); c.dat({ di: e.i }); } } } : {}) },
        h('line', { x1, y1, x2, y2, class: 'cham' }), h('line', { x1, y1, x2, y2, class: 'duong-hem' }),
        e.den && [0.3, 0.7].map((k) => h('circle', { cx: x1 + (x2 - x1) * k, cy: y1 + (y2 - y1) * k, r: 3.4, class: 'bong-den' })),
        h('g', { transform: `translate(${mx},${my})` }, h('circle', { r: 11, class: 'nen-so' }), h('text', { class: 'so-hem', y: 4.5, 'text-anchor': 'middle' }, e.i + 1)),
        e.cho && h('text', { class: `cho-${e.cho}`, x: mx + (ngang ? 0 : mx > 300 ? -16 : 16), y: my + (ngang ? -17 : mx > 300 && da ? -12 : 4), 'text-anchor': ngang ? 'middle' : mx > 300 ? 'end' : 'start' }, e.cho === 'sua' ? 'chó sủa' : 'chó im'),
        da && h('text', { class: 'da-qua', x: mx + (ngang ? 0 : -16), y: my + (ngang ? 24 : 4), 'text-anchor': ngang ? 'middle' : 'end' }, 'đã đi'));
    });
    const nut = d.tenNut.map((ten, i) => {
      const [x, y] = xy(i);
      const o = d.don.find((k) => k.nut === i);
      const xong = o && (d.xong >> o.i & 1);
      return h('g', { class: `nut-do${i === d.nut ? ' o-day' : ''}` }, h('circle', { cx: x, cy: y, r: 15, class: 'nga' }), o && h('rect', { x: x - 7, y: y - 7, width: 14, height: 14, class: `goi${o.do ? ' do' : ''}${xong ? ' xong' : ''}` }), i === d.nut && h('circle', { cx: x, cy: y, r: 20, class: 'vong-ban' }), h('text', { x, y: y + (i >= d.tenNut.length - 3 ? 35 : -22), 'text-anchor': 'middle' }, ten));
    });
    const nha = l.nha;
    const p = l.nguoi[0];
    return [
      l.tieng && goiY(l.tieng),
      h('div', { class: 'ban-do' }, h('svg', { viewBox: `0 0 390 ${d.cao === 2 ? 240 : 370}`, role: 'group', 'aria-label': 'Bản đồ hẻm' }, canh, nut)),
      h('p', { class: 'chu-giai' }, h('span', { class: 'mau-den' }, 'hẻm có đèn'), h('span', { class: 'mau-toi' }, 'hẻm tối'), h('span', { class: 'mau-do' }, 'đơn tem đỏ'), h('span', { class: 'mau-thuong' }, 'đơn thường')),
      p && theNguoi(c, p, { phu: `Nhận đơn của ${l.don.ten}. Bốn số cuối trên nhãn: ${l.don.ma4}.`, duoi: h('div', { class: 'quyet' }, [['tay', 'Đưa tận tay'], ['dat', 'Đặt xuống đất rồi lùi lại']].map(([k, chu]) => h('button', { type: 'button', class: `lua to${hd && hd.lam === k ? ' chon' : ''}`, onclick: () => c.dat({ lam: k }) }, chu))) }),
      nha && h('section', { class: 'nha-o-day' }, h('h3', null, `Nhà ở ${d.tenNut[d.nut]}`), h('p', null, nha.nhin), h('p', { class: 'mo-ta-nho' }, `Đơn của ${nha.ten}${nha.do ? ', dán tem đỏ' : ''}.`), h('div', { class: 'quyet' }, [['chuong', 'Ghé vào, bấm chuông'], ['cua', 'Ghé vào, để hàng trước cửa']].map(([k, chu]) => h('button', { type: 'button', class: `lua to${hd && hd.cach === k ? ' chon' : ''}`, onclick: () => c.dat({ ghe: nha.i, cach: k }) }, chu)))),
      di && !nha && h('p', { class: 'mo-ta-nho' }, `Bạn đang ở ${d.tenNut[d.nut]}. Bấm một con hẻm nối vào đây để đi tiếp.`),
      h('section', { class: 'cac-don' }, h('h3', null, 'Các đơn trong túi'), h('ul', null, d.don.map((o) => h('li', { class: d.xong >> o.i & 1 ? 'xong' : '' }, h('b', null, o.ten), ` ở ${d.tenNut[o.nut]}, mã ${o.ma}`, o.do && h('em', null, ' tem đỏ'), d.xong >> o.i & 1 ? ' đã giao' : '')))),
      c.luat(7) && h('p', { class: 'mo-ta-nho' }, `Bây giờ là ${gioChu(l.gio)}${l.gio > HAI_GIO ? ', đã qua 2 giờ' : ''}.`),
    ];
  },
  nut(c) {
    const { hd, l, d } = c;
    if (!hd) return { san: false, thieu: l.loai === 'nguoi' ? 'Đưa hàng thế nào?' : 'Đi đâu tiếp?' };
    if (hd.lam) return { san: true, chu: hd.lam === 'tay' ? 'đưa tận tay' : 'đặt xuống đất' };
    if (hd.di !== undefined) { const e = d.map[hd.di]; return { san: true, chu: `đi hẻm ${hd.di + 1} sang ${d.tenNut[e.a === d.nut ? e.b : e.a]}` }; }
    return { san: true, chu: hd.cach === 'chuong' ? 'bấm chuông' : 'để hàng lại' };
  },
};
