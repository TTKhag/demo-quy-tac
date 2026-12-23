// Building blocks shared by the job screens.
// A shift is one fixed screen: the scene on top (a board, or one face up close), the talk and the choices
// below it, the dock at the foot. Anything longer opens in a window.
import { h } from '../loi/dom.js';
import { chanDung, bongNguoi } from '../ve/chan-dung.js';
import { phongNen } from '../ve/phong-nen.js';
import { bieuTuong } from '../ve/bieu-tuong.js';
import { NV } from '../du-lieu/nhan-vat.js';

// Always draw from the cast file: job data may reuse the name "ve" for a bus ticket.
const net = (p) => (NV[p.nv] || p).ve;
export const hinh = (k) => h('span', { class: 'hinh', html: bieuTuong(k) });

export function mat(p, opt = {}) {
  const lop = `mat${opt.lop ? ` ${opt.lop}` : ''}`;
  if (p.giau) return h('span', { class: lop, html: bongNguoi('cua') });
  if (p.may) return h('span', { class: lop, html: bongNguoi('may') });
  return h('span', { class: lop, html: chanDung(net(p), { mauAo: opt.ao, kinhDen: opt.kinhDen, tinh: opt.tinh, quy: opt.quy }) });
}

const dauNghi = (c, id) => { const k = c.dau(id); return k && h('span', { class: `nghi nghi-${k}`, title: k === 'la' ? c.cv.la : 'người thật' }, k === 'la' ? '?' : '✓'); };

/** Small face button. o: { chu, phu, chon, ao, kinhDen, onclick, lop, them } */
export function oNguoi(c, p, o = {}) {
  return h('button', { type: 'button', class: `o-nguoi${o.chon ? ' chon' : ''}${o.lop ? ` ${o.lop}` : ''}`, 'data-ai': p.id, onclick: o.onclick || (() => c.nhin(p.id)) },
    mat(p, { tinh: true, ao: o.ao, kinhDen: o.kinhDen }), dauNghi(c, p.id), o.them, h('span', { class: 'o-ten' }, o.chu || p.ten), o.phu && h('span', { class: 'o-phu' }, o.phu));
}

/** Steps the camera back or somewhere else: { chu, khoa } */
export const nutLui = (c, o) => h('button', { type: 'button', class: 'nut-lui', onclick: () => c.nhin(o.khoa) }, hinh('lui'), o.chu);

// One button, three states: not sure yet, stranger, real person.
function nutNghi(c, p) {
  const k = c.dau(p.id) || '';
  const sau = { '': 'la', la: 'that', that: null }[k];
  return h('button', { type: 'button', class: `nut-nghi${k ? ` nghi-${k}` : ''}`, 'aria-label': `Đánh dấu ${p.ten}. Đang là: ${k === 'la' ? c.cv.la : k ? 'người thật' : 'chưa rõ'}`, onclick: () => c.datDau(p.id, sau) },
    k === 'la' ? `? ${c.cv.la}` : k ? '✓ người thật' : 'Đánh dấu');
}

/**
 * One face up close, in its place. o: { nen, mua, ao, kinhDen, ten, phu, trai, phai, lui, khongDau, gan: overlay on the portrait, thay }
 * trai / phai: whoever stands beside, { p, khoa, chu, nghe, ao, kinhDen }. Tapping them turns the camera.
 */
export function canhMat(c, p, o = {}) {
  const ben = (x, phia) => x && h('button', { type: 'button', class: `ke-ben ${phia}${x.nghe ? ' nghe' : ''}`, 'aria-label': `Quay sang ${x.chu || x.p.ten}${x.nghe ? ', người này nghe được bạn' : ''}`, onclick: () => c.nhin(x.khoa || x.p.id) },
    h('span', { class: 'ke-hinh' }, mat(x.p, { tinh: true, ao: x.ao, kinhDen: x.kinhDen }), dauNghi(c, x.p.id), x.them),
    h('span', { class: 'ke-ten' }, phia === 'trai' && hinh('lui'), h('span', null, x.chu || x.p.ten), phia === 'phai' && hinh('toi')), x.nghe && h('span', { class: 'ke-nghe' }, hinh('nghe'), 'nghe được'));
  const ta = o.thay === undefined ? (p.nhin || []).join(' ') : o.thay;
  return h('div', { class: 'canh-gan' },
    h('div', { class: 'nen', html: phongNen(o.nen, { mua: o.mua }) }),
    h('div', { class: 'khung-mat' }, ben(o.trai, 'trai'), ben(o.phai, 'phai'), h('div', { class: 'dung-day' }, mat(p, { lop: 'to', ao: o.ao, kinhDen: o.kinhDen }), o.gan)),
    h('div', { class: 'goc-tren' }, o.lui ? nutLui(c, o.lui) : h('span'), !o.khongDau && nutNghi(c, p)),
    h('div', { class: 'loi-ta' }, h('h2', null, o.ten || p.ten, o.phu && h('small', null, o.phu)), ta && h('p', null, ta)));
}

