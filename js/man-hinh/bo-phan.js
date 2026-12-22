// Widgets shared by the job screens.
import { h } from '../loi/dom.js';
import { chanDung, bongNguoi } from '../ve/chan-dung.js';
import { NV } from '../du-lieu/nhan-vat.js';

// Always draw from the cast file: job data may reuse the name "ve" for a bus ticket.
const net = (p) => (NV[p.nv] || p).ve;

export function mat(p, opt = {}) {
  const lop = `mat${opt.lop ? ` ${opt.lop}` : ''}`;
  if (p.giau) return h('span', { class: lop, html: bongNguoi('cua') });
  if (p.may) return h('span', { class: lop, html: bongNguoi('may') });
  return h('span', { class: lop, html: chanDung(net(p), { mauAo: opt.ao, kinhDen: opt.kinhDen, tinh: opt.tinh, quy: opt.quy }) });
}

/** Small face button. o: { chu, phu, chon, dau, ao, kinhDen, onclick, lop } */
export function oNguoi(c, p, o = {}) {
  const dau = c.dau(p.id);
  return h('button', {
    type: 'button', class: `o-nguoi${o.chon ? ' chon' : ''}${o.lop ? ` ${o.lop}` : ''}`, 'aria-pressed': o.chon ? 'true' : 'false', onclick: o.onclick || (() => c.moNguoi(p.id)),
  }, mat(p, { tinh: true, ao: o.ao, kinhDen: o.kinhDen }), dau && h('span', { class: `nghi nghi-${dau}`, title: dau === 'la' ? c.cv.la : 'người thật' }, dau === 'la' ? '?' : '✓'), h('span', { class: 'o-ten' }, o.chu || p.ten), o.phu && h('span', { class: 'o-phu' }, o.phu));
}

/** One row of mutually exclusive choices. ds: [{ id, chu, tat }] */
export function chonMot(nhan, ds, gia, doi, lop = '') {
  return h('div', { class: `chon-mot ${lop}`, role: 'group', 'aria-label': nhan },
    nhan && h('span', { class: 'nhan' }, nhan),
    h('div', { class: 'day' }, ds.filter(Boolean).map((x) => h('button', { type: 'button', class: `lua${gia === x.id ? ' chon' : ''}${x.lop ? ` ${x.lop}` : ''}`, 'aria-pressed': gia === x.id ? 'true' : 'false', disabled: x.tat, onclick: () => doi(x.id) }, x.chu))));
}

/** The person you are talking to: face, what you see, what they said, what you can still ask. */
export function theNguoi(c, p, o = {}) {
  const { cv } = c;
  const da = c.daHoi(p.id);
  const cau = (cv.cauHoi || []).filter((q) => p.hoi && p.hoi[q.id] !== undefined);
  const soi = (cv.soi || []).filter((q) => p.soi && p.soi[q.id] !== undefined);
  const noi = (s) => (/^[“"]/.test(s) || o.khongNgoac ? s : `“${s}”`);
  return h('section', { class: `nguoi${o.lop ? ` ${o.lop}` : ''}`, 'aria-label': p.ten },
    h('div', { class: 'nguoi-tren' },
      mat(p, { lop: 'lon', ao: o.ao, kinhDen: o.kinhDen }),
      h('div', { class: 'nguoi-tin' },
        h('h3', null, o.ten || p.ten),
        o.phu && h('p', { class: 'nguoi-phu' }, o.phu),
        (p.nhin || []).length > 0 && h('p', { class: 'nguoi-thay' }, p.nhin.join(' ')),
        !o.khongDau && h('div', { class: 'nghi-chon' }, h('span', null, 'Bạn nghĩ đây là'), [['that', 'người thật'], ['la', cv.la]].map(([k, chu]) => h('button', { type: 'button', class: `nghi-nut nghi-${k}${c.dau(p.id) === k ? ' chon' : ''}`, 'aria-pressed': c.dau(p.id) === k ? 'true' : 'false', onclick: () => c.datDau(p.id, k) }, chu))))),
    h('div', { class: 'thoai' },
      p.mo && h('p', { class: 'noi' }, noi(p.mo)),
      p.chuyen && h('p', { class: 'noi' }, noi(p.chuyen)),
      da.map((x) => (x.soi
        ? h('p', { class: 'xem' }, h('span', { class: 'xem-viec' }, `${soi.find((q) => q.id === x.id).chu}. `), p.soi[x.id])
        : [h('p', { class: 'hoi' }, `– ${cau.find((q) => q.id === x.id).chu}`), h('p', { class: 'noi' }, noi(p.hoi[x.id]))]))),
    o.giua,
    h('div', { class: 'cau-hoi' },
      cau.filter((q) => !da.some((x) => !x.soi && x.id === q.id)).map((q) => h('button', { type: 'button', class: 'cau', onclick: () => c.hoi(p, q.id) }, q.chu)),
      soi.filter((q) => !da.some((x) => x.soi && x.id === q.id)).map((q) => h('button', { type: 'button', class: 'cau soi', onclick: () => c.soi(p, q.id) }, q.chu))),
    o.duoi);
}

/** A line of facts pinned near the board: [[label, value], ...] */
export const bangTin = (ds, lop = '') => h('dl', { class: `bang-tin ${lop}` }, ds.filter(Boolean).map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b))));

export const goiY = (chu) => h('p', { class: 'goi-y' }, chu);
