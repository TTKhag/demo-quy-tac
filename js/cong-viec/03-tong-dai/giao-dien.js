// Job 3 screen: headset, three cars, a wall map with a river through it.
import { h } from '../../loi/dom.js';
import { theNguoi, bangTin } from '../../man-hinh/bo-phan.js';

export default {
  tan: 60,
  mua: (c) => c.l.troi === 'mưa',
  moiChon: () => ({ lam: null, coDia: false }),
  chuanHd(c) { c.hd.coDia = c.daHoi(c.l.nguoi[0].id).some((x) => x.id === 'dia'); },
  sauDien(c) { const p = c.l.nguoi[0]; if (c.hd.lam.startsWith('xe') && !c.daHoi(p.id).some((x) => x.id === 'dia')) c.hoi(p, 'dia'); },
  tinh: (c) => [c.l.troi === 'mưa' ? 'Ngoài trời mưa' : 'Ngoài trời tạnh', `Cuộc gọi ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { d, l, hd, cv } = c;
    const p = l.nguoi[0];
    const xe = (k) => d.xe[k - 1];
    return [
      theNguoi(c, { ...p, may: true }, {
        ten: `Đường dây số ${l.duongDay}`,
        duoi: h('div', { class: 'quyet' }, [1, 2, 3].map((k) => h('button', { type: 'button', class: `lua to${hd.lam === `xe${k}` ? ' chon' : ''}`, disabled: xe(k) > 0, onclick: () => c.sua((x) => { x.lam = `xe${k}`; }) }, `Cử xe số ${k}`)),
          h('button', { type: 'button', class: `lua to${hd.lam === 'chuyen' ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.lam = 'chuyen'; }) }, 'Chuyển cho trạm bên'),
          h('button', { type: 'button', class: `lua to${hd.lam === 'giu' ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.lam = 'giu'; }) }, 'Giữ máy tới khi họ cúp')),
      }),
      h('div', { class: 'ba-xe' }, [1, 2, 3].map((k) => h('div', { class: `xe-cuu${xe(k) ? ' di' : ''}` }, h('b', null, `Xe ${k}`), h('span', null, xe(k) ? `còn ${xe(k)} cuộc gọi nữa mới về` : 'ở trạm')))),
      h('div', { class: 'ban-do-song' }, h('div', null, h('h4', null, 'Bờ Đông'), h('p', { class: 'tram-o' }, 'Trạm ở bên này.'), h('ul', null, cv.duong.dong.map((x) => h('li', null, x)))), h('div', { class: 'song-nuoc' }, h('span', null, 'cầu')), h('div', null, h('h4', null, 'Bờ Tây'), h('ul', null, cv.duong.tay.map((x) => h('li', null, x))))),
      bangTin([['Tờ lịch trên tường', d.thuDau], ['Địa chỉ đã cử xe đêm nay', d.daCu.length ? d.daCu.map((x) => cv.diaChu(x)).join('; ') : 'chưa có']]),
    ];
  },
  nut: (c) => ({ san: !!c.hd.lam, chu: { giu: 'giữ máy', chuyen: 'chuyển đi' }[c.hd.lam] || (c.hd.lam ? `cử xe số ${c.hd.lam[2]}` : ''), thieu: 'Chưa quyết định cuộc gọi này' }),
};
