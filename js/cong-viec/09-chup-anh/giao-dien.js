// Job 9 screen. Camera: 'hang' = the family in line, seen from behind the camera, or one of them up close.
import { h } from '../../loi/dom.js';
import { mat, canhMat, loiNoi, hangHoi, nutLua, haiBen } from '../../man-hinh/bo-phan.js';
import { phongNen } from '../../ve/phong-nen.js';

const ao = (x) => ({ ao: x.ao, kinhDen: x.kinh });

function mot(c, p) {
  const { l, hd } = c;
  const ds = hd.thuTu.map((id) => l.nguoi.find((x) => x.id === id));
  const i = ds.indexOf(p);
  return {
    gan: true, thu: i, phia: Math.sign(i - (ds.length - 1) / 2),
    canh: canhMat(c, p, { nen: 'studio', ...ao(p), phu: `đứng thứ ${i + 1} từ trái`, lui: { chu: 'Cả hàng', khoa: 'hang' }, ...haiBen(ds, i, (x) => ({ p: x, ...ao(x) })) }),
    duoi: [loiNoi(c, p), hangHoi(c, p), nutLua([{ chu: hd.ngo[p.id] ? 'Đang nhìn vào máy' : 'Đang nhìn chỗ khác', phu: 'bấm để đổi', chon: !!hd.ngo[p.id], khi: () => c.sua((y) => { y.ngo[p.id] = !y.ngo[p.id]; }) }], { cot: 1 })],
  };
}

function hang(c) {
  const { l, hd, ui } = c;
  const ng = (id) => l.nguoi.find((p) => p.id === id);
  const p = ng(ui.chon);
  const vi = hd.thuTu.indexOf(ui.chon);
  const doiCho = (a, b) => c.sua((x) => { [x.thuTu[a], x.thuTu[b]] = [x.thuTu[b], x.thuTu[a]]; });
  // First tap picks somebody, a second tap on the same person turns to them.
  const bam = (id) => {
    if (ui.doi && ui.doi !== id) { const a = hd.thuTu.indexOf(ui.doi); ui.doi = null; ui.chon = id; doiCho(a, hd.thuTu.indexOf(id)); return; }
    ui.doi = null;
    if (ui.chon === id) { c.nhin(id); return; }
    ui.chon = id; c.ve();
  };
  return {
    canh: h('div', { class: `khung-anh den-${hd.den || 'chua'}` }, h('div', { class: 'nen', html: phongNen('studio') }),
      h('div', { class: 'hang-chup', style: { '--n': hd.thuTu.length } }, hd.thuTu.map((id, i) => {
        const x = ng(id);
        const dau = c.dau(id);
        return h('button', { type: 'button', class: `nguoi-chup${id === ui.chon ? ' chon' : ''}${ui.doi === id ? ' dang-doi' : ''}`, 'data-ai': id, onclick: () => bam(id), 'aria-label': `Vị trí ${i + 1}, ${x.ten}, ${hd.ngo[id] ? 'nhìn vào máy' : 'nhìn chỗ khác'}` }, h('span', { class: `ngo${hd.ngo[id] ? ' may' : ''}` }, hd.ngo[id] ? 'nhìn máy' : 'nhìn ra ngoài'), mat(x, { tinh: true, ...ao(x) }), dau && h('span', { class: `nghi nghi-${dau}` }, dau === 'la' ? '?' : '✓'), h('span', { class: 'o-ten' }, x.ten));
      })), h('div', { class: 'trai-phai' }, h('span', null, 'bên trái'), h('span', null, 'bên phải'))),
    duoi: [
      h('p', { class: 'nhac' }, ui.doi ? `Bấm người muốn đổi chỗ với ${ng(ui.doi).ten}.` : `Đang chọn ${p.ten}.`),
      nutLua([
        { chu: 'Sang trái', tat: vi <= 0, khi: () => doiCho(vi, vi - 1) },
        { chu: 'Đổi chỗ với…', chon: !!ui.doi, khi: () => { ui.doi = ui.doi ? null : ui.chon; c.ve(); } },
        { chu: 'Sang phải', tat: vi >= hd.thuTu.length - 1, khi: () => doiCho(vi, vi + 1) },
      ], { cot: 3 }),
      nutLua([{ chu: hd.ngo[p.id] ? 'Bảo nhìn chỗ khác' : 'Bảo nhìn vào máy', khi: () => c.sua((y) => { y.ngo[p.id] = !y.ngo[p.id]; }) }, { chu: `Hỏi chuyện ${p.ten}`, khi: () => c.nhin(p.id) }]),
      l.coDen && nutLua([['chop', 'Đèn chớp'], ['toi', 'Chụp trong tối'], l.coDo && ['do', 'Đèn đỏ']].filter(Boolean).map(([k, chu]) => ({ chu, chon: hd.den === k, khi: () => c.sua((x) => { x.den = k; }) })), { cot: l.coDo ? 3 : 2, lop: 'cac-den' }),
    ],
  };
}

export default {
  tan: 51,
  vao(c) { c.ui.nhin = 'hang'; c.ui.chon = c.hd.thuTu[0]; },
  tinh: (c) => [`Nhóm ${c.d.luot + 1} trên ${c.d.tong}`, `${c.l.nguoi.length} người trong hàng`],
  ve: (c, p) => ao(p),
  canh(c) {
    const p = c.l.nguoi.find((x) => x.id === c.ui.nhin);
    if (p) c.ui.chon = p.id;
    return p ? mot(c, p) : hang(c);
  },
  cua: (c) => [{
    id: 'ca-nha', ten: 'Cả nhà', tieuDe: 'Ai nói gì', hinh: 'nguoi',
    than: ({ l, hd, cv }) => h('ol', { class: 'ca-nha' }, hd.thuTu.map((id) => {
      const p = l.nguoi.find((x) => x.id === id);
      const da = c.daHoi(id);
      const co = [...cv.cauHoi.filter((q) => da.some((x) => !x.soi && x.id === q.id)).map((q) => p.hoi[q.id]), ...cv.soi.filter((q) => da.some((x) => x.soi && x.id === q.id)).map((q) => p.soi[q.id])];
      return h('li', null, h('b', null, p.ten, c.dau(id) && h('span', { class: `chu-${c.dau(id)}` }, c.dau(id) === 'la' ? ' ?' : ' ✓'), ': '), p.mo, ' ', h('i', null, co.length ? co.join(' ') : 'Chưa hỏi gì.'));
    })),
  }],
  nut: (c) => ({ san: !!c.hd.den, thieu: 'Chưa chọn đèn' }),
};
