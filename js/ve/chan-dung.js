// Portraits, drawn from the "ve" parameters in js/du-lieu/nhan-vat.js.
// Look: one hard light from the left, the other half of the face lost in shadow.
// The light colour comes from the CSS variable --sang, so every job lights the same face differently.

const DA = ['#cbb09c', '#bd9c84', '#b18e76', '#a27d67', '#8f6d58', '#d6c0b0'];
const MUC = '#120d10';
export const MAU_AO = { trang: '#d8d3c8', den: '#19161a', do: '#8d2f2b', xanh: '#33566f', vang: '#b98d2f', xam: '#6d6c70', nau: '#5f4433', tim: '#5d4a72', hong: '#8a5866' };
const AO_RIENG = { som: '#5d6470', tron: '#5a4c4a', khoac: '#3c4148', ba: '#6a5560', len: '#5b6256', dai: '#74505a' };
let dem = 0;
const f = (n) => Math.round(n * 10) / 10;

/** SVG text for one face. opt: { mauAo, quy, tinh (no blinking), lop } */
export function chanDung(v, opt = {}) {
  const id = `m${++dem}`;
  const cx = 100;
  const cy = v.tre ? 110 : 104;
  const h = v.h;
  const W = v.w * 0.78;
  const top = cy - h * 0.72;
  const cam = cy + h * 0.66;
  const J = W * (0.42 + v.ham * 0.5);
  const my = cy - h * 0.03;                 // eye line
  const ex = W * 0.45;
  const da = opt.quy ? '#a9a39f' : DA[v.da];
  const toc = v.mauToc;
  const mat = (s) => f(s);

  const p = (s) => `M${cx},${f(top)}C${f(cx + s * W * 0.62)},${f(top)} ${f(cx + s * W)},${f(top + h * 0.2)} ${f(cx + s * W)},${f(cy - h * 0.06)}C${f(cx + s * W)},${f(cy + h * 0.2)} ${f(cx + s * (J + (W - J) * 0.35))},${f(cam - h * 0.26)} ${f(cx + s * J)},${f(cam - h * 0.15)}C${f(cx + s * J * 0.72)},${f(cam - 2)} ${f(cx + s * J * 0.35)},${f(cam)} ${cx},${f(cam)}`;
  const matPath = `${p(1)}${p(-1).replace(/^M/, 'M')}`;
  const khuon = `<path d="${p(1)}Z"/><path d="${p(-1)}Z"/>`;

  // ---- hair ----
  const cap = (ngoai, chan, giua) => `M${f(cx - W - ngoai * 0.35)},${f(cy - h * 0.02)}C${f(cx - W - ngoai)},${f(top - ngoai * 0.7)} ${f(cx - W * 0.5)},${f(top - ngoai * 1.25)} ${cx},${f(top - ngoai * 1.25)}C${f(cx + W * 0.5)},${f(top - ngoai * 1.25)} ${f(cx + W + ngoai)},${f(top - ngoai * 0.7)} ${f(cx + W + ngoai * 0.35)},${f(cy - h * 0.02)}L${f(cx + W - 4)},${f(cy - h * 0.2)}${chan}${giua}L${f(cx - W + 4)},${f(cy - h * 0.2)}Z`;
  const chanThuong = `C${f(cx + W * 0.8)},${f(top + h * 0.2)} ${f(cx + W * 0.4)},${f(top + h * 0.13)} ${cx},${f(top + h * 0.15)}`;
  const giuaThuong = `C${f(cx - W * 0.4)},${f(top + h * 0.13)} ${f(cx - W * 0.8)},${f(top + h * 0.2)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`;
  const soi = (ds) => ds.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.6"/>`).join('');
  const vong = `M${f(cx - W * 0.7)},${f(top + 2)}Q${cx},${f(top - 14)} ${f(cx + W * 0.4)},${f(top - 4)}`;
  let sau = '';
  let truoc = '';
  const T = (d, them = '') => `<path d="${d}" fill="${toc}"/>${them}`;
  switch (v.toc) {
    case 'bui':
      sau = `<circle cx="${cx + 3}" cy="${f(top - 19)}" r="15" fill="${toc}"/><path d="M${cx - 8},${f(top - 22)}Q${cx + 3},${f(top - 32)} ${cx + 14},${f(top - 20)}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.6"/>`;
      truoc = T(cap(9, chanThuong, giuaThuong), soi([`M${f(cx - W * 0.8)},${f(top + h * 0.12)}Q${f(cx - W * 0.3)},${f(top - 6)} ${cx},${f(top - 9)}`, `M${f(cx - W * 0.5)},${f(top + h * 0.1)}Q${f(cx - W * 0.1)},${f(top - 2)} ${cx + 4},${f(top - 8)}`]));
      break;
    case 'hoi':
      sau = `<path d="M${f(cx - W + 5)},${f(top + h * 0.3)}C${f(cx - W - 13)},${f(top + h * 0.28)} ${f(cx - W - 13)},${f(cy + 4)} ${f(cx - W - 1)},${f(cy + 8)}Z" fill="${toc}"/><path d="M${f(cx + W - 5)},${f(top + h * 0.3)}C${f(cx + W + 13)},${f(top + h * 0.28)} ${f(cx + W + 13)},${f(cy + 4)} ${f(cx + W + 1)},${f(cy + 8)}Z" fill="${toc}"/>`;
      truoc = `<path d="M${f(cx - W * 0.5)},${f(top + 4)}Q${f(cx - 4)},${f(top - 7)} ${f(cx + W * 0.45)},${f(top + 5)}" fill="none" stroke="${toc}" stroke-width="1.5"/><path d="M${f(cx - W * 0.62)},${f(top + 9)}Q${f(cx - 4)},${f(top - 1)} ${f(cx + W * 0.3)},${f(top + 3)}" fill="none" stroke="${toc}" stroke-width="1.2"/>`;
      break;
    case 'buoc':
      sau = `<path d="M${f(cx + W * 0.5)},${f(top + 6)}C${f(cx + W + 26)},${f(top + 4)} ${f(cx + W + 26)},${f(cy + 34)} ${f(cx + W + 8)},${f(cam + 22)}C${f(cx + W + 2)},${f(cam - 6)} ${f(cx + W + 6)},${f(cy + 6)} ${f(cx + W * 0.6)},${f(cy - 6)}Z" fill="${toc}"/>`;
      truoc = T(cap(8, chanThuong, giuaThuong), soi([vong]));
      break;
    case 'ngan':
      truoc = T(cap(10, `C${f(cx + W * 0.7)},${f(top + h * 0.14)} ${f(cx + W * 0.5)},${f(top + h * 0.2)} ${f(cx + W * 0.1)},${f(top + h * 0.1)}`, `C${f(cx - W * 0.2)},${f(top + h * 0.2)} ${f(cx - W * 0.7)},${f(top + h * 0.12)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`), soi([vong]));
      break;
    case 'xoan': {
      const b = [];
      for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.12 + i / 12 * 0.76); b.push([cx + Math.cos(a) * (W + 9), cy - 8 + Math.sin(a) * h * 0.78, 13]); }
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.push([cx + s * (W + 9 - (i % 2) * 5), cy - 2 + i * 15, 13 - i * 0.7]);
      sau = b.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${toc}"/>`).join('');
      truoc = T(cap(8, chanThuong, giuaThuong)) + [-0.75, -0.4, 0, 0.4, 0.75].map((k) => `<circle cx="${f(cx + k * W)}" cy="${f(top + h * 0.09 + Math.abs(k) * 9)}" r="9.5" fill="${toc}"/>`).join('') + soi([vong]);
      break;
    }
    case 're':
      truoc = T(cap(8, `C${f(cx + W * 0.8)},${f(top + h * 0.2)} ${f(cx + W * 0.2)},${f(top + h * 0.17)} ${f(cx - W * 0.35)},${f(top + h * 0.05)}`, `C${f(cx - W * 0.6)},${f(top + h * 0.12)} ${f(cx - W * 0.85)},${f(top + h * 0.2)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`), soi([`M${f(cx - W * 0.35)},${f(top + h * 0.05)}Q${f(cx - W * 0.3)},${f(top - 6)} ${f(cx - W * 0.22)},${f(top - 9)}`, `M${f(cx - W * 0.2)},${f(top + h * 0.07)}Q${f(cx + W * 0.2)},${f(top - 4)} ${f(cx + W * 0.7)},${f(top + 6)}`]));
      break;
    case 'khan': {
      const k = '#5b4a55';
      sau = `<path d="M${cx},${f(top - 16)}C${f(cx - W - 26)},${f(top - 14)} ${f(cx - W - 20)},${f(cy + 30)} ${f(cx - W * 0.6)},${f(cam + 16)}L${f(cx + W * 0.6)},${f(cam + 16)}C${f(cx + W + 20)},${f(cy + 30)} ${f(cx + W + 26)},${f(top - 14)} ${cx},${f(top - 16)}Z" fill="${k}"/>`;
      truoc = `<path d="${cap(3, chanThuong, giuaThuong)}" fill="${toc}"/><path fill-rule="evenodd" d="M${cx},${f(top - 16)}C${f(cx - W - 26)},${f(top - 14)} ${f(cx - W - 20)},${f(cy + 30)} ${f(cx - W * 0.5)},${f(cam + 12)}L${cx},${f(cam + 3)}L${f(cx + W * 0.5)},${f(cam + 12)}C${f(cx + W + 20)},${f(cy + 30)} ${f(cx + W + 26)},${f(top - 14)} ${cx},${f(top - 16)}ZM${cx},${f(top + h * 0.09)}C${f(cx + W * 0.95)},${f(top + h * 0.1)} ${f(cx + W * 0.98)},${f(cy + h * 0.3)} ${f(cx + J * 0.8)},${f(cam - h * 0.1)}Q${cx},${f(cam + 5)} ${f(cx - J * 0.8)},${f(cam - h * 0.1)}C${f(cx - W * 0.98)},${f(cy + h * 0.3)} ${f(cx - W * 0.95)},${f(top + h * 0.1)} ${cx},${f(top + h * 0.09)}Z" fill="${k}"/><path d="M${cx - 9},${f(cam + 4)}L${cx - 20},${f(cam + 26)}L${cx - 3},${f(cam + 12)}L${cx + 12},${f(cam + 29)}L${cx + 9},${f(cam + 4)}Z" fill="${k}" stroke="${MUC}" stroke-opacity=".5"/>${soi([`M${f(cx - W * 0.9)},${f(cy - 10)}Q${f(cx - W * 0.7)},${f(top - 4)} ${cx},${f(top - 8)}`])}`;
      break;
    }
    case 'dinh':
      truoc = T(cap(4.5, `L${f(cx + W * 0.72)},${f(top + h * 0.13)}L${cx},${f(top + h * 0.1)}`, `L${f(cx - W * 0.72)},${f(top + h * 0.13)}`));
      break;
    case 'ngang':
      sau = `<path d="M${cx},${f(top - 13)}C${f(cx - W - 22)},${f(top - 12)} ${f(cx - W - 17)},${f(cy + 10)} ${f(cx - W - 13)},${f(cam - 4)}L${f(cx + W + 13)},${f(cam - 4)}C${f(cx + W + 17)},${f(cy + 10)} ${f(cx + W + 22)},${f(top - 12)} ${cx},${f(top - 13)}Z" fill="${toc}"/>`;
      truoc = T(cap(9, `C${f(cx + W * 0.7)},${f(top + h * 0.3)} ${f(cx + W * 0.2)},${f(top + h * 0.27)} ${f(cx - W * 0.1)},${f(top + h * 0.12)}`, `C${f(cx - W * 0.4)},${f(top + h * 0.26)} ${f(cx - W * 0.8)},${f(top + h * 0.24)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`), soi([vong]));
      break;
    case 'dung': {
      const n = 7; let d = `M${f(cx - W - 3)},${f(cy - h * 0.04)}`;
      for (let i = 0; i <= n; i++) { const a = Math.PI * (1.06 + i / n * 0.88); const r = i % 2 ? 1.36 : 0.98; d += `L${f(cx + Math.cos(a) * W * (r + 0.08))},${f(cy - 14 + Math.sin(a) * h * 0.66 * r)}`; }
      d += `L${f(cx + W + 3)},${f(cy - h * 0.04)}L${f(cx + W - 4)},${f(cy - h * 0.2)}${chanThuong}${giuaThuong}Z`;
      truoc = T(d);
      break;
    }
    case 'dai':
      sau = `<path d="M${cx},${f(top - 13)}C${f(cx - W - 24)},${f(top - 12)} ${f(cx - W - 20)},${f(cy + 20)} ${f(cx - W - 16)},214L${f(cx + W + 16)},214C${f(cx + W + 20)},${f(cy + 20)} ${f(cx + W + 24)},${f(top - 12)} ${cx},${f(top - 13)}Z" fill="${toc}"/>`;
      truoc = T(cap(9, `C${f(cx + W * 0.9)},${f(top + h * 0.24)} ${f(cx + W * 0.4)},${f(top + h * 0.16)} ${cx},${f(top + 2)}`, `C${f(cx - W * 0.4)},${f(top + h * 0.16)} ${f(cx - W * 0.9)},${f(top + h * 0.24)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`), soi([`M${cx},${f(top + 2)}L${cx},${f(top - 10)}`, vong]));
      break;
    case 'bum': {
      const y = my - h * 0.17;
      truoc = T(cap(10, `L${f(cx + W * 0.86)},${f(y + 3)}L${f(cx + W * 0.6)},${f(y - 5)}L${f(cx + W * 0.34)},${f(y + 4)}L${f(cx + W * 0.08)},${f(y - 3)}`, `L${f(cx - W * 0.2)},${f(y + 5)}L${f(cx - W * 0.45)},${f(y - 4)}L${f(cx - W * 0.82)},${f(y + 4)}`), soi([vong]));
      break;
    }
    case 'hai-bim': {
      const bim = (s) => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f(cx + s * (W + 7 - i * 0.6))}" cy="${f(cy + 18 + i * 14)}" rx="${f(9 - i * 0.8)}" ry="9" fill="${toc}" stroke="${MUC}" stroke-opacity=".45"/>`).join('') + `<circle cx="${f(cx + s * (W + 4))}" cy="${f(cy + 86)}" r="4" fill="#8d2f2b"/>`;
      sau = bim(-1) + bim(1);
      truoc = T(cap(8, `C${f(cx + W * 0.9)},${f(top + h * 0.22)} ${f(cx + W * 0.4)},${f(top + h * 0.17)} ${cx},${f(top + 3)}`, `C${f(cx - W * 0.4)},${f(top + h * 0.17)} ${f(cx - W * 0.9)},${f(top + h * 0.22)} ${f(cx - W + 4)},${f(cy - h * 0.2)}`), soi([`M${cx},${f(top + 3)}L${cx},${f(top - 9)}`]));
      break;
    }
    case 'trai-dao':
      truoc = `<path d="M${f(cx - 17)},${f(top + 9)}C${f(cx - 22)},${f(top - 13)} ${f(cx + 20)},${f(top - 17)} ${f(cx + 19)},${f(top + 7)}C${f(cx + 9)},${f(top + 17)} ${f(cx - 5)},${f(top + 19)} ${f(cx - 17)},${f(top + 9)}Z" fill="${toc}"/>`;
      break;
    default:
      truoc = T(cap(8, chanThuong, giuaThuong));
  }

  // ---- eyes ----
  const M = { mo: [9.5, 4.6, 3.9], hip: [9.5, 2, 2.8], sau: [8, 3.4, 3.2], to: [10.5, 7.2, 3.5], sup: [9.5, 3.6, 3.6] }[v.mat];
  const to = v.tre ? 1.2 : 1;
  const [mw, mh, mr] = [M[0] * to, M[1] * to, M[2] * to];
  const almond = (x, s, k = 1) => `M${f(x - mw)},${f(my + s * 0.8)}Q${f(x)},${f(my - mh * 1.5 * k)} ${f(x + mw)},${f(my - s * 0.8)}Q${f(x)},${f(my + mh * 1.25 * k)} ${f(x - mw)},${f(my + s * 0.8)}Z`;
  const eye = (s) => {
    const x = cx + s * ex;
    if (opt.quy) return `<ellipse cx="${f(x)}" cy="${f(my + 1)}" rx="${f(mw + 2.5)}" ry="${f(Math.max(7.5, mh + 4))}" fill="#050305"/><circle cx="${f(x + 0.6)}" cy="${f(my + 1.4)}" r="1.5" fill="#e9e2d6"/>`;
    const c = `${id}${s > 0 ? 'p' : 't'}`;
    const quang = v.mat === 'sau' || v.mat === 'sup' || v.nhan > 1 ? `<ellipse cx="${f(x)}" cy="${f(my + 2)}" rx="${f(mw + 3.5)}" ry="${f(mh + 5.5)}" fill="${MUC}" opacity="${v.mat === 'sau' ? 0.42 : 0.24}"/>` : '';
    return `${quang}<clipPath id="${c}"><path d="${almond(x, s)}"/></clipPath><path d="${almond(x, s)}" fill="${s > 0 ? '#a79d92' : '#ded5c8'}"/><g clip-path="url(#${c})"><circle cx="${f(x + 0.8)}" cy="${f(my - (v.mat === 'sup' ? 0.4 : 0))}" r="${f(mr)}" fill="#1a1112"/><circle cx="${f(x - 0.6)}" cy="${f(my - 1.4)}" r="1" fill="#fff" opacity=".75"/></g><path d="M${f(x - mw - 1)},${f(my + s * 0.8)}Q${f(x)},${f(my - mh * 1.55)} ${f(x + mw + 1)},${f(my - s * 0.8)}" fill="none" stroke="${MUC}" stroke-width="${v.mat === 'sup' ? 3 : 2}" stroke-linecap="round"/>${v.mat === 'sup' ? `<path d="M${f(x - mw)},${f(my - mh * 0.9 - 2)}Q${f(x)},${f(my - mh * 1.7 - 2)} ${f(x + mw)},${f(my - mh * 0.6 - 2)}" fill="none" stroke="${MUC}" stroke-opacity=".5" stroke-width="1.2"/>` : ''}${opt.tinh ? '' : `<path class="mi-mat" d="${almond(x, s, 1.25)}" fill="${da}" stroke="${MUC}" stroke-width="1.2"/>`}`;
  };

  const by = my - h * 0.115 - (v.mat === 'to' ? 3 : 0);
  const bw = ex * 0.62;
  const may = (s) => {
    const x = cx + s * ex;
    const a = x - s * bw;            // inner end
    const b = x + s * bw;            // outer end
    const w = { ram: 5.2, thua: 2, xech: 3.4, cong: 2.8 }[v.may];
    const d = v.may === 'xech' ? `M${f(a)},${f(by + 4)}L${f(b)},${f(by - 4.5)}` : v.may === 'cong' ? `M${f(a)},${f(by + 2.5)}Q${f(x)},${f(by - 6)} ${f(b)},${f(by + 1.5)}` : v.may === 'ram' ? `M${f(a)},${f(by + 1.5)}Q${f(x)},${f(by - 3)} ${f(b)},${f(by + 1)}` : `M${f(a)},${f(by + 1)}Q${f(x)},${f(by - 1.5)} ${f(b)},${f(by + 3)}`;
    return `<path d="${d}" fill="none" stroke="${v.nhan === 3 ? toc : MUC}" stroke-width="${w}" stroke-linecap="round" stroke-opacity="${v.may === 'thua' ? 0.7 : 0.95}"/>`;
  };

  // ---- nose and mouth ----
  const ny = my + h * ({ dai: 0.3, ngan: 0.22, gay: 0.29, be: 0.17 }[v.mui]);
  const mui = v.mui === 'be'
    ? `<path d="M${cx - 5},${f(ny)}Q${cx},${f(ny + 4)} ${cx + 5},${f(ny)}" fill="none" stroke="${MUC}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<path d="M${v.mui === 'gay' ? `${cx + 2},${f(my + 1)}L${cx + 6},${f(my + h * 0.13)}L${cx - 1},${f(ny - 4)}` : `${cx + 3},${f(my + 2)}Q${cx + 1},${f((my + ny) / 2)} ${cx - 2},${f(ny - 4)}`}Q${cx - 9},${f(ny + 1)} ${cx - 5},${f(ny + 3)}Q${cx},${f(ny + 5)} ${cx + 7},${f(ny + 1)}" fill="none" stroke="${MUC}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const oy = cam - h * 0.23;
  const ow = J * ({ thang: 0.62, xe: 0.6, cuoi: 0.78, mim: 0.44, day: 0.55 }[v.mieng]);
  let mieng;
  if (opt.quy) mieng = `<path d="M${f(cx - W * 0.52)},${f(oy - 12)}Q${cx},${f(oy + 2)} ${f(cx + W * 0.52)},${f(oy - 12)}Q${f(cx + W * 0.3)},${f(cam - 1)} ${cx},${f(cam)}Q${f(cx - W * 0.3)},${f(cam - 1)} ${f(cx - W * 0.52)},${f(oy - 12)}Z" fill="#050305"/>`;
  else if (v.mieng === 'day') mieng = `<path d="M${f(cx - ow)},${f(oy)}Q${f(cx - ow * 0.4)},${f(oy - 6)} ${cx},${f(oy - 3)}Q${f(cx + ow * 0.4)},${f(oy - 6)} ${f(cx + ow)},${f(oy)}Q${cx},${f(oy + 10)} ${f(cx - ow)},${f(oy)}Z" fill="#6d3f3c"/><path d="M${f(cx - ow)},${f(oy)}Q${cx},${f(oy + 2)} ${f(cx + ow)},${f(oy)}" fill="none" stroke="${MUC}" stroke-width="1.8"/>`;
  else if (v.mieng === 'cuoi') mieng = `<path d="M${f(cx - ow)},${f(oy - 4)}Q${cx},${f(oy + 9)} ${f(cx + ow)},${f(oy - 4)}" fill="none" stroke="${MUC}" stroke-width="2.6" stroke-linecap="round"/><path d="M${f(cx - ow - 3)},${f(oy - 9)}Q${f(cx - ow - 6)},${f(oy - 4)} ${f(cx - ow - 2)},${f(oy + 1)}M${f(cx + ow + 3)},${f(oy - 9)}Q${f(cx + ow + 6)},${f(oy - 4)} ${f(cx + ow + 2)},${f(oy + 1)}" fill="none" stroke="${MUC}" stroke-width="1.4" stroke-opacity=".65"/>`;
  else mieng = `<path d="${v.mieng === 'xe' ? `M${f(cx - ow)},${f(oy + 4)}Q${f(cx - ow * 0.3)},${f(oy - 3)} ${f(cx + ow)},${f(oy + 1)}` : v.mieng === 'mim' ? `M${f(cx - ow)},${f(oy)}Q${cx},${f(oy - 2)} ${f(cx + ow)},${f(oy)}` : `M${f(cx - ow)},${f(oy)}L${f(cx + ow)},${f(oy)}`}" fill="none" stroke="${MUC}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(cx - ow * 0.45)},${f(oy + 6)}Q${cx},${f(oy + 8)} ${f(cx + ow * 0.45)},${f(oy + 6)}" fill="none" stroke="${MUC}" stroke-width="1.3" stroke-opacity=".45"/>`;

  // ---- age, beard, extras ----
  const net = [];
  const L = (d, o = 0.5, w = 1.3) => net.push(`<path d="${d}" fill="none" stroke="${MUC}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round"/>`);
  if (v.nhan >= 1) { L(`M${f(cx - 11)},${f(ny + 2)}Q${f(cx - 17)},${f(ny + 9)} ${f(cx - 17)},${f(oy + 1)}`); L(`M${f(cx + 12)},${f(ny + 2)}Q${f(cx + 18)},${f(ny + 9)} ${f(cx + 18)},${f(oy + 1)}`); }
  if (v.nhan >= 2) for (const k of [0, 1]) L(`M${f(cx - W * 0.42)},${f(by - 9 - k * 7)}Q${cx},${f(by - 13 - k * 7)} ${f(cx + W * 0.34)},${f(by - 9 - k * 7)}`, 0.4);
  if (v.nhan >= 3) {
    for (const s of [-1, 1]) { const x = cx + s * ex; L(`M${f(x - mw)},${f(my + mh + 5)}Q${f(x)},${f(my + mh + 10)} ${f(x + mw)},${f(my + mh + 5)}`, 0.55); L(`M${f(x + s * (mw + 3))},${f(my - 2)}L${f(x + s * (mw + 9))},${f(my - 5)}M${f(x + s * (mw + 3))},${f(my + 2)}L${f(x + s * (mw + 9))},${f(my + 3)}`, 0.5, 1.1); }
    L(`M${f(cx - J * 0.5)},${f(cam - 7)}Q${cx},${f(cam - 11)} ${f(cx + J * 0.5)},${f(cam - 7)}`, 0.4);
    L(`M${f(cx - W * 0.36)},${f(by - 22)}Q${cx},${f(by - 26)} ${f(cx + W * 0.28)},${f(by - 22)}`, 0.3);
  }
  let rau = '';
  if (v.rau === 'ria') rau = `<path d="M${cx},${f(ny + 6)}Q${f(cx - 10)},${f(ny + 5)} ${f(cx - 21)},${f(oy - 1)}Q${f(cx - 9)},${f(oy - 3)} ${cx},${f(oy - 5)}Q${f(cx + 9)},${f(oy - 3)} ${f(cx + 21)},${f(oy - 1)}Q${f(cx + 10)},${f(ny + 5)} ${cx},${f(ny + 6)}Z" fill="${toc}"/>`;
  if (v.rau === 'quai') rau = `<path fill-rule="evenodd" d="M${f(cx - W + 1)},${f(cy + 4)}C${f(cx - W * 0.9)},${f(cy + h * 0.34)} ${f(cx - J * 0.9)},${f(cam + 5)} ${cx},${f(cam + 6)}C${f(cx + J * 0.9)},${f(cam + 5)} ${f(cx + W * 0.9)},${f(cy + h * 0.34)} ${f(cx + W - 1)},${f(cy + 4)}C${f(cx + W * 0.74)},${f(cy + h * 0.26)} ${f(cx + 22)},${f(ny + 5)} ${cx},${f(ny + 7)}C${f(cx - 22)},${f(ny + 5)} ${f(cx - W * 0.74)},${f(cy + h * 0.26)} ${f(cx - W + 1)},${f(cy + 4)}ZM${f(cx - ow - 2)},${f(oy)}Q${cx},${f(oy - 6)} ${f(cx + ow + 2)},${f(oy)}Q${cx},${f(oy + 9)} ${f(cx - ow - 2)},${f(oy)}Z" fill="${toc}"/>`;
  if (v.rau === 'lua') { let c = ''; for (let i = 0; i < 34; i++) { const a = i * 2.4; const r = 0.4 + ((i * 37) % 60) / 100; const x = cx + Math.cos(a) * J * r; const y = oy + 4 + Math.sin(a) * h * 0.13 * r; if (Math.abs(y - oy) > 3 || Math.abs(x - cx) > ow) c += `<path d="M${f(x)},${f(y)}l.6,2.6" />`; } rau = `<g stroke="${MUC}" stroke-width="1.1" stroke-opacity=".55" stroke-linecap="round">${c}</g>`; }
  const phu = v.phu || [];
  let deo = '';
  if (phu.includes('kinh')) deo += `<g fill="#cfd8d6" fill-opacity=".12" stroke="${MUC}" stroke-width="2.3"><rect x="${f(cx - ex - 14)}" y="${f(my - 10)}" width="28" height="21" rx="8"/><rect x="${f(cx + ex - 14)}" y="${f(my - 10)}" width="28" height="21" rx="8"/><path d="M${f(cx - ex + 14)},${f(my - 2)}Q${cx},${f(my - 6)} ${f(cx + ex - 14)},${f(my - 2)}M${f(cx - ex - 14)},${f(my - 3)}L${f(cx - W)},${f(my - 5)}M${f(cx + ex + 14)},${f(my - 3)}L${f(cx + W)},${f(my - 5)}" fill="none"/></g>`;
  if (opt.kinhDen) deo += `<g fill="#0a0809" stroke="${MUC}" stroke-width="2"><rect x="${f(cx - ex - 15)}" y="${f(my - 10)}" width="30" height="21" rx="7"/><rect x="${f(cx + ex - 15)}" y="${f(my - 10)}" width="30" height="21" rx="7"/><path d="M${f(cx - ex + 14)},${f(my - 3)}L${f(cx + ex - 14)},${f(my - 3)}M${f(cx - ex - 14)},${f(my - 4)}L${f(cx - W)},${f(my - 6)}M${f(cx + ex + 14)},${f(my - 4)}L${f(cx + W)},${f(my - 6)}" fill="none"/></g><path d="M${f(cx - ex - 9)},${f(my + 5)}L${f(cx - ex + 1)},${f(my - 6)}" stroke="#fff" stroke-opacity=".25" stroke-width="2.4"/>`;
  if (phu.includes('seo')) deo += `<path d="M${f(cx - W * 0.72)},${f(my + 8)}L${f(cx - W * 0.34)},${f(oy + 3)}" stroke="#5e2f2d" stroke-width="3" stroke-linecap="round"/><path d="M${f(cx - W * 0.74)},${f(my + 17)}l9,-4M${f(cx - W * 0.63)},${f(my + 27)}l9,-4M${f(cx - W * 0.52)},${f(my + 37)}l8,-4" stroke="#5e2f2d" stroke-width="1.5"/>`;
  if (phu.includes('not')) deo += `<circle cx="${f(cx - W * 0.32)}" cy="${f(oy - 6)}" r="2.1" fill="#2a1613"/>`;
  if (phu.includes('mu')) deo += `<path d="M${f(cx - W - 5)},${f(top + h * 0.17)}C${f(cx - W - 6)},${f(top - 22)} ${f(cx + W + 6)},${f(top - 22)} ${f(cx + W + 5)},${f(top + h * 0.17)}Z" fill="#33383f"/><path d="M${f(cx - W - 7)},${f(top + h * 0.17)}Q${f(cx - 8)},${f(top + h * 0.09)} ${f(cx + W + 7)},${f(top + h * 0.17)}Q${f(cx + W * 0.4)},${f(top + h * 0.3)} ${f(cx - W * 0.2)},${f(top + h * 0.27)}Q${f(cx - W - 24)},${f(top + h * 0.28)} ${f(cx - W - 7)},${f(top + h * 0.17)}Z" fill="#22262b"/>`;
  if (phu.includes('tai-nghe')) deo += `<path d="M${f(cx - W - 5)},${f(cy)}C${f(cx - W - 12)},${f(top - 30)} ${f(cx + W + 12)},${f(top - 30)} ${f(cx + W + 5)},${f(cy)}" fill="none" stroke="#26262b" stroke-width="6"/><rect x="${f(cx - W - 12)}" y="${f(cy - 12)}" width="13" height="26" rx="6" fill="#26262b"/><rect x="${f(cx + W - 1)}" y="${f(cy - 12)}" width="13" height="26" rx="6" fill="#26262b"/>`;

  // ---- clothes ----
  const nw = W * (v.tre ? 0.42 : 0.52);
  const vai = v.tre ? 60 : 82;
  const ny0 = v.tre ? cam + 13 : Math.max(cam + 12, 172);
  const aoMau = MAU_AO[opt.mauAo] || AO_RIENG[v.ao] || '#555';
  const thanD = `M${f(cx - vai)},244C${f(cx - vai + 2)},${f(ny0 + 26)} ${f(cx - nw - 22)},${f(ny0 + 10)} ${f(cx - nw - 2)},${f(ny0)}L${f(cx + nw + 2)},${f(ny0)}C${f(cx + nw + 22)},${f(ny0 + 10)} ${f(cx + vai - 2)},${f(ny0 + 26)} ${f(cx + vai)},244Z`;
  const than = `<path d="${thanD}" fill="${aoMau}"/>`;
  const vien = `fill="none" stroke="${MUC}" stroke-opacity=".6" stroke-width="2"`;
  const co = {
    som: `<path d="M${f(cx - nw - 5)},${f(ny0 - 5)}L${cx},${f(ny0 + 18)}L${f(cx - nw * 0.9)},${f(ny0 + 27)}ZM${f(cx + nw + 5)},${f(ny0 - 5)}L${cx},${f(ny0 + 18)}L${f(cx + nw * 0.9)},${f(ny0 + 27)}Z" fill="${aoMau}" stroke="${MUC}" stroke-opacity=".6" stroke-width="2"/><path d="M${cx},${f(ny0 + 18)}V244" ${vien}/>`,
    tron: `<path d="M${f(cx - nw - 3)},${f(ny0)}Q${cx},${f(ny0 + 24)} ${f(cx + nw + 3)},${f(ny0)}" ${vien}/>`,
    khoac: `<path d="M${f(cx - nw - 3)},${f(ny0 - 2)}L${f(cx - 5)},244M${f(cx + nw + 3)},${f(ny0 - 2)}L${f(cx + 5)},244" ${vien}/><path d="M${f(cx - nw - 5)},${f(ny0 - 4)}L${f(cx - nw - 13)},${f(ny0 + 22)}L${f(cx - 12)},${f(ny0 + 40)}M${f(cx + nw + 5)},${f(ny0 - 4)}L${f(cx + nw + 13)},${f(ny0 + 22)}L${f(cx + 12)},${f(ny0 + 40)}" ${vien}/>`,
    ba: `<path d="M${f(cx - nw - 2)},${f(ny0)}Q${cx},${f(ny0 + 17)} ${f(cx + nw + 2)},${f(ny0)}M${cx},${f(ny0 + 9)}V244" ${vien}/>${[22, 38, 54].map((y) => `<circle cx="${cx}" cy="${f(ny0 + y)}" r="2" fill="${MUC}"/>`).join('')}`,
    len: `<path d="M${f(cx - nw - 5)},${f(ny0 + 5)}L${f(cx - nw - 1)},${f(ny0 - 15)}Q${cx},${f(ny0 - 7)} ${f(cx + nw + 1)},${f(ny0 - 15)}L${f(cx + nw + 5)},${f(ny0 + 5)}Q${cx},${f(ny0 + 17)} ${f(cx - nw - 5)},${f(ny0 + 5)}Z" fill="${aoMau}" stroke="${MUC}" stroke-opacity=".6" stroke-width="2"/>`,
    dai: `<path d="M${f(cx - nw - 2)},${f(ny0 + 3)}V${f(ny0 - 11)}Q${cx},${f(ny0 - 2)} ${f(cx + nw + 2)},${f(ny0 - 11)}V${f(ny0 + 3)}Q${cx},${f(ny0 + 13)} ${f(cx - nw - 2)},${f(ny0 + 3)}Z" fill="${aoMau}" stroke="${MUC}" stroke-opacity=".6" stroke-width="2"/><path d="M${cx},${f(ny0 + 8)}Q${f(cx + 18)},${f(ny0 + 22)} ${f(cx + 46)},${f(ny0 + 28)}" ${vien}/>`,
  }[v.ao] || '';

  const bongPath = `M${f(cx + W * 0.3)},${f(top - 30)}L${f(cx + W * 0.16)},${f(cy - h * 0.2)}L${f(cx + W * 0.07)},${f(cy - h * 0.05)}L${f(cx + W * 0.22)},${f(cy + h * 0.07)}L${f(cx + W * 0.66)},${f(cy + h * 0.1)}L${f(cx + W * 0.36)},${f(cy + h * 0.3)}L${f(cx + W * 0.1)},${f(cam - h * 0.17)}L${f(cx + W * 0.14)},${f(cam + 6)}L${f(cx + W + 40)},${f(cam + 6)}V${f(top - 30)}Z`;
  const tai = (s) => `<ellipse cx="${f(cx + s * W)}" cy="${f(cy + 3)}" rx="6" ry="11" fill="${da}"/>`;
  return `<svg class="chan-dung${opt.lop ? ` ${opt.lop}` : ''}" viewBox="0 0 200 240" aria-hidden="true" style="--tre-mi:${-(dem * 1.7 % 6).toFixed(1)}s">
