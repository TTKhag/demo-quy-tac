// Job 6 screen. Camera: somebody at the door, somebody in the cabin, or 'thang' = floor, cabin and the nine buttons.
import { h } from '../../loi/dom.js';
import { oNguoi, canhMat, loiNoi, hangHoi, nutLua, goiY, haiBen } from '../../man-hinh/bo-phan.js';

const vach = (n) => (n ? `trong thang, đã đóng cửa ${n} lần` : 'trong thang, mới vào');
const CA = { chu: 'Bảng nút', khoa: 'thang' };
const ben = (p) => ({ p, ao: p.ao });
/** Whoever still needs a decision, otherwise the button panel. */
function keTiep(c, bo) {
  const { l, hd } = c;
  const x = l.xinRa.find((y) => y !== bo && !hd.ra.includes(y) && !hd.giu.includes(y));
  if (x) return x;
  const j = hd.vao.findIndex((y, k) => y === null && l.nguoi[k].id !== bo);
  return j >= 0 ? l.nguoi[j].id : 'thang';
}

function mot(c, p) {
  const { d, l, hd } = c;
  const i = l.nguoi.indexOf(p);
  const trong = i < 0;
  const ds = trong ? d.trong : l.nguoi;
  const k = ds.indexOf(p);
  const xin = l.xinRa.includes(p.id);
  const ra = (co) => c.sua((x) => { x.ra = x.ra.filter((y) => y !== p.id); x.giu = x.giu.filter((y) => y !== p.id); (co ? x.ra : x.giu).push(p.id); }, keTiep(c, p.id));
  const vao = (co) => c.sua((x) => { x.vao[i] = co; }, keTiep(c, p.id));
  return {
    gan: true, thu: trong ? k : 10 + k, phia: trong ? -1 : 1,
    canh: canhMat(c, p, { nen: trong ? 'trong-thang' : 'hanh-lang', ao: p.ao, phu: trong ? vach(p.dem) : 'đợi ở cửa', lui: CA, ...haiBen(ds, k, ben) }),
    duoi: [
      xin && goiY(`${p.ten} bước ra phía cửa, đòi xuống ở tầng ${d.tang}.`),
      loiNoi(c, p), hangHoi(c, p),
      !trong && nutLua([{ chu: 'Cho vào', chon: hd.vao[i] === true, khi: () => vao(true) }, { chu: 'Để lại', chon: hd.vao[i] === false, khi: () => vao(false) }]),
      xin && nutLua([{ chu: 'Cho ra', chon: hd.ra.includes(p.id), khi: () => ra(true) }, { chu: 'Giữ lại trong thang', chon: hd.giu.includes(p.id), khi: () => ra(false) }]),
    ],
  };
}

function thang(c) {
  const { d, l, hd } = c;
  const tangNoi = (x) => (c.daHoi(x.id).some((y) => y.id === 'tang') ? (x.toi === null ? 'không nói số' : `tầng ${x.toi}`) : 'chưa hỏi');
  return {
    canh: [
      h('div', { class: 'cabin' }, h('p', { class: 'nhan' }, d.trong.length ? `Trong thang, ${d.trong.length} người` : 'Trong thang không có ai'),
          h('div', { class: 'hang-nguoi' }, d.trong.map((x) => oNguoi(c, x, { lop: `${hd.ra.includes(x.id) ? 'mo-dan' : ''}${l.xinRa.includes(x.id) ? ' xin' : ''}`, ao: x.ao, phu: l.xinRa.includes(x.id) ? (hd.ra.includes(x.id) ? 'cho ra' : hd.giu.includes(x.id) ? 'giữ lại' : 'xin ra') : tangNoi(x) })))),
      l.nguoi.length > 0 && h('div', { class: 'ngoai-cua' }, h('p', { class: 'nhan' }, 'Đợi ở cửa'), h('div', { class: 'hang-nguoi' }, l.nguoi.map((x, k) => oNguoi(c, x, { ao: x.ao, phu: hd.vao[k] === null ? 'chưa quyết' : hd.vao[k] ? 'cho vào' : 'để lại' })))),
      h('div', { class: 'bang-nut' }, h('div', { class: 'tang-so' }, h('span', null, 'Đang ở tầng'), h('b', null, d.tang)), h('div', { class: 'cac-nut-tang' }, [7, 8, 9, 4, 5, 6, 1, 2, 3].map((t) => h('button', { type: 'button', class: `nut-tang${l.goi.includes(t) ? ' goi' : ''}${hd.bam === t ? ' chon' : ''}`, 'data-tang': t, 'aria-label': `Tầng ${t}${l.goi.includes(t) ? ', có đèn gọi' : ''}`, 'aria-pressed': hd.bam === t ? 'true' : 'false', onclick: () => c.sua((x) => { x.bam = t; }) }, t)))),
    ],
    duoi: [h('p', { class: 'nhac' }, 'Nút viền cam là tầng có đèn gọi.')],
  };
}