const ngoac = (s) => (/^[“"]/.test(s) || /: “/.test(s) ? s : `“${s}”`);
/** What this person said when they came. Narration (p.lang) goes without quotation marks. */
const loiMo = (p) => (p.mo ? (p.lang ? p.mo : ngoac(p.mo)) : p.chuyen ? ngoac(p.chuyen) : '');

/** The talk: one question and its answer at a time. o: { mo: text instead of the opening line, sau: extra under it } */
export function loiNoi(c, p, o = {}) {
  const { cv } = c;
  const k = (c.ui.cau || {})[p.id];
  const soi = (cv.soi || []).find((q) => q.id === k);
  const cau = (cv.cauHoi || []).find((q) => q.id === k);
  const n = c.daHoi(p.id).length;
  const mo = o.mo === undefined ? loiMo(p) : o.mo;
  return h('div', { class: `loi-noi${soi ? ' xem' : ''}`, 'aria-live': 'polite' },
    h('div', { class: 'loi-chu' },
      (cau || soi) && h('p', { class: 'hoi' }, cau ? `Bạn hỏi: ${cau.chu}` : `${soi.chu}.`),
      h('p', { class: 'dap' }, cau ? ngoac(p.hoi[k]) : soi ? p.soi[k] : mo),
      !cau && !soi && o.sau),
    n > 0 && h('button', { type: 'button', class: 'nut-hoso', 'aria-label': `Xem lại mọi điều đã hỏi ${p.ten}`, onclick: () => c.hoSo(p) }, hinh('ho-so'), h('span', null, n)));
}

/** Question chips. An asked one stays, dimmed: tapping it again only shows the answer again. */
export function hangHoi(c, p) {
  const { cv } = c;
  const da = c.daHoi(p.id);
  const dang = (c.ui.cau || {})[p.id];
  const nut = (q, laSoi) => {
    const roi = da.some((x) => x.id === q.id && !!x.soi === laSoi);
    return h('button', { type: 'button', class: `cau${laSoi ? ' soi' : ''}${roi ? ' da' : ''}${dang === q.id ? ' dang' : ''}`, 'data-hoi': q.id, 'aria-label': `${q.chu}${roi ? ' (đã hỏi, xem lại)' : ''}`, onclick: () => (roi ? c.xemLai(p, q.id) : laSoi ? c.soi(p, q.id) : c.hoi(p, q.id)) }, q.ngan || q.chu);
  };
  return h('div', { class: 'cau-hoi' }, (cv.cauHoi || []).filter((q) => p.hoi && p.hoi[q.id] !== undefined).map((q) => nut(q, false)), (cv.soi || []).filter((q) => p.soi && p.soi[q.id] !== undefined).map((q) => nut(q, true)));
}

/** Everything already asked and seen, on one page. */
export function toHoSo(c, p, o = {}) {
  const { cv } = c;
  const mo = loiMo(p);
  return h('div', { class: 'ho-so' },
    h('div', { class: 'ho-so-dau' }, mat(p, { tinh: true, ao: o.ao, kinhDen: o.kinhDen }), h('div', null, h('p', null, (p.nhin || []).join(' ')), mo && h('p', { class: 'dap' }, mo))),
    h('dl', null, c.daHoi(p.id).map((x) => { const q = (x.soi ? cv.soi : cv.cauHoi).find((y) => y.id === x.id); return h('div', { class: x.soi ? 'xem' : '' }, h('dt', null, q.chu), h('dd', null, x.soi ? p.soi[x.id] : ngoac(p.hoi[x.id]))); })));
}

/** Big choices in a grid. ds: [{ chu, phu, chon, tat, khi, lop }]; o: { cot, lop } */
export const nutLua = (ds, o = {}) => h('div', { class: `lua-chon${o.lop ? ` ${o.lop}` : ''}`, style: { '--cot': o.cot || 2 } }, ds.filter(Boolean).map((x) => h('button', { type: 'button', class: `lua${x.chon ? ' chon' : ''}${x.lop ? ` ${x.lop}` : ''}`, 'aria-pressed': x.chon === undefined ? null : x.chon ? 'true' : 'false', disabled: x.tat, onclick: x.khi }, x.chu, x.phu && h('small', null, x.phu))));

export const goiY = (chu) => h('p', { class: 'goi-y' }, chu);
/** The person standing before / after place i in a row of people, for the edges of the close-up. */
export const haiBen = (ds, i, ve = (p) => ({ p })) => ({ trai: i > 0 ? ve(ds[i - 1], i - 1) : null, phai: i >= 0 && i < ds.length - 1 ? ve(ds[i + 1], i + 1) : null });

/** A place without a face in it: a telephone, a house front. o: { nen, mua, ten, phu, ta, lui, giua } */
export const canhNen = (c, o) => h('div', { class: 'canh-gan' }, h('div', { class: 'nen', html: phongNen(o.nen, { mua: o.mua }) }), h('div', { class: 'khung-mat' }, o.giua),
  h('div', { class: 'goc-tren' }, o.lui && nutLui(c, o.lui)), h('div', { class: 'loi-ta' }, h('h2', null, o.ten, o.phu && h('small', null, o.phu)), o.ta && h('p', null, o.ta)));
