// Job 3 screen: headset on, one line at a time. When two lines ring, the other one waits at the edge.
import { h } from '../../loi/dom.js';
import { canhMat, loiNoi, hangHoi, nutLua } from '../../man-hinh/bo-phan.js';

const daCo = (c, p) => c.daHoi(p.id).some((x) => x.id === 'dia');
const VIEC = { giu: 'giữ máy', chuyen: 'chuyển đi' };
const viec = (v) => (v ? VIEC[v] || `cử xe ${v[2]}` : 'đang reo');

export default {
  tan: 60,
  mua: (c) => c.l.troi === 'mưa',
  vao(c) { c.ui.nhin = c.l.nguoi[0].id; },
  chuanHd(c) { c.l.nguoi.forEach((p, i) => { c.hd.coDia[i] = daCo(c, p); }); },
  sauDien(c) { c.l.nguoi.forEach((p, i) => { if (c.hd.lam[i].startsWith('xe') && !daCo(c, p)) c.hoi(p, 'dia'); }); },
  tinh: (c) => [c.l.troi === 'mưa' ? 'Ngoài trời mưa' : 'Ngoài trời tạnh', `Lượt gọi ${c.d.luot + 1} trên ${c.d.tong}`],

  canh(c) {
    const { d, l, hd } = c;
    const i = Math.max(0, l.nguoi.findIndex((p) => p.id === c.ui.nhin));
    const p = l.nguoi[i];
    const ben = (j) => l.nguoi[j] && { p: { ...l.nguoi[j], may: true }, khoa: l.nguoi[j].id, chu: `Số ${l.nguoi[j].duongDay}, ${viec(hd.lam[j])}` };
    const lam = (v) => c.sua((x) => { x.lam = x.lam.map((y, j) => (j === i ? v : y === v && v.startsWith('xe') ? null : y)); });
    const con = d.xe;
    return {
      gan: true, thu: i,
      canh: canhMat(c, { ...p, may: true }, { nen: 'tong-dai', phu: l.nguoi.length > 1 ? 'hai máy cùng reo' : null, trai: ben(i - 1), phai: ben(i + 1) }),
      duoi: [
        loiNoi(c, p), hangHoi(c, p),
        nutLua([1, 2, 3].map((k) => ({ chu: `Cử xe ${k}`, phu: con[k - 1] ? `${con[k - 1]} lượt nữa về` : 'đang ở trạm', chon: hd.lam[i] === `xe${k}`, tat: con[k - 1] > 0, khi: () => lam(`xe${k}`) })), { cot: 3 }),
        nutLua([{ chu: 'Chuyển trạm bên', chon: hd.lam[i] === 'chuyen', khi: () => lam('chuyen') }, { chu: 'Giữ máy', chon: hd.lam[i] === 'giu', khi: () => lam('giu') }]),
      ],
    };
  },
  cua: (c) => [{
    id: 'ban-do', ten: 'Bản đồ', tieuDe: 'Bản đồ hai bờ sông', hinh: 'ban-do',
    than: ({ cv }) => h('div', { class: 'ban-do-song' }, h('div', null, h('h3', null, 'Bờ Đông'), h('p', { class: 'tram-o' }, 'Trạm ở bên này.'), h('ul', null, cv.duong.dong.map((x) => h('li', null, x)))), h('div', { class: 'song-nuoc' }, h('span', null, 'cầu')), h('div', null, h('h3', null, 'Bờ Tây'), h('ul', null, cv.duong.tay.map((x) => h('li', null, x))))),
  }, {
    id: 'truc', ten: 'Xe, lịch', tieuDe: 'Bảng trực', hinh: 'xe',
    than: ({ d, cv }) => [
      h('div', { class: 'to-lich' }, h('span', null, 'Tờ lịch trên tường'), h('b', { class: 'nho' }, d.thuDau), h('span', null, 'treo từ đầu ca')),
      h('div', { class: 'ba-xe' }, [1, 2, 3].map((k) => h('div', { class: `xe-cuu${d.xe[k - 1] ? ' di' : ''}` }, h('b', null, `Xe ${k}`), h('span', null, d.xe[k - 1] ? `còn ${d.xe[k - 1]} lượt gọi nữa mới về` : 'đang ở trạm')))),
      h('div', null, h('h3', null, 'Địa chỉ đã cử xe đêm nay'), d.daCu.length ? h('ul', null, d.daCu.map((x) => h('li', null, cv.diaChu(x)))) : h('p', { class: 'mo' }, 'Chưa có.')),
    ],
  }],
  nut(c) {
    const n = c.hd.lam.filter((x) => !x).length;
    const [a] = c.hd.lam;
    return { san: !n, chu: c.l.nguoi.length > 1 ? 'chốt cả hai' : VIEC[a] || (a ? `cử xe số ${a[2]}` : ''), thieu: `Còn ${n} cuộc gọi chưa quyết` };
  },
};
