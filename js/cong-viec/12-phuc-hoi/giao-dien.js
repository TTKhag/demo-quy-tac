// Job 12 screen: a burnt rule sheet, a pile of shift reports, one stamp.
import { h } from '../../loi/dom.js';
import { gioChu } from '../../loi/thoi-gian.js';
import { NV } from '../../du-lieu/nhan-vat.js';
import { theNguoi, chonMot } from '../../man-hinh/bo-phan.js';

export default {
  tan: 47,
  vao(c) { c.ui.nhap = {}; c.ui.phai = false; },
  tinh: (c) => [`Hồ sơ ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { l, hd, ui, cv } = c;
    const dat = (i, k, v) => c.sua((x) => { x.dong[i][k] = v; });
    const bao = (b) => {
      if (b.mieng) return h('li', { class: 'bao mieng' }, h('b', null, `Báo cáo ${b.i}`), h('p', null, `${NV[b.truc].ten} đang ngồi trước mặt bạn. Hỏi thẳng họ.`));
      return h('li', { class: `bao muc-${b.muc}` }, h('div', { class: 'bao-dau' }, h('b', null, `Báo cáo ${b.i}`), h('span', null, `Ca ${gioChu(b.gio)}`), b.moc && h('span', { class: 'moc' }, 'mộc')),
        h('p', null, `Người trực: ${NV[b.truc].ten}.`),
        h('p', null, `Khách: ${b.khach}, ${cv.taDau(b.dau)}${b.cap ? `. Đi cùng ${b.cap.ten}, ${cv.taDau(b.cap.dau)}. Phòng đứng tên ${b.khach}` : ''}. Lên tầng ${cv.chuTang(b)}.`),
        h('p', { class: 'ket-luan' }, b.chuyen ? 'Có chuyện.' : 'Bình thường.'), h('p', { class: 'ky' }, b.ky ? `Ký tên: ${b.muc === 'do' ? b.khach : NV[b.truc].ten}` : 'Không ký tên.'));
    };
    const o = (loai, tang) => { const k = `${+ui.phai}${loai}${tang}`; return h('td', null, h('button', { type: 'button', class: ui.nhap[k] ? `n${ui.nhap[k]}` : '', 'aria-label': `${cv.loai[loai]}, tầng ${tang}`, onclick: () => { ui.nhap[k] = ((ui.nhap[k] || 0) + 1) % 3; c.ve(); } }, ['', '×', '?'][ui.nhap[k] || 0])); };
    return [
      h('div', { class: 'giay-chay' }, h('h3', null, l.nha), h('ul', null, l.con.map((x) => h('li', null, cv.cauDong(x))), hd.dong.map((x, i) => h('li', { class: 'dong-chay' }, x.loai && x.phai !== null && x.tang ? cv.cauDong(x) : hd.dong.length > 1 ? `dòng cháy thứ ${i + 1}` : 'dòng này đã cháy')))),
      theNguoi(c, l.nguoi[0], { khongDau: true, phu: 'Từng trực ở tòa nhà này.' }),
      h('ol', { class: 'cac-bao' }, l.bao.map(bao)),
      h('section', { class: 'viet-lai' }, hd.dong.map((x, i) => h('fieldset', null, h('legend', null, hd.dong.length > 1 ? `Dòng cháy thứ ${i + 1}` : 'Viết lại dòng cháy'),
        chonMot('Khách', l.loaiDung.map((k) => ({ id: k, chu: cv.loai[k] })), x.loai, (v) => dat(i, 'loai', v)),
        chonMot('', [{ id: true, chu: 'phải ở' }, { id: false, chu: 'không được ở' }], x.phai, (v) => dat(i, 'phai', v)),
        chonMot('Tầng', [1, 2, 3, 4].map((t) => ({ id: t, chu: String(t) })), x.tang, (v) => dat(i, 'tang', v))))),
      h('details', { class: 'bang-nhap', open: ui.moNhap, ontoggle: (e) => { ui.moNhap = e.target.open; } }, h('summary', null, 'Bảng nháp'), h('div', { class: 'day' }, [false, true].map((v) => h('button', { type: 'button', class: `lua${ui.phai === v ? ' chon' : ''}`, onclick: () => { ui.phai = v; c.ve(); } }, v ? 'phải ở' : 'không được ở'))),
        h('table', null, h('thead', null, h('tr', null, h('th', null, 'Khách'), [1, 2, 3, 4].map((t) => h('th', null, t)))), h('tbody', null, l.loaiDung.map((k) => h('tr', null, h('th', null, cv.loai[k]), [1, 2, 3, 4].map((t) => o(k, t))))))),
    ];
  },
  nut(c) {
    const n = c.hd.dong.filter((x) => !x.loai || x.phai === null || !x.tang).length;
    return { san: !n, thieu: 'Chưa viết xong dòng cháy' };
  },
};
