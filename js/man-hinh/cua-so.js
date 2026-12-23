// One pop-up window at a time, laid over a screen that never scrolls.
// The phone's Back button closes the window instead of leaving the shift.
//
// The page behind is NOT made inert on purpose. Chrome can leave an element that has just been animated
// marked as inert after the flag is taken off again, and then half the screen no longer reacts to taps.
// The backdrop already catches every tap; the Tab key is kept inside by hand.
import { h, thay } from '../loi/dom.js';
import { bieuTuong } from '../ve/bieu-tuong.js';

let mo = null;
const NHAN = 'button:not(:disabled), a[href], input, textarea';
function phim(e) {
  if (!mo) return;
  if (e.key === 'Escape') { dongCua(); return; }
  if (e.key !== 'Tab') return;
  const ds = [...mo.e.querySelectorAll(NHAN)];
  const i = ds.indexOf(document.activeElement);
  if (i > 0 && i < ds.length - 1) return;
  if (i === 0 && !e.shiftKey && ds.length > 1) return;
  if (i === ds.length - 1 && i > 0 && e.shiftKey) return;
  e.preventDefault();
  ds[i < 0 || (i === ds.length - 1 && !e.shiftKey) ? 0 : ds.length - 1].focus();
}
addEventListener('popstate', () => { if (mo) go(); });

/** ve() returns the content; call veCua() after the game state changes. */
export function moCua({ id, ten, lop = '', ve, khiDong }) {
  const truoc = mo ? mo.truoc : document.activeElement;
  const coLich = mo ? mo.coLich : dayLich();
  if (mo) { mo.e.remove(); if (mo.khiDong) mo.khiDong(); }
  const than = h('div', { class: 'cua-than' });
  const e = h('div', { class: 'lop-cua', onclick: (x) => { if (x.target === e) dongCua(); } },
    h('div', { class: `cua ${lop}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': ten },
      h('header', { class: 'cua-dau' }, h('h2', null, ten), h('button', { type: 'button', class: 'cua-x', 'aria-label': 'Đóng', onclick: dongCua, html: bieuTuong('dong') })), than));
  mo = { id, e, than, ve, khiDong, truoc, coLich };
  document.body.append(e);
  document.addEventListener('keydown', phim);
  thay(than, ve());
  coGian(than);
  requestAnimationFrame(() => { e.classList.add('hien'); if (mo && mo.e === e) e.querySelector('.cua-x').focus({ preventScroll: true }); });
}
export const cuaDangMo = () => mo && mo.id;
export function veCua() {
  if (!mo) return;
  const y = mo.than.scrollTop;
  const i = [...mo.than.querySelectorAll('button')].indexOf(document.activeElement);
  thay(mo.than, mo.ve());
  coGian(mo.than);
  mo.than.scrollTop = y;
  const b = i >= 0 && mo.than.querySelectorAll('button')[i];
  if (b) b.focus({ preventScroll: true });
}
export function dongCua() {
  if (!mo) return;
  if (!mo.coLich) { go(); return; }
  if (mo.dangLui) return;              // a quick second tap must not go back twice and leave the shift
  const cu = mo;
  cu.dangLui = true;
  history.back();
  setTimeout(() => { if (mo === cu) go(); }, 300);     // Back did nothing: close anyway
}
/** Closes at once and leaves the history alone: for when the whole page is changing. */
export function dongNgay() { if (mo) go(); }
function dayLich() { try { history.pushState({ cua: 1 }, ''); return true; } catch { return false; } }
function go() {
  const { e, truoc, khiDong } = mo;
  mo = null;
  document.removeEventListener('keydown', phim);
  e.classList.remove('hien');
  e.classList.add('dang-dong');          // lets taps through while it fades
  setTimeout(() => e.remove(), 220);
  if (truoc && truoc.isConnected) truoc.focus({ preventScroll: true });
  if (khiDong) khiDong();
}

/** Shrinks the text of a window step by step until everything fits without scrolling. */
export function coGian(hop, co = ['', '15px', '14px', '13.5px', '13px', '12.5px', '12px']) {
  for (const c of co) { hop.style.fontSize = c; if (hop.scrollHeight <= hop.clientHeight + 1) return true; }
  return false;
}
