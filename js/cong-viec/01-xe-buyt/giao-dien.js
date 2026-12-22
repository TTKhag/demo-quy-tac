// Job 1 screen: the bus seen from above, driver on the left, four rows of two seats.
import { h } from '../../loi/dom.js';
import { gioChu } from '../../loi/thoi-gian.js';
import { oNguoi, theNguoi, goiY, mat } from '../../man-hinh/bo-phan.js';

const canh = (g) => (g % 2 ? g + 1 : g - 1);
const vali = () => h('span', { class: 'vali', html: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="13" width="28" height="21" rx="3" fill="currentColor"/><path d="M15,13V8H25V13" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13,13V34M27,13V34" stroke="#0a0709" stroke-opacity=".5" stroke-width="2"/></svg>' });

/** Seats as they would be if the door closed now. */
function gheLuc(c) {
  const { d, l, hd } = c;
  let ghe = d.ghe.map((g) => (!g ? null : g.hanhLy ? { ...g } : { nguoi: g.nguoi.filter((p) => !hd.xuong.includes(p.id)) })).map((g) => (g && g.nguoi && !g.nguoi.length ? null : g));
  ghe = ghe.map((g) => (g && g.hanhLy && !ghe.some((k) => k && k.nguoi && k.nguoi.some((p) => p.id === g.cua)) ? null : g));
  l.nguoi.forEach((p, i) => { const g = hd.xep[i]; if (g) ghe[g] = { nguoi: [...(ghe[g] && ghe[g].nguoi ? ghe[g].nguoi : []), p], moi: true }; });
  l.nguoi.forEach((p, i) => { const g = hd.xep[i]; if (g && p.hanhLy && !ghe[canh(g)]) ghe[canh(g)] = { hanhLy: true, cua: p.id }; });
  return ghe;
}

export default {
  tan: 49,
  mua: (c) => c.l.troi === 'mưa',
  moiChon: (d, l) => ({ xuong: [], xep: l.nguoi.map(() => null) }),
  vao(c) { c.ui.nguoi = c.l.nguoi[0] && c.l.nguoi[0].id; },
  tinh: (c) => [c.l.troi === 'mưa' ? 'Trời mưa' : 'Trời tạnh', `Trạm ${c.d.luot + 1} trên ${c.d.tuyen.length}`],

  than(c) {
    const { d, l, hd, ui } = c;
    const ghe = gheLuc(c);
    const tren = d.ghe.flatMap((g) => (g && g.nguoi ? g.nguoi : []));
    const doi = l.nguoi.findIndex((p) => p.id === ui.dat);
    const bamGhe = (g) => {
      if (doi >= 0) { ui.dat = null; c.sua((x) => { x.xep[doi] = g; }); return; }
      const p = ghe[g] && ghe[g].nguoi && ghe[g].nguoi[0];
      if (p) c.moNguoi(p.id);
    };
    const o = (g) => {
      const x = ghe[g];
      const n = x && x.nguoi;
      const vai = n && n.find((p) => l.xin.includes(p.id)) ? 'xin xuống' : n && n.find((p) => l.ngu.includes(p.id)) ? 'đang ngủ' : null;
      return h('button', { type: 'button', class: `ghe${x ? ' co' : ''}${x && x.moi ? ' moi' : ''}${doi >= 0 ? ' cho-dat' : ''}${n && n.some((p) => p.id === ui.nguoi) ? ' chon' : ''}`, onclick: () => bamGhe(g), 'aria-label': `Ghế ${g}${n ? `, ${n.map((p) => p.ten).join(', ')}` : x ? ', hành lý' : ', không có ai'}` },
        h('span', { class: 'so-ghe' }, g),
        n && h('span', { class: 'ghe-mat' }, n.map((p) => mat(p, { tinh: true }))),
        n && c.dau(n[n.length - 1].id) && h('span', { class: `nghi nghi-${c.dau(n[n.length - 1].id)}` }, c.dau(n[n.length - 1].id) === 'la' ? '?' : '✓'),
        x && x.hanhLy && vali(),
        n && h('span', { class: 'ghe-ve' }, n.map((p) => p.ve.tram).join(', ')),
        vai && h('span', { class: 'ghe-vai' }, vai));
    };
    const p = [...l.nguoi, ...tren].find((x) => x.id === ui.nguoi);
    const i = l.nguoi.indexOf(p);
    const sau = d.tuyen.slice(d.luot + 1).map((t) => t || 'trạm không tên');
    return [
      h('div', { class: 'bien-led' }, h('span', { class: 'led' }, l.tram || '\u00a0'), h('span', { class: 'led-phu' }, l.tram ? `Trạm sau: ${sau[0] || 'cuối tuyến'}` : 'Bảng tên trạm trống trơn.')),
      h('div', { class: 'xe' }, h('div', { class: 'tai-xe', title: 'Tài xế', html: '<svg viewBox="0 0 40 80" aria-hidden="true"><path d="M9,20V60" stroke="#0c0a09" stroke-width="5" stroke-linecap="round"/><path d="M9,40H18" stroke="#0c0a09" stroke-width="4"/><rect x="19" y="18" width="17" height="44" rx="8" fill="#0c0a09"/><circle cx="27" cy="40" r="10" fill="#4a3a28"/><path d="M27,30A10,10 0 0 1 27,50Z" fill="#0c0a09"/></svg>' }),
        h('div', { class: 'cac-ghe' }, [1, 3, 5, 7].map((g) => h('div', { class: 'hang-ghe' }, o(g), o(g + 1))))),
      doi >= 0 && goiY(`Chọn một ghế cho ${l.nguoi[doi].ten}.${l.nguoi[doi].hanhLy ? ' Hành lý lớn sẽ nằm ở ghế bên cạnh.' : ''}`),
      hd.xuong.length > 0 && h('div', { class: 'hang-nguoi' }, h('span', { class: 'nhan' }, 'Cho xuống'), tren.filter((x) => hd.xuong.includes(x.id)).map((x) => oNguoi(c, x, { chon: ui.nguoi === x.id, lop: 'nho' }))),
      l.nguoi.length > 0 && h('div', { class: 'hang-nguoi' }, h('span', { class: 'nhan' }, 'Đợi ở cửa'), l.nguoi.map((x, k) => oNguoi(c, x, { chon: ui.nguoi === x.id, lop: 'nho', phu: hd.xep[k] === null ? 'chưa quyết' : hd.xep[k] ? `ghế ${hd.xep[k]}` : 'bỏ lại' }))),
      p && theNguoi(c, p, i >= 0 ? {
        duoi: h('div', { class: 'quyet' },
          h('button', { type: 'button', class: `lua to${hd.xep[i] || ui.dat === p.id ? ' chon' : ''}`, onclick: () => { ui.dat = p.id; c.sua((x) => { x.xep[i] = null; }); document.querySelector('.xe').scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, hd.xep[i] ? `Đổi ghế khác` : 'Cho lên, chọn ghế'),
          h('button', { type: 'button', class: `lua to${hd.xep[i] === 0 ? ' chon' : ''}`, onclick: () => { ui.dat = null; c.sua((x) => { x.xep[i] = 0; }); } }, 'Bỏ lại trạm')),
      } : {
        phu: `Vé ghi xuống ${p.ve.tram}, in lúc ${gioChu(p.ve.gio)}. Lên xe lúc ${gioChu(p.gioLen)}.`,
        giua: (l.xin.includes(p.id) || l.ngu.includes(p.id)) && h('p', { class: 'xem' }, l.ngu.includes(p.id) ? `${p.ten} đang ngủ, đầu gục vào thành ghế.` : `${p.ten} đứng dậy, xin xuống ở đây.`),
        duoi: h('div', { class: 'quyet' },
          h('button', { type: 'button', class: `lua to${hd.xuong.includes(p.id) ? ' chon' : ''}`, onclick: () => c.sua((x) => { if (!x.xuong.includes(p.id)) x.xuong.push(p.id); }) }, l.ngu.includes(p.id) ? 'Gọi dậy, cho xuống' : 'Cho xuống'),
          h('button', { type: 'button', class: `lua to${hd.xuong.includes(p.id) ? '' : ' chon'}`, onclick: () => c.sua((x) => { x.xuong = x.xuong.filter((y) => y !== p.id); }) }, 'Ngồi yên trên xe')),
      }),
      h('p', { class: 'mo-ta-nho' }, `Các trạm còn lại: ${sau.join(', ') || 'hết'}. Sau đó là cuối tuyến.`),
    ];
  },
  nut(c) {
    const n = c.hd.xep.filter((x) => x === null).length;
    return { san: !n, thieu: `Còn ${n} người ở cửa chưa quyết` };
  },
};
