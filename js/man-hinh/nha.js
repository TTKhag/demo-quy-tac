// Home: a dark room and a phone. The phone is one fixed screen: the message being answered, twelve jobs as
// icons, a dock. Choosing another night, or looking at what is left in the room, opens in a window.
import { h, thay, bao } from '../loi/dom.js';
import { luu, ghi, sao, soDemQua, viecMo, demMo, xongViec, dauBan } from '../loi/luu.js';
import { phat, tatNen } from '../loi/am-thanh.js';
import { CONG_VIEC } from '../du-lieu/cong-viec.js';
import { NHAN_VAT } from '../du-lieu/nhan-vat.js';
import { moCua, veCua, dongNgay } from './cua-so.js';
import { hinh } from './bo-phan.js';

const PHONG = `<svg viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="390" height="230" fill="#12131c"/><path d="M0,186H390V230H0Z" fill="#0b0b11"/>
<g><rect x="212" y="26" width="132" height="112" fill="#1c2740" stroke="#2a2b38" stroke-width="7"/><g fill="#31456d"><rect x="222" y="84" width="22" height="50"/><rect x="247" y="66" width="18" height="68"/><rect x="284" y="78" width="26" height="56"/><rect x="314" y="58" width="20" height="76"/></g><g fill="#f0cf86"><rect x="226" y="92" width="4" height="5"/><rect x="236" y="104" width="4" height="5"/><rect x="252" y="76" width="4" height="5"/><rect x="289" y="96" width="4" height="5"/><rect x="300" y="86" width="4" height="5"/><rect x="319" y="70" width="4" height="5"/><rect x="326" y="98" width="4" height="5"/></g><circle cx="298" cy="64" r="8" fill="#cdd8ec"/><path d="M278,26V138M212,82H344" stroke="#2a2b38" stroke-width="5"/></g>
<path d="M212,142L168,230H390L344,142Z" fill="#8fa9d8" opacity=".07"/>
<path d="M0,150H120Q132,150 132,164V206H0Z" fill="#22222e"/><path d="M0,140Q70,126 118,146L132,166H0Z" fill="#3a3d52"/><rect x="0" y="126" width="38" height="22" rx="8" fill="#4d516b"/><path d="M60,0V34" stroke="#2a2b38" stroke-width="3"/><path d="M44,48Q60,24 76,48Z" fill="#2f3040"/><circle cx="60" cy="50" r="6" fill="#6b6a62"/>
<rect x="150" y="160" width="62" height="7" fill="#2f2b34"/><path d="M156,167V206M206,167V206" stroke="#2f2b34" stroke-width="5"/></svg>`;
const SANG_NHA = '#9db4d8';
// Icon and one-line label of each job on the phone. The full name stands on the message and the window.
const O_VIEC = {
  'xe-buyt': ['xe-buyt', 'Phụ xe buýt'], 'khach-san': ['chia-khoa', 'Lễ tân'], 'tong-dai': ['tai-nghe', 'Tổng đài'], 'ngu-thu': ['giuong', 'Ngủ thử nhà'],
  'du-tiec': ['hoa', 'Dự tiệc thuê'], 'thang-may': ['thang', 'Thang máy'], 'bao-tang': ['tuong', 'Bảo tàng sáp'], 'giam-thi': ['bai-thi', 'Giám thị'],
  'chup-anh': ['may-anh', 'Chụp ảnh'], 'cho-dem': ['nen', 'Chợ 3 giờ'], 'giao-hang': ['goi', 'Giao hàng'], 'phuc-hoi': ['lua', 'Tờ giấy cháy'],
};
const DA_QUA = { 3: 'đã qua, không chết lần nào', 2: 'đã qua, có chết một hai lần', 1: 'đã qua, chết từ ba lần trở lên' };

