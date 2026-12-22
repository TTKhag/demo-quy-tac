// Everything the game remembers, in this browser only.
const KHOA = 'quy-tac-lam-viec-dem';
const PHIEN_BAN = 2;              // raise when the way a night is dealt changes (may.js, ca-dem.js)
const MAC_DINH = () => ({
  ten: '', xu: 0, qua: {}, chet: {}, vet: [], do: {}, xemChet: [], dangDo: null, soTay: {},
  caiDat: { am: true, giamSo: false, giu: true, thu: false },
});

function doc() {
  try {
    const s = JSON.parse(localStorage.getItem(KHOA));
    if (s && typeof s === 'object') { const m = MAC_DINH(); return { ...m, ...s, caiDat: { ...m.caiDat, ...s.caiDat } }; }
  } catch { /* private mode or broken data: start fresh */ }
  return MAC_DINH();
}
export const luu = doc();
export function ghi() { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch { /* cannot save, keep playing */ } }
export function xoaHet() { const m = MAC_DINH(); for (const k of Object.keys(luu)) delete luu[k]; Object.assign(luu, m); ghi(); }

/**
 * Stamp of an unfinished shift. A shift is saved as seed + answers and dealt again on return, so it only
 * survives while the texts, numbers and cast behind it stay the same. Editing luat.js changes the stamp.
 */
const nho = {};
export function dauBan(cv, nguoi) {
  if (!nho[cv.id]) {
    let k = 5381;
    for (const c of JSON.stringify([cv, nguoi])) k = ((k * 33) ^ c.charCodeAt(0)) >>> 0;
    nho[cv.id] = `${PHIEN_BAN}-${k.toString(36)}`;
  }
  return nho[cv.id];
}

export const sao = (id, dem) => (luu.qua[id] || [])[dem - 1] || 0;
export const soDemQua = (id) => { let n = 0; while (n < 10 && sao(id, n + 1)) n++; return n; };
export const xongViec = (id) => soDemQua(id) === 10;
/** A job opens only when all ten nights of the job before it are done. */
export const viecMo = (ds, i) => luu.caiDat.thu || i === 0 || xongViec(ds[i - 1].id);
export const demMo = (id, dem) => luu.caiDat.thu || dem <= soDemQua(id) + 1;
