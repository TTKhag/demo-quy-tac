// Home: a dark room and a phone full of odd job offers.
import { h, thay } from '../loi/dom.js';
import { luu, sao, soDemQua, viecMo, demMo, xongViec, dauBan } from '../loi/luu.js';
import { phat, tatNen } from '../loi/am-thanh.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NHAN_VAT } from '../du-lieu/nhan-vat.js';

const PHONG = `<svg viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="390" height="230" fill="#12131c"/><path d="M0,186H390V230H0Z" fill="#0b0b11"/>
<g><rect x="212" y="26" width="132" height="112" fill="#1c2740" stroke="#2a2b38" stroke-width="7"/><g fill="#31456d"><rect x="222" y="84" width="22" height="50"/><rect x="247" y="66" width="18" height="68"/><rect x="284" y="78" width="26" height="56"/><rect x="314" y="58" width="20" height="76"/></g><g fill="#f0cf86"><rect x="226" y="92" width="4" height="5"/><rect x="236" y="104" width="4" height="5"/><rect x="252" y="76" width="4" height="5"/><rect x="289" y="96" width="4" height="5"/><rect x="300" y="86" width="4" height="5"/><rect x="319" y="70" width="4" height="5"/><rect x="326" y="98" width="4" height="5"/></g><circle cx="272" cy="48" r="9" fill="#cdd8ec"/><path d="M278,26V138M212,82H344" stroke="#2a2b38" stroke-width="5"/></g>
<path d="M212,142L168,230H390L344,142Z" fill="#8fa9d8" opacity=".07"/>
<path d="M0,150H120Q132,150 132,164V206H0Z" fill="#22222e"/><path d="M0,140Q70,126 118,146L132,166H0Z" fill="#3a3d52"/><rect x="0" y="126" width="38" height="22" rx="8" fill="#4d516b"/><path d="M60,0V34" stroke="#2a2b38" stroke-width="3"/><path d="M44,48Q60,24 76,48Z" fill="#2f3040"/><circle cx="60" cy="50" r="6" fill="#6b6a62"/>
<rect x="150" y="160" width="62" height="7" fill="#2f2b34"/><path d="M156,167V206M206,167V206" stroke="#2f2b34" stroke-width="5"/></svg>`;

export function manNha(goc, { di }) {
  tatNen();
  document.body.style.setProperty('--sang', '#9db4d8');
  const dangO = CONG_VIEC.findIndex((cv, i) => viecMo(CONG_VIEC, i) && !xongViec(cv.id));
  let mo = CONG_VIEC[dangO < 0 ? 0 : dangO].id;
  if (luu.moCuoi && viecMo(CONG_VIEC, CONG_VIEC.findIndex((x) => x.id === luu.moCuoi)) && !xongViec(luu.moCuoi)) mo = luu.moCuoi;
  let dem = 0;

  function cuaSo(cv, chon) {
    return h('div', { class: 'cua-so', role: 'group', 'aria-label': 'Mười đêm' }, Array.from({ length: 10 }, (_, i) => {
      const s = sao(cv.id, i + 1);
      const co = demMo(cv.id, i + 1);
      const lop = `o-dem${s ? ` qua s${s}` : ''}${chon === i + 1 ? ' chon' : ''}`;
      return h('button', { type: 'button', class: lop, disabled: !co, 'aria-label': `Đêm ${i + 1}${s ? `, đã qua, ${s} trên 3` : co ? '' : ', chưa tới'}`, onclick: () => { dem = i + 1; phat('bam'); ve(); } }, i + 1);
    }));
  }
  function the(cv, i) {
    const co = viecMo(CONG_VIEC, i);
    if (!co) {
      if (i > dangO + 2) return null;
      const con = CONG_VIEC.length - i;
      return h('li', { class: 'tin-viec khoa' }, h('p', null, i === dangO + 1 ? `Xong mười đêm ở “${CONG_VIEC[i - 1].ten}” thì có tin nhắn mới.` : `Còn ${con} công việc nữa chưa nhắn tới.`));
    }
    const qua = soDemQua(cv.id);
    const mo2 = mo === cv.id;
    const chon = mo2 ? dem || Math.min(10, qua + 1) : 0;
    return h('li', { class: `tin-viec${mo2 ? ' mo' : ''}${qua === 10 ? ' xong' : ''}`, style: { '--sang': cv.mau } },
      h('button', { type: 'button', class: 'dau-tin', 'aria-expanded': mo2 ? 'true' : 'false', onclick: () => { mo = mo2 ? '' : cv.id; dem = 0; luu.moCuoi = mo; phat('bam'); ve(); } }, h('b', null, cv.ten), h('span', null, qua === 10 ? 'đã xong' : qua ? `xong ${qua} đêm` : 'tin mới')),
      mo2 && [h('p', { class: 'loi-nhan' }, cv.tin), h('p', { class: 'kieu-choi' }, `${cv.kieu}.`), cuaSo(cv, chon),
        h('button', { type: 'button', class: 'chot san', onclick: () => di(`#/ca/${cv.id}/${chon}`) }, sao(cv.id, chon) ? `Làm lại đêm ${chon}` : `Nhận ca đêm ${chon}`)]);
  }
  function ve() {
    const y = scrollY;
    const s = luu.dangDo;
    const cvDo = s && s.hds.length ? CONG_VIEC.find((x) => x.id === s.cv && s.v === dauBan(x, NHAN_VAT)) : null;
    thay(goc, h('main', { class: 'nha' },
      h('div', { class: 'can-phong', html: PHONG }),
      h('div', { class: 'dien-thoai-nha' },
        h('header', null, h('span', { class: 'gio-dt' }, '21:40'), h('span', null, luu.ten), h('span', { class: 'xu' }, `${luu.xu} xu`)),
        cvDo && h('div', { class: 'ca-do', style: { '--sang': cvDo.mau } }, h('p', null, `Bạn đang dở đêm ${s.dem} ở “${cvDo.ten}”.`), h('button', { type: 'button', class: 'nut-phu', onclick: () => di(`#/ca/${s.cv}/${s.dem}/tiep`) }, 'Quay lại ca')),
        h('ul', { class: 'cac-viec' }, CONG_VIEC.map(the)),
        h('nav', { class: 'menu-dt' }, [['#/cua-hang', 'Cửa hàng'], ['#/nguoi', 'Người đi đêm'], ['#/cai-dat', 'Cài đặt'], luu.caiDat.thu && ['#/luat', 'Xem hết luật']].filter(Boolean).map(([a, b]) => h('a', { href: a }, b)))),
      luu.vet.length > 0 && h('section', { class: 'dau-vet' }, h('h2', null, 'Những thứ còn lại trong phòng'), h('ul', null, luu.vet.map((id) => CONG_VIEC.find((x) => x.id === id)).filter(Boolean).map((cv) => h('li', null, cv.dauVet))))));
    scrollTo(0, y);
  }
  ve();
}
