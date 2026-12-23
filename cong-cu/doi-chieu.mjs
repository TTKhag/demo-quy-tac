// Cross-check: works out who is strange only from what the player can see (texts, clock, board),
// then compares with what the judge uses. Any difference is a bug the player would call unfair.
//   node cong-cu/doi-chieu.mjs [job|all] [nights per level]
import { CONG_VIEC } from '../js/du-lieu/cong-viec.js';
import { batDauCa, sinhLuot, giai } from '../js/loi/ca-dem.js';
import { gioChu, THU } from '../js/loi/thoi-gian.js';
import { NHAN_VAT, NV } from '../js/du-lieu/nhan-vat.js';

const [, , viec = 'all', so = '30'] = process.argv;
const phut = (s) => { const [g, p] = s.split(':').map(Number); return (g < 12 ? g + 24 : g) * 60 + p; };   // night clock
const tuoi = (s) => +(s.match(/\d+/) || [99])[0];
const CHU = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const dungBo = (cau, mau) => mau.includes(cau);

// Each reader returns a list of problems found in one turn. so sanh(ten, thay, may): what I read vs what the judge says.
const DOC = {
  'xe-buyt'(cv, d, l, so2, nho) {
    nho.cau = nho.cau || new Set();
    const R = d.luat;
    for (const p of l.nguoi) {
      const v = [];
      const kinh = p.soi.bong;
      const tre = tuoi(p.hoi.tuoi) < 12;
      if (R.has(5) && /chỉ có một mình bạn/.test(kinh) && !(R.has(11) && tre) && !(R.has(9) && l.troi === 'mưa')) v.push(5);
      if (R.has(2) && phut(p.hoi.ve.match(/(\d\d:\d\d)/)[1]) > phut(gioChu(l.gio))) v.push(2);
      if (R.has(13) && !/gật đầu/.test(p.mo) && nho.cau.has(p.mo)) v.push(13);
      so2(p.ten, v, cv.xetNguoi(d, l, p));
    }
    for (const p of l.nguoi) nho.cau.add(p.mo);
    for (const g of d.ghe) if (g && g.nguoi) for (const p of g.nguoi) if (p.san && (p.mo || cv.xetNguoi(d, l, p).length)) so2(`${p.ten} (ngồi sẵn)`, [], [[0]]);
  },
  'khach-san'(cv, d, l, so2) {
    const R = d.luat;
    const nay = new Date(d.goc);
    const mai = l.gio >= 1440 ? 1 : 0;
    const homNay = l.nguoi[0] && l.nguoi[0].homNay;
    if (homNay) { const t = new Date(nay.getFullYear(), nay.getMonth(), nay.getDate() + mai); const s = `${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}`; if (s !== homNay) so2('lịch', [s], [[homNay]]); }
    for (const p of l.nguoi) {
      const v = [];
      const bong = !/Trong gương chỉ có quầy/.test(p.soi.guong);
      if (R.has(14) && l.gio >= 1560) { if (bong) v.push(14); } else if (R.has(2) && !bong) v.push(2);
      if (R.has(11) && p.hoi.giay.match(/ngày (\d\d\/\d\d)/)[1] === homNay) v.push(11);
      const doi = (p.hoi.phong.match(/\d{3}/) || [])[0];
      if (R.has(13) && doi && (d.phong[doi] || (R.has(7) && doi === '203'))) v.push(13);
      so2(p.ten, v, cv.xetNguoi(d, l, p));
      if (/^Còn phòng không/.test(p.mo) !== !!p.conPhong) so2(`${p.ten} câu mở lời`, [p.mo], [[p.conPhong]]);
      const sn = /bốn/i.test(p.hoi.nguoi) ? 4 : /\bba\b/i.test(p.hoi.nguoi) ? 3 : /hai/i.test(p.hoi.nguoi) ? 2 : 1;
      if (sn !== p.soNguoi) so2(`${p.ten} số người`, [p.hoi.nguoi], [[p.soNguoi]]);
    }
  },
  'tong-dai'(cv, d, l, so2) {
    const R = d.luat;
    const thu = THU[(THU.indexOf(d.thuDau) + (l.gio >= 1440 ? 1 : 0)) % 7];
    for (const p of l.nguoi) {
      if (p.duongDay === 9 && R.has(3)) continue;
      const v = [];
      const tre = tuoi(p.hoi.tuoi) < 12;
      if (R.has(1) && dungBo(p.soi.tho, cv.tho.khong) && !(R.has(8) && tre)) v.push(1);
      if (R.has(7) && l.troi === 'tạnh' && /mưa/.test(p.soi.nen)) v.push(7);
      const c = p.soMay.replace(/\s/g, '').slice(-4);
      if (R.has(12) && c === [...c].reverse().join('')) v.push(12);
      const noi = [...p.hoi.thu.matchAll(/(Thứ (?:Hai|Ba|Tư|Năm|Sáu|Bảy)|Chủ nhật)/gi)].map((x) => x[0].toLowerCase()).pop();
      if (R.has(13) && noi !== thu.toLowerCase()) v.push(13);
      so2(p.ten, v, cv.xetNguoi(d, l, p));
    }
  },
  'ngu-thu'(cv, d, l, so2) {
    for (const r of cv.DS) {
      const [ghe, san, mon, tieng] = l.ta[r];
      so2(`${r} ghế`, ghe === 'Ghế quay mặt ra cửa.' ? [1] : [], l.ghe === r ? [[1]] : []);
      so2(`${r} sàn`, /đi vào\. Không có vết nào đi ra/.test(san) ? [1] : [], l.chan === r ? [[1]] : []);
      so2(`${r} đồ`, /Thiếu mất|vẫn trống/.test(mon) ? [1] : [], l.mat[r] ? [[1]] : []);
      so2(`${r} tiếng`, /^Có tiếng/.test(tieng) ? [1] : [], l.tieng.includes(r) || (r === 'tre' && l.khoc) ? [[1]] : []);
      so2(`${r} khóc`, /trẻ con khóc/.test(tieng) ? [1] : [], r === 'tre' && l.khoc ? [[1]] : []);
    }
    if (l.go) so2('gõ cửa', [l.nguoi[0].mo.startsWith('Cốc, cốc, cốc') ? 3 : 2], [[l.go]]);
  },
  'du-tiec'(cv, d, l, so2, nho) {
    const R = d.luat;
    nho.goi = nho.goi || new Set();
    if (l.cau && l.cau.includes(d.dau)) nho.goi.add(l.ai);
    for (const p of d.ban) {
      const v = [];
      const [ta] = p.nhin;
      if (R.has(14) && /mặc đồ đen/.test(ta)) v.push(14);
      else { if (R.has(3) && /ngực phải/.test(ta)) v.push(3); if (R.has(8) && nho.goi.has(p.id)) v.push(8); }
      so2(p.ten, v, cv.xetNguoi(d, l, p));
      if (/hoa trắng/.test(ta) !== (p.mau === 'trang')) so2(`${p.ten} màu hoa`, [ta], [[p.mau]]);
      if (/đen/.test(p.nhin[1])) so2(`${p.ten} lời tả nhiễu`, [p.nhin[1]], []);
      for (const [k, x] of Object.entries(p.khoe)) if (!p.chuyen.includes(x)) so2(`${p.ten} khoe`, [p.chuyen], [[k, x]]);
    }
  },
  'thang-may'(cv, d, l, so2) {
    const R = d.luat;
    for (const p of [...l.nguoi, ...d.trong]) {
      const v = [];
      const t = (p.hoi.tang.match(/\d/g) || []).pop();
      if (R.has(3) && !t) v.push(3);
      if (R.has(10) && /đứng yên/.test(p.soi.can)) v.push(10);
      if (R.has(11) && t === '7' && !/lao công/.test(p.nhin[0])) v.push(11);
      so2(p.ten, v, cv.xetNguoi(d, l, p));
      if (t && +t !== p.toi) so2(`${p.ten} tầng`, [t], [[p.toi]]);
      if (!/lao công/.test(p.nhin[0]) && !p.nhin[0].includes(cv.ao[p.ao].replace('áo ', ''))) so2(`${p.ten} áo`, [p.nhin[0]], [[p.ao]]);
    }
  },
  'bao-tang'(cv, d, l, so2) {
    const R = d.luat;
    for (const t of l.tuong) {
      const v = [];
      if (R.has(4) && dungBo(t.mat, cv.mat.chop)) v.push(4);
      if (R.has(3) && t.bang !== t.ten) v.push(3);
      if (R.has(11) && /^(Ấm|Lòng bàn tay nó ấm)/.test(t.so)) v.push(11);
      so2(t.ten, v, cv.xetTuong(d, t));
      so2(`${t.ten} tư thế`, cv.tuThe(t.goc) !== cv.tuThe(t.nay) ? [1] : [], cv.daDoi(t) ? [[1]] : []);
    }
  },
  'giam-thi'(cv, d, l, so2, nho) {
    const R = d.luat;
    const ph = l.ph;
    const n = ph.ban.length;
    const HANG = n === 6 ? ['đầu', 'cuối'] : ['đầu', 'giữa', 'cuối'];
    const dem = (m) => m.reduce((s, x) => s + x, 0);
    const la = (m, i) => !!m[i];
    const doc = (s, i) => {
      let x;
      if ((x = s.match(/Hàng (đầu|giữa|cuối) có đúng (\d)|ở hàng (đầu|giữa|cuối) có (\d)/))) { const h = HANG.indexOf(x[1] || x[3]); const k = +(x[2] || x[4]); return (m) => dem(m.slice(h * 3, h * 3 + 3)) === k; }
      if ((x = s.match(/Hàng (đầu|giữa|cuối)/))) { const h = HANG.indexOf(x[1]); return (m) => dem(m.slice(h * 3, h * 3 + 3)) === 0; }
      const so3 = [...s.matchAll(/\d/g)].map((y) => +y[0] - 1);
      if (so3.length === 2) return /một thật, một lạ|đúng một thí sinh lạ/.test(s) ? (m) => la(m, so3[0]) !== la(m, so3[1]) : (m) => la(m, so3[0]) === la(m, so3[1]);
      if (so3.length === 1) return /thí sinh lạ/.test(s) ? (m) => la(m, so3[0]) : (m) => !la(m, so3[0]);
      return (m) => !la(m, i);
    };
    const can = ph.so + (R.has(13) && l.gio >= 1440 ? 1 : 0);
    const kq = [];
    for (let k = 0; k < 1 << n; k++) {
      const m = Array.from({ length: n }, (_, i) => k >> i & 1);
      if (dem(m) !== can) continue;
      let ok = true;
      ph.ban.forEach((b, i) => {
        if (R.has(6) && m[i] && ((i % 3 < 2 && m[i + 1]) || (i + 3 < n && m[i + 3]))) ok = false;
        if (b.trong) { if (R.has(7) && !m[i]) ok = false; return; }
        const ho = b.p.nhin.some((x) => dungBo(x, cv.ho));
        if (!(R.has(4) && ho) && doc(b.p.hoi.khai, i)(m) === !!m[i]) ok = false;
        if (R.has(10) && /trắng tinh|không có chữ nào\.$/.test(b.p.soi.giay) && /không ngừng|liên tục/.test(b.p.soi.giay) && !m[i]) ok = false;
        if (R.has(14)) ph.ban.forEach((c, j) => { if (j > i && !c.trong && c.p.nhin[0] === b.p.nhin[0] && m[i] === m[j]) ok = false; });
      });
      if (ok) kq.push(k);
    }
    so2(`ca ${d.ca + 1}`, kq, [[ph.that]]);
    if (nho.ca === d.ca && (nho.gio >= 1440) !== (l.gio >= 1440)) so2('ca thi vắt qua 0 giờ', [gioChu(nho.gio), gioChu(l.gio)], []);
    nho.ca = d.ca; nho.gio = l.gio;
  },
  'chup-anh'(cv, d, l, so2) {
    const R = d.luat;
    const t = {};
    for (let k = 0; k < l.nguoi.length; k++) for (const p of l.nguoi) {
      const s = p.hoi.tuoi;
      const dua = l.nguoi.find((q) => q !== p && s.includes(q.ten));
      if (!dua) t[p.id] = +s.match(/\d+/)[0];
      else if (t[dua.id] !== undefined) t[p.id] = t[dua.id] + (/^Hơn|Lấy tuổi/.test(s) ? 1 : -1) * +s.replace(dua.ten, '').match(/\d+/)[0];
    }
    const vai = (p) => Object.keys(cv.vai).find((v) => p.mo.toLowerCase().includes(cv.vai[v].chu));
    for (const p of l.nguoi) {
      const v = [];
      if (t[p.id] !== p.tuoi) so2(`${p.ten} tuổi`, [t[p.id]], [[p.tuoi]]);
      if (vai(p) !== p.vai) so2(`${p.ten} vai`, [vai(p)], [[p.vai]]);
      if (R.has(2) && /là bức tường|Không có/.test(p.soi.man)) v.push(2);
      if (R.has(7) && !l.nguoi.some((q) => q !== p && q.hoi.nha.includes(p.ten))) v.push(7);
      if (R.has(14) && l.nguoi.some((q) => q !== p && vai(q) === vai(p) && t[q.id] > t[p.id])) v.push(14);
      so2(p.ten, v, cv.xetNguoi(d, l, p));
      if (p.nhin.includes(cv.kinhDen) !== !!p.kinh) so2(`${p.ten} kính`, p.nhin, [[p.kinh]]);
    }
  },
  'cho-dem'(cv, d, l, so2) {
    const R = d.luat;
    const [p] = l.nguoi;
    const v = [];
    if (R.has(2) && dungBo(p.soi.nen, cv.nen.uotKhong)) v.push(2);
    const vt = (r) => { const i = p.mo.toLowerCase().search(r); return i < 0 ? 999 : i; };
    if (R.has(3) && vt(/bớt|giảm|mắc|(^|\s)rẻ|ngàn/) < vt(/nhiêu|giá sao/)) v.push(3);
    if (R.has(11) && /gấp làm tư/.test(p.soi.tien)) v.push(11);
    so2(p.ten, v, cv.xetNguoi(d, l, p));
    if (R.has(14) && l.mua.nen && p.hoi.lam.toLowerCase().includes(d.ten.toLowerCase()) !== !!p.trungTen) so2('tên người được thắp nến', [p.hoi.lam], [[p.trungTen]]);
    if (R.has(8) && /gà gáy/.test(l.tieng || '') !== !!l.moiGay) so2('gà gáy', [l.tieng], [[l.moiGay]]);
  },
  'giao-hang'(cv, d, l, so2) {
    if (l.loai !== 'nguoi') return;
    const R = d.luat;
    const [p] = l.nguoi;
    const v = [];
    const doc = /\d/.test(p.hoi.ma) ? p.hoi.ma.replace(/\D/g, '') : p.hoi.ma.toLowerCase().replace('.', '').split(', ').map((x) => CHU.indexOf(x)).join('');
    if (R.has(6) && doc !== l.don.ma.slice(-4)) v.push(6);
    if (R.has(3) && /\d{4}/.test(p.mo)) v.push(3);
    if (R.has(9) && /vào nhà|vô nhà|vào đi/i.test(p.mo) && !l.mua) v.push(9);
    if (R.has(11) && dungBo(p.soi.tho, cv.tho.giong)) v.push(11);
    so2(p.ten, v, cv.xetNguoi(d, l, p));
  },
  'phuc-hoi'(cv, d, l, so2) {
    const R = d.luat;
    const loai = l.loaiDung;
    const don = [];
    for (const k of loai) for (const phai of [false, true]) for (let t = 1; t <= 4; t++) don.push({ loai: k, phai, tang: t });
    const cung = (a, b) => a.loai === b.loai && a.phai === b.phai && a.tang === b.tang;
    const moi = don.filter((x) => !l.con.some((c) => cung(c, x)));
    const gt = l.soChay === 1 ? moi.map((x) => [x]) : moi.flatMap((x, i) => moi.slice(i + 1).filter((y) => y.loai !== x.loai).map((y) => [x, y]));
    const trai = (h, b) => {
      if (R.has(8) && !b.ky && !b.mieng) return false;
      if (R.has(13) && l.bao.some((c) => c !== b && c.gio === b.gio) && !b.moc) return false;
      let t = b.laMa && R.has(12) ? 5 - b.ghi : b.ghi;
      if (R.has(2) && NV[b.truc].ten.includes('Thịnh')) t--;
      const chuyen = b.muc === 'do' && R.has(4) ? !b.chuyen : b.chuyen;
      const pham = [...l.con, ...(!R.has(7) || b.gio >= 1440 ? h : [])].filter((x) => b.dau.includes(x.loai) && (x.phai ? t !== x.tang : t === x.tang)).length;
      return chuyen ? pham !== 1 : pham !== 0;
    };
    const kq = gt.filter((h) => l.bao.filter((b) => trai(h, b)).length === (R.has(14) ? 1 : 0)).map((h) => JSON.stringify(h.map((x) => `${x.loai}${x.phai}${x.tang}`).sort()));
    so2(l.nha, kq, [[JSON.stringify(l.dung.map((x) => `${x.loai}${x.phai}${x.tang}`).sort())]]);
  },
};

