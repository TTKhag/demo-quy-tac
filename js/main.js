// Boot and hash router. Hash routes survive a refresh on GitHub Pages.
import { luu, demMo, viecMo, ghi, dauBan } from './loi/luu.js';
import { bao, thay, h } from './loi/dom.js';
import { CONG_VIEC } from './du-lieu/cong-viec.js';
import { NHAN_VAT } from './du-lieu/nhan-vat.js';
import { taiGiaoDien } from './cong-viec/giao-dien.js';
import { manMoDau } from './man-hinh/mo-dau.js';
import { manNha } from './man-hinh/nha.js';
import { manCa } from './man-hinh/ca.js';
import { dongNgay } from './man-hinh/cua-so.js';
import { manCuaHang, manCaiDat, manNguoi, manLuat } from './man-hinh/phu.js';

const goc = document.getElementById('app');
let thao = null;      // cleanup of the current screen
let luot = 0;

export function di(hash, epLai) {
  if (location.hash === hash || (hash === '#/' && !location.hash)) { dieuHuong(); return; }
  if (epLai) history.replaceState(null, '', hash); else location.hash = hash;
  if (epLai) dieuHuong();
}

async function dieuHuong() {
  const nay = ++luot;
  if (thao) { thao(); thao = null; }
  dongNgay();         // no window outlives its screen
  const [man, a, b, m] = location.hash.replace(/^#\/?/, '').split('/');
  const c = { di };
  if (man === 'thu') { luu.caiDat.thu = true; ghi(); }
  if (!luu.ten) { if (luu.caiDat.thu) luu.ten = 'Khang'; else { manMoDau(goc, c); return; } }
  if (man === 'ca') {
    const i = CONG_VIEC.findIndex((x) => x.id === a);
    const dem = +b;
    if (i < 0 || !(dem >= 1 && dem <= 10) || !viecMo(CONG_VIEC, i) || !demMo(a, dem)) { di('#/', true); return; }
    const gd = await taiGiaoDien(a);
    if (nay !== luot) return;
    const s = luu.dangDo;
    const tiep = m === 'tiep' && s && s.cv === a && s.dem === dem && s.v === dauBan(CONG_VIEC[i], NHAN_VAT) ? s : null;
    thao = manCa(goc, { cv: CONG_VIEC[i], dem, hat: /^\d+$/.test(m) ? +m : null, gd, lamTiep: tiep, di });
    return;
  }
  if (man === 'cua-hang') return manCuaHang(goc, c);
  if (man === 'cai-dat') return manCaiDat(goc, c);
  if (man === 'nguoi') return manNguoi(goc, c);
  if (man === 'luat') return manLuat(goc, { ...c, id: a });
  manNha(goc, c);
}

addEventListener('hashchange', dieuHuong);
addEventListener('unhandledrejection', (e) => { console.error(e.reason); bao('Có lỗi khi tải. Thử tải lại trang.', 5); });
addEventListener('error', (e) => { console.error(e.error || e.message); bao('Có lỗi vừa xảy ra. Về nhà rồi vào lại ca, tiến trình vẫn còn.', 6); });
dieuHuong().catch((e) => { console.error(e); thay(goc, h('p', { class: 'dang-tai' }, 'Không mở được trò chơi. Tải lại trang giúp mình.')); });
