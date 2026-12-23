// Quick checks on the texts, meant to be run after editing any luat.js:
//   - a helper in may.js must not hide a text of the same name
//   - rule numbers run 1..n, unlock nights are 1..10, night 1 has at least five rules
//   - every rule explains its own words (ro), every question has a short label (ngan) that fits a phone button
//   - no {placeholder} may reach the player
import { readdirSync } from 'node:fs';
import { CONG_VIEC } from '../js/du-lieu/cong-viec.js';
import { batDauCa, sinhLuot, giai } from '../js/loi/ca-dem.js';

const goc = new URL('../js/cong-viec/', import.meta.url);
let loi = 0;
const sai = (...x) => { loi++; console.log('LỖI', ...x); };
for (const t of readdirSync(goc, { withFileTypes: true }).filter((x) => x.isDirectory())) {
  const T = (await import(new URL(`${t.name}/luat.js`, goc))).default;
  const cv = CONG_VIEC.find((x) => x.id === T.id);
  if (!cv) { sai(t.name, 'chưa có trong js/du-lieu/cong-viec.js'); continue; }
  for (const k of Object.keys(T)) if (cv[k] !== T[k]) sai(T.id, `mục “${k}” trong luat.js bị may.js ghi đè`);
  T.luat.forEach((x, i) => { if (x.so !== i + 1) sai(T.id, `điều thứ ${i + 1} đánh số ${x.so}`); if (!(x.tu >= 1 && x.tu <= 10)) sai(T.id, `điều ${x.so} mở ở đêm ${x.tu}`); });
  for (const x of T.luat) { if (!x.ro) sai(T.id, `điều ${x.so} thiếu phần nói rõ (ro)`); else if (x.ro.length > 230) sai(T.id, `phần nói rõ của điều ${x.so} dài ${x.ro.length} chữ, quá 230 thì tràn miếng giấy`); }
  for (const q of [...T.cauHoi, ...T.soi]) if (!q.ngan || q.ngan.length > 16) sai(T.id, `câu “${q.chu}” cần nhãn ngắn (ngan) tối đa 16 chữ`);
  if (T.luat.filter((x) => x.tu === 1).length < 5) sai(T.id, 'đêm 1 có ít hơn năm điều');
  for (const dem of [1, 5, 10]) {
    for (let k = 0; k < 6; k++) {
      const d = batDauCa(cv, dem, 777 + k * 13, 'Khang');
      for (;;) {
        const l = sinhLuot(cv, d);
        if (!l || l.ket) break;
        const chu = JSON.stringify((l.nguoi || []).map((p) => [p.mo, p.nhin, p.hoi, p.soi, p.chuyen])) + JSON.stringify([l.loi, l.tieng, l.tin, l.cau]);
        const m = chu.match(/\{[a-zA-Z]+\}|undefined|NaN|\[object/);
        if (m) { sai(T.id, `đêm ${dem} còn sót “${m[0]}”:`, chu.slice(Math.max(0, m.index - 60), m.index + 40)); break; }
        const hd = giai(cv, d, l);
        const mt = cv.moTa(d, l, hd);
        if (/undefined|NaN|\{[a-z]+\}/i.test(mt)) sai(T.id, 'mô tả lời giải hỏng:', mt);
        cv.apDung(d, l, hd);
      }
      const h = d.so.join('|').match(/undefined|NaN|\{[a-z]+\}|\[object/i);
      if (h) sai(T.id, `nhật ký hỏng: ${d.so.join('|').slice(Math.max(0, h.index - 50), h.index + 40)}`);
    }
  }
}
console.log(loi ? `${loi} lỗi.` : 'Chữ ổn.');
process.exit(loi ? 1 : 0);
