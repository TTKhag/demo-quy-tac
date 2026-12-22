// Plays every night of every job many times without a browser.
// "Perfect" player: always takes a random safe action, must never get stuck.
// "Random" player: shows how deadly a night is when you do not read the rules.
// Usage: node cong-cu/mo-phong.mjs [job id | all] [runs per night]
import { CONG_VIEC } from '../js/du-lieu/cong-viec.js';
import { batDauCa, sinhLuot, giai } from '../js/loi/ca-dem.js';

const [, , chon = 'all', soLan = '30', demChon] = process.argv;
const chonNgau = (m) => m[Math.floor(Math.random() * m.length)];
let loi = 0;
for (const cv of CONG_VIEC) {
  if (chon !== 'all' && cv.id !== chon) continue;
  console.log(`\n== ${cv.so}. ${cv.ten} (${cv.luat.length} điều)`);
  for (let dem = 1; dem <= 10; dem++) {
    if (demChon && +demChon !== dem) continue;
    let luot = 0, ket = 0, qua = 0, song = 0, tongDinh = 0, tMax = 0, t0 = Date.now();
    const dinh = {};
    for (let i = 0; i < +soLan; i++) {
      const d = batDauCa(cv, dem, 1000 + i * 7919 + dem, 'Khang');
      let l, dem2 = 0;
      for (;;) {
        const t1 = Date.now();
        l = sinhLuot(cv, d);
        tMax = Math.max(tMax, Date.now() - t1);
        if (!l) { qua++; break; }
        if (l.ket) { ket++; if (loi++ < 5) console.log('   KẸT', cv.id, 'đêm', dem, 'hạt', d.hat, 'lượt', d.luot); break; }
        luot++; tongDinh += l.dinh.length;
        l.dinh.forEach((r) => (dinh[r] = (dinh[r] || 0) + 1));
        const hd = giai(cv, d, l, chonNgau);
        if (!hd) { console.log('   KHÔNG CÓ LỜI GIẢI', cv.id, dem, d.hat); loi++; break; }
        const v = cv.xet(d, l, hd, d.luat);
        if (v.length) { console.log('   LỜI GIẢI SAI', cv.id, dem, d.hat, JSON.stringify(v)); loi++; break; }
        if (!cv.lietKe) song++; else { const m = cv.lietKe(d, l, d.luat); song += m.filter((h) => cv.xet(d, l, h, d.luat).length === 0).length / m.length; }
        cv.apDung(d, l, hd);
        if (++dem2 > 60) { console.log('   QUÁ DÀI', cv.id, dem, d.hat); loi++; break; }
      }
    }
    const it = [...new Set(cv.luat.filter((x) => x.tu <= dem).map((x) => x.so))].filter((r) => !dinh[r]);
    console.log(`đêm ${String(dem).padStart(2)}: qua ${qua}/${soLan} kẹt ${ket} | ${(luot / soLan).toFixed(1)} lượt | dính ${(tongDinh / luot).toFixed(1)} điều/lượt | bấm bừa sống ${(100 * song / luot).toFixed(0)}%/lượt | chậm nhất ${tMax}ms, tb ${((Date.now() - t0) / luot).toFixed(0)}ms${it.length ? ' | chưa dính: ' + it.join(',') : ''}`);
  }
}
process.exit(loi ? 1 : 0);