export function manNha(goc, { di }) {
  tatNen();
  const sang = (mau) => document.body.style.setProperty('--sang', mau);
  sang(SANG_NHA);
  const demToi = (cv) => Math.min(10, soDemQua(cv.id) + 1);
  const vaoDem = (cv, dem, thayCho) => { luu.moCuoi = cv.id; ghi(); di(`#/ca/${cv.id}/${dem}`, thayCho); };

  /** The ten nights of one job. */
  function moViec(cv) {
    let dem = demToi(cv);
    sang(cv.mau);
    moCua({
      id: 'viec', ten: cv.ten, khiDong: () => sang(SANG_NHA),
      ve: () => {
        const s = sao(cv.id, dem);
        const chet = luu.chet[`${cv.id}-${dem}`] || 0;
        const moi = cv.luat.filter((x) => x.tu === dem).length;
        return [
          h('p', null, cv.tin),
          h('p', { class: 'mo' }, `Lối chơi: ${cv.kieu.charAt(0).toLowerCase()}${cv.kieu.slice(1)}.`),
          h('div', { class: 'muoi-dem', role: 'group', 'aria-label': 'Mười đêm' }, Array.from({ length: 10 }, (_, i) => {
            const n = i + 1;
            const q = sao(cv.id, n);
            const co = demMo(cv.id, n);
            return h('button', { type: 'button', class: `o-dem${q ? ` qua s${q}` : ''}${dem === n ? ' chon' : ''}`, disabled: !co, 'aria-pressed': dem === n ? 'true' : 'false', 'aria-label': `Đêm ${n}, ${q ? DA_QUA[q] : co ? 'chưa qua' : 'chưa tới'}`, onclick: () => { dem = n; phat('bam'); veCua(); } }, n);
          })),
          h('p', null, `Đêm ${dem}: ${s ? DA_QUA[s] : chet ? `chưa qua, đã chết ${chet} lần` : 'chưa qua'}. Tờ quy tắc có ${cv.luat.filter((x) => x.tu <= dem).length} điều${dem > 1 && moi ? `, ${moi} điều mới` : ''}.`),
          h('button', { type: 'button', class: 'chot san', onclick: () => { dongNgay(); vaoDem(cv, dem, true); } }, s ? `Làm lại đêm ${dem}` : `Nhận ca đêm ${dem}`),
        ];
      },
    });
    phat('giay');
  }
  function moVet() {
    phat('giay');
    moCua({ id: 'vet', ten: 'Những thứ còn lại trong phòng', ve: () => h('ul', { class: 'cac-vet' }, luu.vet.map((id) => CONG_VIEC.find((x) => x.id === id)).filter(Boolean).map((cv) => h('li', { style: { '--sang': cv.mau } }, hinh(O_VIEC[cv.id][0]), h('span', null, cv.dauVet)))) });
  }

  function oViec(cv, i) {
    const [k, ten] = O_VIEC[cv.id];
    if (!viecMo(CONG_VIEC, i)) return h('button', { type: 'button', class: 'o-viec khoa', 'aria-label': `Công việc ${i + 1}, chưa nhắn tới`, onclick: () => { phat('bam'); bao(`Xong mười đêm ở “${CONG_VIEC[i - 1].ten}” thì việc này mới nhắn tới.`, 3.2); } }, h('span', { class: 'o-hinh' }, hinh('khoa')));
    const qua = soDemQua(cv.id);
    return h('button', { type: 'button', class: `o-viec${qua === 10 ? ' xong' : ''}`, style: { '--sang': cv.mau, '--n': qua }, 'data-viec': cv.id, 'aria-label': `${cv.ten}, ${qua === 10 ? 'đã xong mười đêm' : `xong ${qua} trên 10 đêm`}`, onclick: () => moViec(cv) },
      h('span', { class: 'o-hinh' }, hinh(k)), h('span', { class: 'vach' }), h('span', { class: 'o-ten' }, ten));
  }

  /** The one message on screen: the shift left halfway, or the next night of the job last worked. */
  function tinNay() {
    const s = luu.dangDo;
    const do2 = s && s.hds.length ? CONG_VIEC.find((x) => x.id === s.cv && s.v === dauBan(x, NHAN_VAT)) : null;
    const khung = (cv, phu, chu, nut) => h('section', { class: 'tin-nay', style: { '--sang': cv.mau } }, h('h1', null, cv.ten, h('small', null, phu)), h('p', null, chu), nut);
    if (do2) return khung(do2, 'đang làm dở', `Bạn bỏ ngang đêm ${s.dem} ở lượt ${s.hds.length + 1}. Quay lại thì mọi thứ vẫn y như lúc bạn đi.`, h('button', { type: 'button', class: 'chot san', onclick: () => di(`#/ca/${s.cv}/${s.dem}/tiep`) }, `Quay lại đêm ${s.dem}`));
    const mo = CONG_VIEC.filter((cv, i) => viecMo(CONG_VIEC, i) && !xongViec(cv.id));
    const cv = mo.find((x) => x.id === luu.moCuoi) || mo[0];
    if (!cv) return h('section', { class: 'tin-nay' }, h('h1', null, 'Không còn tin nhắn mới'), h('p', null, 'Đủ mười hai công việc, đủ một trăm hai mươi đêm. Bấm vào một việc bên dưới để làm lại đêm nào tùy bạn.'));
    const dem = demToi(cv);
    return khung(cv, dem === 1 ? 'tin mới' : `đêm ${dem} trên 10`, cv.tin, h('button', { type: 'button', class: 'chot san', onclick: () => vaoDem(cv, dem) }, `Nhận ca đêm ${dem}`));
  }

  const muc = (k, chu, den) => (typeof den === 'string' ? h('a', { href: den }, hinh(k), chu) : h('button', { type: 'button', onclick: den }, hinh(k), chu));
  thay(goc, h('main', { class: 'nha' },
    h('div', { class: 'can-phong', html: PHONG }),
    h('div', { class: 'dien-thoai-nha' },
      h('header', null, h('span', { class: 'gio-dt' }, '21:40'), h('span', null, luu.ten), h('span', { class: 'xu' }, `${luu.xu} xu`)),
      tinNay(),
      h('div', { class: 'muoi-hai-viec' }, CONG_VIEC.map(oViec)),
      h('nav', { class: 'menu-dt' }, muc('cua-hang', 'Cửa hàng', '#/cua-hang'), muc('nguoi', 'Người đi đêm', '#/nguoi'), luu.vet.length > 0 && muc('ke', 'Trong phòng', moVet), muc('chinh', 'Cài đặt', '#/cai-dat'), luu.caiDat.thu && muc('giay', 'Xem hết luật', '#/luat')))));
  scrollTo(0, 0);
}
