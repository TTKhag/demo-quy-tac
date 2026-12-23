// Job 1 screen. Camera: a person at the door, a passenger on board, or 'xe' = the seats from above.
import { h } from '../../loi/dom.js';
import { gioChu } from '../../loi/thoi-gian.js';
import { oNguoi, mat, canhMat, loiNoi, hangHoi, nutLua, goiY, haiBen } from '../../man-hinh/bo-phan.js';

const canh = (g) => (g % 2 ? g + 1 : g - 1);
const vali = () => h('span', { class: 'vali', html: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="13" width="28" height="21" rx="3" fill="currentColor"/><path d="M15,13V8H25V13" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13,13V34M27,13V34" stroke="#0a0709" stroke-opacity=".5" stroke-width="2"/></svg>' });

/** Seats as they would be if the door closed now. */
function gheLuc(c) {
  const { d, l, hd } = c;
  let ghe = d.ghe.map((g) => (!g ? null : g.hanhLy ? { ...g } : { nguoi: g.nguoi.filter((p) => !hd.xuong.includes(p.id)) })).map((g) => (g && g.nguoi && !g.nguoi.length ? null : g));
  ghe = ghe.map((g) => (g && g.hanhLy && !ghe.some((k) => k && k.nguoi && k.nguoi.some((p) => p.id === g.cua)) ? null : g));
  l.nguoi.forEach((p, i) => { const g = hd.xep[i]; if (g) ghe[g] = { nguoi: [...(ghe[g] && ghe[g].nguoi ? ghe[g].nguoi : []), p], moi: true }; });
  l.nguoi.forEach((p, i) => { const g = hd.xep[i]; if (g && p.hanhLy && !ghe[canh(g)]) ghe[canh(g)] = { hanhLy: true, cua: p.id }; });
  return ghe;
}
const trenXe = (d) => d.ghe.flatMap((g, i) => (g && g.nguoi ? g.nguoi.map((p) => ({ p, ghe: i })) : []));
/** Next person at the door still waiting for an answer, or the whole bus. */
const keTiep = (c, i) => { const j = c.hd.xep.findIndex((x, k) => x === null && k !== i); return j >= 0 ? c.l.nguoi[j].id : 'xe'; };

function oCua(c, i) {
  const { l, hd, ui } = c;
  const p = l.nguoi[i];
  const g = hd.xep[i];
  return {
    gan: true, thu: i, phia: 1,
    canh: canhMat(c, p, { nen: 'cua-xe', mua: l.troi === 'mưa', phu: `vẫy xe ở ${l.tram || 'trạm không tên'}`, lui: { chu: 'Cả xe', khoa: 'xe' }, ...haiBen(l.nguoi, i) }),
    duoi: [loiNoi(c, p), hangHoi(c, p),
      nutLua([
        { chu: g ? `Ngồi ghế ${g}` : 'Cho lên, chọn ghế', phu: g ? 'bấm để đổi ghế' : null, chon: !!g, khi: () => { ui.dat = p.id; c.sua((x) => { x.xep[i] = null; }, 'xe'); } },
        { chu: 'Bỏ lại trạm', chon: g === 0, khi: () => { ui.dat = null; c.sua((x) => { x.xep[i] = 0; }, keTiep(c, i)); } },
      ])],
  };
}

function trongXe(c, k, ds) {
  const { l, hd } = c;
  const { p, ghe } = ds[k];
  const ngu = l.ngu.includes(p.id);
  const xuong = hd.xuong.includes(p.id);
  return {
    gan: true, thu: k, phia: ghe < 5 ? -1 : 1,
    canh: canhMat(c, p, { nen: 'trong-xe', mua: l.troi === 'mưa', phu: `ghế ${ghe}`, lui: { chu: 'Cả xe', khoa: 'xe' }, ...haiBen(ds, k, (x) => ({ p: x.p })) }),
    duoi: [
      loiNoi(c, p, { mo: p.san ? 'Ngồi sẵn trên xe từ đầu ca.' : undefined, sau: h('p', { class: 'nhac' }, `Vé xuống ${p.ve.tram}, in lúc ${gioChu(p.ve.gio)}. Lên xe lúc ${gioChu(p.gioLen)}.`) }),
      (l.xin.includes(p.id) || ngu) && goiY(ngu ? `${p.ten} đang ngủ, đầu gục vào thành ghế.` : `${p.ten} đứng dậy, xin xuống ở ${l.tram || 'đây'}.`),
      hangHoi(c, p),
      nutLua([
        { chu: ngu ? 'Gọi dậy, cho xuống' : 'Cho xuống ở đây', chon: xuong, khi: () => c.sua((x) => { if (!x.xuong.includes(p.id)) x.xuong.push(p.id); }, 'xe') },
        { chu: 'Ngồi yên trên xe', chon: !xuong, khi: () => c.sua((x) => { x.xuong = x.xuong.filter((y) => y !== p.id); }) },
      ])],
  };
}

function caXe(c) {
  const { d, l, hd, ui } = c;
  const ghe = gheLuc(c);
  const doi = l.nguoi.findIndex((p) => p.id === ui.dat);
  const cho = hd.xep.filter((x) => x === null).length;
  const o = (g) => {
    const x = ghe[g];
    const n = x && x.nguoi;
    const vai = n && n.find((p) => l.xin.includes(p.id)) ? 'xin xuống' : n && n.find((p) => l.ngu.includes(p.id)) ? 'đang ngủ' : null;
    const cuoi = n && n[n.length - 1];
    return h('button', { type: 'button', class: `ghe${x ? ' co' : ''}${x && x.moi ? ' moi' : ''}${doi >= 0 ? ' cho-dat' : ''}`, 'data-ghe': g, disabled: doi < 0 && !n,
      onclick: () => { if (doi >= 0) { ui.dat = null; c.sua((y) => { y.xep[doi] = g; }, cho > 1 ? keTiep(c, doi) : 'xe'); } else c.nhin(cuoi.id); }, 'aria-label': `Ghế ${g}${n ? `, ${n.map((p) => p.ten).join(', ')}` : x ? ', hành lý' : ', không có ai'}` },
      h('span', { class: 'so-ghe' }, g),
      n && h('span', { class: 'ghe-mat' }, n.map((p) => mat(p, { tinh: true }))),
      n && c.dau(cuoi.id) && h('span', { class: `nghi nghi-${c.dau(cuoi.id)}` }, c.dau(cuoi.id) === 'la' ? '?' : '✓'),
      x && x.hanhLy && vali(),
      n && h('span', { class: 'ghe-ve' }, n.map((p) => p.ve.tram).join(', ')),
      vai && h('span', { class: 'ghe-vai' }, vai));
  };
  const xuong = trenXe(d).filter((x) => hd.xuong.includes(x.p.id));
  const sau = d.tuyen[d.luot + 1];
  return {
    canh: [
      h('div', { class: 'bien-led' }, h('span', { class: 'led' }, l.tram || '\u00a0'), h('span', { class: 'led-phu' }, l.tram ? `Trạm sau: ${d.luot + 1 < d.tuyen.length ? sau || 'trạm không tên' : 'cuối tuyến'}` : 'Bảng tên trạm trống trơn.')),
      h('div', { class: 'xe' }, h('div', { class: 'tai-xe', title: 'Tài xế', html: '<svg viewBox="0 0 40 80" aria-hidden="true"><path d="M9,20V60" stroke="#0c0a09" stroke-width="5" stroke-linecap="round"/><path d="M9,40H18" stroke="#0c0a09" stroke-width="4"/><rect x="19" y="18" width="17" height="44" rx="8" fill="#0c0a09"/><circle cx="27" cy="40" r="10" fill="#4a3a28"/><path d="M27,30A10,10 0 0 1 27,50Z" fill="#0c0a09"/></svg>' }),
        h('div', { class: 'cac-ghe' }, [1, 3, 5, 7].map((g) => h('div', { class: 'hang-ghe' }, o(g), o(g + 1))))),
      (l.nguoi.length > 0 || xuong.length > 0) && h('div', { class: 'o-cua-xe' },
        l.nguoi.map((x, k) => oNguoi(c, x, { phu: hd.xep[k] === null ? 'đợi ở cửa' : hd.xep[k] ? `ghế ${hd.xep[k]}` : 'bỏ lại' })),
        xuong.map((x) => oNguoi(c, x.p, { lop: 'mo-dan', phu: 'cho xuống' }))),
    ],
    duoi: doi >= 0
      ? [goiY(`Chọn một ghế cho ${l.nguoi[doi].ten}.${l.nguoi[doi].hanhLy ? ' Hành lý lớn sẽ nằm ở ghế bên cạnh.' : ''}`)]
      : [h('p', { class: 'nhac' }, cho ? `Còn ${cho} người ở cửa chưa quyết.` : 'Bấm vào từng người trên xe để nhìn kỹ hoặc cho xuống.')],
  };
}

export default {
  tan: 49,
  mua: (c) => c.l.troi === 'mưa',
  moiChon: (d, l) => ({ xuong: [], xep: l.nguoi.map(() => null) }),
  vao(c) { c.ui.nhin = c.l.nguoi[0] ? c.l.nguoi[0].id : 'xe'; },
  tinh: (c) => [c.l.troi === 'mưa' ? 'Trời mưa' : 'Trời tạnh', `Trạm ${c.d.luot + 1} trên ${c.d.tuyen.length}`],
  canh(c) {
    const i = c.l.nguoi.findIndex((p) => p.id === c.ui.nhin);
    if (i >= 0) return oCua(c, i);
    const ds = trenXe(c.d);
    const k = ds.findIndex((x) => x.p.id === c.ui.nhin);
    return k >= 0 ? trongXe(c, k, ds) : caXe(c);
  },
  cua: (c) => [{
    id: 'tuyen', ten: 'Vé xe', tieuDe: 'Vé trên xe và tuyến đường', hinh: 've',
    than: ({ d }) => [
      h('table', { class: 'bang' }, h('thead', null, h('tr', null, ['Ghế', 'Ai', 'Vé xuống ở', 'Vé in', 'Lên xe'].map((x) => h('th', null, x)))),
        h('tbody', null, trenXe(d).map(({ p, ghe }) => h('tr', null, h('td', null, ghe), h('td', null, p.ten, c.dau(p.id) && h('span', { class: `chu-${c.dau(p.id)}` }, c.dau(p.id) === 'la' ? ' ?' : ' ✓')), h('td', null, p.ve.tram), h('td', null, gioChu(p.ve.gio)), h('td', null, gioChu(p.gioLen)))))),
      h('div', null, h('h3', null, 'Các trạm'), h('ol', { class: 'tuyen' }, d.tuyen.map((t, i) => h('li', { class: i < d.luot ? 'qua' : i === d.luot ? 'nay' : '' }, t || 'trạm không tên')), h('li', null, 'cuối tuyến'))),
    ],
  }],
  nut(c) {
    const n = c.hd.xep.filter((x) => x === null).length;
    return { san: !n, thieu: `Còn ${n} người ở cửa chưa quyết` };
  },
};
