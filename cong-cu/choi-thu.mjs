// Plays nights through the real buttons in a real browser. The engine, running here in Node, works out one right
// answer per turn; the driver taps it in on the page. It fails when a right answer kills, when a button is missing
// or does not react, and when anything on the phone screen needs scrolling.
//
// Needs Playwright (npm i playwright) and a running copy of the site (python3 -m http.server 8000).
//   node cong-cu/choi-thu.mjs [job|"job job"|nha|all] ["1 5 10"|all] [390x664] [ky] [dong] [phukien]
//     nha      only home, its windows, shop, settings and cast; "all" looks at them first
//     ky       also opens every window and asks every question on every turn, and opens the slip of every rule once
//     dong     with the animations on (off by default, to go faster)
//     phukien  as a player who owns the pens and the magnifier
//   DIA_CHI   address of the site, default http://localhost:8000/
//   HAT       first night code, default 9000
//   PLAYWRIGHT, TRINH_DUYET   where to find the library and the browser, when they are not in the usual place
import { CONG_VIEC } from '../js/du-lieu/cong-viec.js';
import { batDauCa, sinhLuot, giai } from '../js/loi/ca-dem.js';

const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const [, , viec = 'all', dems = '1 5 10', co = '390x664', ...them] = process.argv;
const [W, H] = co.split('x').map(Number);
const ky = them.includes('ky');
const dong = them.includes('dong');
const phuKien = them.includes('phukien') ? { but: 1, xu: 1, kinh: 1 } : {};
const GOC = process.env.DIA_CHI || 'http://localhost:8000/';
const HAT = +(process.env.HAT || 9000);
const KHOA = 'quy-tac-lam-viec-dem';
const K = { timeout: 5000 };

const b = await chromium.launch({ executablePath: process.env.TRINH_DUYET || undefined, args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: W, height: H }, reducedMotion: dong ? 'no-preference' : 'reduce', hasTouch: W < 1000 })).newPage();
const loiTrang = [];
p.on('pageerror', (e) => loiTrang.push(String(e.stack || e).slice(0, 300)));
await p.goto(GOC);
const datLuu = (them) => p.evaluate(([k, s]) => localStorage.setItem(k, s), [KHOA, JSON.stringify({ ten: 'Khang', do: phuKien, caiDat: { thu: true, giu: false, am: false, giamSo: true }, ...them })]);

// ---------- hands ----------
const $ = (s) => p.locator(s).first();
const nut = (chu) => p.locator('.ban-noi button').filter({ hasText: chu }).first();
const dung = (chu) => p.locator('.ban-noi .lua').getByText(chu, { exact: true });
const Hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const yen = () => p.waitForFunction(() => !document.querySelector('.bong-canh'), null, K);         // the turn is over
const kin = () => p.waitForFunction(() => !document.querySelector('.lop-cua'), null, K);           // the window is gone
const ten = async () => { await yen(); return (await $('.loi-ta h2').count()) ? $('.loi-ta h2').evaluate((e) => e.firstChild.textContent) : ''; };
const luiRa = async () => { await yen(); if (await $('.nut-lui').count()) await $('.nut-lui').click(K); };
async function toiMat(id, t) { if ((await ten()) === t) return; if (!(await $(`.tam-canh [data-ai="${id}"]`).count())) await luiRa(); await $(`.tam-canh [data-ai="${id}"]`).click(K); }
const quaBen = async (i, t) => { if ((await ten()) !== t) await $(i ? '.ke-ben.phai' : '.ke-ben.trai').click(K); };

