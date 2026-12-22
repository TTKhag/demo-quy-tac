// Job 5 screen: two benches across a long table, an invitation card, and people who want answers.
import { h, hoa } from '../../loi/dom.js';
import { oNguoi, theNguoi, goiY } from '../../man-hinh/bo-phan.js';
import { noi } from '../../du-lieu/nhan-vat.js';

const HOA = { trang: 'trắng', do: 'đỏ' };
const bongHoa = (p) => h('span', { class: `hoa hoa-${p.mau} hoa-${p.ben}`, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="6" r="4.4"/><circle cx="18" cy="11" r="4.4"/><circle cx="16" cy="18" r="4.4"/><circle cx="8" cy="18" r="4.4"/><circle cx="6" cy="11" r="4.4"/></g><circle cx="12" cy="13" r="3" fill="#c9a24e"/></svg>' });
const VIEC = { ve: 'đứng dậy ra về', im: 'im lặng', nguoc: 'hỏi ngược lại', an: 'gắp một miếng', khong: 'để yên đó', nang: 'nâng ly', up: 'úp ly' };
const caHai = (l) => l.loai === 'hoi' && !!l.mon;      // a dish and a question in the same breath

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
    const hai = caHai(l);
    const co = (o, k) => (hai && o ? !!hd && hd[o] === k : hd === k);
    const dat = (o, k) => c.dat(hai && o ? { an: null, noi: null, ...(typeof hd === 'object' ? hd : {}), [o]: k } : k);
    const lua = (o, k, chu) => h('button', { type: 'button', class: `lua to${co(o, k) ? ' chon' : ''}`, 'aria-pressed': co(o, k) ? 'true' : 'false', onclick: () => dat(o, k) }, chu);
    const dungDay = lua(null, 've', 'Đứng dậy ra về');
    const phanMon = l.mon && [
      h('blockquote', null, `Người ta dọn lên món ${l.mon}. ${l.ta}`),
      h('div', { class: 'quyet' }, lua('an', 'an', 'Gắp một miếng'), lua('an', 'khong', 'Không động đũa'))];
    const phanHoi = l.loai === 'hoi' && [
      h('p', { class: 'ai-hoi' }, hai ? `Đúng lúc đó, ${hoi.ten} quay sang bạn:` : `${hoi.ten} quay sang bạn:`), h('blockquote', null, l.cau),
      h('div', { class: 'quyet' }, l.chon.map((x) => lua('noi', `dap:${x}`, hoa(x)))),
      h('div', { class: 'quyet phu' }, lua('noi', 'nguoc', 'Hỏi ngược lại'), lua('noi', 'im', 'Im lặng'))];
    const phanLy = l.loai === 'ly' && [
      h('p', { class: 'ai-hoi' }, `${hoi.ten} cầm ly đứng dậy:`), h('blockquote', null, l.loi),
      h('div', { class: 'quyet' }, lua(null, 'nang', 'Nâng ly'), lua(null, 'up', 'Úp ly xuống'))];
    const ghe = (ds) => h('div', { class: 'day-ghe' }, ds.map((x) => h('div', { class: `cho-ngoi${x.id === l.ai ? ' dang-hoi' : ''}` }, oNguoi(c, x, { chon: x.id === ui.nguoi, ao: x.den ? 'den' : undefined, phu: `hoa ${HOA[x.mau]}, ${x.ben === 'trai' ? 'trái' : 'phải'}` }), bongHoa(x))));
    const a = cv.nuaBan(d.ban.length);
    return [
      d.tinBan && goiY(d.tinBan),
      h('div', { class: 'ban-tiec' }, ghe(d.ban.slice(0, a)), h('div', { class: 'mat-ban' }, l.mon ? h('span', { class: 'dia-an' }, l.mon) : h('span', { class: 'dia-khong' })), ghe(d.ban.slice(a)),
        h('p', { class: 'nghe-duoc' }, 'Bạn đáp ai thì người đó và người ngồi sát bên, cùng dãy, nghe được.')),
      h('section', { class: `cau-hoi-lon${hai ? ' ca-hai' : ''}` }, phanMon, phanHoi, phanLy, h('div', { class: 'quyet phu' }, dungDay)),
      p && theNguoi(c, p, { ao: p.den ? 'den' : undefined }),
      h('section', { class: 'thiep' }, h('h3', null, 'Thiệp mời'), h('p', null, `Cô dâu: ${d.dau}. Phải đáp ${d.soCau} câu rồi về.`),
        h('table', null, h('thead', null, h('tr', null, h('th', null, 'Người ta hỏi'), h('th', null, 'Thiệp ghi'), h('th', null, 'Đêm nay bạn đã đáp'))),
          h('tbody', null, d.chuDe.map((k) => h('tr', null, h('td', null, cv.chuDe[k].ten), h('td', null, d.thiep[k]), h('td', null, d.daNoi[k] || 'chưa'))))),
        c.luat(6) && h('p', { class: 'mo-ta-nho' }, mon.length ? `Các món đã dọn, theo thứ tự: ${mon.join('; ')}.` : 'Chưa dọn món nào.')),
    ];
  },
  // Never use d.rng here: a saved shift is replayed without the screens.
  chuyen(c, l, hd) {
    if ((hd.noi || hd) !== 'nguoc') return null;
    const m = c.cv.noiNguoc;
    return `Bạn hỏi lại: ${noi(m[Math.floor(Math.random() * m.length)], l.nguoi[0])}`;
  },
  nut(c) {
    const { hd, l } = c;
    if (!caHai(l) || hd === 've') return { san: !!hd, chu: VIEC[hd] || 'đáp', thieu: l.loai === 'mon' ? 'Gắp hay không?' : 'Chọn cách trả lời' };
    const an = hd && hd.an, loi = hd && hd.noi;
    return { san: !!an && !!loi, chu: `${VIEC[an] || ''}, ${VIEC[loi] || 'đáp'}`, thieu: an ? 'Còn câu hỏi chưa đáp' : 'Còn món ăn trước mặt' };
  },
};
