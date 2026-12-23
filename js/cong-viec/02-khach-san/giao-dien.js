// Job 2 screen. Camera: a guest at the desk, 'bang' = the key board behind you, 'dt' = the internal phone.
import { h } from '../../loi/dom.js';
import { ngayLuc, ngayThang } from '../../loi/thoi-gian.js';
import { oNguoi, mat, canhMat, canhNen, loiNoi, hangHoi, nutLua, goiY, haiBen } from '../../man-hinh/bo-phan.js';
import { NV } from '../../du-lieu/nhan-vat.js';

const chia = () => h('span', { class: 'chia', html: '<svg viewBox="0 0 24 44" aria-hidden="true"><path d="M12,0V8" stroke="#6b5a44" stroke-width="2"/><circle cx="12" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12,20V40M12,32H18M12,38H17" stroke="currentColor" stroke-width="3"/></svg>' });
const BANG = { chu: 'Bảng chìa khóa', khoa: 'bang' };

function khach(c, i) {
  const { l, hd, ui } = c;
  const p = l.nguoi[i];
  return {
    gan: true, thu: i,
    canh: canhMat(c, p, { nen: 'sanh', lui: BANG, ...haiBen(l.nguoi, i) }),
    duoi: [i === 0 && l.tin && goiY(l.tin), loiNoi(c, p), hangHoi(c, p),
      nutLua([
        { chu: hd[i] && hd[i] !== 'het' ? `Giao phòng ${hd[i]}` : 'Giao chìa khóa', phu: hd[i] && hd[i] !== 'het' ? 'bấm để đổi phòng' : null, chon: !!hd[i] && hd[i] !== 'het', khi: () => { ui.giao = i; c.nhin('bang'); } },
        { chu: 'Nói hết phòng', chon: hd[i] === 'het', khi: () => { const j = hd.findIndex((x, k) => x === null && k !== i); c.sua((y) => { y[i] = y[i] === 'het' ? null : 'het'; }, hd[i] !== 'het' && j >= 0 ? l.nguoi[j].id : p.id); } },
      ])],
  };
}

function bang(c) {
  const { d, l, hd, ui, cv } = c;
  const goi = l.loai === 'dien-thoai';
  const i = ui.giao || 0;
  const p = goi ? null : l.nguoi[i];
  const o = (ph) => {
    const g = d.phong[ph];
    const k = goi ? -1 : hd.indexOf(ph);
    const x = k >= 0 ? l.nguoi[k] : null;
    if (g) return h('div', { class: `phong co${g.la ? ' la' : ''}` }, h('b', null, ph), NV[g.nv] && mat(NV[g.nv], { tinh: true }), h('span', null, `${g.ten}, họ ${g.ho}`), h('small', null, g.la ? cv.la : `${g.soNguoi} người`));
    return h('button', { type: 'button', class: `phong${x ? ' giao' : ''}`, disabled: goi, 'aria-label': `Phòng ${ph}, ${x ? `giao cho ${x.ten}` : 'còn trống'}`, onclick: () => {
      const bo = hd[i] === ph;
      const j = hd.findIndex((y, q) => y === null && q !== i);
      c.sua((y) => { const cu = y.indexOf(ph); if (bo) { y[i] = null; return; } if (cu >= 0) y[cu] = null; y[i] = ph; }, bo ? 'bang' : l.nguoi[j >= 0 ? j : i].id);
    } }, h('b', null, ph), x ? mat(x, { tinh: true }) : chia(), h('span', null, x ? x.ten : 'còn trống'));
  };
  return {
    canh: h('div', { class: 'bang-chia', 'aria-label': 'Bảng chìa khóa' }, [3, 2, 1].map((t) => h('div', { class: 'tang' }, h('span', { class: 'ten-tang' }, `Tầng ${t}`), h('div', { class: 'cac-phong' }, [1, 2, 3, 4].map((s) => o(`${t}0${s}`)))))),
    duoi: goi ? [nutLua([{ chu: 'Quay lại điện thoại', khi: () => c.nhin('dt') }], { cot: 1 })]
      : [h('p', { class: 'nhac' }, `Lấy chìa khóa nào giao cho ${p.ten}?`), h('div', { class: 'hang-nguoi nho' }, l.nguoi.map((x, k) => oNguoi(c, x, { chon: k === i, phu: hd[k] === null ? 'chưa quyết' : hd[k] === 'het' ? 'hết phòng' : `phòng ${hd[k]}` })), h('span', { class: 'nhac' }, 'Bấm vào khách để quay lại quầy.'))],
  };
}

export default {
  tan: 52,
  moiChon: (d, l) => (l.loai === 'khach' ? l.nguoi.map(() => null) : null),
  vao(c) { c.ui.nhin = c.l.nguoi[0] ? c.l.nguoi[0].id : 'dt'; },
  tinh: (c) => [`Khách thứ ${c.d.luot + 1} trên ${c.d.tong}`],
  canh(c) {
    const { l, hd, ui } = c;
    if (ui.nhin === 'bang') return bang(c);
    if (l.loai !== 'dien-thoai') return khach(c, Math.max(0, l.nguoi.findIndex((p) => p.id === ui.nhin)));
    return {
      gan: true,
      canh: canhNen(c, { nen: 'may', ten: `Phòng ${l.phong} gọi xuống`, ta: 'Điện thoại nội bộ reo, đèn báo phòng nhấp nháy.', lui: BANG }),
      duoi: [l.tin && goiY(l.tin), nutLua([['dap', 'Nhấc máy và trả lời'], ['im', 'Nhấc máy, không nói gì'], ['bo', 'Để chuông reo']].map(([k, chu]) => ({ chu, chon: hd === k, khi: () => c.dat(k) })), { cot: 1 })],
    };
  },
  cua: (c) => [{
    id: 'so-quay', ten: 'Sổ quầy', hinh: 'lich',
    than: ({ d }) => [
      h('div', { class: 'to-lich' }, h('span', null, 'Lịch trên quầy'), h('b', null, ngayThang(ngayLuc(d.goc, 0))), h('span', null, 'xé lúc đầu ca')),
      c.luat(6) && h('div', { class: 'so-quen' }, h('h3', null, 'Sổ khách quen'), h('ul', null, d.quen.map((q) => h('li', null, `${q.ten}, phòng ${q.phong}`)))),
    ],
  }],
  chuyen: (c, l, hd) => (l.loai === 'dien-thoai' && hd !== 'bo' ? `Trong ống nghe: ${l.loi}` : null),
  nut(c) {
    if (c.l.loai === 'dien-thoai') return { san: !!c.hd, chu: 'làm vậy', thieu: 'Chọn cách nghe máy' };
    const n = c.hd.filter((x) => x === null).length;
    return { san: !n, thieu: n > 1 ? 'Còn hai người chưa trả lời' : 'Chưa trả lời khách' };
  },
};