const LAI = {
  async 'xe-buyt'(cv, d, l, hd) {
    for (const id of hd.xuong) {
      const g = d.ghe.findIndex((x) => x && x.nguoi && x.nguoi.some((q) => q.id === id));
      const q = d.ghe[g].nguoi.find((x) => x.id === id);
      if (!(await $('.xe').count())) await luiRa();
      await $(`[data-ghe="${g}"]`).click(K);
      for (let k = 0; k < 6 && (await ten()) !== q.ten; k++) await $('.ke-ben.trai').click(K);      // several riders on one seat
      await nut(/cho xuống/i).click(K);
    }
    for (const [i, q] of l.nguoi.entries()) {
      await toiMat(q.id, q.ten);
      if (hd.xep[i] === 0) await nut('Bỏ lại trạm').click(K); else { await nut('Cho lên').click(K); await $(`[data-ghe="${hd.xep[i]}"]`).click(K); }
    }
  },
  async 'khach-san'(cv, d, l, hd) {
    if (l.loai === 'dien-thoai') { await nut({ dap: 'trả lời', im: 'không nói gì', bo: 'Để chuông reo' }[hd]).click(K); return; }
    for (const [i, q] of l.nguoi.entries()) {
      await quaBen(i, q.ten);
      if (hd[i] === 'het') await nut('Nói hết phòng').click(K); else { await nut('Giao chìa khóa').click(K); await $(`button.phong[aria-label^="Phòng ${hd[i]}"]`).click(K); }
    }
  },
  async 'tong-dai'(cv, d, l, hd) {
    for (const [i, q] of l.nguoi.entries()) {
      await quaBen(i, q.ten);
      if (hd.lam[i].startsWith('xe')) await $('[data-hoi=dia]').click(K);
      await nut({ chuyen: 'Chuyển trạm bên', giu: 'Giữ máy' }[hd.lam[i]] || `Cử xe ${hd.lam[i][2]}`).click(K);
    }
  },
  async 'ngu-thu'(cv, d, l, hd) {
    await luiRa();
    for (const x of hd.buoc) await (x === 'den' ? $('.nut-den') : x === 'cua' ? nut('cửa phòng trẻ con') : $(`[data-phong="${x}"]`)).click(K);
  },
  async 'du-tiec'(cv, d, l, hd) {
    const bam = (x) => (x.startsWith('dap:') ? dung(Hoa(x.slice(4))) : nut({ nguoc: 'Hỏi ngược lại', im: 'Im lặng', an: 'Gắp một miếng', khong: 'Không động đũa', nang: 'Nâng ly', up: 'Úp ly xuống', ve: 'Đứng dậy về' }[x])).click(K);
    if (typeof hd === 'string') await bam(hd); else { await bam(hd.an); await bam(hd.noi); }
  },
  async 'thang-may'(cv, d, l, hd) {
    for (const id of l.xinRa) { await toiMat(id, d.trong.find((x) => x.id === id).ten); await nut(hd.ra.includes(id) ? 'Cho ra' : 'Giữ lại').click(K); }
    for (const [i, q] of l.nguoi.entries()) { await toiMat(q.id, q.ten); await nut(hd.vao[i] ? 'Cho vào' : 'Để lại').click(K); }
    await luiRa();
    await $(`[data-tang="${hd.bam}"]`).click(K);
  },
  async 'bao-tang'(cv, d, l, hd) {
    const nay = cv.moiChon(d, l);
    const phong = async (q) => { await luiRa(); await yen(); await $(`.tab-phong[data-phong="${q}"]`).click(K); };
    for (const q of ['A', 'B', 'C']) if (hd.den[q] !== nay.den[q]) { await phong(q); await $('.nut-den').click(K); }
    const kho = l.tuong.filter((t) => (hd.vt[t.id] === 'kho') !== (nay.vt[t.id] === 'kho'));
    if (hd.moKho || kho.length) {
      await phong('kho'); await nut('Mở kho').click(K);
      for (const t of kho) { await phong(nay.vt[t.id]); await $(`[data-tuong="${t.id}"]`).click(K); await nut(hd.vt[t.id] === 'kho' ? /Cất vào kho|Trả lại kho/ : `Sang phòng ${hd.vt[t.id]}`).click(K); }
      await phong('kho'); await nut('Đóng kho').click(K);
    }
    for (const t of l.tuong) {
      if (hd.vt[t.id] === 'kho') continue;
      const o = kho.includes(t) ? hd.vt[t.id] : nay.vt[t.id];
      const khan = !!nay.khan[t.id] !== !!hd.khan[t.id]; const quay = !!nay.quay[t.id] !== !!hd.quay[t.id];
      if (o === hd.vt[t.id] && !khan && !quay) continue;
      await phong(o); await $(`[data-tuong="${t.id}"]`).click(K);
      if (khan) await nut(/Phủ khăn|Bỏ khăn ra/).click(K);
      if (quay) await nut(/Quay vào tường|Quay ra lại/).click(K);
      if (o !== hd.vt[t.id]) await nut(`Sang phòng ${hd.vt[t.id]}`).click(K);
    }
  },
  async 'giam-thi'(cv, d, l, hd) {
    if (l.loai === 'xin') { await nut({ ra: 'Cho ra ngoài', ngoi: 'Bảo ngồi lại', lo: 'Lờ đi', dap: 'Đáp lời' }[hd]).click(K); return; }
    const ban = (i) => p.locator('.phong-thi > button').nth(i).click(K);
    for (const x of hd.thu) { if (x === 'go') await nut('Gõ thước').click(K); else { await ban(x.ban); if (x.up) await ban(x.ban); } }
  },
  async 'chup-anh'(cv, d, l, hd) {
    const nay = cv.moiChon(d, l);
    const chon = async (id) => { if (!(await $(`.nguoi-chup.chon[data-ai="${id}"]`).count())) await $(`.nguoi-chup[data-ai="${id}"]`).click(K); };
    for (let i = 0; i < hd.thuTu.length; i++) if (nay.thuTu[i] !== hd.thuTu[i]) {
      const j = nay.thuTu.indexOf(hd.thuTu[i]);
      await chon(hd.thuTu[i]);
      if (j === i + 1) await nut('Sang trái').click(K); else { await nut('Đổi chỗ với').click(K); await $(`.nguoi-chup[data-ai="${nay.thuTu[i]}"]`).click(K); }
      [nay.thuTu[i], nay.thuTu[j]] = [nay.thuTu[j], nay.thuTu[i]];
    }
    for (const id of hd.thuTu) if (!!nay.ngo[id] !== !!hd.ngo[id]) { await chon(id); await nut(/Bảo nhìn/).click(K); }
    if (hd.den !== nay.den) await nut({ chop: 'Đèn chớp', toi: 'Chụp trong tối', do: 'Đèn đỏ' }[hd.den]).click(K);
  },
  async 'cho-dem'(cv, d, l, hd) {
    await nut(hd.ban ? /^Bán / : 'Không bán').click(K);
    if (hd.ban && l.tien && l.do) { await $('.nut-nhan').click(K); if (hd.nhan === 'do') await $('.nut-nhan').click(K); }
    if (hd.ban && hd.nhan === 'do') { await $('.lua.de').click(K); if (hd.de === 'hop') await $('.lua.de').click(K); }
    if (hd.tang) { await $('.lua.tang').click(K); await p.locator('.cua .lua').getByText(Hoa(cv.mon[hd.tang]), { exact: true }).click(K); await kin(); }
    if (hd.chinh) { await $('.lua.chinh').click(K); await p.locator('.bang-chinh > div').nth(['den', 'nen', 'guong', 'luoc'].indexOf(hd.chinh.k)).locator('button').nth(Math.max(0, hd.chinh.n)).click(K); await kin(); }
    if (l.coThap) for (let i = cv.moiChon(d, l).chay; i !== hd.chay; i = (i + 1) % 3) await $('.lua.chay').click(K);
  },
  async 'giao-hang'(cv, d, l, hd) {
    if (hd.lam) await nut(hd.lam === 'tay' ? 'Đưa tận tay' : 'Đặt xuống đất').click(K);
    else if (hd.di !== undefined) { if (!(await $('.ban-do').count())) await luiRa(); await yen(); await p.locator(`[data-hem="${hd.di}"] .nen-so`).click(K); } else await nut(hd.cach === 'chuong' ? 'bấm chuông' : 'Để hàng').click(K);
  },
  async 'phuc-hoi'(cv, d, l, hd) {
    for (const [i, x] of hd.dong.entries()) {
      if (hd.dong.length > 1) await p.locator('.dong-chay').nth(i).click(K);
      for (const c of [Hoa(cv.loai[x.loai]), x.phai ? 'phải ở' : 'không được ở', `tầng ${x.tang}`]) await dung(c).click(K);
    }
  },
};

