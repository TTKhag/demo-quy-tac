// Job 8 screen. Camera: 'lop' = the classroom from the teacher's desk, or one student up close.
import { h } from '../../loi/dom.js';
import { oNguoi, canhMat, loiNoi, hangHoi, nutLua, haiBen } from '../../man-hinh/bo-phan.js';

// Portrait colour that goes with the shirt described in the text.
const MAU = [['xanh', 'xanh'], ['trắng', 'trang'], ['trong suốt', 'xam'], ['xám', 'xam'], ['nâu', 'nau'], ['đỏ', 'do'], ['đen', 'den'], ['vàng', 'vang'], ['tím', 'tim'], ['chấm bi', 'hong']];
const mauAo = (ao) => (MAU.find(([k]) => ao.includes(k)) || [])[1];
const HANG = { 2: ['đầu', 'cuối'], 3: ['đầu', 'giữa', 'cuối'] };
const CHU = { ra: 'cho ra ngoài', ngoi: 'bảo ngồi lại', lo: 'lờ đi', dap: 'đáp lời' };

/** Decisions for the student who called out. */
function xuLy(c) {
  const { l, hd } = c;
  const n = (k, chu) => ({ chu, chon: hd === k, khi: () => c.dat(k) });
  return l.goi.endsWith('Hoi') ? nutLua([n('dap', 'Đáp lời'), n('lo', 'Lờ đi')]) : nutLua([n('ra', 'Cho ra ngoài'), n('ngoi', 'Bảo ngồi lại'), n('lo', 'Lờ đi')], { cot: 3 });
}

function mot(c, b) {
  const { l } = c;
  const { ban } = l.ph;
  const xin = l.loai === 'xin' && l.ai === b.i;
  const hang = ban.filter((x) => Math.floor(x.i / 3) === Math.floor(b.i / 3) && !x.trong);
  const goi = l.loai === 'xin' && ban[l.ai];
  return {
    gan: true, thu: b.i, phia: (b.i % 3) - 1,
    canh: canhMat(c, b.p, { nen: 'lop', ao: mauAo(b.ao), phu: `bàn ${b.i + 1}, hàng ${HANG[ban.length / 3][Math.floor(b.i / 3)]}${b.ra ? ', đã ra ngoài' : ''}`, lui: { chu: 'Cả lớp', khoa: 'lop' }, ...haiBen(hang, hang.indexOf(b), (x) => ({ p: x.p, ao: mauAo(x.ao) })) }),
    duoi: [loiNoi(c, b.p, { mo: xin ? l.loi : 'Đang ngồi làm bài.' }), hangHoi(c, b.p),
      xin ? xuLy(c) : goi && nutLua([{ chu: `Quay lại ${goi.p.ten}`, phu: 'đang gọi bạn', khi: () => c.nhin(goi.p.id) }], { cot: 1 })],
  };
}

function caLop(c) {
  const { l, hd } = c;
  const { ph } = l;
  const thu = l.loai === 'thu';
  const up = c.luat(9);
  const vt = (i) => (thu ? hd.thu.findIndex((x) => x !== 'go' && x.ban === i) : -1);
  const so = (i) => hd.thu.slice(0, vt(i) + 1).filter((x) => x !== 'go').length;
  const bam = (b) => {
    if (!thu) { if (!b.trong) c.nhin(b.p.id); return; }
    const k = vt(b.i);
    if (k < 0) c.sua((x) => { x.thu.push({ ban: b.i, up: false }); });
    else if (up) c.sua((x) => { x.thu[k].up = !x.thu[k].up; });
  };
  const cuoi = hd && hd.thu && hd.thu[hd.thu.length - 1];
  const goi = l.loai === 'xin' && ph.ban[l.ai];
  return {
    canh: [
      h('div', { class: 'bang-den' }, h('span', null, thu ? 'Hết giờ. Thu bài.' : 'Kỳ thi đêm. Im lặng.'), h('b', null, ph.so)),
      h('div', { class: `phong-thi hang-${ph.ban.length / 3}` }, ph.ban.map((b) => {
        const k = vt(b.i);
        const lop = `${l.ai === b.i ? 'dang-hoi' : ''}${b.ra ? ' mo-dan' : ''}${k >= 0 ? ' da-thu' : ''}${k >= 0 && hd.thu[k].up ? ' up' : ''}`;
        const phu = k >= 0 && up ? (hd.thu[k].up ? 'bài úp' : 'bài ngửa') : b.ra ? 'đã ra ngoài' : null;
        const dau = k >= 0 && h('span', { class: 'thu-tu' }, so(b.i));
        return b.trong
          ? h('button', { type: 'button', class: `o-nguoi trong ${lop}`, 'data-ban': b.i, onclick: () => bam(b) }, dau, h('span', { class: 'ghe-trong' }), h('span', { class: 'o-ten' }, `${b.i + 1}. Bàn trống`), phu && h('span', { class: 'o-phu' }, phu))
          : oNguoi(c, b.p, { ao: mauAo(b.ao), chu: `${b.i + 1}. ${b.p.ten}`, onclick: () => bam(b), phu, lop, them: dau });
      })),
    ],
    duoi: thu
      ? [h('p', { class: 'nhac hai-dong' }, hd.thu.length ? `Đã thu: ${hd.thu.map((x) => (x === 'go' ? 'gõ thước' : x.ban + 1)).join(', ')}.${up ? ' Bấm lại một bàn để lật bài úp hay ngửa.' : ''}` : 'Bấm từng bàn theo thứ tự bạn muốn thu bài.'),
        nutLua([
          c.luat(2) && { chu: 'Gõ thước', phu: `đã gõ ${hd.thu.filter((x) => x === 'go').length} cái`, tat: !hd.thu.length || cuoi === 'go', khi: () => c.sua((x) => { x.thu.push('go'); }) },
          { chu: 'Bỏ bước cuối', tat: !hd.thu.length, khi: () => c.sua((x) => { x.thu.pop(); }) },
          { chu: 'Xem lời khai', khi: () => c.moCua('loi-khai') },
        ], { cot: c.luat(2) ? 3 : 2 })]
      : [nutLua([{ chu: `Quay lại ${goi.p.ten}`, phu: 'đang gọi bạn', khi: () => c.nhin(goi.p.id) }], { cot: 1 })],
  };
}