<clipPath id="${id}k">${khuon}</clipPath><clipPath id="${id}v"><rect width="200" height="240"/></clipPath><clipPath id="${id}a"><path d="${thanD}"/></clipPath>
<g clip-path="url(#${id}v)">${sau}<path d="M${f(cx - nw)},${f(cam - 22)}V${f(ny0 + 18)}H${f(cx + nw)}V${f(cam - 22)}Z" fill="${da}"/><path d="M${f(cx - nw)},${f(cam - 6)}Q${cx},${f(cam + 16)} ${f(cx + nw)},${f(cam - 10)}V${f(ny0 + 18)}H${f(cx + nw * 0.1)}L${f(cx - nw)},${f(cam + 6)}Z" fill="${MUC}" opacity=".55"/>${than}${co}<path d="M${f(cx + 10)},${f(ny0 - 6)}L${f(cx + 26)},244H${f(cx + vai + 6)}V${f(ny0 - 6)}Z" fill="${MUC}" opacity=".5" clip-path="url(#${id}a)"/>
${tai(-1)}${tai(1)}<ellipse cx="${f(cx + W)}" cy="${f(cy + 3)}" rx="6" ry="11" fill="${MUC}" opacity=".5"/><path d="${matPath}" fill="${da}"/><g clip-path="url(#${id}k)"><path class="anh-den" d="M${f(cx - W - 6)},${f(top - 6)}H${f(cx - W * 0.2)}L${f(cx - W * 0.5)},${f(cam)}H${f(cx - W - 6)}Z"/>${opt.quy ? '' : `<ellipse cx="${f(cx - ex)}" cy="${f(ny + 2)}" rx="9" ry="6" fill="#8e4b41" opacity="${v.tre ? 0.28 : 0.12}"/>`}</g>
${net.join('')}${mui}${mieng}${rau}${may(-1)}${may(1)}${eye(-1)}${eye(1)}
<g clip-path="url(#${id}k)"><path d="${bongPath}" fill="${MUC}" opacity="${opt.quy ? 0.62 : 0.5}"/></g>
${truoc}${deo}</g></svg>`;
}

/** Someone who cannot be seen: a caller, or whoever is behind the door. */
export function bongNguoi(kieu = 'cua') {
  const id = `b${++dem}`;
  if (kieu === 'may') return `<svg class="chan-dung bong-nguoi" viewBox="0 0 200 240" aria-hidden="true"><rect x="70" y="36" width="60" height="168" rx="14" fill="#171619" stroke="var(--vien)" stroke-width="3"/><g fill="none" stroke="var(--sang)" stroke-width="3" stroke-linecap="round" class="song-am">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${34 + i * 22},120v0" style="--i:${i}" data-h="1"/>`).join('')}</g><g class="cot-song" fill="var(--sang)">${Array.from({ length: 21 }, (_, i) => `<rect x="${17 + i * 8}" y="112" width="3" height="16" rx="1.5" style="--i:${i}"/>`).join('')}</g></svg>`;
  return `<svg class="chan-dung bong-nguoi" viewBox="0 0 200 240" aria-hidden="true"><defs><radialGradient id="${id}" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="var(--sang)" stop-opacity=".5"/><stop offset="1" stop-color="var(--sang)" stop-opacity="0"/></radialGradient></defs><rect x="38" y="10" width="124" height="230" fill="#0b090b" stroke="var(--vien)" stroke-width="4"/><rect x="50" y="22" width="100" height="218" fill="url(#${id})"/><path d="M100,74c17,0 27,14 27,32c0,16 -7,28 -14,33v10c22,6 34,20 36,52v39H51v-39c2,-32 14,-46 36,-52v-10c-7,-5 -14,-17 -14,-33c0,-18 10,-32 27,-32Z" fill="#050406"/><path d="M50,120h22" stroke="var(--vien)" stroke-width="5"/><circle cx="74" cy="120" r="5" fill="var(--vien)"/></svg>`;
}