// ---------- eyes: nothing scrolls, nothing sticks out, every button can be tapped ----------
const tran = {};
async function nhin(noi) {
  const q = await p.evaluate((dangDong) => {
    const kq = [];
    const D = document.scrollingElement;
    if (D.scrollHeight > innerHeight + 1 || D.scrollWidth > innerWidth + 1) kq.push(`cả trang phải lướt ${D.scrollWidth - innerWidth}x${D.scrollHeight - innerHeight}`);
    for (const s of ['.tam-canh.toan', '.ban-noi', '.cua-than', '.giay-hop', '.mieng-giay', '.viec-hop', '.chan-ca', '.trang-than', '.dien-thoai-nha', '.menu-dt > *']) for (const e of document.querySelectorAll(s)) {
      if (e.scrollHeight - e.clientHeight > 1) kq.push(`${s} dài quá ${e.scrollHeight - e.clientHeight}`);
      if (e.scrollWidth - e.clientWidth > 1) kq.push(`${s} rộng quá ${e.scrollWidth - e.clientWidth}`);
    }
    if (!dangDong || !document.querySelector('.bong-canh, .chuyen-canh')) {
      const cua = document.querySelector('.lop-cua');
      for (const e of (cua || document).querySelectorAll(cua ? 'button' : '.ban-noi button, .chan-ca button, .goc-tren button, .dien-thoai-nha button, .menu-dt a, .trang-phu.tinh button')) {
        const r = e.getBoundingClientRect(); const y = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        if (r.width && r.y >= 0 && r.bottom <= innerHeight && !(y && (e.contains(y) || y.contains(e) && y.tagName === 'BUTTON')) && !(cua && !cua.classList.contains('hien'))) { kq.push(`bấm không ăn: ${e.textContent.trim().slice(0, 24)}`); break; }
      }
    }
    return kq;
  }, dong);
  for (const x of q) { const k = `${noi}: ${x}`; tran[k] = (tran[k] || 0) + 1; }
}

