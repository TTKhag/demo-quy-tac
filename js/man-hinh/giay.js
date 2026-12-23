// The rule sheet: school paper, blue ink. The one object the whole game turns around.
import { h, thay } from '../loi/dom.js';
import { luu, ghi } from '../loi/luu.js';
import { phat } from '../loi/am-thanh.js';
import { DIEU_CHUNG } from '../du-lieu/loi-chung.js';
import { hinh } from './bo-phan.js';

export const soTay = (id) => luu.soTay[id] || (luu.soTay[id] = { dau: {}, chu: '' });

const chung = () => h('ul', { class: 'dieu-chung' }, DIEU_CHUNG.map((x) => h('li', null, x)));

/**
 * The sheet cut to the size of its box: pages instead of scrolling. Text size and page breaks are worked
 * out from the real height each time the box changes. Tapping a rule opens the slip at the foot:
 * what the words mean, and the marker pens.
 * o: { st: { trang, chon } kept by the caller, dem1: first night of new rules to flag, khoanh, nutThem }
 */
const CO = [[21, 32], [20, 30], [19, 27], [18, 24], [17, 22]];     // font size, line height
export function toLuat(cv, dem, o = {}) {
  const st = o.st || {};
  const so = soTay(cv.id);
  const ds = cv.luat.filter((x) => x.tu <= dem);
  const ol = h('ol', { class: 'cac-dieu' });
  const hop = h('div', { class: 'giay-hop' }, ol);
  const tab = h('div', { class: 'giay-tab', role: 'group', 'aria-label': 'Trang giấy' });
  const mieng = h('div', { class: 'mieng-giay', 'aria-live': 'polite' });
  const e = h('div', { class: 'to-giay cat-trang' }, h('div', { class: 'giay-dau' }, h('h2', null, cv.ten), tab), hop, mieng);
  let trang = [ds];
  let coChung = false;      // the general lines fit under the last page

  const dong = (x) => {
    const lop = ['dieu', dem > 1 && x.tu === dem && 'moi', st.chon === x.so && 'dang', o.khoanh === x.so && 'khoanh', so.dau[x.so] && `to-${so.dau[x.so]}`].filter(Boolean).join(' ');
    return h('li', { class: lop, 'data-so': x.so }, h('button', { type: 'button', 'aria-pressed': st.chon === x.so ? 'true' : 'false', onclick: () => { st.chon = st.chon === x.so ? null : x.so; phat('bam'); ve(); } },
      h('span', { class: 'so' }, x.so), h('span', { class: 'chu' }, x.chu, dem > 1 && x.tu === dem && h('span', { class: 'chu-moi' }, ' mới'))));
  };
  const dat = ([f, l]) => { e.style.setProperty('--co', `${f}px`); e.style.setProperty('--o', `${l}px`); };

  // Try big text on one page first, then smaller, then more pages.
  function chia() {
    hop.classList.remove('cuon');
    const cao = hop.clientHeight;
    if (!cao) return;
    const do2 = (co) => { dat(co); thay(ol, ds.map(dong), h('li', { class: 'do-chung' }, chung())); const li = [...ol.children].map((x) => x.offsetHeight); return { co, chung: li.pop(), li }; };
    const tong = (m) => m.reduce((s, x) => s + x, 0);
    const kq = CO.map(do2);
    for (const k of kq.slice(0, 4)) if (tong(k.li) <= cao) { dat(k.co); trang = [ds]; coChung = tong(k.li) + k.chung <= cao; return; }
    for (const n of [2, 3, 4, 5]) {
      if (n > ds.length) break;
      for (const k of n === 2 ? kq.slice(0, 4) : kq) {
        // Balanced cut: the tallest page as short as possible, then all pages as even as possible.
        let tot = null;
        const thu = (tu, con, cat) => {
          if (con === 1) { const c = [...cat, ds.length]; const cc = c.map((x, i) => tong(k.li.slice(i ? c[i - 1] : 0, x))); const m = Math.max(...cc); const lech = cc.reduce((z, x) => z + x * x, 0); if (!tot || m < tot.m || (m === tot.m && lech < tot.lech)) tot = { m, lech, c }; return; }
          for (let i = tu + 1; i <= ds.length - con + 1; i++) thu(i, con - 1, [...cat, i]);
        };
        thu(0, n, []);
        if (tot && tot.m <= cao) {
          dat(k.co);
          trang = tot.c.map((x, i) => ds.slice(i ? tot.c[i - 1] : 0, x));
          coChung = tong(trang[n - 1].map((x) => k.li[ds.indexOf(x)])) + k.chung <= cao;
          return;
        }
      }
    }
    dat(CO[CO.length - 1]); trang = [ds]; coChung = true; hop.classList.add('cuon');      // tiny window: let it scroll
  }

  function ve() {
    const n = trang.length + (coChung ? 0 : 1);
    st.trang = Math.min(st.trang || 0, n - 1);
    const laChung = st.trang === trang.length;
    e.classList.toggle('co-tab', n > 1);
    thay(tab, n > 1 && [...trang.map((t) => (t.length === 1 ? `${t[0].so}` : `${t[0].so}${n > 4 ? '–' : ' tới '}${t[t.length - 1].so}`)), ...(coChung ? [] : ['Chung'])].map((chu, i) => {
      const moi = i < trang.length && dem > 1 && i !== st.trang && trang[i].some((x) => x.tu === dem);
      return h('button', { type: 'button', class: `${i === st.trang ? 'chon' : ''}${moi ? ' co-moi' : ''}`, 'aria-pressed': i === st.trang ? 'true' : 'false', onclick: () => { st.trang = i; phat('giay'); ve(); } }, chu);
    }));
    thay(ol, laChung ? h('li', null, chung()) : trang[st.trang].map(dong), !laChung && coChung && st.trang === trang.length - 1 && h('li', null, chung()));
    const x = ds.find((y) => y.so === st.chon);
    // With all three colours at hand the pens are plain swatches, so the row still fits a narrow phone.
    const o3 = luu.do.but;
    const to = (i, chu) => h('button', { type: 'button', class: `but but-${i}${o3 && i !== 2 ? ' but-o' : ''}${(so.dau[x.so] || 0) === i ? ' chon' : ''}`, title: chu, 'aria-label': chu, 'aria-pressed': (so.dau[x.so] || 0) === i ? 'true' : 'false', onclick: () => { so.dau[x.so] = so.dau[x.so] === i ? 0 : i; ghi(); phat('bam'); ve(); } }, o3 && i !== 2 ? hinh('but') : chu);
    thay(mieng, x
      ? [h('p', null, h('b', null, `Điều ${x.so}. `), x.ro), h('div', { class: 'cac-but' }, to(1, 'Tô vàng'), o3 && to(3, 'Tô xanh'), o3 && to(4, 'Tô hồng'), to(2, 'Làm mờ'), o.nutThem)]
      : [h('p', { class: 'mo' }, 'Bấm vào một điều để đọc phần nói rõ và đánh dấu.'), o.nutThem && h('div', { class: 'cac-but' }, o.nutThem)]);
  }
  const toiDieu = (sd) => { const i = trang.findIndex((t) => t.some((x) => x.so === sd)); if (i >= 0) st.trang = i; };
  /** Shows rule sd: turns to its page and opens the slip. */
  e.moDieu = (sd) => { st.chon = sd; toiDieu(sd); ve(); };
  let cao = 0;
  let rong = 0;
  let lan = 0;
  new ResizeObserver(() => {
    if (hop.offsetHeight === cao && hop.offsetWidth === rong) return;
    cao = hop.offsetHeight; rong = hop.offsetWidth;
    chia();
    if (!lan++ && (o.khoanh || (st.chon && st.trang === undefined))) toiDieu(o.khoanh || st.chon);
    ve();
  }).observe(hop);
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { cao = 0; if (e.isConnected) { chia(); ve(); } });
  ve();
  return e;
}

/** Plain list: the first screen, the death screen and the full rule book. o: { pham, chi: [numbers], ro, tatCa } */
export function toTinh(cv, o = {}) {
  return h('div', { class: `to-giay${o.gon ? ' trich' : ''}` },
    !o.gon && h('h2', null, cv.ten),
    h('ol', { class: 'cac-dieu' }, cv.luat.filter((x) => !o.chi || o.chi.includes(x.so)).map((x) => h('li', { class: `dieu${(o.pham || []).includes(x.so) ? ' pham' : ''}` },
      h('span', { class: 'so' }, x.so), h('span', { class: 'chu' }, h('span', { class: 'cau-luat' }, x.chu), o.tatCa && h('span', { class: 'chu-moi' }, ` đêm ${x.tu}`), o.ro && h('span', { class: 'ro' }, x.ro))))),
    !o.gon && chung());
}
