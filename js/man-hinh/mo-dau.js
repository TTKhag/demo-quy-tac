// First screen: the player signs the sheet. The signature is the character's name.
import { h, thay, bao } from '../loi/dom.js';
import { luu, ghi } from '../loi/luu.js';
import { phat } from '../loi/am-thanh.js';

export function manMoDau(goc, { di }) {
  document.body.style.setProperty('--sang', '#9db4d8');
  const o = h('input', { type: 'text', maxlength: 14, autocomplete: 'off', placeholder: 'tên của bạn', 'aria-label': 'Tên của bạn', value: luu.ten });
  const ky = (e) => {
    e.preventDefault();
    const ten = o.value.trim().replace(/\s+/g, ' ');
    if (!ten) { bao('Ký tên đã rồi mới nhận việc được.'); o.focus(); return; }
    luu.ten = ten;
    ghi();
    phat('chuong');
    di('#/');
  };
  thay(goc, h('main', { class: 'mo-dau' }, h('form', { class: 'to-giay ky-ten', onsubmit: ky },
    h('h1', null, 'Quy tắc làm việc đêm'),
    h('ol', { class: 'cac-dieu' }, [
      'Đọc hết tờ giấy trước khi vào ca.',
      'Điều nào cũng thật, không điều nào mạnh hơn điều nào.',
      'Phạm một điều là chết. Chết đêm nào thì làm lại đêm đó.',
      'Không ai hối bạn. Cứ hỏi, cứ nhìn cho kỹ rồi hãy quyết.',
    ].map((x, i) => h('li', { class: 'dieu' }, h('span', { class: 'so' }, i + 1), h('span', { class: 'chu' }, x)))),
    h('label', { class: 'chu-ky' }, h('span', null, 'Người nhận việc ký tên'), o),
    h('button', { class: 'chot san', type: 'submit' }, 'Nhận việc'))));
}
