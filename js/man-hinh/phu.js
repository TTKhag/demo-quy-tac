// Shop, settings and cast: one fixed screen each. The full rule book, for test mode, is a long page to read.
import { h, thay, bao } from '../loi/dom.js';
import { luu, ghi, xoaHet } from '../loi/luu.js';
import { phat } from '../loi/am-thanh.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NHAN_VAT } from '../du-lieu/nhan-vat.js';
import { PHU_KIEN } from '../du-lieu/loi-chung.js';
import { chanDung } from '../ve/chan-dung.js';
import { moCua, coGian } from './cua-so.js';
import { hinh } from './bo-phan.js';
import { toTinh } from './giay.js';

/** tinh: a fixed screen, the text shrinks until everything fits. Otherwise an ordinary page that scrolls. */
function khung(goc, di, ten, tinh, ...than) {
  document.body.style.setProperty('--sang', '#9db4d8');
  const hop = h('div', { class: 'trang-than' }, than);
  thay(goc, h('main', { class: `trang-phu${tinh ? ' tinh' : ''}` }, h('header', null, h('button', { type: 'button', class: 've-nha', onclick: () => di('#/') }, hinh('lui'), 'Về nhà'), h('h1', null, ten)), hop));
  if (tinh) coGian(hop);
  scrollTo(0, 0);
}

export function manCuaHang(goc, { di }) {
  const ve = () => khung(goc, di, 'Cửa hàng', true,
    h('p', { class: 'loi-dan' }, `Bạn có ${luu.xu} xu. Không món nào bắt buộc: đêm nào cũng qua được bằng tay không, và còn được thêm tiền công.`),
    h('ul', { class: 'cac-mon' }, PHU_KIEN.map((x) => {
      const co = luu.do[x.id] || 0;
      const het = co && !x.tieu;
      const thieu = !het && luu.xu < x.gia;
      return h('li', null, h('div', null, h('h2', null, x.ten, x.tieu && co > 0 && h('small', null, `đang có ${co} lá`)), h('p', null, x.ta)),
        h('button', { type: 'button', class: het || thieu ? 'nut-phu' : 'chot san', disabled: het || thieu, 'aria-label': het ? `${x.ten}, đã có` : `Mua ${x.ten.toLowerCase()}, ${x.gia} xu${thieu ? ', chưa đủ tiền' : ''}`, onclick: () => { luu.xu -= x.gia; luu.do[x.id] = co + 1; ghi(); phat('chot'); bao(`Đã mua ${x.ten.toLowerCase()}.`); ve(); } }, het ? 'Đã có' : [`${x.gia} xu`, h('small', null, thieu ? 'chưa đủ' : 'mua')]));
    })));
  ve();
}

export function manCaiDat(goc, { di }) {
  const bat = (k, chu, ta, khi) => h('label', { class: 'cai' }, h('input', { type: 'checkbox', checked: luu.caiDat[k], onchange: (e) => { luu.caiDat[k] = e.target.checked; ghi(); if (khi) khi(); } }), h('span', null, h('b', null, chu), h('small', null, ta)));
  let chac = false;
  const ve = () => khung(goc, di, 'Cài đặt', true,
    h('label', { class: 'cai-ten' }, h('b', null, 'Tên của bạn'), h('input', { type: 'text', maxlength: 14, value: luu.ten, onchange: (e) => { const t = e.target.value.trim(); if (t) { luu.ten = t; ghi(); bao('Đã đổi tên.'); } } })),
    bat('am', 'Âm thanh', 'Tiếng nền, tiếng bấm và âm thanh trong cảnh chết.'),
    bat('giamSo', 'Giảm hù dọa', 'Cảnh chết chỉ còn chữ và hình mờ, không có mặt áp sát, không có tiếng động lớn.'),
    bat('giu', 'Giữ nút để chốt', 'Tắt đi thì bấm một cái là chốt luôn.'),
    bat('thu', 'Chế độ thử', 'Mở hết công việc và mọi đêm, hiện đáp án trong ca, xem được toàn bộ luật.', ve),
    h('button', { type: 'button', class: 'nut-phu', onclick: () => { if (!chac) { chac = true; ve(); return; } xoaHet(); location.hash = '#/'; location.reload(); } }, chac ? 'Bấm lần nữa để xóa hết tiến trình' : 'Xóa hết tiến trình'));
  ve();
}

