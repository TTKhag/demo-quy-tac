// Job 8 screen: the exam room. Statements are listed at once, so the time goes into thinking.
import { h } from '../../loi/dom.js';
import { oNguoi, theNguoi } from '../../man-hinh/bo-phan.js';

// Portrait colour that goes with the shirt described in the text.
const MAU = [['xanh', 'xanh'], ['trắng', 'trang'], ['trong suốt', 'xam'], ['xám', 'xam'], ['nâu', 'nau'], ['đỏ', 'do'], ['đen', 'den'], ['vàng', 'vang'], ['tím', 'tim'], ['chấm bi', 'hong']];
const mauAo = (ao) => (MAU.find(([k]) => ao.includes(k)) || [])[1];

export default {
  tan: 57,
  moiChon: (d, l) => (l.loai === 'thu' ? { thu: [] } : null),
  tinh: (c) => [`Ca thi ${c.d.ca + 1} trên ${c.d.tongCa}`],

  than(c) {
    const { l, hd, ui, cv } = c;
    const { ph } = l;
    const thu = l.loai === 'thu';
    const tt = (i) => (thu ? hd.thu.filter((x) => x !== 'go').findIndex((x) => x.ban === i) + 1 : 0);
    const up = c.luat(9);
    const bam = (b) => { if (!thu) { if (!b.trong) c.moNguoi(b.p.id); return; } if (!tt(b.i)) c.sua((x) => { x.thu.push({ ban: b.i, up: false }); }); };
    const nguoi = !thu && ph.ban.find((b) => !b.trong && b.p.id === ui.nguoi);
    const xin = l.loai === 'xin' && ph.ban[l.ai];
    const lua = (k, chu) => h('button', { type: 'button', class: `lua to${hd === k ? ' chon' : ''}`, onclick: () => c.dat(k) }, chu);
    return [
      h('div', { class: 'bang-den' }, h('span', null, thu ? 'Hết giờ. Thu bài.' : 'Kỳ thi đêm. Im lặng.'), h('b', null, ph.so)),
      h('div', { class: `phong-thi hang-${ph.ban.length / 3}` }, ph.ban.map((b) => h('div', { class: `ban-thi${l.ai === b.i ? ' dang-xin' : ''}${b.ra ? ' da-ra' : ''}${tt(b.i) ? ' da-thu' : ''}` },
        b.trong ? h('button', { type: 'button', class: 'o-nguoi trong', onclick: () => bam(b) }, h('span', { class: 'o-ten' }, `Bàn ${b.i + 1}, ghế trống`)) : oNguoi(c, b.p, { ao: mauAo(b.ao), chu: `${b.i + 1}. ${b.p.ten}`, chon: ui.nguoi === b.p.id, onclick: () => bam(b), phu: b.ra ? 'đã ra ngoài' : null }),
        tt(b.i) > 0 && h('span', { class: 'thu-tu' }, tt(b.i))))),
      xin && h('section', { class: 'cau-hoi-lon' }, h('p', { class: 'ai-hoi' }, `${xin.p.ten}, bàn ${l.ai + 1}:`), h('blockquote', null, l.loi),
        h('div', { class: 'quyet' }, l.goi.endsWith('Hoi') ? [lua('dap', 'Đáp lời'), lua('lo', 'Lờ đi')] : [lua('ra', 'Cho ra ngoài'), lua('ngoi', 'Bảo ngồi lại'), lua('lo', 'Lờ đi')])),
      thu && h('section', { class: 'thu-bai' }, h('p', null, hd.thu.length ? 'Thứ tự thu bài:' : 'Bấm từng bàn theo thứ tự bạn muốn thu.'),
        h('div', { class: 'day' }, hd.thu.map((x, k) => (x === 'go' ? h('span', { class: 'go-thuoc' }, 'gõ thước') : h('button', { type: 'button', class: `lua bai${x.up ? ' up' : ''}`, disabled: !up, onclick: () => c.sua((y) => { y.thu[k].up = !y.thu[k].up; }) }, `Bàn ${x.ban + 1}`, up && h('small', null, x.up ? 'úp' : 'ngửa'))))),
        h('div', { class: 'day' }, c.luat(2) && h('button', { type: 'button', class: 'lua', disabled: !hd.thu.length || hd.thu[hd.thu.length - 1] === 'go', onclick: () => c.sua((x) => { x.thu.push('go'); }) }, 'Gõ thước một cái'), h('button', { type: 'button', class: 'lua', disabled: !hd.thu.length, onclick: () => c.sua((x) => { x.thu.pop(); }) }, 'Bỏ bước cuối')),
        up && hd.thu.length > 0 && h('p', { class: 'mo-ta-nho' }, 'Bấm vào từng bài ở trên để lật úp hoặc ngửa.')),
      nguoi && theNguoi(c, nguoi.p, { ao: mauAo(nguoi.ao) }),
      h('section', { class: 'loi-khai' }, h('h3', null, 'Lời khai và bài làm'), h('ol', null, ph.ban.map((b) => h('li', { class: !b.trong && c.dau(b.p.id) ? `nghi-dong-${c.dau(b.p.id)}` : '' }, h('b', null, b.trong ? 'Ghế trống. ' : `${b.p.ten}. `), !b.trong && h('q', null, b.p.hoi.khai), ` ${b.trong ? '' : b.p.nhin.join(' ')} `, h('span', { class: 'bai-lam' }, b.p.soi.giay))))),
      h('p', { class: 'mo-ta-nho' }, `Bàn ${ph.ban.length === 6 ? '1 tới 3 là hàng đầu, 4 tới 6 là hàng cuối' : '1 tới 3 là hàng đầu, 4 tới 6 là hàng giữa, 7 tới 9 là hàng cuối'}. ${thu ? '' : `Bấm vào từng người để hỏi thêm hoặc đánh dấu ${cv.la}.`}`),
    ];
  },
  nut(c) {
    const { l, hd } = c;
    if (l.loai === 'xin') return { san: !!hd, chu: { ra: 'cho ra ngoài', ngoi: 'bảo ngồi lại', lo: 'lờ đi', dap: 'đáp lời' }[hd], thieu: 'Chọn cách xử lý' };
    const con = l.ph.ban.filter((b) => !b.trong && !hd.thu.some((x) => x.ban === b.i)).length;
    return { san: !con, chu: 'nộp xấp bài', thieu: `Còn ${con} bài chưa thu` };
  },
};
