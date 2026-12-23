// One night at work: read the sheet, play the turns, die or go home.
// The shift is one fixed screen: scene, talk, choices, dock. Nothing scrolls; the rest opens in windows.
//
// A job screen (giao-dien.js) provides:
//   vao(c)            sets c.ui.nhin, where the camera starts this turn
//   canh(c)           { gan, thu, canh, duoi }: gan = a face up close, thu = its place from left to right,
//                     canh = the scene, duoi = talk and choices under it
//   cua(c)            [{ id, ten, hinh, than(c), lop }] windows with a button in the dock
//   cuaPhu(c)         same, without a dock button: opened by c.moCua(id)
//   nut(c)            { san, chu, thieu } the confirm button
//   optional: moiChon, tinh, gio, chuyen, chuanHd, sauDien, tan, mua
import { h, thay, bao, doi } from '../loi/dom.js';
import { batDauCa, sinhLuot, giai, luatMoi } from '../loi/ca-dem.js';
import { gioChu } from '../loi/thoi-gian.js';
import { hatMoi } from '../loi/ngau-nhien.js';
import { luu, ghi, sao, soDemQua, dauBan } from '../loi/luu.js';
import { phat, moNen, tatNen } from '../loi/am-thanh.js';
import { CHUYEN, SANG } from '../du-lieu/loi-chung.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NV, NHAN_VAT } from '../du-lieu/nhan-vat.js';
import { toLuat, toTinh, soTay } from './giay.js';
import { moCua, veCua, dongCua, dongNgay, cuaDangMo, coGian } from './cua-so.js';
import { hinh, toHoSo } from './bo-phan.js';
import { dienCanhChet } from '../ve/canh-chet.js';

const GIU = 750;      // how long the confirm button must be held, ms
const RONG = matchMedia('(min-width: 1000px)');
const NHE = matchMedia('(prefers-reduced-motion: reduce)');
const ngau = (m) => m[Math.floor(Math.random() * m.length)];
const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const chep = (x) => JSON.parse(JSON.stringify(x));