export function manNguoi(goc, { di }) {
  /** One person in a window; the two buttons turn to the next one like pages of an album. */
  const moNguoi = (i) => {
    const x = NHAN_VAT[i];
    const toi = (k) => () => moNguoi((i + k + NHAN_VAT.length) % NHAN_VAT.length);
    phat('giay');
    moCua({ id: 'nguoi', ten: x.ten, lop: 'cua-nguoi', ve: () => [
      h('span', { class: 'mat', html: chanDung(x.ve) }),
      h('p', { class: 'mo' }, `${x.hoTen}, ${x.tuoi} tuổi. ${x.nghe}.`),
      h('p', null, x.tieuSu),
      h('p', { class: 'mo' }, x.net.join(' ')),
      h('div', { class: 'truoc-sau' }, h('button', { type: 'button', class: 'nut-phu', onclick: toi(-1) }, hinh('lui'), 'Người trước'), h('button', { type: 'button', class: 'nut-phu', onclick: toi(1) }, 'Người sau', hinh('toi'))),
    ] });
  };
  khung(goc, di, 'Người đi đêm', true,
    h('p', { class: 'loi-dan' }, 'Gương mặt không chứng minh được gì. Ai trong số này cũng có thể quay lại mà không còn là người.'),
    h('div', { class: 'luoi-nguoi' }, NHAN_VAT.map((x, i) => h('button', { type: 'button', class: 'o-nguoi', onclick: () => moNguoi(i) }, h('span', { class: 'mat', html: chanDung(x.ve, { tinh: true }) }), h('span', { class: 'o-ten' }, x.ten)))));
}

export function manLuat(goc, { di, id }) {
  const cv = CONG_VIEC.find((x) => x.id === id) || CONG_VIEC[0];
  document.body.style.setProperty('--sang', cv.mau);
  const o = { ma: '', dem: 1 };
  khung(goc, di, 'Toàn bộ luật', false,
    h('nav', { class: 'chon-viec' }, CONG_VIEC.map((x) => h('a', { href: `#/luat/${x.id}`, class: x === cv ? 'chon' : '' }, `${x.so}. ${x.ten}`))),
    h('form', { class: 'vao-ma', onsubmit: (e) => { e.preventDefault(); di(`#/ca/${cv.id}/${o.dem}${/^\d+$/.test(o.ma) ? `/${o.ma}` : ''}`); } },
      h('label', null, 'Đêm', h('input', { type: 'number', min: 1, max: 10, value: 1, oninput: (e) => { o.dem = Math.min(10, Math.max(1, +e.target.value || 1)); } })),
      h('label', null, 'Mã đêm, bỏ trống thì ngẫu nhiên', h('input', { type: 'text', inputmode: 'numeric', oninput: (e) => { o.ma = e.target.value.trim(); } })),
      h('button', { type: 'submit', class: 'chot san' }, 'Vào thẳng đêm này')),
    toTinh(cv, { tatCa: true, ro: true }),
    h('section', { class: 'ghi-chu-viec' }, h('h2', null, `Gọi kẻ lạ là “${cv.la}”`), h('p', null, cv.viec), h('ul', null, cv.ghiChu.map((x) => h('li', null, x))),
      cv.cauHoi.length > 0 && [h('h2', null, 'Câu hỏi và cách kiểm tra'), h('ul', null, [...cv.cauHoi, ...cv.soi].map((x) => h('li', null, x.chu)))]));
}
