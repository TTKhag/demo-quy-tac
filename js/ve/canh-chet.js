// Twelve death scenes. Each one is a drawing with four steps:
//   class "tu2"  = visible from step 2 on,  class "den2" = gone from step 2 on.
// Rhythm: silence, something is wrong, face to face, dark. No gore, no flashing.
import { h, doi } from '../loi/dom.js';
import { luu } from '../loi/luu.js';
import { phat } from '../loi/am-thanh.js';
import { chanDung } from './chan-dung.js';
import { NHAN_VAT } from '../du-lieu/nhan-vat.js';

const BAN = { da: 1, w: 58, h: 80, ham: 0.56, toc: 'ngan', mauToc: '#1d1714', may: 'thua', mat: 'mo', mui: 'dai', mieng: 'thang', nhan: 0, ao: 'som' };
const mat = (ve, x, y, r, o = {}, lop = '') => chanDung(ve, { quy: true, tinh: true, ...o }).replace('<svg class="chan-dung', `<svg x="${x}" y="${y}" width="${r}" height="${r * 1.2}" class="chan-dung ${lop}`);
const lan = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const thoat = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** A hand made of thick strokes. Fingers point down before rotation. */
const tay = (x, y, k, goc, mau = '#b9aca0') => `<g transform="translate(${x},${y}) rotate(${goc}) scale(${k})"><g stroke="#0a0709" stroke-width="19" stroke-linecap="round" fill="none"><path d="M-26,4L-34,54M-9,8L-12,72M9,8L11,70M26,4L33,52M-32,-16L-56,14"/></g><g stroke="${mau}" stroke-width="14" stroke-linecap="round" fill="none"><path d="M-26,4L-34,54M-9,8L-12,72M9,8L11,70M26,4L33,52M-32,-16L-56,14"/></g><path d="M-34,-34Q-38,8 -26,14Q0,24 26,14Q37,6 33,-34L28,-190H-28Z" fill="${mau}"/><path d="M33,-34Q37,6 26,14Q10,20 2,20L10,-190H28Z" fill="#0a0709" opacity=".38"/><g fill="#4a3b38"><ellipse cx="-34" cy="56" rx="4" ry="6"/><ellipse cx="-12" cy="75" rx="4" ry="6"/><ellipse cx="11" cy="73" rx="4" ry="6"/><ellipse cx="33" cy="54" rx="4" ry="6"/></g></g>`;
const bong = (x, y, k, mau = '#050406') => `<path transform="translate(${x},${y}) scale(${k})" d="M0,-60c17,0 27,14 27,32c0,16 -7,28 -14,33v10c24,6 36,20 38,54v60H-51v-60c2,-34 14,-48 38,-54v-10c-7,-5 -14,-17 -14,-33c0,-18 10,-32 27,-32Z" fill="${mau}"/>`;