export default {
  tan: 41,
  moiChon: (d, l) => ({ ra: [], giu: [], vao: l.nguoi.map(() => null), bam: null }),
  sauDien(c) { c.hd.giu = c.l.xinRa.filter((x) => !c.hd.ra.includes(x)); },
  vao(c) { c.ui.nhin = c.l.xinRa[0] || (c.l.nguoi[0] ? c.l.nguoi[0].id : 'thang'); },
  tinh: (c) => [`Đang ở tầng ${c.d.tang}`, `Lần dừng ${c.d.luot + 1} trên ${c.d.tong}`],
  ve: (c, p) => ({ ao: p.ao }),
  canh(c) {
    const p = [...c.l.nguoi, ...c.d.trong].find((x) => x.id === c.ui.nhin);
    return p ? mot(c, p) : thang(c);
  },
  cua: (c) => [{
    id: 'khach', ten: 'Ai ở đâu', tieuDe: 'Người trong thang và ngoài cửa', hinh: 'nguoi',
    than: ({ d, l, cv }) => {
      const biet = (p, k) => c.daHoi(p.id).some((x) => x.id === k);
      const dong = (p, o) => h('tr', null, h('td', null, p.ten, c.dau(p.id) && h('span', { class: `chu-${c.dau(p.id)}` }, c.dau(p.id) === 'la' ? ' ?' : ' ✓')), h('td', null, p.laoCong ? 'đồ lao công' : cv.ao[p.ao]), h('td', null, biet(p, 'tang') ? (p.toi === null ? 'không nói' : `tầng ${p.toi}`) : 'chưa hỏi'), h('td', null, o));
      return [h('table', { class: 'bang' }, h('thead', null, h('tr', null, ['Ai', 'Mặc', 'Muốn tới', 'Cửa đã đóng'].map((x) => h('th', null, x)))), h('tbody', null, d.trong.map((p) => dong(p, `${p.dem} lần`)), l.nguoi.map((p) => dong(p, 'còn ở ngoài')))), h('p', { class: 'mo' }, `Thang đang ở tầng ${d.tang}, chứa được ${cv.SUC_CHUA} người, chưa kể bạn.`)];
    },
  }],
  nut(c) {
    const { d, l, hd } = c;
    const n = hd.vao.filter((x) => x === null).length;
    const m = l.xinRa.filter((x) => !hd.ra.includes(x) && !hd.giu.includes(x)).length;
    const so = d.trong.length - hd.ra.length + hd.vao.filter(Boolean).length;
    const thieu = m ? `Còn ${m} người xin ra chưa quyết` : n ? `Còn ${n} người ở cửa chưa quyết` : so > c.cv.SUC_CHUA ? `Thang chỉ chứa được ${c.cv.SUC_CHUA} người` : 'Chưa bấm tầng nào';
    return { san: !m && !n && so <= c.cv.SUC_CHUA && !!hd.bam, chu: `đóng cửa, bấm ${hd.bam}`, thieu };
  },
};