let tong = 0;
for (const cv of CONG_VIEC) {
  if (viec !== 'all' && viec !== cv.id) continue;
  let lech = 0, xem = 0, luot = 0;
  const mau = [];
  for (let dem = 1; dem <= 10; dem++) for (let i = 0; i < +so; i++) {
    const hat = 70000 + dem * 1000 + i * 13;
    const d = batDauCa(cv, dem, hat, 'Khang');
    const nho = {};
    for (;;) {
      const l = sinhLuot(cv, d);
      if (!l || l.ket) break;
      luot++;
      DOC[cv.id](cv, d, l, (ten, thay, may) => {
        xem++;
        const a = thay.map(String).sort().join(); const b = may.map((x) => String(x[0])).sort().join();
        if (a !== b) { lech++; if (mau.length < 6) mau.push(`   đêm ${dem} mã ${hat} lượt ${d.luot + 1}, ${ten}: đọc thấy [${a}], máy xét [${b}]`); }
      }, nho);
      cv.apDung(d, l, giai(cv, d, l, (m) => m[Math.floor(Math.random() * m.length)]));
    }
  }
  tong += lech;
  console.log(`${cv.so}. ${cv.ten}: ${luot} lượt, đối chiếu ${xem} chỗ, lệch ${lech}`);
  if (mau.length) console.log(mau.join('\n'));
}
console.log(tong ? `CÓ ${tong} CHỖ LỆCH` : 'Chữ trên màn hình và phần xét khớp nhau.');