const CANH = {
  'hanh-khach': ({ nguoi }) => {
    const g = [[92, 400, 96], [202, 400, 96], [66, 300, 80], [244, 300, 80], [104, 222, 60], [226, 222, 60], [124, 166, 44], [222, 166, 44]];
    return `<rect width="390" height="700" fill="#17120d"/><path d="M0,0L130,130V330L0,700ZM390,0L260,130V330L390,700Z" fill="#0d0a08"/><path d="M130,130H260V330H130Z" fill="#241a10"/><rect x="168" y="150" width="54" height="80" fill="#0a0706" stroke="#3b2b19" stroke-width="3"/>
<g fill="none" stroke="#5a431f" stroke-width="3" opacity=".7"><path d="M40,0L142,130M350,0L248,130"/></g>
${g.slice().reverse().map(([x, y, r], i) => `<g class="den2"><circle cx="${x + r / 2}" cy="${y + r * 0.3}" r="${r * 0.3}" fill="#080607"/></g><g class="tu2">${mat(nguoi[i % nguoi.length].ve, x, y - r * 0.24, r)}</g><rect x="${x + r * 0.08}" y="${y + r * 0.62}" width="${r * 0.84}" height="${r * 1.35}" rx="${r * 0.12}" fill="#31241a" stroke="#0a0706" stroke-width="2"/>`).join('')}
<g class="tu3 tho"><ellipse cx="196" cy="560" rx="70" ry="26" fill="#cfd4d6" opacity=".14"/><ellipse cx="222" cy="540" rx="46" ry="18" fill="#cfd4d6" opacity=".12"/></g>
<path d="M0,700V610Q100,560 195,560T390,610V700Z" fill="#070506"/><rect class="tu1 den2 man" width="390" height="700" fill="#000"/><g class="tu4 an-xuong">${tay(292, 470, 1.55, 14)}</g>`;
  },
  guong: () => `<rect width="390" height="700" fill="#1a0f0f"/><rect x="0" y="0" width="390" height="700" fill="url(#gg)"/><defs><radialGradient id="gg" cx=".5" cy=".28" r=".7"><stop offset="0" stop-color="#6b2a24" stop-opacity=".5"/><stop offset="1" stop-color="#0a0606" stop-opacity="0"/></radialGradient></defs>
<rect x="62" y="70" width="266" height="380" rx="8" fill="#4b3120"/><rect x="78" y="86" width="234" height="348" fill="#0f1416"/><path d="M78,86H312L78,330Z" fill="#8fa3a8" opacity=".06"/>
<g class="hinh-guong">${mat(BAN, 95, 128, 200, { quy: false })}<path d="M95,434V360Q195,320 295,360V434Z" fill="#0b0d0f" opacity=".5"/></g>
<g class="tu3"><path d="M154,254Q195,300 236,254Q195,272 154,254Z" fill="#050305"/><path d="M160,258Q195,276 230,258" stroke="#e8e0d4" stroke-width="4" fill="none" stroke-dasharray="7 2"/><circle cx="175" cy="230" r="9" fill="#050305"/><circle cx="215" cy="230" r="9" fill="#050305"/><circle cx="176" cy="231" r="1.8" fill="#fff"/><circle cx="216" cy="231" r="1.8" fill="#fff"/></g>
<path d="M0,520H390V700H0Z" fill="#2a1711"/><path d="M0,520H390" stroke="#5a3324" stroke-width="5"/><g transform="translate(110,498)"><path d="M-24,22A24,24 0 0 1 24,22Z" fill="#c99f4b"/><rect x="-30" y="22" width="60" height="6" fill="#7a5a26"/><circle cy="-4" r="4" fill="#c99f4b"/></g>
<g class="tu2 truot-len">${tay(236, 660, 1.1, 196, '#a8957f')}</g><g class="tu4 vuon">${tay(214, 300, 1.7, -18)}</g><rect class="tu4 man cham" width="390" height="700" fill="#000"/>`,
  'tai-nghe': ({ nguoi }) => `<rect width="390" height="700" fill="#0b110d"/><g class="song tren">${lan(39, (i) => `<rect x="${i * 10 + 2}" y="150" width="4" height="60" rx="2" fill="#6fae7a" style="--i:${i}"/>`)}</g><g class="song duoi">${lan(39, (i) => `<rect x="${i * 10 + 2}" y="250" width="4" height="60" rx="2" fill="#d9d2c4" style="--i:${i}"/>`)}</g>
<text x="16" y="136" fill="#6fae7a" font-size="15">đầu dây bên kia</text><text x="16" y="330" fill="#d9d2c4" font-size="15">bạn</text>
<path d="M0,700V560Q60,500 130,492Q150,430 195,430T260,492Q330,500 390,560V700Z" fill="#040604"/><circle cx="195" cy="420" r="62" fill="#040604"/><path d="M130,424C126,330 264,330 260,424" fill="none" stroke="#1d2a20" stroke-width="12"/><rect x="118" y="404" width="22" height="46" rx="10" fill="#1d2a20"/><rect x="250" y="404" width="22" height="46" rx="10" fill="#1d2a20"/>
<g class="tu4 ghe-sat">${mat(nguoi[0].ve, 212, 250, 210)}</g>`,
  'gam-giuong': () => `<rect width="390" height="700" fill="#0a0d13"/><g class="den2">${[[45, 170], [145, 170], [245, 170], [245, 270], [145, 270], [45, 270]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="100" height="100" fill="#d9b867" stroke="#0a0d13" stroke-width="5"/><rect class="tat-dan" style="--i:${i}" x="${x}" y="${y}" width="100" height="100" fill="#10141c" stroke="#0a0d13" stroke-width="5"/>`).join('')}<circle cx="95" cy="320" r="9" fill="#e8dfcd"/></g>