export default {
  tan: 57,
  moiChon: (d, l) => (l.loai === 'thu' ? { thu: [] } : null),
  vao(c) { c.ui.nhin = c.l.loai === 'xin' ? c.l.ph.ban[c.l.ai].p.id : 'lop'; c.ui.khai = 'loi'; },
  tinh: (c) => [`Ca thi ${c.d.ca + 1} trên ${c.d.tongCa}`, `Góc bảng ghi ${c.l.ph.so}`],
  ve: (c, p) => ({ ao: mauAo(c.l.ph.ban[p.ban].ao) }),
  canh(c) {
    const b = c.l.ph.ban.find((x) => !x.trong && x.p.id === c.ui.nhin);
    return b ? mot(c, b) : caLop(c);
  },
  cua: (c) => [{
    id: 'loi-khai', ten: 'Lời khai', tieuDe: 'Lời khai và bài làm', hinh: 'ho-so',
    than: ({ l, ui, cv }) => {
      const { ban } = l.ph;
      const dau = (b) => { const k = !b.trong && c.dau(b.p.id); return h('button', { type: 'button', class: `dau-nho${k ? ` nghi-${k}` : ''}`, disabled: b.trong, 'aria-label': `Đánh dấu bàn ${b.i + 1}. Đang là: ${k === 'la' ? cv.la : k ? 'thí sinh thật' : 'chưa rõ'}`, onclick: () => c.datDau(b.p.id, k === 'la' ? 'that' : k ? null : 'la') }, b.trong ? '' : k === 'la' ? '?' : k ? '✓' : '·'); };
      return [
        h('div', { class: 'chon-mat', role: 'group' }, [['loi', 'Lời khai'], ['bai', 'Áo và bài làm']].map(([k, chu]) => h('button', { type: 'button', class: ui.khai === k ? 'chon' : '', onclick: () => { ui.khai = k; c.ve(); } }, chu))),
        h('ol', { class: 'loi-khai' }, ban.map((b) => h('li', null, dau(b), h('div', null, h('b', null, `${b.i + 1}. ${b.trong ? 'Bàn trống' : b.p.ten}. `), ui.khai === 'loi' ? (b.trong ? 'Không có ai ngồi để khai.' : `“${b.p.hoi.khai.replace(/[“”]/g, '')}”`) : h('span', null, b.trong ? '' : `${b.p.nhin.join(' ')} `, h('i', null, b.p.soi.giay)))))),
        h('p', { class: 'mo' }, `Bàn ${ban.length === 6 ? '1 tới 3 là hàng đầu, 4 tới 6 là hàng cuối' : '1 tới 3 là hàng đầu, 4 tới 6 là hàng giữa, 7 tới 9 là hàng cuối'}. Góc bảng ghi ${l.ph.so}.`),
      ];
    },
  }],
  nut(c) {
    const { l, hd } = c;
    if (l.loai === 'xin') return { san: !!hd, chu: CHU[hd], thieu: 'Chọn cách xử lý' };
    const con = l.ph.ban.filter((b) => !b.trong && !hd.thu.some((x) => x.ban === b.i)).length;
    return { san: !con, chu: 'nộp xấp bài', thieu: `Còn ${con} bài chưa thu` };
  },
};
