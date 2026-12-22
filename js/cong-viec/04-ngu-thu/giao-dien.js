// Job 4 screen: floor plan of six rooms and the steps you plan before the chime.
import { h } from '../../loi/dom.js';
import { theNguoi, goiY } from '../../man-hinh/bo-phan.js';

const sauBuoc = (c) => c.hd.buoc.reduce((s, b) => c.cv.buocToi(s, b), c.cv.dauGio(c.d));

export default {
  tan: 46,
  mua: (c) => c.l.sam,
  moiChon: () => ({ buoc: [] }),
  gio: (c) => `${String((c.l.chuong + 23) % 24).padStart(2, '0')}:${c.d.luot ? '05' : '10'}`,
  tinh: (c) => [`Chuông tới: ${c.cv.gioTen(c.l.chuong)}`, `Giờ ${c.d.luot + 1} trên ${c.d.gioChuong.length}`],

  than(c) {
    const { d, l, hd, cv } = c;
    const s = sauBuoc(c);
    const con = cv.SO_BUOC - hd.buoc.length;
    const them = (b) => c.sua((x) => { if (x.buoc.length < cv.SO_BUOC) x.buoc.push(b); });
    let t = cv.dauGio(d);
    const loi = hd.buoc.map((b) => { const chu = b === 'den' ? `${t.den[t.o] ? 'tắt' : 'bật'} đèn` : b === 'cua' ? `${t.cua ? 'mở' : 'đóng'} cửa phòng trẻ con` : `sang ${cv.phong[b].ten.toLowerCase()}`; t = cv.buocToi(t, b); return chu; });
    const o = (r) => {
      const ke = cv.KE[s.o].includes(r);
      return h('button', { type: 'button', class: `phong-nha${s.den[r] ? ' sang' : ''}${s.o === r ? ' o-day' : ''}${ke ? ' ke' : ''}`, disabled: !ke || con === 0, onclick: () => them(r), 'aria-label': `${cv.phong[r].ten}, ${s.den[r] ? 'đang sáng' : 'đang tối'}${s.o === r ? ', bạn ở đây' : ''}` },
        h('b', null, cv.phong[r].ten), h('span', { class: 'den-nha' }, s.den[r] ? 'sáng' : 'tối'), s.o === r && h('span', { class: 'ban-day' }, 'bạn'), r === 'tre' && c.luat(10) && h('span', { class: 'cua-tre' }, s.cua ? 'cửa đóng' : 'cửa mở'));
    };
    return [
      l.sam && goiY(cv.sam),
      h('div', { class: 'mat-bang' }, cv.DS.map(o)),
      h('div', { class: 'buoc-di' },
        h('p', null, h('b', null, `Còn ${con} bước. `), loi.length ? `${loi.join(', ')}.` : `Bạn đang đứng ở ${cv.phong[d.o].ten.toLowerCase()}. Bấm phòng sát vách để bước sang.`),
        h('div', { class: 'day' },
          h('button', { type: 'button', class: 'lua', disabled: !con, onclick: () => them('den') }, `${s.den[s.o] ? 'Tắt' : 'Bật'} đèn ${cv.phong[s.o].ten.toLowerCase()}`),
          c.luat(10) && cv.duocCua(s.o) && h('button', { type: 'button', class: 'lua', disabled: !con, onclick: () => them('cua') }, `${s.cua ? 'Mở' : 'Đóng'} cửa phòng trẻ con`),
          h('button', { type: 'button', class: 'lua', disabled: !hd.buoc.length, onclick: () => c.sua((x) => { x.buoc.pop(); }) }, 'Lùi một bước'),
          h('button', { type: 'button', class: 'lua', disabled: !hd.buoc.length, onclick: () => c.sua((x) => { x.buoc = []; }) }, 'Làm lại từ đầu'))),
      l.nguoi[0] && theNguoi(c, l.nguoi[0], { khongDau: true }),
      h('section', { class: 'nhin-quanh' }, h('h3', null, 'Nhìn quanh nhà'), h('dl', null, cv.DS.map((r) => h('div', null, h('dt', null, cv.phong[r].ten), h('dd', null, l.ta[r].join(' ')))))),
      h('p', { class: 'mo-ta-nho' }, d.luot ? `Hồi chuông trước bạn đứng ở ${cv.phong[d.truoc].ten.toLowerCase()}.` : `Đầu ca bạn đứng ở ${cv.phong[d.truoc].ten.toLowerCase()}, tính như một hồi chuông.`),
    ];
  },
  chuyen: (c, l) => (l.cuoi ? 'Chuông điểm sáu tiếng. Trời hửng.' : null),
  nut: () => ({ san: true }),
};