<g class="tu2"><rect y="0" width="390" height="700" fill="#070a10"/><path d="M0,350H330V420H0Z" fill="#2b3446"/><path d="M0,338Q150,300 330,344V372H0Z" fill="#46536e"/><path class="lun" d="M190,322Q250,352 318,342" fill="none" stroke="#1a2130" stroke-width="7"/><rect x="306" y="420" width="20" height="120" fill="#1a2130"/><path d="M0,540H390V700H0Z" fill="#10141d"/><rect y="420" width="306" height="120" fill="#020305"/></g>
<g class="tu3 keo"><g class="tu3"><path d="M390,392L300,384Q270,384 262,404L250,440Q254,452 272,446L300,420L390,436Z" fill="#a8957f" stroke="#0a0709" stroke-width="3"/></g><g class="truot-len2">${tay(272, 520, 0.95, 176)}</g></g><rect class="tu4 man cham" width="390" height="700" fill="#000"/>`,
  'co-dau': ({ nguoi }) => `<rect width="390" height="700" fill="#1c1015"/><rect width="390" height="700" fill="url(#cd)"/><defs><radialGradient id="cd" cx=".5" cy=".2" r=".6"><stop offset="0" stop-color="#c56a8b" stop-opacity=".42"/><stop offset="1" stop-color="#1c1015" stop-opacity="0"/></radialGradient></defs>
<g>${lan(7, (i) => `<circle cx="${28 + i * 56}" cy="${470 + (i % 2) * 14}" r="19" fill="#090507"/><path d="M${-2 + i * 56},${540 + (i % 2) * 14}Q${28 + i * 56},${478 + (i % 2) * 14} ${58 + i * 56},${540 + (i % 2) * 14}Z" fill="#090507"/>`)}</g>
<g class="den2"><path d="M195,150C150,150 142,210 146,260C120,330 104,420 92,470H298C286,420 270,330 244,260C248,210 240,150 195,150Z" fill="#cfc4c0"/><path d="M195,150C168,150 158,200 160,262L150,470M195,150C222,150 232,200 230,262L240,470M195,160V470" stroke="#8d7f80" stroke-width="2" fill="none"/></g>
<g class="tu4">${mat(BAN, 105, 148, 180)}</g><g class="tu2"><path class="khan-voan" d="M195,142C140,142 128,214 130,300C122,380 104,440 92,470H298C286,440 268,380 260,300C262,214 250,142 195,142Z" fill="#d9cfcb" opacity=".93"/><path class="khan-voan" d="M195,142C168,142 156,200 158,300L146,470M195,142C222,142 234,200 232,300L244,470" stroke="#a08f90" stroke-width="2" fill="none"/></g>
<g class="tu3 nang-khan trai">${tay(136, 400, 0.8, 168)}</g><g class="tu3 nang-khan phai">${tay(254, 400, 0.8, 192)}</g><path d="M0,560H390V700H0Z" fill="#0a0507"/><g>${lan(5, (i) => `<ellipse cx="${40 + i * 80}" cy="586" rx="34" ry="9" fill="#2b171f"/>`)}</g>`,
  'thang-may': ({ nguoi }) => `<rect width="390" height="700" fill="#0c1413"/><rect x="24" y="0" width="342" height="700" fill="#22302f"/><path d="M195,0V700" stroke="#0c1413" stroke-width="4"/><path d="M24,0H120L60,700H24Z" fill="#fff" opacity=".04"/><rect x="138" y="46" width="114" height="76" rx="6" fill="#050706"/><text class="so-tang" x="195" y="106" text-anchor="middle" font-size="64" fill="#4fa3a0" font-family="Saira Extra Condensed">9</text>
<g class="tu3 dong-nguoi">${lan(12, (i) => mat(nguoi[i % nguoi.length].ve, 26 + (i % 4) * 84 - (Math.floor(i / 4) % 2) * 26, 170 + Math.floor(i / 4) * 116, 112))}</g><g class="den3">${bong(195, 520, 1.9)}</g><g class="tu3">${bong(195, 690, 2.3)}</g><rect class="tu2 man-mo" width="390" height="700" fill="#000" opacity=".4"/>
<g class="tu4" fill="#d9e5e3" font-size="19">${[['60', '170'], ['214', '210'], ['110', '300'], ['250', '340'], ['40', '410'], ['190', '455']].map(([x, y], i) => `<text class="thi-tham" style="--i:${i}" x="${x}" y="${y}">Đi lên à?</text>`).join('')}</g>`,
  sap: () => `<rect width="390" height="700" fill="#14110a"/><rect y="560" width="390" height="140" fill="#0c0a06"/>${bong(70, 460, 1.5, '#2a2314')}${bong(330, 460, 1.5, '#2a2314')}${bong(195, 430, 1.1, '#211b10')}<path d="M0,0H390L300,480H90Z" fill="#d8b45a" opacity=".08"/>
