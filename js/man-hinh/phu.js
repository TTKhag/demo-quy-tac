// Small screens: shop, settings, cast, and the full rule book for test mode.
import { h, thay, bao } from '../loi/dom.js';
import { luu, ghi, xoaHet } from '../loi/luu.js';
import { phat } from '../loi/am-thanh.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NHAN_VAT } from '../du-lieu/nhan-vat.js';
import { PHU_KIEN } from '../du-lieu/loi-chung.js';
import { chanDung } from '../ve/chan-dung.js';
import { toGiay } from './giay.js';

const khung = (goc, di, ten, ...than) => { document.body.style.setProperty('--sang', '#9db4d8'); thay(goc, h('main', { class: 'trang-phu' }, h('header', null, h('button', { type: 'button', class: 'nut-chu', onclick: () => di('#/') }, 'Về nhà'), h('h1', null, ten)), than)); scrollTo(0, 0); };

export function manCuaHang(goc, { di }) {
  const ve = () => khung(goc, di, 'Cửa hàng',
    h('p', { class: 'loi-dan' }, `Bạn có ${luu.xu} xu. Không món nào bắt buộc: đêm nào cũng qua được bằng tay không, và còn được thêm tiền công.`),
    h('ul', { class: 'cac-mon' }, PHU_KIEN.map((x) => {
      const co = luu.do[x.id] || 0;
      const het = co && !x.tieu;
      return h('li', null, h('h2', null, x.ten), h('p', null, x.ta), h('button', { type: 'button', class: het ? 'nut-phu' : 'chot san', disabled: het || luu.xu < x.gia, onclick: () => { luu.xu -= x.gia; luu.do[x.id] = co + 1; ghi(); phat('chot'); bao(`Đã mua ${x.ten.toLowerCase()}.`); ve(); } }, het ? 'Đã có' : luu.xu < x.gia ? `${x.gia} xu, chưa đủ` : `Mua, ${x.gia} xu`), x.tieu && co > 0 && h('p', { class: 'mo-ta-nho' }, `Đang có ${co} lá.`));
    })));
  ve();
}

export function manCaiDat(goc, { di }) {
  const bat = (k, chu, ta, khi) => h('label', { class: 'cai' }, h('input', { type: 'checkbox', checked: luu.caiDat[k], onchange: (e) => { luu.caiDat[k] = e.target.checked; ghi(); if (khi) khi(); } }), h('span', null, h('b', null, chu), h('small', null, ta)));
  let chac = false;
  const ve = () => khung(goc, di, 'Cài đặt',
    h('label', { class: 'cai-ten' }, h('b', null, 'Tên của bạn'), h('input', { type: 'text', maxlength: 14, value: luu.ten, onchange: (e) => { const t = e.target.value.trim(); if (t) { luu.ten = t; ghi(); bao('Đã đổi tên.'); } } })),
    bat('am', 'Âm thanh', 'Tiếng nền, tiếng bấm và âm thanh trong cảnh chết.'),
    bat('giamSo', 'Giảm hù dọa', 'Cảnh chết chỉ còn chữ và hình mờ, không có mặt áp sát, không có tiếng động lớn.'),
    bat('giu', 'Giữ nút để chốt', 'Tắt đi thì bấm một cái là chốt luôn.'),
    bat('thu', 'Chế độ thử', 'Mở hết công việc và mọi đêm, hiện đáp án trong ca, xem được toàn bộ luật.', ve),
    h('button', { type: 'button', class: 'nut-phu', onclick: () => { if (!chac) { chac = true; ve(); return; } xoaHet(); location.hash = '#/'; location.reload(); } }, chac ? 'Bấm lần nữa để xóa hết tiến trình' : 'Xóa hết tiến trình'));
  ve();
}

export function manNguoi(goc, { di }) {
  khung(goc, di, 'Người đi đêm',
    h('p', { class: 'loi-dan' }, 'Gương mặt không chứng minh được gì. Ai trong số này cũng có thể quay lại mà không còn là người.'),
    h('ul', { class: 'cac-nguoi' }, NHAN_VAT.map((x) => h('li', null, h('div', { class: 'mat lon', html: chanDung(x.ve) }), h('div', null, h('h2', null, x.ten), h('p', { class: 'nguoi-phu' }, `${x.hoTen}, ${x.tuoi} tuổi. ${x.nghe}.`), h('p', null, x.tieuSu), h('p', { class: 'mo-ta-nho' }, x.net.join(' ')))))));
}

export function manLuat(goc, { di, id }) {
  const cv = CONG_VIEC.find((x) => x.id === id) || CONG_VIEC[0];
  document.body.style.setProperty('--sang', cv.mau);
  const o = { ma: '', dem: 1 };
  khung(goc, di, 'Toàn bộ luật',
    h('nav', { class: 'chon-viec' }, CONG_VIEC.map((x) => h('a', { href: `#/luat/${x.id}`, class: x === cv ? 'chon' : '' }, `${x.so}. ${x.ten}`))),
    h('form', { class: 'vao-ma', onsubmit: (e) => { e.preventDefault(); di(`#/ca/${cv.id}/${o.dem}${/^\d+$/.test(o.ma) ? `/${o.ma}` : ''}`); } },
      h('label', null, 'Đêm', h('input', { type: 'number', min: 1, max: 10, value: 1, oninput: (e) => { o.dem = Math.min(10, Math.max(1, +e.target.value || 1)); } })),
      h('label', null, 'Mã đêm, bỏ trống thì ngẫu nhiên', h('input', { type: 'text', inputmode: 'numeric', oninput: (e) => { o.ma = e.target.value.trim(); } })),
      h('button', { type: 'submit', class: 'chot san' }, 'Vào thẳng đêm này')),
    toGiay(cv, 10, { tatCa: true, tinh: true }),
    h('section', { class: 'ghi-chu-viec' }, h('h2', null, `Gọi kẻ lạ là “${cv.la}”`), h('p', null, cv.viec), h('ul', null, cv.ghiChu.map((x) => h('li', null, x))),
      cv.cauHoi.length > 0 && [h('h2', null, 'Câu hỏi và cách kiểm tra'), h('ul', null, [...cv.cauHoi, ...cv.soi].map((x) => h('li', null, x.chu)))]));
}
