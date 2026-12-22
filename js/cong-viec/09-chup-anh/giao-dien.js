// Job 9 screen: a family line you can rearrange, and three kinds of light.
import { h } from '../../loi/dom.js';
import { mat, theNguoi, chonMot } from '../../man-hinh/bo-phan.js';

export default {
  tan: 51,
  vao(c) { c.ui.nguoi = c.hd.thuTu[0]; },
  tinh: (c) => [`Nhóm ${c.d.luot + 1} trên ${c.d.tong}`],

  than(c) {
    const { l, hd, ui } = c;
    const ng = (id) => l.nguoi.find((p) => p.id === id);
    const p = ng(ui.nguoi);
    const vi = hd.thuTu.indexOf(ui.nguoi);
    const doiCho = (a, b) => c.sua((x) => { [x.thuTu[a], x.thuTu[b]] = [x.thuTu[b], x.thuTu[a]]; });
    const bam = (id) => { if (ui.doi && ui.doi !== id) { const a = hd.thuTu.indexOf(ui.doi); ui.doi = null; doiCho(a, hd.thuTu.indexOf(id)); return; } ui.doi = null; c.moNguoi(id); };
    return [
      h('div', { class: `khung-anh den-${hd.den || 'chua'}` }, h('div', { class: 'hang-chup', style: { '--n': hd.thuTu.length } }, hd.thuTu.map((id, i) => {
        const x = ng(id);
        const dau = c.dau(id);
        return h('div', { class: 'cho-dung' }, h('button', { type: 'button', class: `nguoi-chup${id === ui.nguoi ? ' chon' : ''}${ui.doi === id ? ' dang-doi' : ''}`, onclick: () => bam(id), 'aria-label': `Vị trí ${i + 1}, ${x.ten}` }, mat(x, { tinh: true, ao: x.ao, kinhDen: x.kinh }), dau && h('span', { class: `nghi nghi-${dau}` }, dau === 'la' ? '?' : '✓'), h('span', { class: 'o-ten' }, x.ten)),
          h('button', { type: 'button', class: `nhin-ong${hd.ngo[id] ? ' chon' : ''}`, 'aria-pressed': hd.ngo[id] ? 'true' : 'false', onclick: () => c.sua((y) => { y.ngo[id] = !y.ngo[id]; }) }, hd.ngo[id] ? 'nhìn máy' : 'nhìn chỗ khác'));
      })), h('div', { class: 'trai-phai' }, h('span', null, 'bên trái'), h('span', null, 'bên phải'))),
      ui.doi && h('p', { class: 'goi-y' }, `Bấm người muốn đổi chỗ với ${ng(ui.doi).ten}.`),
      p && h('div', { class: 'day giua' }, h('button', { type: 'button', class: 'lua', disabled: vi <= 0, onclick: () => doiCho(vi, vi - 1) }, 'Sang trái một chỗ'), h('button', { type: 'button', class: 'lua', disabled: vi >= hd.thuTu.length - 1, onclick: () => doiCho(vi, vi + 1) }, 'Sang phải một chỗ'), h('button', { type: 'button', class: `lua${ui.doi ? ' chon' : ''}`, onclick: () => { ui.doi = ui.doi ? null : ui.nguoi; c.ve(); } }, 'Đổi chỗ với người khác')),
      l.coDen && chonMot('Đèn', [{ id: 'chop', chu: 'Bật đèn chớp' }, { id: 'toi', chu: 'Chụp trong bóng tối' }, l.coDo && { id: 'do', chu: 'Dùng đèn đỏ' }], hd.den, (k) => c.sua((x) => { x.den = k; })),
      p && theNguoi(c, p, { ao: p.ao, kinhDen: p.kinh }),
    ];
  },
  nut: (c) => ({ san: !!c.hd.den, thieu: 'Chưa chọn đèn' }),
};
