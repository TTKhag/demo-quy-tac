// Job 3 screen: headset, three cars, a wall map with a river through it. Two lines may ring at once.
import { h } from '../../loi/dom.js';
import { theNguoi, bangTin, oNguoi } from '../../man-hinh/bo-phan.js';

const daCo = (c, p) => c.daHoi(p.id).some((x) => x.id === 'dia');
const VIEC = { giu: 'giữ máy', chuyen: 'chuyển đi' };

export default {
  tan: 60,
  mua: (c) => c.l.troi === 'mưa',
  vao(c) { c.ui.nguoi = c.l.nguoi[0].id; },
  chuanHd(c) { c.l.nguoi.forEach((p, i) => { c.hd.coDia[i] = daCo(c, p); }); },
  sauDien(c) { c.l.nguoi.forEach((p, i) => { if (c.hd.lam[i].startsWith('xe') && !daCo(c, p)) c.hoi(p, 'dia'); }); },
  tinh: (c) => [c.l.troi === 'mưa' ? 'Ngoài trời mưa' : 'Ngoài trời tạnh', `Lượt gọi ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { d, l, hd, ui, cv } = c;
    const i = Math.max(0, l.nguoi.findIndex((p) => p.id === ui.nguoi));
    const p = l.nguoi[i];
    const xe = (k) => d.xe[k - 1];
    const lam = (v) => c.sua((x) => { x.lam = x.lam.map((y, j) => (j === i ? v : y === v && v.startsWith('xe') ? null : y)); });
    const nut = (k, chu, tat) => h('button', { type: 'button', class: `lua to${hd.lam[i] === k ? ' chon' : ''}`, disabled: tat, onclick: () => lam(k) }, chu);
    return [
      l.nguoi.length > 1 && h('div', { class: 'hai-day' }, h('p', { class: 'goi-y' }, 'Hai đường dây cùng reo.'), h('div', { class: 'hang-nguoi' }, l.nguoi.map((x, j) => oNguoi(c, { ...x, may: true }, { chon: j === i, lop: 'nho', chu: `Số ${x.duongDay}`, phu: hd.lam[j] ? VIEC[hd.lam[j]] || `xe số ${hd.lam[j][2]}` : 'chưa quyết' })))),
      theNguoi(c, { ...p, may: true }, {
        duoi: h('div', { class: 'quyet' }, [1, 2, 3].map((k) => nut(`xe${k}`, `Cử xe số ${k}`, xe(k) > 0)), nut('chuyen', 'Chuyển cho trạm bên'), nut('giu', 'Giữ máy tới khi họ cúp')),
      }),
      h('div', { class: 'ba-xe' }, [1, 2, 3].map((k) => h('div', { class: `xe-cuu${xe(k) ? ' di' : ''}` }, h('b', null, `Xe ${k}`), h('span', null, xe(k) ? `còn ${xe(k)} lượt gọi nữa mới về` : 'ở trạm')))),
      h('div', { class: 'ban-do-song' }, h('div', null, h('h4', null, 'Bờ Đông'), h('p', { class: 'tram-o' }, 'Trạm ở bên này.'), h('ul', null, cv.duong.dong.map((x) => h('li', null, x)))), h('div', { class: 'song-nuoc' }, h('span', null, 'cầu')), h('div', null, h('h4', null, 'Bờ Tây'), h('ul', null, cv.duong.tay.map((x) => h('li', null, x))))),
      bangTin([['Tờ lịch trên tường', d.thuDau], ['Địa chỉ đã cử xe đêm nay', d.daCu.length ? d.daCu.map((x) => cv.diaChu(x)).join('; ') : 'chưa có']]),
    ];
  },
  nut(c) {
    const n = c.hd.lam.filter((x) => !x).length;
    const [a] = c.hd.lam;
    return { san: !n, chu: c.l.nguoi.length > 1 ? 'chốt cả hai' : VIEC[a] || (a ? `cử xe số ${a[2]}` : ''), thieu: n > 1 ? 'Còn hai cuộc gọi chưa quyết' : 'Còn một cuộc gọi chưa quyết' };
  },
};
