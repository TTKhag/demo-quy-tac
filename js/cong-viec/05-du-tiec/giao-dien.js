// Job 5 screen: a round table, an invitation card, and people who want answers.
import { h, hoa } from '../../loi/dom.js';
import { oNguoi, theNguoi, goiY } from '../../man-hinh/bo-phan.js';
import { noi } from '../../du-lieu/nhan-vat.js';

const HOA = { trang: 'trắng', do: 'đỏ' };
const bongHoa = (p) => h('span', { class: `hoa hoa-${p.mau} hoa-${p.ben}`, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="6" r="4.4"/><circle cx="18" cy="11" r="4.4"/><circle cx="16" cy="18" r="4.4"/><circle cx="8" cy="18" r="4.4"/><circle cx="6" cy="11" r="4.4"/></g><circle cx="12" cy="13" r="3" fill="#c9a24e"/></svg>' });

export default {
  tan: 58,
  moiChon: () => null,
  vao(c) { c.ui.nguoi = c.l.ai || null; },
  tinh: (c) => [`Đã đáp ${c.d.dap} trên ${c.d.soCau} câu`],

  than(c) {
    const { d, l, hd, ui, cv } = c;
    const p = d.ban.find((x) => x.id === ui.nguoi);
    const hoi = l.ai && d.ban.find((x) => x.id === l.ai);
    const mon = d.so.filter((x) => x.startsWith('Dọn món')).map((x) => x.slice(8).split('.')[0]);
    const lua = (k, chu, lop = '') => h('button', { type: 'button', class: `lua to${hd === k ? ' chon' : ''}${lop}`, onclick: () => c.dat(k) }, chu);
    let viec;
    if (l.loai === 'hoi') {
      viec = h('section', { class: 'cau-hoi-lon' }, h('p', { class: 'ai-hoi' }, `${hoi.ten} quay sang bạn:`), h('blockquote', null, l.cau),
        h('div', { class: 'quyet' }, l.chon.map((x) => lua(`dap:${x}`, hoa(x)))),
        h('div', { class: 'quyet phu' }, lua('nguoc', 'Hỏi ngược lại'), lua('im', 'Im lặng'), lua('ve', 'Đứng dậy ra về')));
    } else if (l.loai === 'mon') {
      viec = h('section', { class: 'cau-hoi-lon' }, h('blockquote', null, `Người ta dọn lên món ${l.mon}. ${l.ta}`),
        h('div', { class: 'quyet' }, lua('an', 'Gắp một miếng'), lua('khong', 'Không động đũa')), h('div', { class: 'quyet phu' }, lua('ve', 'Đứng dậy ra về')));
    } else {
      viec = h('section', { class: 'cau-hoi-lon' }, h('p', { class: 'ai-hoi' }, `${hoi.ten} cầm ly đứng dậy:`), h('blockquote', null, l.loi),
        h('div', { class: 'quyet' }, lua('nang', 'Nâng ly'), lua('up', 'Úp ly xuống')), h('div', { class: 'quyet phu' }, lua('ve', 'Đứng dậy ra về')));
    }
    return [
      d.tinBan && goiY(d.tinBan),
      h('div', { class: 'ban-tiec' }, d.ban.map((x) => h('div', { class: `cho-ngoi${x.id === l.ai ? ' dang-hoi' : ''}` }, oNguoi(c, x, { chon: x.id === ui.nguoi, ao: x.den ? 'den' : undefined, phu: `hoa ${HOA[x.mau]}, ${x.ben === 'trai' ? 'trái' : 'phải'}` }), bongHoa(x)))),
      viec,
      p && theNguoi(c, p, { ao: p.den ? 'den' : undefined }),
      h('section', { class: 'thiep' }, h('h3', null, 'Thiệp mời'), h('p', null, `Cô dâu: ${d.dau}. Phải đáp ${d.soCau} câu rồi về.`),
        h('table', null, h('thead', null, h('tr', null, h('th', null, 'Người ta hỏi'), h('th', null, 'Thiệp ghi'), h('th', null, 'Đêm nay bạn đã đáp'))),
          h('tbody', null, d.chuDe.map((k) => h('tr', null, h('td', null, cv.chuDe[k].ten), h('td', null, d.thiep[k]), h('td', null, d.daNoi[k] || 'chưa'))))),
        c.luat(6) && h('p', { class: 'mo-ta-nho' }, mon.length ? `Các món đã dọn, theo thứ tự: ${mon.join('; ')}.` : 'Chưa dọn món nào.')),
    ];
  },
  // Never use d.rng here: a saved shift is replayed without the screens.
  chuyen(c, l, hd) {
    if (hd !== 'nguoc') return null;
    const m = c.cv.noiNguoc;
    return `Bạn hỏi lại: ${noi(m[Math.floor(Math.random() * m.length)], l.nguoi[0])}`;
  },
  nut: (c) => ({ san: !!c.hd, chu: { ve: 'đứng dậy ra về', im: 'im lặng', nguoc: 'hỏi ngược lại', an: 'gắp một miếng', khong: 'để yên đó', nang: 'nâng ly', up: 'úp ly' }[c.hd] || 'đáp', thieu: 'Chọn cách trả lời' }),
};