export function manCa(goc, { cv, dem, hat, gd, lamTiep, di }) {
  const P = { d: null, l: null, hd: null, ui: {}, hoi: {}, dau: {}, hds: [], hoiSinh: 0, phuKien: false, kinh: false, khoanh: null, ban: false, xong: false, giay: {}, tabSo: 'so', may: null };
  let K = null;         // the fixed frame of a running shift: { hud, ong, duoi, dock, ben }
  const lc = CHUYEN[cv.id];
  document.body.style.setProperty('--sang', cv.mau);
  document.body.dataset.viec = cv.id;

  // ---------- what the job screens can use ----------
  const c = {
    cv, dem,
    get d() { return P.d; }, get l() { return P.l; }, get hd() { return P.hd; }, get ui() { return P.ui; },
    dau: (id) => P.dau[id],
    datDau(id, k) { P.dau[id] = k; phat('bam'); ve(); },
    daHoi: (id) => P.hoi[id] || [],
    hoi(p, id) {
      if (P.ban) return;
      const da = c.daHoi(p.id).filter((x) => !x.soi).map((x) => x.id);
      const v = cv.xetHoi ? cv.xetHoi(P.d, P.l, id, da, p) : [];
      (P.hoi[p.id] = P.hoi[p.id] || []).push({ id });
      if (v.length) { phamLuat(v); return; }
      phat('noi');
      c.xemLai(p, id, true);
    },
    soi(p, id) { if (P.ban) return; (P.hoi[p.id] = P.hoi[p.id] || []).push({ id, soi: true }); phat('giay'); c.xemLai(p, id, true); },
    xemLai(p, id, im) { (P.ui.cau = P.ui.cau || {})[p.id] = id; if (!im) phat('bam'); ve(); },
    nhin(khoa) { if (P.ban || P.ui.nhin === khoa) return; P.ui.nhin = khoa; phat('quay'); ve(); },
    hoSo(p) { const a = gd.ve ? gd.ve(c, p) : {}; phat('giay'); moCua({ id: 'ho-so', ten: p.ten, lop: 'cua-hoso', ve: () => toHoSo(c, p, a) }); },
    moCua: (id) => moCuaSo(id),
    sua(f, nhin) { if (P.ban) return; f(P.hd); if (nhin) P.ui.nhin = nhin; phat('bam'); ve(); },
    dat(v) { if (P.ban) return; P.hd = v; phat('bam'); ve(); },
    luat: (so) => P.d.luat.has(so),
    ve: () => ve(),
  };

  // ---------- before the shift ----------
  function truocCa() {
    tatNen();
    const moi = dem > 1 ? luatMoi(cv, dem) : [];
    const chet = luu.chet[`${cv.id}-${dem}`] || 0;
    const lanDau = dem === 1 && !chet && !sao(cv.id, 1);
    let mat2 = lanDau ? 'viec' : 'luat';
    const to = toLuat(cv, dem, { st: P.giay });
    const viec = h('div', { class: 'viec-hop' }, cachLam());
    const than = h('div', { class: 'truoc-than' });
    const chan = h('div', { class: 'truoc-chan' });
    const chon = h('div', { class: 'chon-mat', role: 'group' });
    const veMat = () => {
      thay(chon, [['viec', 'Cách làm việc'], ['luat', 'Tờ quy tắc']].map(([k, chu]) => h('button', { type: 'button', class: mat2 === k ? 'chon' : '', 'aria-pressed': mat2 === k ? 'true' : 'false', onclick: () => { mat2 = k; phat('giay'); veMat(); } }, chu)));
      thay(than, mat2 === 'viec' ? viec : to);
      thay(chan, mat2 === 'viec' && lanDau && !P.daDoc
        ? h('button', { class: 'chot san', type: 'button', onclick: () => { P.daDoc = true; mat2 = 'luat'; phat('giay'); veMat(); } }, 'Đọc tờ quy tắc')
        : h('button', { class: 'chot san', type: 'button', onclick: vaoCa }, 'Vào ca'));
      vua();
    };
    // Measured last, once everything around the box has its place, and again when the web font arrives.
    const vua = () => { if (mat2 === 'viec' && viec.isConnected) coGian(viec, ['16px', '15px', '14.5px', '14px', '13.5px', '13px', '12.5px', '12px']); };
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(vua);
    const tin = chet ? (chet === 1 ? 'Bạn đã chết ở đêm này một lần.' : `Bạn đã chết ở đêm này ${chet} lần.`) : dem > 1 && !moi.length ? 'Đêm nay không thêm điều nào. Những người tới thì khác.' : '';
    thay(goc, h('main', { class: 'truoc-ca' },
      h('header', { class: 'truoc-dau' }, h('button', { class: 'nut-tron', type: 'button', 'aria-label': 'Về nhà', onclick: () => di('#/') }, hinh('lui')), h('h1', null, `Đêm ${dem}`), h('p', null, cv.ten)),
      (tin || moi.length > 0) && h('div', { class: 'truoc-tin' }, tin && h('p', null, tin), moi.length > 0 && h('div', { class: 'them-dieu' }, h('span', null, 'Đêm nay thêm'), moi.map((so) => h('button', { type: 'button', onclick: () => { if (mat2 !== 'luat') { mat2 = 'luat'; veMat(); } phat('bam'); to.moDieu(so); } }, `điều ${so}`)))),
      chon, than, chan));
    veMat();
    scrollTo(0, 0);
  }
  const cachLam = () => h('div', { class: 'cach-lam' }, h('p', { class: 'viec-lam' }, cv.viec), h('ul', null, cv.ghiChu.map((x) => h('li', null, x))));

  async function vaoCa() {
    if (P.ban) return;
    P.ban = true;
    phat('chuong');
    P.hat = hat || hatMoi();
    P.d = batDauCa(cv, dem, P.hat, luu.ten || 'Khang');
    P.hds = [];
    await chuyenCanh(`${cv.ten}. Đêm ${dem} bắt đầu.`, false, () => { if (!P.xong) luotMoi(); });
  }

  // Replays the saved actions: same code + same answers = same night.
  function choiTiep(s) {
    try {
      P.hat = s.hat;
      P.d = batDauCa(cv, dem, s.hat, s.ten);
      for (const x of s.hds) { const l = sinhLuot(cv, P.d); xemDuong(P.d, l, x); cv.apDung(P.d, l, x); }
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
    // A turn without any way out kills only a player who closed the ways himself. Should the dealing ever
    // run into one on its own, nobody dies for it: the night simply ends early.
    if (!P.l || (P.l.ket && !(P.l.loai && P.d.matDuong))) { quaDem(); return; }
    P.hd = (gd.moiChon || cv.moiChon || (() => null))(P.d, P.l);
    P.ui = {};
    P.khoanh = null;
    P.ban = false;
    P.may = null;
    if (gd.vao) gd.vao(c);
    luuDo();
    moNen(gd.tan || 55, !!(gd.mua && gd.mua(c)));
    if (P.l.loai === 'dien-thoai' || P.l.loai === 'goi') phat('reo');
    ve();
    scrollTo(0, 0);
  }

  /** Remembers the first move that broke no rule but closed every way out, for the death screen. */
  function xemDuong(d, l, hd) {
    if (!cv.tot || d.matDuong || l.ket || cv.tot(d, l, hd)) return;
    const g = giai(cv, d, l);
    d.matDuong = { lam: cv.moTa(d, l, hd), nen: g && cv.moTa(d, l, g), so: d.luot + 1 };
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
    xemDuong(d, l, hd);
    const coLa = l.nguoi && cv.xetNguoi && l.nguoi.some((p) => cv.xetNguoi(d, l, p).length);
    const suyt = (coLa || l.dinh.length >= 5) && Math.random() < 0.42;
    P.hds.push(chep(hd));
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
    buocToi();
    setTimeout(() => e.remove(), 420);
  }

  // ---------- the camera ----------
  /** The new person steps out of the dark when a turn begins. */
  function buocToi() {
    const e = K && K.ong.isConnected && K.ong.querySelector('.dung-day');
    if (!e || NHE.matches || !e.animate) return;
    e.animate([{ transform: 'translateY(7%) scale(.82)', filter: 'brightness(.12)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)', delay: 120, fill: 'backwards' });
  }
  /** Turning from one view to another: the old scene swings out, the new one swings in. */
  function quayMay(cu, moi, a, b) {
    if (NHE.matches || !moi.animate) { cu.remove(); return; }
    let ra, vao;
    if (a.gan && b.gan) {
      const s = Math.sign((b.thu || 0) - (a.thu || 0)) || 1;
      ra = `translateX(${-s * 62}%) rotateY(${s * 42}deg)`;
      vao = `translateX(${s * 62}%) rotateY(${-s * 42}deg)`;
    } else if (b.gan) { const s = b.thu === undefined ? 0 : b.phia || 0; ra = `translateX(${-s * 30}%) scale(1.25)`; vao = `translateX(${s * 46}%) rotateY(${-s * 34}deg) scale(.86)`; }
    else { const s = a.phia || 0; ra = `translateX(${s * 46}%) rotateY(${-s * 34}deg) scale(.86)`; vao = `translateX(${-s * 30}%) scale(1.2)`; }
    const o = { duration: 420, easing: 'cubic-bezier(.3,.75,.25,1)' };
    cu.classList.add('bong-canh');
    cu.setAttribute('aria-hidden', 'true');
    // Transform and opacity only, so cheap phones keep up.
    cu.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.35 }, { transform: ra, opacity: 0 }], { ...o, fill: 'forwards' }).onfinish = () => cu.remove();
    moi.animate([{ transform: vao, opacity: 0 }, { opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], o);
    K.duoi.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }

  // ---------- drawing ----------
  function dungKhung() {
    K = { hud: h('header', { class: 'dau-ca' }), ong: h('div', { class: 'ong-kinh' }), duoi: h('div', { class: 'ban-noi' }), dock: h('footer', { class: 'chan-ca' }) };
    const giay = RONG.matches ? toLuat(cv, dem, { st: P.giay, khoanh: P.khoanh, nutThem: nutKinh() }) : null;
    K.ben = h('aside', { class: 'khung-giay', 'aria-label': 'Tờ quy tắc' }, giay);
    thay(goc, h('div', { class: 'khung-ca' }, h('main', { class: 'ca' }, K.hud, K.ong, K.duoi, K.dock), K.ben));
  }

  function ve() {
    if (!K || !K.hud.isConnected) { dungKhung(); P.may = null; }
    const { l } = P;
    const cu = document.activeElement;
    const nho = cu && goc.contains(cu) && cu.tagName === 'BUTTON' ? cu.getAttribute('aria-label') || cu.textContent : null;
    const m = gd.canh(c);
    const truoc = P.may;
    P.may = { khoa: P.ui.nhin, thu: m.thu, gan: !!m.gan, phia: m.phia };
    thay(K.hud,
      h('button', { class: 'nut-tron', type: 'button', 'aria-label': 'Về nhà', onclick: veNha }, hinh('lui')),
      h('div', { class: 'dong-ho' }, gd.gio ? gd.gio(c) : l.gio === undefined ? '' : gioChu(l.gio)),
      h('div', { class: 'tinh-hinh' }, h('span', null, `Đêm ${dem}`), (gd.tinh ? gd.tinh(c) : []).filter(Boolean).map((x) => h('span', null, x))),
      luu.caiDat.thu && h('button', { class: 'nut-tron nut-thu', type: 'button', 'aria-label': 'Chế độ thử', onclick: () => moCuaSo('thu') }, hinh('thu')));
    const canhCu = K.ong.querySelector('.tam-canh:not(.bong-canh)');
    for (const x of K.ong.querySelectorAll('.bong-canh')) x.remove();
    const canh = h('div', { class: `tam-canh canh-${cv.id} ${m.gan ? 'gan' : 'toan'}` }, m.canh);
    K.ong.append(canh);
    thay(K.duoi, m.duoi);
    const n = gd.nut(c);
    const cua = (gd.cua ? gd.cua(c) : []).filter(Boolean);
    thay(K.dock, nutDock('luat', 'Quy tắc', 'giay', 'dock-giay'), nutDock('so', 'Sổ ca', 'so'), cua.map((x) => nutDock(x.id, x.ten, x.hinh)), nutChot(n));
    if (canhCu) { if (truoc && truoc.khoa !== P.may.khoa) quayMay(canhCu, canh, truoc, P.may); else canhCu.remove(); }
    if (nho) { const b = [...goc.querySelectorAll('button')].find((x) => (x.getAttribute('aria-label') || x.textContent) === nho); if (b) b.focus({ preventScroll: true }); }
    veCua();
  }
  const nutDock = (id, chu, k, lop = '') => h('button', { type: 'button', class: `nut-dock ${lop}`, 'data-cua': id, onclick: () => moCuaSo(id) }, hinh(k), h('span', null, chu));

  function veNha() { luuDo(); di('#/'); }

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

  // ---------- windows ----------
  function moCuaSo(id) {
    phat('giay');
    if (id === 'luat') { moCua({ id, ten: 'Tờ quy tắc', lop: 'cua-giay', ve: () => toLuat(cv, dem, { st: P.giay, khoanh: P.khoanh, nutThem: nutKinh() }) }); return; }
    if (id === 'so') { moCua({ id, ten: 'Sổ ca', lop: 'cua-so-ca', ve: trangSo }); return; }
    if (id === 'thu') { moCua({ id, ten: 'Chế độ thử', lop: 'cua-thu', ve: khungThu }); return; }
    const tim = () => [...(gd.cua ? gd.cua(c) : []), ...(gd.cuaPhu ? gd.cuaPhu(c) : [])].find((y) => y && y.id === id);
    const x = tim();
    if (x) moCua({ id, ten: x.tieuDe || x.ten, lop: `cua-${id} ${x.lop || ''}`, ve: () => { const y = tim(); return y ? y.than(c) : ''; } });
  }
  function trangSo() {
    const st = soTay(cv.id);
    const tab = [['so', 'Đã xảy ra'], ['viec', 'Cách làm việc'], ['ghi', 'Ghi chú']];
    let than;
    if (P.tabSo === 'viec') than = cachLam();
    if (P.tabSo === 'ghi') than = h('textarea', { rows: 10, 'aria-label': 'Ghi chú của bạn', placeholder: 'Viết gì cũng được. Giữ lại cho những đêm sau.', value: st.chu, oninput: (e) => { st.chu = e.target.value; ghi(); } });
    if (P.tabSo === 'so') than = P.d.so.length ? h('ol', { class: 'nhat-ky' }, P.d.so.map((x) => { const i = x.indexOf(' · '); return h('li', null, i > 0 ? [h('b', null, x.slice(0, i)), ' ', x.slice(i + 3)] : x); }).reverse()) : h('p', null, 'Chưa có gì để ghi.');
    return [h('div', { class: 'chon-mat', role: 'group' }, tab.map(([k, chu]) => h('button', { type: 'button', class: P.tabSo === k ? 'chon' : '', 'aria-pressed': P.tabSo === k ? 'true' : 'false', onclick: () => { P.tabSo = k; phat('giay'); veCua(); } }, chu))), than];
  }
  const nutKinh = () => luu.do.kinh && h('button', { type: 'button', class: 'but but-kinh', disabled: P.kinh, onclick: soiKinh }, P.kinh ? 'Đã dùng kính' : 'Soi kính lúp');
  function soiKinh() {
    const ds = (P.l.dinh || []).filter((x) => cv.luat.find((y) => y.so === x).tu <= dem);
    if (!ds.length) { bao('Kính lúp mờ đi. Lượt này nó không thấy gì.'); return; }
    P.kinh = true; P.phuKien = true;
    P.khoanh = ngau(ds);
    P.giay = {};
    luuDo();
    if (cuaDangMo() === 'luat') veCua(); else dungKhung();
    ve();
  }

  // ---------- breaking a rule ----------
  async function phamLuat(v) {
    P.ban = true;
    dongCua();
    if (luu.do.bua > 0 && !(P.l && P.l.ket)) {
      luu.do.bua--; P.phuKien = true; ghi();
      phat('tat');
      await chuyenCanh(`Lá bùa trong túi áo cháy rụi. Điều ${v[0].so} vừa bị phạm.`, true);
      P.ban = false;
      ve();
      return;
    }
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
    veChet(v);
  }

  function veChet(v) {
    const { d, l } = P;
    const pham = [...new Set(v.map((x) => x.so))];
    const lai = () => { luu.dangDo = null; ghi(); const h2 = luu.do.xu ? P.hat : null; di(`#/ca/${cv.id}/${dem}${h2 ? `/${h2}` : ''}`, true); };
    const than = h('div', { class: 'chet-than' });
    const veThan = (ro) => thay(than,
      h('div', { class: 'vi-sao' }, v.slice(0, 3).map((x) => h('p', null, x.vi))),
      l.ket && d.matDuong && h('p', { class: 'mat-duong' }, `Thật ra bạn đã hết đường từ lượt ${d.matDuong.so}, khi bạn chọn: ${d.matDuong.lam}${d.matDuong.nen ? ` Lúc đó phải: ${d.matDuong.nen}` : ''}`),
      toTinh(cv, { gon: true, chi: pham.slice(0, 2), pham, ro }));
    veThan(true);
    thay(goc, h('main', { class: 'man-chet' },
      h('h1', null, `Bạn phạm điều ${pham.slice(0, 2).join(' và ')}`), than,
      h('div', { class: 'cac-nut' },
        h('button', { class: 'chot san', type: 'button', onclick: lai }, `Làm lại đêm ${dem}`),
        !l.ket && h('button', { class: 'nut-phu', type: 'button', onclick: () => moCua({ id: 'mo-xe', ten: 'Mổ xẻ lượt này', lop: 'cua-mo-xe', ve: () => moXe(pham) }) }, 'Mổ xẻ lượt này'),
        !P.hoiSinh && !l.ket && h('button', { class: 'nut-phu', type: 'button', onclick: hoiSinh }, 'Xem quảng cáo, quay lại lượt vừa rồi'),
        h('button', { class: 'nut-chu', type: 'button', onclick: () => { luu.dangDo = null; ghi(); di('#/'); } }, 'Về nhà'))));
    // Short screens: smaller text first, then without the explanations (they are also in the sheet).
    if (!coGian(than, ['16px', '15px', '14px', '13.5px'])) { veThan(false); coGian(than, ['16px', '15px', '14px', '13.5px', '13px', '12.5px']); }
    scrollTo(0, 0);
  }
  /** Why each choice lives or dies: only for turns with a short list of choices. */
  function moXe(pham) {
    const { d, l, hd } = P;
    const dinh = (l.dinh || []).filter((x) => !pham.includes(x));
    const ds = cv.lietKe(d, l, d.luat);
    const dung = giai(cv, d, l);
    const chon = JSON.stringify(hd);
    const dong = ds.length > 1 && ds.length <= 14 && ds.map((x) => ({ x, v: cv.xet(d, l, x, d.luat), tot: !cv.tot || cv.tot(d, l, x) }));
    return [
      dong && dong.some((y) => !y.v.length) ? h('table', { class: 'bang-mo' }, h('tbody', null, dong.map((y) => h('tr', { class: `${y.v.length ? 'sai' : 'dung'}${JSON.stringify(y.x) === chon ? ' da-chon' : ''}` }, h('td', null, cv.moTa(d, l, y.x)), h('td', null, y.v.length ? `phạm điều ${[...new Set(y.v.map((z) => z.so))].join(', ')}` : y.tot ? 'qua được' : 'qua lượt này, kẹt ở lượt sau')))))
        : dung && h('p', null, h('b', null, 'Một cách qua được: '), cv.moTa(d, l, dung)),
      dinh.length > 0 && [h('p', { class: 'mo' }, 'Lượt này còn dính tới:'), toTinh(cv, { gon: true, chi: dinh })],
      h('p', { class: 'mo' }, 'Không điều nào mạnh hơn điều nào. Hai điều chỏi nhau thì phải tìm cách không phạm cả hai.'),
    ];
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
    dongCua();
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

  // ---------- test window ----------
  function khungThu() {
    const { d, l } = P;
    const g = l.ket ? null : giai(cv, d, l);
    const la = (l.nguoi || []).map((p) => [p, cv.xetNguoi ? cv.xetNguoi(d, l, p) : []]).filter(([, x]) => x.length);
    const dien = () => { P.hd = chep(g); if (gd.sauDien) gd.sauDien(c); };
    const nut = (chu, khi) => h('button', { type: 'button', class: 'lua', onclick: khi }, chu);
    return [
      h('p', null, `Mã đêm ${P.hat}, lượt ${d.luot + 1}.`),
      h('p', null, l.ket ? `Lượt này không còn cách đúng nào${d.matDuong ? `, vì ở lượt ${d.matDuong.so} đã chọn sai đường` : ''}.` : `Dính các điều: ${l.dinh.join(', ')}.`),
      la.length > 0 && h('ul', null, la.map(([p, x]) => h('li', null, `${p.ten}: ${x.map(([so, vi]) => `${vi} (điều ${so})`).join(' ')}`))),
      g && h('p', null, `Một cách đúng: ${cv.moTa(d, l, g)}`),
      h('div', { class: 'day' },
        g && nut('Điền đáp án', () => { dien(); dongCua(); ve(); }),
        g && nut('Điền rồi chốt', () => { dien(); dongCua(); chot(); }),
        nut('Cho qua đêm', quaDem),
        nut('Chết thử', () => phamLuat([{ so: cv.luat[0].so, vi: 'Chết thử để xem cảnh.' }])),
        nut('Chép mã để báo lỗi', () => { const s = JSON.stringify({ viec: cv.id, dem, ma: P.hat, luot: d.luot + 1, da: P.hds, dangChon: P.hd }); navigator.clipboard?.writeText(s).then(() => bao('Đã chép mã lượt này.'), () => bao(s, 8)); })),
    ];
  }

  // The sheet lies beside the work on a wide screen: rebuild the frame when crossing that width.
  const doiRong = () => { if (K && K.hud.isConnected) { dongCua(); dungKhung(); P.may = null; ve(); } };
  RONG.addEventListener('change', doiRong);

  if (lamTiep) choiTiep(lamTiep); else truocCa();
  return () => { P.xong = true; RONG.removeEventListener('change', doiRong); tatNen(); dongNgay(); delete document.body.dataset.viec; };
}
