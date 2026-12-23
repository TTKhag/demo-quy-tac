// Job 12 screen. Camera: 'ban' = the burnt sheet on the desk, or the witness across from you.
import { h, hoa } from '../../loi/dom.js';
import { gioChu } from '../../loi/thoi-gian.js';
import { NV } from '../../du-lieu/nhan-vat.js';
import { canhMat, loiNoi, hangHoi, nutLua } from '../../man-hinh/bo-phan.js';

const du = (x) => x.loai && x.phai !== null && x.tang;

function nhanChung(c) {
  const p = c.l.nguoi[0];
  return {
    gan: true,
    canh: canhMat(c, p, { nen: 'kho-giay', khongDau: true, phu: 'từng trực ở tòa nhà này', lui: { chu: 'Tờ giấy cháy', khoa: 'ban' } }),
    duoi: [loiNoi(c, p), hangHoi(c, p), nutLua([{ chu: 'Quay lại tờ giấy cháy', khi: () => c.nhin('ban') }], { cot: 1 })],
  };
}

function banGiay(c) {
  const { l, hd, ui, cv } = c;
  const i = Math.min(ui.dong || 0, hd.dong.length - 1);
  const x = hd.dong[i];
  const dat = (k, v) => c.sua((y) => { y.dong[i][k] = v; });
  const hai = hd.dong.length > 1;
  return {
    canh: h('div', { class: 'giay-chay' }, h('h3', null, l.nha), h('ul', null, l.con.map((y) => h('li', null, cv.cauDong(y))),
      hd.dong.map((y, k) => h('li', null, h('button', { type: 'button', class: `dong-chay${k === i ? ' dang' : ''}`, disabled: !hai, onclick: () => { ui.dong = k; c.ve(); } }, du(y) ? cv.cauDong(y) : hai ? `dòng cháy thứ ${k + 1}, bấm để viết` : 'dòng này đã cháy'))))),
    duoi: [
      h('p', { class: 'nhac' }, hai ? `Viết lại dòng cháy thứ ${i + 1}: khách nào, tầng mấy?` : 'Viết lại dòng cháy: khách nào, tầng mấy?'),
      nutLua(l.loaiDung.map((k) => ({ chu: hoa(cv.loai[k]), chon: x.loai === k, khi: () => dat('loai', k) })), { cot: l.loaiDung.length > 4 ? 3 : 2, lop: 'nho' }),
      h('div', { class: 'viet-lai' }, nutLua([{ chu: 'phải ở', chon: x.phai === true, khi: () => dat('phai', true) }, { chu: 'không được ở', chon: x.phai === false, khi: () => dat('phai', false) }], { lop: 'nho' }),
        nutLua([1, 2, 3, 4].map((t) => ({ chu: `tầng ${t}`, chon: x.tang === t, khi: () => dat('tang', t) })), { cot: 4, lop: 'nho' })),
      nutLua([{ chu: `Hỏi chuyện ${l.nguoi[0].ten}`, phu: 'đang ngồi trước mặt bạn', khi: () => c.nhin('nguoi') }], { cot: 1, lop: 'phu' }),
    ],
  };
}

export default {
  tan: 47,
  vao(c) { c.ui.nhin = 'ban'; c.ui.nhap = {}; c.ui.phai = false; c.ui.dong = 0; },
  tinh: (c) => [`Hồ sơ ${c.d.luot + 1} trên ${c.d.tong}`, `${c.l.bao.length} báo cáo`],
  canh: (c) => (c.ui.nhin === 'nguoi' ? nhanChung(c) : banGiay(c)),
  cua: (c) => [{
    id: 'bao-cao', ten: 'Báo cáo', tieuDe: 'Chồng báo cáo', hinh: 'giay',
    than: ({ l, cv, ui }) => {
      // Five reports to a page, so a page never scrolls.
      const moi = Math.ceil(l.bao.length / Math.ceil(l.bao.length / 5));
      const trang = Array.from({ length: Math.ceil(l.bao.length / moi) }, (_, i) => l.bao.slice(i * moi, (i + 1) * moi));
      const nay = trang[ui.trangBao || 0];
      return [
        trang.length > 1 && h('div', { class: 'chon-mat', role: 'group' }, trang.map((t, i) => h('button', { type: 'button', class: t === nay ? 'chon' : '', 'aria-pressed': t === nay ? 'true' : 'false', onclick: () => { ui.trangBao = i; c.ve(); } }, `${t[0].i} tới ${t[t.length - 1].i}`))),
        h('ol', { class: 'cac-bao' }, nay.map((b) => (b.mieng
          ? h('li', { class: 'bao mieng' }, h('b', null, `Báo cáo ${b.i}. `), `${NV[b.truc].ten} kể miệng, đang ngồi trước mặt bạn. Hỏi thẳng họ.`)
          : h('li', { class: `bao muc-${b.muc}` }, h('p', null, h('b', null, `Báo cáo ${b.i}. `), `Ca ${gioChu(b.gio)}, ${NV[b.truc].ten} trực.`, b.moc && h('span', { class: 'moc' }, 'mộc')),
            h('p', null, `Khách ${b.khach}, ${cv.taDau(b.dau)}${b.cap ? `. Đi cùng ${b.cap.ten}, ${cv.taDau(b.cap.dau)}. Phòng đứng tên ${b.khach}` : ''}. Lên tầng ${cv.chuTang(b)}. `, h('u', null, b.chuyen ? 'Có chuyện.' : 'Bình thường.'), h('small', null, b.ky ? ` Ký tên: ${b.muc === 'do' ? b.khach : NV[b.truc].ten}.` : ' Không ký tên.')))))),
      ];
    },
  }, {
    id: 'nhap', ten: 'Nháp', tieuDe: 'Bảng nháp', hinh: 'but',
    than: ({ l, ui, cv }) => {
      const o = (loai, tang) => { const k = `${+ui.phai}${loai}${tang}`; return h('td', null, h('button', { type: 'button', class: ui.nhap[k] ? `n${ui.nhap[k]}` : '', 'aria-label': `${cv.loai[loai]}, tầng ${tang}`, onclick: () => { ui.nhap[k] = ((ui.nhap[k] || 0) + 1) % 3; c.ve(); } }, ['', '×', '?'][ui.nhap[k] || 0])); };
      return [
        h('div', { class: 'chon-mat', role: 'group' }, [false, true].map((v) => h('button', { type: 'button', class: ui.phai === v ? 'chon' : '', onclick: () => { ui.phai = v; c.ve(); } }, v ? 'phải ở' : 'không được ở'))),
        h('table', { class: 'bang-nhap' }, h('thead', null, h('tr', null, h('th', null, 'Khách'), [1, 2, 3, 4].map((t) => h('th', null, `tầng ${t}`)))), h('tbody', null, l.loaiDung.map((k) => h('tr', null, h('th', null, cv.loai[k]), [1, 2, 3, 4].map((t) => o(k, t)))))),
        h('p', { class: 'mo' }, 'Bấm một ô để đánh dấu loại ra, bấm nữa để đánh dấu còn ngờ.'),
      ];
    },
  }],
  nut(c) {
    const n = c.hd.dong.filter((x) => !du(x)).length;
    return { san: !n, thieu: 'Chưa viết xong' };
  },
};
