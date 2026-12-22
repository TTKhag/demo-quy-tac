// Job 2 screen: the key board behind the desk.
import { h } from '../../loi/dom.js';
import { ngayLuc, ngayThang } from '../../loi/thoi-gian.js';
import { oNguoi, theNguoi, goiY, mat, bangTin } from '../../man-hinh/bo-phan.js';
import { NV } from '../../du-lieu/nhan-vat.js';

const chia = () => h('span', { class: 'chia', html: '<svg viewBox="0 0 24 44" aria-hidden="true"><path d="M12,0V8" stroke="#6b5a44" stroke-width="2"/><circle cx="12" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12,20V40M12,32H18M12,38H17" stroke="currentColor" stroke-width="3"/></svg>' });

export default {
  tan: 52,
  moiChon: (d, l) => (l.loai === 'khach' ? l.nguoi.map(() => null) : null),
  vao(c) { c.ui.nguoi = c.l.nguoi[0] && c.l.nguoi[0].id; },
  tinh: (c) => [`Khách thứ ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { d, l, hd, ui, cv } = c;
    const goi = l.loai === 'dien-thoai';
    const i = goi ? -1 : l.nguoi.findIndex((p) => p.id === ui.nguoi);
    const p = l.nguoi[i];
    const o = (ph) => {
      const g = d.phong[ph];
      const k = goi ? -1 : hd.indexOf(ph);
      const x = k >= 0 ? l.nguoi[k] : null;
      if (g) return h('div', { class: `phong co${g.la ? ' la' : ''}` }, h('b', null, ph), NV[g.nv] && mat(NV[g.nv], { tinh: true }), h('span', null, `${g.ten}, họ ${g.ho}`), h('small', null, g.la ? cv.la : `${g.soNguoi} người`));
      return h('button', { type: 'button', class: `phong${x ? ' giao' : ''}`, disabled: goi, onclick: () => p && c.sua((y) => { const cu = y.indexOf(ph); if (cu === i) y[i] = null; else { if (cu >= 0) y[cu] = null; y[i] = ph; } }) }, h('b', null, ph), x ? mat(x, { tinh: true }) : chia(), h('span', null, x ? `${x.ten}` : 'còn trống'));
    };
    return [
      l.tin && goiY(l.tin),
      goi && h('section', { class: 'dien-thoai' }, h('p', { class: 'chuong-reo' }, `Điện thoại nội bộ reo. Đèn báo phòng ${l.phong}.`),
        h('div', { class: 'quyet doc' }, [['dap', 'Nhấc máy và trả lời'], ['im', 'Nhấc máy, không nói gì'], ['bo', 'Để chuông reo']].map(([k, chu]) => h('button', { type: 'button', class: `lua to${hd === k ? ' chon' : ''}`, onclick: () => c.dat(k) }, chu)))),
      l.nguoi.length > 1 && h('div', { class: 'hang-nguoi' }, h('span', { class: 'nhan' }, 'Trước quầy'), l.nguoi.map((x, k) => oNguoi(c, x, { chon: x.id === ui.nguoi, lop: 'nho', phu: hd[k] === null ? 'chưa quyết' : hd[k] === 'het' ? 'hết phòng' : `phòng ${hd[k]}` }))),
      p && theNguoi(c, p, {
        duoi: h('div', { class: 'quyet' }, h('p', { class: 'mo-ta-nho' }, hd[i] && hd[i] !== 'het' ? `Giao phòng ${hd[i]} cho ${p.ten}. Bấm chìa khác để đổi.` : `Bấm một chìa khóa còn treo để giao phòng cho ${p.ten}, hoặc:`),
          h('button', { type: 'button', class: `lua to${hd[i] === 'het' ? ' chon' : ''}`, onclick: () => c.sua((y) => { y[i] = y[i] === 'het' ? null : 'het'; }) }, 'Nói hết phòng')),
      }),
      h('div', { class: 'bang-chia', 'aria-label': 'Bảng chìa khóa' }, [3, 2, 1].map((t) => h('div', { class: 'tang' }, h('span', { class: 'ten-tang' }, `Tầng ${t}`), h('div', { class: 'cac-phong' }, [1, 2, 3, 4].map((s) => o(`${t}0${s}`)))))),
      h('div', { class: 'hai-cot' },
        bangTin([['Lịch trên quầy', `${ngayThang(ngayLuc(d.goc, 0))}, xé lúc đầu ca`]]),
        c.luat(6) && h('div', { class: 'so-quen' }, h('h4', null, 'Sổ khách quen'), h('ul', null, d.quen.map((q) => h('li', null, `${q.ten}, phòng ${q.phong}`))))),
    ];
  },
  chuyen: (c, l, hd) => (l.loai === 'dien-thoai' && hd !== 'bo' ? `Trong ống nghe: ${l.loi}` : null),
  nut(c) {
    if (c.l.loai === 'dien-thoai') return { san: !!c.hd, chu: 'làm vậy', thieu: 'Chọn cách nghe máy' };
    const n = c.hd.filter((x) => x === null).length;
    return { san: !n, thieu: n > 1 ? 'Còn hai người chưa trả lời' : 'Chưa trả lời khách' };
  },
};
