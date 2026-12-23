// Job 5 screen. Camera: one guest up close (the two beside them on the bench show at the edges),
// or 'ban' = the whole table.
import { h, hoa } from '../../loi/dom.js';
import { oNguoi, canhMat, nutLua, goiY } from '../../man-hinh/bo-phan.js';
import { noi } from '../../du-lieu/nhan-vat.js';

const HOA = { trang: 'trắng', do: 'đỏ' };
const bongHoa = (p) => h('span', { class: `hoa hoa-${p.mau} hoa-${p.ben}`, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="6" r="4.4"/><circle cx="18" cy="11" r="4.4"/><circle cx="16" cy="18" r="4.4"/><circle cx="8" cy="18" r="4.4"/><circle cx="6" cy="11" r="4.4"/></g><circle cx="12" cy="12.5" r="3" fill="#e0b04f"/></svg>' });
const ao = (p) => (p.den ? 'den' : undefined);
const VIEC = { ve: 'đứng dậy ra về', im: 'im lặng', nguoc: 'hỏi ngược lại', an: 'gắp một miếng', khong: 'để yên đó', nang: 'nâng ly', up: 'úp ly' };
const caHai = (l) => l.loai === 'hoi' && !!l.mon;      // a dish and a question in the same breath

/** What you can answer or do right now. Shown under the asker, and under the table when only a dish came. */
function traLoi(c) {
  const { l, hd } = c;
  const hai = caHai(l);
  const co = (o, k) => (hai && o ? !!hd && hd[o] === k : hd === k);
  const dat = (o, k) => c.dat(hai && o ? { an: null, noi: null, ...(hd && typeof hd === 'object' ? hd : {}), [o]: k } : k);
  const n = (o, k, chu) => ({ chu, chon: co(o, k), khi: () => dat(o, k) });
  const ve = n(null, 've', 'Đứng dậy về');
  return [
    l.mon && h('p', { class: 'mon-len' }, h('b', null, `${hoa(l.mon)} dọn lên.`), ` ${l.ta}`),
    l.mon && nutLua([n('an', 'an', 'Gắp một miếng'), n('an', 'khong', 'Không động đũa')]),
    l.loai === 'hoi' && nutLua(l.chon.map((x) => n('noi', `dap:${x}`, hoa(x)))),
    l.loai === 'hoi' ? nutLua([n('noi', 'nguoc', 'Hỏi ngược lại'), n('noi', 'im', 'Im lặng'), ve], { cot: 3, lop: 'phu' }) : l.loai === 'ly' ? nutLua([n(null, 'nang', 'Nâng ly'), n(null, 'up', 'Úp ly xuống'), ve], { cot: 3 }) : nutLua([ve], { cot: 1, lop: 'phu' }),
  ];
}

function motNguoi(c, p) {
  const { d, l, cv } = c;
  const i = d.ban.indexOf(p);
  const a = cv.nuaBan(d.ban.length);
  const dangHoi = p.id === l.ai;
  const sat = cv.satBen(d.ban, p);
  // The camera looks at them from across the table, so their neighbours keep the order of the bench.
  const ben = (q) => q && { p: q, ao: ao(q), nghe: dangHoi && l.loai === 'hoi' && sat.includes(q), them: bongHoa(q) };
  const cungDay = (j) => (j >= 0 && j < d.ban.length && (j < a) === (i < a) ? d.ban[j] : null);
  const hoi = l.ai && d.ban.find((x) => x.id === l.ai);
  return {
    gan: true, thu: i, phia: Math.sign((i < a ? i : i - a) - 1),
    canh: canhMat(c, p, { nen: 'tiec', ao: ao(p), gan: bongHoa(p), lui: { chu: 'Cả bàn', khoa: 'ban' }, trai: ben(cungDay(i - 1)), phai: ben(cungDay(i + 1)) }),
    duoi: dangHoi
      ? [h('div', { class: 'loi-noi mot' }, h('div', { class: 'loi-chu' }, h('p', { class: 'dap' }, l.cau || l.loi), h('p', { class: 'hoi' }, l.loai === 'hoi' ? `Hỏi chuyện: ${cv.chuDe[l.chuDe].ten.toLowerCase()}` : 'Mời ly'))), traLoi(c)]
      : [h('div', { class: 'loi-noi mot' }, h('div', { class: 'loi-chu' }, h('p', { class: 'dap' }, p.chuyen))), hoi && nutLua([{ chu: `Quay lại ${hoi.ten}`, phu: 'đang đợi bạn', khi: () => c.nhin(hoi.id) }], { cot: 1 })],
  };
}

function caBan(c) {
  const { d, l, cv } = c;
  const a = cv.nuaBan(d.ban.length);
  const hoi = l.ai && d.ban.find((x) => x.id === l.ai);
  const ghe = (ds) => h('div', { class: 'day-ghe' }, ds.map((x) => oNguoi(c, x, { lop: x.id === l.ai ? 'dang-hoi' : '', ao: ao(x), them: bongHoa(x), phu: `hoa ${HOA[x.mau]}, ${x.ben === 'trai' ? 'trái' : 'phải'}` })));
  return {
    canh: [
      d.tinBan && goiY(d.tinBan),
      h('div', { class: 'ban-tiec' }, ghe(d.ban.slice(0, a)), h('div', { class: 'mat-ban' }, l.mon ? h('span', { class: 'dia-an' }, l.mon) : h('span', { class: 'dia-khong' })), ghe(d.ban.slice(a)),
        h('p', { class: 'nghe-duoc' }, 'Bạn đáp ai thì người đó và người ngồi sát bên, cùng dãy ghế, nghe được.')),
    ],
    duoi: hoi ? [h('p', { class: 'nhac' }, 'Bấm vào từng người để nhìn kỹ và nghe họ nhận gì.'), nutLua([{ chu: `Quay lại ${hoi.ten}`, phu: 'đang đợi bạn', khi: () => c.nhin(hoi.id) }], { cot: 1 })] : traLoi(c),
  };
}

export default {
  tan: 58,
  moiChon: () => null,
  vao(c) { c.ui.nhin = c.l.ai || 'ban'; },
  tinh: (c) => [`Đã đáp ${c.d.dap} trên ${c.d.soCau} câu`],
  ve: (c, p) => ({ ao: ao(p) }),
  canh(c) {
    const p = c.d.ban.find((x) => x.id === c.ui.nhin);
    return p ? motNguoi(c, p) : caBan(c);
  },
  cua: (c) => [{
    id: 'thiep', ten: 'Thiệp', tieuDe: 'Thiệp mời', hinh: 'thiep',
    than: ({ d, cv }) => {
      const mon = d.so.filter((x) => x.startsWith('Dọn món')).map((x) => x.slice(8).split('.')[0]);
      return h('div', { class: 'thiep' }, h('p', null, 'Cô dâu: ', h('b', null, d.dau), `. Phải đáp ${d.soCau} câu rồi về.`),
        h('table', null, h('thead', null, h('tr', null, h('th', null, 'Người ta hỏi'), h('th', null, 'Thiệp ghi'), h('th', null, 'Đêm nay bạn đã đáp'))),
          h('tbody', null, d.chuDe.map((k) => h('tr', { class: c.l.chuDe === k ? 'dang' : '' }, h('td', null, cv.chuDe[k].ten), h('td', null, d.thiep[k]), h('td', null, d.daNoi[k] || 'chưa'))))),
        c.luat(6) && h('p', null, mon.length ? `Đã dọn, theo thứ tự: ${mon.join('; ')}.` : 'Chưa dọn món nào.'));
    },
  }],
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
