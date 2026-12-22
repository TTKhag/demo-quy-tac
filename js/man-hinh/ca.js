// One night at work: read the sheet, play the turns, die or go home.
import { h, thay, bao, doi } from '../loi/dom.js';
import { batDauCa, sinhLuot, giai, luatMoi } from '../loi/ca-dem.js';
import { gioChu } from '../loi/thoi-gian.js';
import { hatMoi } from '../loi/ngau-nhien.js';
import { luu, ghi, sao, soDemQua, dauBan } from '../loi/luu.js';
import { phat, moNen, tatNen } from '../loi/am-thanh.js';
import { CHUYEN, SANG } from '../du-lieu/loi-chung.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NV, NHAN_VAT } from '../du-lieu/nhan-vat.js';
import { toGiay, soTay } from './giay.js';
import { dienCanhChet } from '../ve/canh-chet.js';

const GIU = 750;      // how long the confirm button must be held, ms
const ngau = (m) => m[Math.floor(Math.random() * m.length)];

export function manCa(goc, { cv, dem, hat, gd, lamTiep, di }) {
  const P = { d: null, l: null, hd: null, ui: {}, hoi: {}, dau: {}, hds: [], hoiSinh: 0, phuKien: false, kinh: false, khoanh: null, ban: false, xong: false, tab: 'luat' };
  const lc = CHUYEN[cv.id];
  document.body.style.setProperty('--sang', cv.mau);
  document.body.dataset.viec = cv.id;

  // ---------- what the job screens can use ----------
  const c = {
    cv, dem,
    get d() { return P.d; }, get l() { return P.l; }, get hd() { return P.hd; }, get ui() { return P.ui; },
    dau: (id) => P.dau[id],
    datDau(id, k) { P.dau[id] = P.dau[id] === k ? null : k; phat('bam'); ve(); },
    daHoi: (id) => P.hoi[id] || [],
    hoi(p, id) {
      if (P.ban) return;
      const da = c.daHoi(p.id).filter((x) => !x.soi).map((x) => x.id);
      const v = cv.xetHoi ? cv.xetHoi(P.d, P.l, id, da, p) : [];
      (P.hoi[p.id] = P.hoi[p.id] || []).push({ id });
      if (v.length) { phamLuat(v); return; }
      phat('noi');
      ve();
    },
    soi(p, id) { if (P.ban) return; (P.hoi[p.id] = P.hoi[p.id] || []).push({ id, soi: true }); phat('giay'); ve(); },
    moNguoi(id) { P.ui.nguoi = P.ui.nguoi === id && gd.dongDuoc ? null : id; phat('bam'); ve(); if (matchMedia('(max-width: 999px)').matches) requestAnimationFrame(() => { const e = goc.querySelector('.nguoi'); if (e && e.getBoundingClientRect().bottom > innerHeight - 90) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); },
    sua(f) { if (P.ban) return; f(P.hd); phat('bam'); ve(); },
    dat(v) { if (P.ban) return; P.hd = v; phat('bam'); ve(); },
    luat: (so) => P.d.luat.has(so),
    ve: () => ve(),
  };

  // ---------- before the shift ----------
  function truocCa() {
    tatNen();
    const moi = luatMoi(cv, dem);
    const chet = luu.chet[`${cv.id}-${dem}`] || 0;
    thay(goc, h('main', { class: 'truoc-ca' },
      h('header', { class: 'truoc-dau' },
        h('button', { class: 'nut-chu', type: 'button', onclick: () => di('#/') }, 'Về nhà'),
        h('h1', null, `Đêm ${dem}`),
        h('p', { class: 'viec-lam' }, cv.viec),
        dem > 1 && moi.length > 0 && h('p', { class: 'them-dieu' }, `Đêm nay tờ giấy thêm ${moi.length > 1 ? `${moi.length} điều: ` : 'điều '}${moi.join(', ')}.`),
        dem > 1 && !moi.length && h('p', { class: 'them-dieu' }, 'Đêm nay không thêm điều nào. Những người tới thì khác.'),
        chet > 0 && h('p', { class: 'them-dieu' }, chet === 1 ? 'Bạn đã chết ở đêm này một lần.' : `Bạn đã chết ở đêm này ${chet} lần.`)),
      toGiay(cv, dem),
      h('section', { class: 'ghi-chu-viec' }, h('h2', null, 'Cách làm việc'), h('ul', null, cv.ghiChu.map((x) => h('li', null, x)))),
      h('div', { class: 'chan-truoc' }, h('button', { class: 'chot san', type: 'button', onclick: vaoCa }, 'Vào ca'))));
    scrollTo(0, 0);
  }

  function vaoCa() {
    phat('chuong');
    P.hat = hat || hatMoi();
    P.d = batDauCa(cv, dem, P.hat, luu.ten || 'Khang');
    P.hds = [];
    luotMoi();
  }

  // Replays the saved actions: same code + same answers = same night.
  function choiTiep(s) {
    try {
      P.hat = s.hat;
      P.d = batDauCa(cv, dem, s.hat, s.ten);
      for (const x of s.hds) { const l = sinhLuot(cv, P.d); cv.apDung(P.d, l, x); }
      Object.assign(P, { hds: s.hds, hoi: s.hoi || {}, dau: s.dau || {}, hoiSinh: s.hoiSinh || 0, phuKien: s.phuKien, kinh: s.kinh });
      luotMoi();
    } catch { luu.dangDo = null; ghi(); truocCa(); }
  }
  function luuDo() {
    luu.dangDo = { v: dauBan(cv, NHAN_VAT), cv: cv.id, dem, hat: P.hat, ten: P.d.ten, hds: P.hds, hoi: P.hoi, dau: P.dau, hoiSinh: P.hoiSinh, phuKien: P.phuKien, kinh: P.kinh };
    ghi();
  }

  // ---------- turns ----------
  function luotMoi() {
    P.l = sinhLuot(cv, P.d);
    if (!P.l || (P.l.ket && !P.l.loai)) { quaDem(); return; }
    P.hd = (gd.moiChon || cv.moiChon || (() => null))(P.d, P.l);
    P.ui = {};
    P.khoanh = null;
    P.ban = false;
    if (gd.vao) gd.vao(c);
    luuDo();
    moNen(gd.tan || 55, !!(gd.mua && gd.mua(c)));
    if (P.l.loai === 'dien-thoai' || P.l.loai === 'goi') phat('reo');
    ve();
    scrollTo(0, 0);
  }

  async function chot() {
    if (P.ban) return;
    const n = gd.nut(c);
    if (!n.san) return;
    P.ban = true;
    const { d, l } = P;
    if (gd.chuanHd) gd.chuanHd(c);
    const { hd } = P;
    const v = cv.xet(d, l, hd, d.luat);
    if (v.length) { phamLuat(v); return; }
    if (cv.tot && !d.matDuong && !l.ket && !cv.tot(d, l, hd)) {
      const g = giai(cv, d, l);
      d.matDuong = { lam: cv.moTa(d, l, hd), nen: g && cv.moTa(d, l, g), so: d.luot + 1 };
    }
    const coLa = l.nguoi && cv.xetNguoi && l.nguoi.some((p) => cv.xetNguoi(d, l, p).length);
    const suyt = (coLa || l.dinh.length >= 5) && Math.random() < 0.42;
    P.hds.push(JSON.parse(JSON.stringify(hd)));
    cv.apDung(d, l, hd);
    luuDo();
    phat('chot');
    await chuyenCanh(gd.chuyen ? gd.chuyen(c, l, hd) || ngau(suyt ? lc.suyt : lc.chuyen) : ngau(suyt ? lc.suyt : lc.chuyen), suyt, () => { if (!P.xong) luotMoi(); });
  }

  // Black card between turns. giua() runs while the screen is covered: dealing a turn can take a moment.
  async function chuyenCanh(chu, lau, giua) {
    const e = h('div', { class: 'chuyen-canh' }, h('p', null, chu));
    document.body.append(e);
    await doi(20);
    e.classList.add('hien');
    await doi(320);
    const t0 = performance.now();
    if (giua) giua();
    await doi(Math.max(60, (luu.caiDat.thu ? 160 : lau ? 1600 : 850) - (performance.now() - t0)));
    e.classList.remove('hien');
    setTimeout(() => e.remove(), 420);
  }

  // ---------- drawing ----------
  function ve() {
    const { d, l } = P;
    const cu = document.activeElement;
    const nho = cu && goc.contains(cu) && cu.tagName === 'BUTTON' ? cu.textContent : null;
    const y = scrollY;
    const n = gd.nut(c);
    const g = l.gio === undefined ? '' : gioChu(l.gio);
    thay(goc,
      h('div', { class: 'khung-ca' },
        h('main', { class: 'ca' },
          h('header', { class: 'dau-ca' },
            h('button', { class: 'nut-chu', type: 'button', onclick: ve_nha }, 'Về nhà'),
            h('div', { class: 'dong-ho' }, gd.gio ? gd.gio(c) : g),
            h('ul', { class: 'tinh-hinh' }, h('li', null, `Đêm ${dem}`), (gd.tinh ? gd.tinh(c) : []).filter(Boolean).map((x) => h('li', null, x)))),
          h('div', { class: `san-khau san-${cv.id}` }, gd.than(c)),
          luu.caiDat.thu && khungThu()),
        khungGiay()),
      h('footer', { class: 'chan-ca' },
        h('button', { class: 'mep-giay', type: 'button', onclick: moGiay }, h('span', null, 'Tờ quy tắc')),
        nutChot(n)));
    if (nho) { const b = [...goc.querySelectorAll('button')].find((x) => x.textContent === nho); if (b) b.focus({ preventScroll: true }); }
    scrollTo(0, y);
  }

  function ve_nha() { luuDo(); di('#/'); }

  function nutChot(n) {
    const chu = luu.caiDat.giu ? `Giữ để ${n.chu || lc.chot}` : hoaDau(n.chu || lc.chot);
    if (!n.san) return h('button', { class: 'chot', type: 'button', disabled: true }, n.thieu || chu);
    let hen = null;
    const b = h('button', { class: 'chot san', type: 'button' }, h('span', null, chu));
    if (!luu.caiDat.giu) { b.addEventListener('click', chot); return b; }
    const vao = (e) => { if (hen || P.ban) return; if (e.pointerId !== undefined) b.setPointerCapture?.(e.pointerId); b.classList.add('giu'); hen = setTimeout(() => { hen = null; b.classList.remove('giu'); chot(); }, GIU); };
    const ra = () => { clearTimeout(hen); hen = null; b.classList.remove('giu'); };
    b.addEventListener('pointerdown', vao);
    for (const x of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(x, ra);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); vao(e); } });
    b.addEventListener('keyup', ra);
    return b;
  }

  // ---------- the sheet, notes and log ----------
  function noiDungGiay() {
    const st = soTay(cv.id);
    const tab = [['luat', 'Quy tắc'], ['viec', 'Cách làm'], ['ghi', 'Ghi chú'], ['so', 'Nhật ký']];
    let than;
    if (P.tab === 'luat') than = [toGiay(cv, dem, { khoanh: P.khoanh }), luu.do.kinh && h('button', { class: 'nut-phu', type: 'button', disabled: P.kinh, onclick: soiKinh }, P.kinh ? 'Kính lúp đã dùng đêm nay' : 'Dùng kính lúp cho lượt này')];
    if (P.tab === 'viec') than = h('div', { class: 'to-giay thuong' }, h('h2', null, 'Cách làm việc'), h('p', null, cv.viec), h('ul', null, cv.ghiChu.map((x) => h('li', null, x))));
    if (P.tab === 'ghi') than = h('div', { class: 'to-giay thuong' }, h('h2', null, 'Ghi chú của bạn'), h('textarea', { rows: 12, placeholder: 'Viết gì cũng được. Giữ lại cho những đêm sau.', value: st.chu, oninput: (e) => { st.chu = e.target.value; ghi(); } }));
    if (P.tab === 'so') than = h('div', { class: 'to-giay thuong' }, h('h2', null, 'Nhật ký ca'), P.d.so.length ? h('ol', { class: 'nhat-ky' }, P.d.so.map((x) => { const i = x.indexOf(' · '); return h('li', null, i > 0 ? [h('b', null, x.slice(0, i)), ' ', x.slice(i + 3)] : x); })) : h('p', null, 'Chưa có gì để ghi.'));
    return [h('div', { class: 'the-giay', role: 'tablist' }, tab.map(([k, chu]) => h('button', { type: 'button', role: 'tab', 'aria-selected': P.tab === k ? 'true' : 'false', class: P.tab === k ? 'chon' : '', onclick: () => { P.tab = k; phat('giay'); veGiay(); } }, chu))), h('div', { class: 'giay-cuon' }, than)];
  }
  function khungGiay() { return h('aside', { class: 'khung-giay', 'aria-label': 'Tờ quy tắc' }, noiDungGiay()); }
  let tam = null;
  function veGiay() {
    const e = goc.querySelector('.khung-giay');
    if (e) { const y = e.querySelector('.giay-cuon').scrollTop; thay(e, noiDungGiay()); e.querySelector('.giay-cuon').scrollTop = y; }
    if (tam) { thay(tam.querySelector('.tam-giay'), noiDungGiay(), nutDong()); tam.querySelector('.the-giay .chon').focus({ preventScroll: true }); }
  }
  const nutDong = () => h('button', { class: 'dong-giay', type: 'button', onclick: dongGiay }, 'Cất tờ giấy');
  function moGiay() {
    if (tam) return;
    phat('giay');
    P.tab = 'luat';
    tam = h('div', { class: 'phu-giay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tờ quy tắc', onclick: (e) => { if (e.target === tam) dongGiay(); } }, h('div', { class: 'tam-giay' }, noiDungGiay(), nutDong()));
    document.body.append(tam);
    document.addEventListener('keydown', phimGiay);
    requestAnimationFrame(() => { if (!tam) return; tam.classList.add('hien'); tam.querySelector('.dong-giay').focus({ preventScroll: true }); });
  }
  const phimGiay = (e) => { if (e.key === 'Escape') dongGiay(); };
  function dongGiay() {
    if (!tam) return;
    document.removeEventListener('keydown', phimGiay);
    phat('giay');
    const t = tam; tam = null;
    t.classList.remove('hien');
    setTimeout(() => t.remove(), 280);
  }
  function soiKinh() {
    const ds = (P.l.dinh || []).filter((x) => cv.luat.find((y) => y.so === x).tu <= dem);
    if (!ds.length) { bao('Kính lúp mờ đi. Lượt này nó không thấy gì.'); return; }
    P.kinh = true; P.phuKien = true;
    P.khoanh = ngau(ds);
    luuDo();
    veGiay();
  }

  // ---------- breaking a rule ----------
  async function phamLuat(v) {
    P.ban = true;
    if (luu.do.bua > 0 && !(P.l && P.l.ket)) {
      luu.do.bua--; P.phuKien = true; ghi();
      phat('tat');
      await chuyenCanh(`Lá bùa trong túi áo cháy rụi. Điều ${v[0].so} vừa bị phạm.`, true);
      P.ban = false;
      ve();
      return;
    }
    dongGiay();
    tatNen();
    const { d, l } = P;
    const k = `${cv.id}-${dem}`;
    luu.chet[k] = (luu.chet[k] || 0) + 1;
    if (!luu.vet.includes(cv.id)) luu.vet.push(cv.id);
    const daXem = luu.xemChet.includes(cv.chet.canh);
    if (!daXem) luu.xemChet.push(cv.chet.canh);
    ghi();
    await dienCanhChet(cv, { ten: d.ten, nguoi: (l.nguoi || []).map((p) => NV[p.nv]).filter(Boolean), boQua: daXem });
    if (P.xong) return;
    veChet(v, l.ket ? null : giai(cv, d, l));
  }

  function veChet(v, dung) {
    const { d, l } = P;
    const pham = [...new Set(v.map((x) => x.so))];
    const dinh = [...new Set([...pham, ...(l.dinh || [])])].sort((a, b) => a - b);
    const cachDung = dung && cv.moTa(d, l, dung);
    const lai = () => { luu.dangDo = null; ghi(); const h2 = luu.do.xu ? P.hat : null; di(`#/ca/${cv.id}/${dem}${h2 ? `/${h2}` : ''}`, true); };
    thay(goc, h('main', { class: 'mo-xe' },
      h('h1', null, `Bạn phạm điều ${pham.slice(0, 2).join(' và ')}`),
      h('div', { class: 'vi-sao' }, v.slice(0, 3).map((x) => h('p', null, x.vi))),
      l.ket && d.matDuong && h('p', { class: 'mat-duong' }, `Thật ra bạn đã hết đường từ lượt ${d.matDuong.so}, khi bạn chọn: ${d.matDuong.lam}${d.matDuong.nen ? ` Lúc đó phải: ${d.matDuong.nen}` : ''}`),
      h('div', { class: 'to-giay trich' }, h('ol', { class: 'cac-dieu' }, dinh.map((so) => h('li', { class: `dieu${pham.includes(so) ? ' pham' : ''}` }, h('span', { class: 'so' }, so), h('span', { class: 'chu' }, cv.luat.find((x) => x.so === so).chu))))),
      h('p', { class: 'giai-thich' }, dinh.length > pham.length ? `Lượt này dính ${dinh.length} điều cùng lúc. Điều gạch đỏ là điều bạn phạm.` : 'Điều gạch đỏ là điều bạn phạm.'),
      cachDung && h('details', { class: 'cach-dung' }, h('summary', null, 'Xem một cách đúng'), h('p', null, cachDung)),
      h('div', { class: 'cac-nut' },
        h('button', { class: 'chot san', type: 'button', onclick: lai }, `Làm lại đêm ${dem}`),
        !P.hoiSinh && !l.ket && h('button', { class: 'nut-phu', type: 'button', onclick: hoiSinh }, 'Xem quảng cáo, quay lại lượt vừa rồi'),
        h('button', { class: 'nut-chu', type: 'button', onclick: () => { luu.dangDo = null; ghi(); di('#/'); } }, 'Về nhà'))));
    scrollTo(0, 0);
  }

  // Placeholder for a rewarded ad: once per night, back to the moment before the mistake.
  async function hoiSinh() {
    P.hoiSinh = 1;
    const dem3 = h('b', null, '3');
    const e = h('div', { class: 'quang-cao' }, h('div', null, h('p', null, 'Chỗ này sẽ là quảng cáo có thưởng.'), h('p', null, 'Bản thử không gắn quảng cáo thật. Quay lại sau ', dem3, ' giây.')));
    document.body.append(e);
    for (let i = 3; i > 0; i--) { dem3.textContent = i; await doi(1000); }
    e.remove();
    P.ban = false;
    luuDo();
    moNen(gd.tan || 55, !!(gd.mua && gd.mua(c)));
    ve();
    scrollTo(0, 0);
    bao('Bạn mở mắt. Vẫn là lúc đó.');
  }

  // ---------- morning ----------
  function quaDem() {
    tatNen();
    phat('sang');
    const k = `${cv.id}-${dem}`;
    const chet = luu.chet[k] || 0;
    const cu = sao(cv.id, dem);
    const moi = chet === 0 ? 3 : chet < 3 ? 2 : 1;
    const goc0 = dem <= 5 ? 100 : 200;
    const tien = [[cu ? 'Tiền công, làm lại nên nhận một nửa' : 'Tiền công', cu ? goc0 / 2 : goc0]];
    if (!cu && chet === 0) tien.push(['Không chết lần nào', 50]);
    if (!cu && !P.phuKien) tien.push(['Không dùng phụ kiện', 50]);
    const tong = tien.reduce((s, x) => s + x[1], 0);
    luu.qua[cv.id] = luu.qua[cv.id] || [];
    for (let i = 0; i < dem - 1; i++) luu.qua[cv.id][i] = luu.qua[cv.id][i] || 0;
    const truoc = soDemQua(cv.id);
    luu.qua[cv.id][dem - 1] = Math.max(cu, moi);
    luu.xu += tong;
    luu.chet[k] = 0;
    luu.dangDo = null;
    ghi();
    const xongHet = truoc < 10 && soDemQua(cv.id) === 10;
    const sau = CONG_VIEC[CONG_VIEC.indexOf(cv) + 1];
    const them = dem < 10 ? luatMoi(cv, dem + 1) : [];
    thay(goc, h('main', { class: 'sang-ra' },
      h('h1', null, xongHet ? 'Việc này xong rồi' : `Hết đêm ${dem}`),
      h('p', { class: 'sang-loi' }, ngau(SANG)),
      h('div', { class: 'cua-so-sao', role: 'img', 'aria-label': `${moi} trên 3` }, [1, 2, 3].map((i) => h('span', { class: i <= moi ? 'sang' : '' }))),
      h('table', { class: 'tien-cong' }, h('tbody', null, tien.map(([a, b]) => h('tr', null, h('td', null, a), h('td', null, `${b} xu`))), h('tr', { class: 'tong' }, h('td', null, 'Cộng'), h('td', null, `${tong} xu`)))),
      xongHet && sau && h('p', { class: 'tin-moi' }, 'Điện thoại rung. Có tin nhắn mới.'),
      xongHet && !sau && h('p', { class: 'tin-moi' }, 'Điện thoại im. Lần đầu tiên sau mười hai công việc.'),
      them.length > 0 && h('p', { class: 'tin-moi' }, `Đêm mai tờ giấy thêm điều ${them.join(', ')}.`),
      h('div', { class: 'cac-nut' },
        dem < 10 && h('button', { class: 'chot san', type: 'button', onclick: () => di(`#/ca/${cv.id}/${dem + 1}`) }, `Sang đêm ${dem + 1}`),
        h('button', { class: dem < 10 ? 'nut-phu' : 'chot san', type: 'button', onclick: () => di('#/') }, 'Về nhà'))));
    if (xongHet) setTimeout(() => phat('tin'), 900);
    scrollTo(0, 0);
  }

  // ---------- test drawer ----------
  function khungThu() {
    const { d, l } = P;
    const g = l.ket ? null : giai(cv, d, l);
    const la = (l.nguoi || []).map((p) => [p, cv.xetNguoi ? cv.xetNguoi(d, l, p) : []]);
    const dien = () => { P.hd = JSON.parse(JSON.stringify(g)); if (gd.sauDien) gd.sauDien(c); };
    return h('details', { class: 'khung-thu', open: P.moThu, ontoggle: (e) => { P.moThu = e.target.open; } }, h('summary', null, 'Chế độ thử'),
      h('p', null, `Mã đêm ${P.hat}, lượt ${d.luot + 1}. `, h('button', { type: 'button', class: 'nut-chu', onclick: () => { const s = JSON.stringify({ viec: cv.id, dem, ma: P.hat, luot: d.luot + 1, da: P.hds, dangChon: P.hd }); navigator.clipboard?.writeText(s).then(() => bao('Đã chép mã lượt này.'), () => bao(s, 8)); } }, 'Chép để báo lỗi')),
      h('p', null, l.ket ? `Lượt này không còn cách đúng nào${d.matDuong ? `, vì ở lượt ${d.matDuong.so} đã chọn sai đường` : ''}.` : `Dính các điều: ${l.dinh.join(', ')}.`),
      la.some(([, x]) => x.length) && h('ul', null, la.filter(([, x]) => x.length).map(([p, x]) => h('li', null, `${p.ten}: ${x.map(([so, vi]) => `${vi} (điều ${so})`).join(' ')}`))),
      g && h('p', null, `Một cách đúng: ${cv.moTa(d, l, g)}`),
      h('div', { class: 'day' },
        g && h('button', { type: 'button', class: 'lua', onclick: () => { dien(); ve(); } }, 'Điền đáp án'),
        g && h('button', { type: 'button', class: 'lua', onclick: () => { dien(); chot(); } }, 'Điền rồi chốt'),
        h('button', { type: 'button', class: 'lua', onclick: quaDem }, 'Cho qua đêm'),
        h('button', { type: 'button', class: 'lua', onclick: () => phamLuat([{ so: cv.luat[0].so, vi: 'Chết thử để xem cảnh.' }]) }, 'Chết thử')));
  }

  if (lamTiep) choiTiep(lamTiep); else truocCa();
  return () => { P.xong = true; tatNen(); dongGiay(); delete document.body.dataset.viec; };
}
const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1);