/** Page by page, taps every rule and looks at the slip that explains it. */
async function moTungDieu(id) {
  const tab = p.locator('.lop-cua .giay-tab button');
  const dieu = p.locator('.lop-cua .cac-dieu > li[data-so] button');
  for (let t = 0, n = Math.max(1, await tab.count()); t < n; t++) {
    if (await tab.count()) await tab.nth(t).click(K);
    for (let i = 0, m = await dieu.count(); i < m; i++) { await dieu.nth(i).click(K); await nhin(`${id} điều ${await p.locator('.lop-cua .cac-dieu > li.dang').getAttribute('data-so')}`); }
  }
}

/** Home and everything reached from it, for a player who has just signed and for one who has finished all jobs. */
async function thuNha() {
  const het = { xu: 9999, qua: Object.fromEntries(CONG_VIEC.map((x) => [x.id, Array(10).fill(2)])), vet: CONG_VIEC.map((x) => x.id), do: { but: 1, bua: 3 } };
  for (const [ai, them] of [['mới chơi', { caiDat: { am: false, giamSo: true } }], ['xong hết', het]]) {
    await datLuu(them);
    const vao = async (r, cho) => { await p.goto(`${GOC}?t=${Math.random()}#/${r}`); await p.waitForSelector(cho, K); await p.waitForTimeout(120); await nhin(`${r || 'nhà'}, ${ai}`); };
    const mo = async (nutMo, ten) => { await nutMo.click(K); await p.waitForTimeout(dong ? 260 : 60); await nhin(`${ten}, ${ai}`); await $('.cua-x').click(K); await kin(); };
    await vao('', '.nha');
    for (const id of await p.locator('[data-viec]').evaluateAll((m) => m.map((e) => e.dataset.viec))) await mo($(`[data-viec="${id}"]`), `việc ${id}`);
    if (await $('.menu-dt button').count()) await mo($('.menu-dt button'), 'trong phòng');
    await vao('cua-hang', '.trang-phu');
    await vao('cai-dat', '.trang-phu');
    await vao('nguoi', '.trang-phu');
    for (let i = 0; i < 30; i += 7) await mo(p.locator('.luoi-nguoi button').nth(i), `người thứ ${i + 1}`);
  }
  await datLuu({});
}