<g class="tu1 sap-chay"><path d="M0,-760H390V0C380,60 366,64 358,10C350,-20 338,40 326,110C316,150 302,130 298,60C290,10 276,20 268,70C258,190 240,210 232,120C224,40 210,30 200,90C190,150 176,130 170,60C160,0 148,30 138,100C128,170 112,150 106,70C98,10 86,30 76,80C64,130 50,110 44,50C36,0 22,20 14,60C8,80 2,60 0,40Z" fill="#c9a24e"/><path d="M0,-760H390V-40H0Z" fill="#b98f3c"/></g>
<rect class="tu3" width="390" height="700" fill="#a27c30" opacity=".55"/><g class="tu4"><rect width="390" height="700" fill="#191409"/><path d="M195,700L40,150H350Z" fill="#f0dca0" opacity=".28"/>${bong(195, 560, 2)}<circle cx="246" cy="566" r="13" fill="#fff3c8"/><path d="M0,0H390V700H0Z" fill="#c9a24e" opacity=".14"/></g>`,
  'phong-thi': ({ ten }) => `<rect width="390" height="700" fill="#10151b"/><rect x="40" y="60" width="310" height="110" fill="#16251f" stroke="#4d3a24" stroke-width="7"/>${lan(9, (i) => { const x = 65 + (i % 3) * 130; const y = 250 + Math.floor(i / 3) * 96; return `<g><g class="den2"><ellipse cx="${x}" cy="${y + 8}" rx="22" ry="20" fill="#0a0c10"/></g><g class="tu2"><ellipse cx="${x}" cy="${y - 10}" rx="21" ry="27" fill="#c4b3a5"/><path d="M${x + 2},${y - 37}A21,27 0 0 1 ${x + 2},${y + 17}Z" fill="#0a0709" opacity=".45"/><path d="M${x - 22},${y - 12}C${x - 26},${y - 48} ${x + 26},${y - 48} ${x + 22},${y - 12}Q${x},${y - 32} ${x - 22},${y - 12}Z" fill="#15110f"/></g><path d="M${x - 40},${y + 60}Q${x},${y + 4} ${x + 40},${y + 60}Z" fill="#1c2430"/><rect x="${x - 50}" y="${y + 40}" width="100" height="12" fill="#5b4630"/></g>`; })}
<g class="tu3 giay-thi"><rect x="36" y="120" width="318" height="470" fill="#e6e0cf"/><g fill="#27357a" font-family="Patrick Hand" font-size="21">${lan(17, (i) => `<text x="${50 + (i * 7) % 11}" y="${156 + i * 26}" class="dong-ten" style="--i:${i}">${thoat(`${ten} `.repeat(Math.ceil(30 / (ten.length + 1))).slice(0, 33))}</text>`)}</g></g><g class="tu4"><rect width="390" height="700" fill="#0b0d11" opacity=".72"/><text x="195" y="350" text-anchor="middle" font-family="Patrick Hand" font-size="64" fill="#e6e0cf">${thoat(ten.slice(0, 12))}</text></g>`,
  anh: () => {
    const nha = `<rect x="0" y="0" width="250" height="180" fill="#2b2024"/><g fill="#c9b9a6">${[55, 100, 150, 195].map((x, i) => `<circle cx="${x}" cy="${92 - (i % 2) * 8}" r="13"/><path d="M${x - 24},180V${128 - (i % 2) * 8}Q${x},${98 - (i % 2) * 8} ${x + 24},${128 - (i % 2) * 8}V180Z" opacity=".7"/>`).join('')}</g>`;
    const khung = (lop, goc, trong) => `<g class="${lop}"><g transform="translate(195,300) rotate(${goc}) translate(-145,-120)"><rect width="290" height="250" fill="#d8d0c2"/><g transform="translate(20,18)">${trong}</g></g></g>`;
    return `<rect width="390" height="700" fill="#2a0c0e"/><rect y="0" width="390" height="700" fill="#0a0406" opacity=".5"/><rect x="24" y="150" width="342" height="330" rx="10" fill="#140809" stroke="#5d2022" stroke-width="4"/>
