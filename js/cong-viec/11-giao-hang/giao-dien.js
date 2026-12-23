// Job 11 screen. Camera: 'ban-do' = the alley map, 'nha' = the house where you stand, or whoever opened the door.
import { h } from '../../loi/dom.js';
import { canhMat, canhNen, loiNoi, hangHoi, nutLua, goiY } from '../../man-hinh/bo-phan.js';

const X = [60, 195, 330];
const Y = [54, 184, 314];
const MAP = { chu: 'Bản đồ', khoa: 'ban-do' };

function banDo(c) {
  const { d, l, hd } = c;
  const xy = (i) => [X[i % 3], Y[Math.floor(i / 3)]];
  const di = l.loai === 'duong';
  const canh = d.map.map((e) => {
    const [x1, y1] = xy(e.a); const [x2, y2] = xy(e.b);
    const ke = di && (e.a === d.nut || e.b === d.nut);
    const da = d.da >> e.i & 1;
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    const ngang = y1 === y2;
    return h('g', { class: `hem${e.den ? ' co-den' : ''}${ke ? ' ke' : ''}${da ? ' da-di' : ''}${hd && hd.di === e.i ? ' chon' : ''}`, 'data-hem': e.i, ...(ke ? { role: 'button', tabindex: '0', 'aria-label': `Hẻm ${e.i + 1}, ${e.den ? 'có đèn' : 'tối'}${e.cho ? `, có chó ${e.cho === 'sua' ? 'đang sủa' : 'không sủa'}` : ''}${da ? ', đã đi qua' : ''}`, onclick: () => c.dat({ di: e.i }), onkeydown: (x) => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); c.dat({ di: e.i }); } } } : {}) },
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
  return {
    canh: [
      h('div', { class: 'ban-do' }, h('svg', { viewBox: `0 0 390 ${d.cao === 2 ? 240 : 362}`, role: 'group', 'aria-label': 'Bản đồ hẻm' }, canh, nut)),
      h('p', { class: 'chu-giai' }, h('span', { class: 'mau-den' }, 'hẻm có đèn'), h('span', { class: 'mau-toi' }, 'hẻm tối'), h('span', { class: 'mau-do' }, 'tem đỏ'), h('span', { class: 'mau-thuong' }, 'đơn thường')),
    ],
    duoi: [
      l.tieng && goiY(l.tieng),
      h('p', { class: 'nhac' }, di ? `Bạn đang ở ${d.tenNut[d.nut]}. Bấm một con hẻm nối vào đây để đi tiếp.` : `Bạn đang đứng trước cửa nhà ở ${d.tenNut[d.nut]}.`),
      l.nha && nutLua([{ chu: `Quay sang nhà của ${l.nha.ten}`, khi: () => c.nhin('nha') }], { cot: 1 }),
      !di && nutLua([{ chu: 'Quay lại người mở cửa', khi: () => c.nhin(l.nguoi[0].id) }], { cot: 1 }),
    ],
  };
}

function nha(c) {
  const { d, l, hd } = c;
  const { nha: n } = l;
  return {
    gan: true, phia: (d.nut % 3) - 1,
    canh: canhNen(c, { nen: 'hem', mua: l.mua, ten: `Nhà của ${n.ten}`, phu: n.do ? 'đơn dán tem đỏ' : 'đơn thường', ta: n.nhin, lui: MAP }),
    duoi: [
      l.tieng && goiY(l.tieng),
      nutLua([['chuong', 'Ghé vào, bấm chuông'], ['cua', 'Để hàng trước cửa']].map(([k, chu]) => ({ chu, chon: !!hd && hd.cach === k, khi: () => c.dat({ ghe: n.i, cach: k }) }))),
      nutLua([{ chu: 'Đi tiếp, xem bản đồ', khi: () => c.nhin('ban-do') }], { cot: 1, lop: 'phu' }),
    ],
  };
}

function nguoi(c) {
  const { l, hd } = c;
  const p = l.nguoi[0];
  return {
    gan: true,
    canh: canhMat(c, p, { nen: 'hem', mua: l.mua, phu: `nhận đơn của ${l.don.ten}`, lui: MAP }),
    duoi: [h('p', { class: 'nhac nhan-hang' }, 'Bốn số cuối trên nhãn: ', h('b', null, l.don.ma4)), loiNoi(c, p), hangHoi(c, p),
      nutLua([['tay', 'Đưa tận tay'], ['dat', 'Đặt xuống đất, lùi lại']].map(([k, chu]) => ({ chu, chon: !!hd && hd.lam === k, khi: () => c.dat({ lam: k }) })))],
  };
}

export default {
  tan: 55,
  mua: (c) => c.l.mua,
  moiChon: () => null,
  vao(c) { c.ui.nhin = c.l.nguoi[0] ? c.l.nguoi[0].id : c.l.nha ? 'nha' : 'ban-do'; },
  tinh: (c) => [c.l.mua ? 'Trời mưa' : 'Trời không mưa', `Đã giao ${c.d.don.filter((o) => c.d.xong >> o.i & 1).length} trên ${c.d.don.length} đơn`],
  canh: (c) => (c.l.nguoi[0] && c.ui.nhin === c.l.nguoi[0].id ? nguoi(c) : c.ui.nhin === 'nha' && c.l.nha ? nha(c) : banDo(c)),
  cua: () => [{
    id: 'don', ten: 'Túi hàng', tieuDe: 'Các đơn trong túi', hinh: 'goi',
    than: ({ d }) => h('table', { class: 'bang' }, h('thead', null, h('tr', null, ['Của ai', 'Ở đâu', 'Mã đơn', ''].map((x) => h('th', null, x)))),
      h('tbody', null, d.don.map((o) => { const xong = d.xong >> o.i & 1; return h('tr', { class: xong ? 'xong' : '' }, h('td', null, o.ten), h('td', null, d.tenNut[o.nut]), h('td', null, o.ma), h('td', { class: o.do ? 'tem-do' : '' }, [o.do && 'tem đỏ', xong && 'đã giao'].filter(Boolean).join(', '))); }))),
  }],
  nut(c) {
    const { hd, l, d } = c;
    if (!hd) return { san: false, thieu: l.loai === 'nguoi' ? 'Đưa hàng thế nào?' : 'Đi đâu tiếp?' };
    if (hd.lam) return { san: true, chu: hd.lam === 'tay' ? 'đưa tận tay' : 'đặt xuống đất' };
    if (hd.di !== undefined) { const e = d.map[hd.di]; return { san: true, chu: `đi hẻm ${hd.di + 1} sang ${d.tenNut[e.a === d.nut ? e.b : e.a]}` }; }
    return { san: true, chu: hd.cach === 'chuong' ? 'bấm chuông' : 'để hàng lại' };
  },
};