let luot = 0; let loi = 0; let xong = 0;
const luuTrang = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KHOA);
if (viec === 'all' || viec === 'nha') await thuNha();
await datLuu({});
for (const id of viec === 'all' ? CONG_VIEC.map((x) => x.id) : viec === 'nha' ? [] : viec.split(' ')) for (const dem of (dems === 'all' ? '1 2 3 4 5 6 7 8 9 10' : dems).split(' ').map(Number)) {
  const cv = CONG_VIEC.find((x) => x.id === id);
  const hat = HAT + dem * 7 + CONG_VIEC.indexOf(cv) * 101;
  const d = batDauCa(cv, dem, hat, 'Khang');
  const hong = (chu) => { loi++; console.log(`HỎNG ${id} đêm ${dem} mã ${hat} lượt ${d.luot + 1}: ${chu}`); };
  try {
    await p.goto(`${GOC}?t=${Math.random()}#/ca/${id}/${dem}/${hat}`);
    await p.waitForSelector('.truoc-ca', K);
    await nhin(`${id} trước ca`);
    if ((await $('.truoc-chan .chot').textContent()).includes('Đọc')) await $('.truoc-chan .chot').click();
    await p.getByRole('button', { name: 'Vào ca', exact: true }).click();
    await p.waitForSelector('.khung-ca');
    await p.waitForFunction(() => !document.querySelector('.chuyen-canh.hien'));
    for (;;) {
      const l = sinhLuot(cv, d);
      if (!l || l.ket) break;
      luot++;
      await nhin(`${id} đầu lượt`);
      if (ky) {
        for (const k of await p.locator('.nut-dock:visible').evaluateAll((m) => m.map((e) => e.dataset.cua))) { await $(`[data-cua="${k}"]`).click(K); await p.waitForTimeout(dong ? 240 : 40); if (k !== 'so') await nhin(`${id} cửa sổ ${k}`); if (k === 'luat' && !d.luot) await moTungDieu(id); await $('.cua-x').click(K); await kin(); }
        for (const k of await p.locator('.cau').evaluateAll((m) => m.map((e) => e.dataset.hoi))) { if (id === 'tong-dai' && (k !== 'dia' || l.nguoi[0].duongDay === 9)) continue; await $(`.cau[data-hoi="${k}"]`).click(K); await nhin(`${id} hỏi ${k}`); }
      }
      const g = giai(cv, d, l);
      await LAI[id](cv, d, l, g);
      await yen();
      await nhin(`${id} đã chọn`);
      const c = $('.chan-ca .chot');
      if (await c.isDisabled()) { hong(`nút chốt còn khóa: ${await c.textContent()}. Đáp án ${JSON.stringify(g)}`); break; }
      await c.click(K);
      await p.waitForSelector('.chuyen-canh.hien, .canh-chet, .man-chet, .sang-ra', K);
      await p.waitForFunction(([k, n]) => document.querySelector('.man-chet, .canh-chet, .sang-ra') || ((JSON.parse(localStorage.getItem(k)).dangDo || { hds: [] }).hds.length > n && !document.querySelector('.chuyen-canh.hien')), [KHOA, d.luot], { timeout: 15000 });
      if (await $('.canh-chet, .man-chet').count()) { if (await $('.bo-qua').count()) await $('.bo-qua').click().catch(() => {}); await p.waitForSelector('.man-chet', { timeout: 20000 }).catch(() => {}); hong(`chọn đúng mà chết: ${(await $('.vi-sao').innerText().catch(() => '')).replace(/\s+/g, ' ')} Đáp án ${JSON.stringify(g)}`); break; }
      const s = await luuTrang();
      cv.apDung(d, l, (s.dangDo && s.dangDo.hds[s.dangDo.hds.length - 1]) || g);
      await p.waitForTimeout(20);
    }
    if (await p.waitForSelector('.sang-ra', K).then(() => true, () => false)) { xong++; await nhin('buổi sáng'); } else hong('không tới được buổi sáng');
  } catch (e) { hong(String(e).split('\n').slice(0, 12).join(' ').slice(0, 900)); }
}
console.log(`${co}: ${xong} đêm tới sáng, ${luot} lượt, ${loi} chỗ hỏng, ${loiTrang.length} lỗi trang.`);
for (const x of loiTrang.slice(0, 5)) console.log(x);
const ds = Object.entries(tran).sort((x, y) => y[1] - x[1]);
for (const [k, n] of ds.slice(0, 40)) console.log(`  ${n} lần, ${k}`);
await b.close();
process.exit(loi || loiTrang.length || ds.length ? 1 : 0);