${khung('tu1', -4, `${nha}<g transform="translate(228,64) scale(.22)">${bong(0, 60, 1)}</g>`)}${khung('tu2', 3, `${nha}<g transform="translate(204,86) scale(.72)">${bong(0, 60, 1)}</g><circle cx="201" cy="${96}" r="2" fill="#fff"/><circle cx="210" cy="96" r="2" fill="#fff"/>`)}
<g class="tu3 mat-gan"><rect width="390" height="700" fill="#0a0405"/><path d="M-20,350Q195,130 410,350Q195,560 -20,350Z" fill="#d9cdbf"/><circle cx="195" cy="346" r="104" fill="#3a2118"/><circle cx="195" cy="346" r="50" fill="#050304"/><circle cx="164" cy="312" r="15" fill="#fff" opacity=".8"/><g stroke="#7c2f2b" stroke-width="2.5" fill="none" opacity=".6"><path d="M4,350q40,-10 70,6M386,350q-46,-16 -84,2M40,322q30,8 44,20M350,384q-30,-4 -50,-18"/></g><path class="mi-lon" d="M-40,60H430V350Q195,120 -40,350Z" fill="#8a6b58"/></g>`;
  },
  cho: ({ nguoi }) => `<rect width="390" height="700" fill="#150d0a"/>${lan(7, (i) => `<g><circle cx="${195 + (i % 2 ? 1 : -1) * (24 + i * 24)}" cy="${240 - i * 26}" r="${6 + i * 3.4}" fill="#ffcf83"/><circle cx="${195 + (i % 2 ? 1 : -1) * (24 + i * 24)}" cy="${240 - i * 26}" r="${20 + i * 11}" fill="#e07a5f" opacity=".16"/><circle class="tat-dan nhanh" style="--i:${i}" cx="${195 + (i % 2 ? 1 : -1) * (24 + i * 24)}" cy="${240 - i * 26}" r="${22 + i * 12}" fill="#150d0a"/></g>`)}
<g class="tu2">${mat(nguoi[0].ve, 100, 190, 190)}</g><path d="M0,430H390V700H0Z" fill="#3a2417"/><path d="M0,430H390" stroke="#7c4d2f" stroke-width="7"/><g class="den3" fill="#c98f4d">${lan(6, (i) => `<rect x="${30 + i * 58}" y="${396 - (i % 3) * 7}" width="26" height="${34 + (i % 3) * 7}" rx="4"/>`)}</g><path d="M0,520H390V700H0Z" fill="#0b0605"/><g class="tu3 truot-len">${tay(112, 520, 0.95, 174, '#a8957f')}${tay(278, 520, 0.95, 186, '#a8957f')}</g>
<g class="tu4 truot-len">${[[40, 640, 160], [108, 610, 178], [178, 650, 190], [246, 606, 172], [312, 640, 196], [362, 620, 184]].map(([x, y, g]) => tay(x, y, 1, g, '#8f867f')).join('')}</g>`,
  hem: ({ nguoi }) => `<rect width="390" height="700" fill="#0c0b09"/><g class="hem-dai"><path d="M0,0L170,250V360L0,700ZM390,0L220,250V360L390,700Z" fill="#1d1911"/><path d="M0,700L170,360H220L390,700Z" fill="#12100b"/><rect x="170" y="250" width="50" height="110" fill="#050504"/><circle cx="195" cy="236" r="9" fill="#e0b04f"/><circle cx="195" cy="236" r="40" fill="#e0b04f" opacity=".12"/>
