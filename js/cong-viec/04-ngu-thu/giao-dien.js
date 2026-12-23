// Job 4 screen. Camera: 'nha' = floor plan with the steps you plan before the chime, or the front door when somebody knocks.
import { h } from '../../loi/dom.js';
import { canhMat, loiNoi, hangHoi, nutLua, goiY } from '../../man-hinh/bo-phan.js';

const sauBuoc = (c) => c.hd.buoc.reduce((s, b) => c.cv.buocToi(s, b), c.cv.dauGio(c.d));

function cuaChinh(c) {
  const p = c.l.nguoi[0];
  return {
    gan: true,
    canh: canhMat(c, p, { nen: 'cua-nha', khongDau: true, ten: 'Trước cửa chính', lui: { chu: 'Vào nhà', khoa: 'nha' } }),
    duoi: [loiNoi(c, p), hangHoi(c, p), nutLua([{ chu: 'Quay vào nhà', khi: () => c.nhin('nha') }], { cot: 1 })],
  };
}

function soDo(c) {
  const { d, l, hd, cv } = c;
  const s = sauBuoc(c);
  const con = cv.SO_BUOC - hd.buoc.length;
  const them = (b) => c.sua((x) => { if (x.buoc.length < cv.SO_BUOC) x.buoc.push(b); });
  let t = cv.dauGio(d);
  const loi = hd.buoc.map((b) => { const chu = b === 'den' ? `${t.den[t.o] ? 'tắt' : 'bật'} đèn` : b === 'cua' ? `${t.cua ? 'mở' : 'đóng'} cửa` : cv.phong[b].ten.toLowerCase(); t = cv.buocToi(t, b); return h('li', { class: b === 'den' || b === 'cua' ? 'lam' : '' }, chu); });
  const o = (r) => {
    const ke = cv.KE[s.o].includes(r);
    return h('button', { type: 'button', class: `phong-nha${s.den[r] ? ' sang' : ''}${s.o === r ? ' o-day' : ''}${ke && con ? ' ke' : ''}`, 'data-phong': r, disabled: !ke || con === 0, onclick: () => them(r), 'aria-label': `${cv.phong[r].ten}, ${s.den[r] ? 'đang sáng' : 'đang tối'}${s.o === r ? ', bạn ở đây' : ''}` },
      h('b', null, cv.phong[r].ten), h('span', null, s.den[r] ? 'đèn sáng' : 'tối'), r === 'tre' && c.luat(10) && h('span', { class: 'cua-tre' }, s.cua ? 'cửa đóng' : 'cửa mở'), s.o === r && h('span', { class: 'ban-day' }, 'bạn'));
  };
  const truoc = cv.phong[d.truoc].ten.toLowerCase();
  return {
    canh: [
      l.sam && goiY(cv.sam),
      h('div', { class: 'mat-bang' }, cv.DS.map(o)),
      h('p', { class: 'nhac' }, d.luot ? `Hồi chuông trước bạn đứng ở ${truoc}.` : `Đầu ca bạn đứng ở ${truoc}, tính như một hồi chuông.`),
    ],
    duoi: [
      h('div', { class: 'buoc-di' }, h('p', null, h('b', null, `Còn ${con} bước. `), !loi.length && 'Bấm phòng sáng viền để bước sang.'), loi.length > 0 && h('ol', null, loi)),
      nutLua([
        { chu: `${s.den[s.o] ? 'Tắt' : 'Bật'} đèn phòng này`, tat: !con, khi: () => them('den'), lop: 'nut-den' },
        c.luat(10) && { chu: `${s.cua ? 'Mở' : 'Đóng'} cửa phòng trẻ con`, tat: !con || !cv.duocCua(s.o), khi: () => them('cua') },
        { chu: 'Lùi một bước', tat: !hd.buoc.length, khi: () => c.sua((x) => { x.buoc.pop(); }) },
        { chu: 'Làm lại từ đầu', tat: !hd.buoc.length, khi: () => c.sua((x) => { x.buoc = []; }) },
        l.nguoi[0] && { chu: 'Ra cửa chính', phu: 'có người gõ', khi: () => c.nhin('cua') },
      ], { cot: l.nguoi[0] || c.luat(10) ? 2 : 3 }),
    ],
  };
}

export default {
  tan: 46,
  mua: (c) => c.l.sam,
  moiChon: () => ({ buoc: [] }),
  vao(c) { c.ui.nhin = c.l.nguoi[0] ? 'cua' : 'nha'; },
  gio: (c) => `${String((c.l.chuong + 23) % 24).padStart(2, '0')}:${c.d.luot ? '05' : '10'}`,
  tinh: (c) => [`Chuông tới: ${c.cv.gioTen(c.l.chuong)}`, `Giờ ${c.d.luot + 1} trên ${c.d.gioChuong.length}`],
  canh: (c) => (c.ui.nhin === 'cua' && c.l.nguoi[0] ? cuaChinh(c) : soDo(c)),
  cua: () => [{
    id: 'nhin-quanh', ten: 'Nhìn quanh', tieuDe: 'Nhìn quanh nhà', hinh: 'mat',
    than: ({ l, cv }) => h('div', { class: 'sau-phong' }, cv.DS.map((r) => h('section', null, h('h3', null, cv.phong[r].ten), h('p', null, l.ta[r].join(' '))))),
  }],
  chuyen: (c, l) => (l.cuoi ? 'Chuông điểm sáu tiếng. Trời hửng.' : null),
  nut: () => ({ san: true }),
};
