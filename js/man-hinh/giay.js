// The rule sheet: school paper, blue ink. The one object the whole game turns around.
import { h } from '../loi/dom.js';
import { luu, ghi } from '../loi/luu.js';
import { DIEU_CHUNG } from '../du-lieu/loi-chung.js';

export const soTay = (id) => luu.soTay[id] || (luu.soTay[id] = { dau: {}, chu: '' });

/** o: { pham: [numbers broken], dinh: [numbers tangled], khoanh: number, tinh: read only, tatCa: show every line } */
export function toGiay(cv, dem, o = {}) {
  const st = soTay(cv.id);
  const cot = luu.do.but ? 4 : 2;       // number of mark styles
  const dong = (x) => {
    const mo = o.tatCa || x.tu <= dem;
    const moi = !o.tatCa && x.tu === dem && dem > 1;
    const pham = (o.pham || []).includes(x.so);
    const lop = ['dieu', !mo && 'trong', moi && 'moi', pham && 'pham', (o.dinh || []).includes(x.so) && 'dinh', o.khoanh === x.so && 'khoanh', mo && st.dau[x.so] && !o.pham && `to-${st.dau[x.so]}`].filter(Boolean).join(' ');
    const than = [h('span', { class: 'so' }, x.so), h('span', { class: 'chu' }, mo ? x.chu : ''), moi && h('span', { class: 'chu-moi' }, 'mới'), o.tatCa && h('span', { class: 'chu-moi' }, `đêm ${x.tu}`)];
    if (o.tinh || !mo) return h('li', { class: lop }, than);
    return h('li', { class: lop }, h('button', {
      type: 'button', title: 'Bấm để đánh dấu',
      onclick(e) {
        st.dau[x.so] = ((st.dau[x.so] || 0) + 1) % (cot + 1);
        const li = e.currentTarget.parentNode;
        for (let i = 1; i <= 4; i++) li.classList.toggle(`to-${i}`, st.dau[x.so] === i);
        ghi();
      },
    }, than));
  };
  return h('div', { class: 'to-giay' },
    h('h2', null, cv.ten),
    h('ol', { class: 'cac-dieu' }, cv.luat.map(dong)),
    !o.gon && h('ul', { class: 'dieu-chung' }, DIEU_CHUNG.map((x) => h('li', null, x))));
}