<g fill="#080706" stroke="#4a3b20" stroke-width="2"><path d="M20,180L70,236V520L20,600ZM92,226L122,262V432L92,484ZM370,180L320,236V520L370,600ZM298,226L268,262V432L298,484Z"/></g></g>
<g class="tu2">${mat(nguoi[0].ve, 78, 262, 58)}${mat(nguoi[0].ve, 254, 262, 58)}${mat(nguoi[0].ve, -8, 268, 112)}${mat(nguoi[0].ve, 286, 268, 112)}</g><g class="tu3" fill="#e0b04f" font-family="Saira Extra Condensed" font-size="30">${[[60, 160], [232, 190], [130, 216], [292, 130], [18, 236]].map(([x, y], i) => `<text class="thi-tham" style="--i:${i}" x="${x}" y="${y}">${['4 8 2 1', '4821', '4 8 2 1', '4821', '4821'][i]}</text>`).join('')}</g>
<g class="tu4"><rect width="390" height="700" fill="#000" opacity=".86"/><circle cx="164" cy="330" r="6" fill="#efe6d4"/><circle cx="226" cy="330" r="6" fill="#efe6d4"/></g>`,
  giay: () => `<rect width="390" height="700" fill="#170e0a"/><rect width="390" height="700" fill="url(#gi)"/><defs><radialGradient id="gi" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#c96f4a" stop-opacity=".5"/><stop offset="1" stop-color="#170e0a" stop-opacity="0"/></radialGradient></defs>
<path d="M60,130L120,122L170,134L236,120L330,132L338,220L330,300L340,400L326,470L250,482L200,470L140,486L66,472L54,380L62,280L50,210Z" fill="#dccfae"/><path d="M60,130L120,122L170,134L236,120L330,132L336,160L300,150L240,146L180,156L110,144L70,160Z" fill="#3a2114"/><path d="M66,472L140,486L200,470L250,482L326,470L332,436L270,454L210,440L140,458L70,440Z" fill="#3a2114"/>
<g font-family="Patrick Hand" font-size="25" fill="#2a1a12"><text class="tu2" x="82" y="232">Anh ta đọc tới đây.</text><text class="tu3" x="82" y="292">Anh ta nghe thấy</text><text class="tu3" x="82" y="322">tiếng động sau lưng.</text><text class="tu4" x="82" y="382">Anh ta quay lại.</text></g><g class="tu3 bong-do">${bong(195, 520, 3.4, 'rgba(5,3,3,.62)')}</g><rect class="tu4 man rat-cham" width="390" height="700" fill="#000"/>`,
};

const NHIP = [900, 2500, 2500, 2500, 3100];
const AM = ['', 'tat', 'tho', 'ren', 'chet'];

export function dienCanhChet(cv, { ten, nguoi, boQua }) {
  const du = [...nguoi, ...NHAN_VAT.filter((x) => !nguoi.some((y) => y.id === x.id)).sort(() => Math.random() - 0.5)];
  const chu = h('p', { class: 'loi-chet', 'aria-live': 'assertive' });
  const e = h('div', { class: `canh-chet canh-${cv.chet.canh}${luu.caiDat.giamSo ? ' diu' : ''}`, 'data-buoc': '0', role: 'dialog', 'aria-label': 'Cảnh chết' },
    h('div', { class: 'san-chet', html: `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${CANH[cv.chet.canh]({ ten, nguoi: du })}</svg>` }), chu);
  document.body.append(e);
  return new Promise((xong) => {
    let het = false;
    let tiep = null;
    const ket = () => { if (het) return; het = true; if (tiep) tiep(); e.classList.add('tat'); setTimeout(() => { e.remove(); xong(); }, 420); };
    if (boQua) e.append(h('button', { type: 'button', class: 'nut-chu bo-qua', onclick: ket }, 'Bỏ qua'));
    const cho = (ms) => new Promise((r) => { const t = setTimeout(r, ms); tiep = () => { clearTimeout(t); r(); }; });
    if (boQua) e.addEventListener('click', (x) => { if (!x.target.closest('button') && tiep) tiep(); });
    (async () => {
      await doi(30);
      e.classList.add('hien');
      const soTang = e.querySelector('.so-tang');
      if (soTang) { let n = 9; const i = setInterval(() => { if (het || n > 97) { clearInterval(i); return; } n += 1; soTang.textContent = n; }, 620); }
      await cho(NHIP[0]);
      for (let b = 1; b <= 4 && !het; b++) {
        e.dataset.buoc = b;
        chu.textContent = cv.chet.loi[b - 1];
        if (!(luu.caiDat.giamSo && b === 4)) phat(AM[b]);
        await cho(NHIP[b]);
      }
      ket();
    })();
  });
}
export const cacCanh = Object.keys(CANH);
