// Job 6 screen: the cabin, whoever waits outside, and nine buttons.
import { h } from '../../loi/dom.js';
import { oNguoi, theNguoi } from '../../man-hinh/bo-phan.js';

const vach = (n) => (n ? `đã đóng cửa ${n} lần` : 'mới vào');

export default {
  tan: 41,
  moiChon: (d, l) => ({ ra: [], giu: [], vao: l.nguoi.map(() => null), bam: null }),
  sauDien(c) { c.hd.giu = c.l.xinRa.filter((x) => !c.hd.ra.includes(x)); },
  vao(c) { c.ui.nguoi = c.l.nguoi[0] ? c.l.nguoi[0].id : c.l.xinRa[0] || null; },
  tinh: (c) => [`Lần dừng ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { d, l, hd, ui } = c;
    const p = [...l.nguoi, ...d.trong].find((x) => x.id === ui.nguoi);
    const i = l.nguoi.indexOf(p);
    const xin = p && l.xinRa.includes(p.id);
    const tangNoi = (x) => (c.daHoi(x.id).some((y) => y.id === 'tang') ? (x.toi === null ? 'không nói số' : `tầng ${x.toi}`) : 'chưa hỏi tầng');
    const chonRa = (ra) => c.sua((x) => { x.ra = x.ra.filter((y) => y !== p.id); x.giu = x.giu.filter((y) => y !== p.id); (ra ? x.ra : x.giu).push(p.id); });
    return [
      h('div', { class: 'thang' },
        h('div', { class: 'tang-so' }, h('span', null, 'Tầng'), h('b', null, d.tang)),
        h('div', { class: 'cabin' }, h('span', { class: 'nhan' }, `Trong thang, ${d.trong.length} người`),
          h('div', { class: 'hang-nguoi' }, d.trong.length ? d.trong.map((x) => oNguoi(c, x, { chon: x.id === ui.nguoi, lop: `nho${hd.ra.includes(x.id) ? ' ra' : ''}${l.xinRa.includes(x.id) ? ' xin' : ''}`, ao: x.ao, phu: l.xinRa.includes(x.id) ? (hd.ra.includes(x.id) ? 'cho ra' : hd.giu.includes(x.id) ? 'giữ lại' : 'xin ra') : tangNoi(x) })) : h('p', { class: 'mo-ta-nho' }, 'Không có ai.')))),
      l.nguoi.length > 0 && h('div', { class: 'hang-nguoi ngoai' }, h('span', { class: 'nhan' }, 'Đợi ở cửa'), l.nguoi.map((x, k) => oNguoi(c, x, { chon: x.id === ui.nguoi, lop: 'nho', ao: x.ao, phu: hd.vao[k] === null ? 'chưa quyết' : hd.vao[k] ? 'cho vào' : 'để lại' }))),
      p && theNguoi(c, p, {
        ao: p.ao, phu: i < 0 ? `Đang ở trong thang, ${vach(p.dem)}.` : null,
        giua: xin && h('p', { class: 'xem' }, `${p.ten} bước ra phía cửa, đòi xuống ở tầng ${d.tang}.`),
        duoi: i >= 0 ? h('div', { class: 'quyet' }, h('button', { type: 'button', class: `lua to${hd.vao[i] === true ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.vao[i] = true; }) }, 'Cho vào'), h('button', { type: 'button', class: `lua to${hd.vao[i] === false ? ' chon' : ''}`, onclick: () => c.sua((x) => { x.vao[i] = false; }) }, 'Để lại'))
          : xin && h('div', { class: 'quyet' }, h('button', { type: 'button', class: `lua to${hd.ra.includes(p.id) ? ' chon' : ''}`, onclick: () => chonRa(true) }, 'Cho ra'), h('button', { type: 'button', class: `lua to${hd.giu.includes(p.id) ? ' chon' : ''}`, onclick: () => chonRa(false) }, 'Giữ lại trong thang')),
      }),
      h('div', { class: 'bang-nut' }, h('p', { class: 'mo-ta-nho' }, 'Nút sáng là tầng có đèn gọi.'), h('div', { class: 'cac-nut-tang' }, [7, 8, 9, 4, 5, 6, 1, 2, 3].map((t) => h('button', { type: 'button', class: `nut-tang${l.goi.includes(t) ? ' goi' : ''}${hd.bam === t ? ' chon' : ''}`, 'aria-pressed': hd.bam === t ? 'true' : 'false', onclick: () => c.sua((x) => { x.bam = t; }) }, t)))),
    ];
  },
  nut(c) {
    const { d, l, hd } = c;
    const n = hd.vao.filter((x) => x === null).length;
    const m = l.xinRa.filter((x) => !hd.ra.includes(x) && !hd.giu.includes(x)).length;
    const so = d.trong.length - hd.ra.length + hd.vao.filter(Boolean).length;
    const thieu = m ? `Còn ${m} người xin ra chưa quyết` : n ? `Còn ${n} người ở cửa chưa quyết` : so > c.cv.SUC_CHUA ? `Thang chỉ chứa được ${c.cv.SUC_CHUA} người` : 'Chưa bấm tầng nào';
    return { san: !m && !n && so <= c.cv.SUC_CHUA && !!hd.bam, chu: `đóng cửa, bấm ${hd.bam}`, thieu };
  },
};
