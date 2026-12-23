// Backdrops for the face-to-face view: a few flat shapes, lit by the job colour (--sang).
// They stay dark and simple so the face in front is what you look at.
const S = (d, o, them = '') => `<path d="${d}" fill="var(--sang)" opacity="${o}"${them}/>`;
const D = (d, mau) => `<path d="${d}" fill="${mau}"/>`;
const N = (d, mau, day = 3) => `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}"/>`;
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const MUA = `<g class="mua-roi" stroke="var(--sang)" stroke-width="1.4" opacity=".34">${lap(26, (i) => { const x = (i * 53) % 400; const y = (i * 89) % 260; return `<path d="M${x},${y}l-5,26"/>`; })}</g>`;

const NEN = {
  // Bus door, seen from the conductor's step: folded door leaves, the night outside, a lamp post.
  'cua-xe': (o) => D('M0,0H400V300H0Z', '#120d09') + D('M92,18H308V300H92Z', '#0b111c') + S('M292,40L250,300H308V40Z', 0.1) + N('M286,300V60Q286,44 270,44', '#26303f', 5) + S('M258,40H280L286,52H252Z', 0.75)
    + D('M92,248H308V300H92Z', '#0a0c12') + (o.mua ? MUA : '') + D('M60,10H100V300H60ZM300,10H340V300H300Z', '#2b2118') + D('M66,40H94V170H66ZM306,40H334V170H306Z', '#151b26') + D('M50,0H350V18H50Z', '#3a2c1f')
    + N('M104,110V300M296,110V300', '#8a6a3a', 6),
  // Inside the bus: a strip of black windows, seat backs, a hand rail.
  'trong-xe': (o) => D('M0,0H400V300H0Z', '#17110c') + lap(3, (i) => D(`M${12 + i * 130},46H${128 + i * 130}V166H${12 + i * 130}Z`, '#0b1019')) + (o.mua ? MUA : '') + S('M150,60L178,60L158,166H142Z', 0.09) + N('M0,28H400', '#8a6a3a', 6)
    + lap(3, (i) => N(`M${70 + i * 130},28V44M${62 + i * 130},58a8,8 0 1 0 16,0a8,8 0 1 0 -16,0`, '#6b5230', 3)) + D('M0,206H400V300H0Z', '#241a12') + lap(3, (i) => D(`M${14 + i * 130},184q0,-14 14,-14h88q14,0 14,14v116h-116Z`, '#33261a')),
  // Hotel lobby from behind the desk: glass front door, a wall lamp, the desk edge.
  sanh: () => D('M0,0H400V300H0Z', '#1c110c') + D('M120,34H280V262H120Z', '#0a0d14') + N('M120,34H280V262H120ZM200,34V262', '#5a3a24', 7) + S('M208,42L272,42L240,254H208Z', 0.07) + D('M190,146h6v26h-6ZM204,146h6v26h-6Z', '#a9814f')
    + N('M56,96V120', '#6b4a2e', 4) + S('M38,96L74,96L66,66H46Z', 0.8) + S('M56,96L8,262H104Z', 0.1) + N('M344,96V120', '#6b4a2e', 4) + S('M326,96L362,96L354,66H334Z', 0.8) + S('M344,96L296,262H392Z', 0.1) + D('M0,262H400V300H0Z', '#150c08'),
  // The internal phone on the desk, one lamp lit.
  may: () => D('M0,0H400V300H0Z', '#160e0a') + S('M200,0L60,300H340Z', 0.07) + D('M0,230H400V300H0Z', '#2b1a10') + D('M110,150H290L312,244H88Z', '#0c0a0b') + D('M96,120Q200,86 304,120L296,152Q250,138 236,138H164Q150,138 104,152Z', '#1b1718')
    + lap(9, (i) => `<rect x="${164 + (i % 3) * 26}" y="${164 + Math.floor(i / 3) * 22}" width="20" height="16" rx="3" fill="#2a2426"/>`) + '<circle class="den-nhay" cx="268" cy="172" r="8" fill="#ff8a5c"/>' + N('M92,132Q40,150 52,210T20,262', '#0c0a0b', 7),
  // Switchboard: sockets, lamps, hanging cords.
  'tong-dai': () => D('M0,0H400V300H0Z', '#0c1210') + D('M24,22H376V204H24Z', '#152019') + lap(40, (i) => `<circle cx="${52 + (i % 10) * 33}" cy="${50 + Math.floor(i / 10) * 40}" r="6" fill="#060a08" stroke="#2f4438" stroke-width="2.5"/>`)
    + lap(7, (i) => `<circle cx="${52 + ((i * 7) % 10) * 33}" cy="${34 + (i % 4) * 40}" r="3" fill="var(--sang)" opacity="${i % 3 ? 0.35 : 0.9}"/>`) + N('M85,90C90,190 150,150 160,240M217,130C214,210 260,190 262,250M316,50C340,170 300,200 322,262', '#33453a', 4) + D('M0,232H400V300H0Z', '#101814'),
  // Front door at night, chain on, light under the gap.
  'cua-nha': () => D('M0,0H400V300H0Z', '#0b0e16') + D('M112,14H288V286H112Z', '#1d2331') + D('M126,28H274V272H126Z', '#2a3144') + D('M146,46H254V130H146ZM146,150H254V254H146Z', '#222839') + '<circle cx="200" cy="90" r="9" fill="#05070b" stroke="#56617e" stroke-width="3"/>'
    + '<circle cx="258" cy="156" r="7" fill="#8894b4"/>' + S('M112,284H288L330,300H70Z', 0.5) + N('M250,118L300,126', '#7a86a6', 4),
  // Wedding hall: heavy curtain, strings of small lamps.
  tiec: () => D('M0,0H400V300H0Z', '#2a101a') + lap(11, (i) => D(`M${i * 38},0q14,150 0,300h20q-12,-150 0,-300Z`, i % 2 ? '#3a1624' : '#331320')) + N('M0,36Q100,82 200,40T400,40', '#5c2a3c', 2)
    + lap(12, (i) => { const x = 14 + i * 34; const y = i < 6 ? 42 + Math.sin(i / 5.2 * 3.1) * 22 : 44 + Math.sin((i - 6) / 5.2 * 3.1) * 14; return `<circle cx="${x}" cy="${Math.round(y)}" r="4" fill="var(--sang)" opacity=".85"/><circle cx="${x}" cy="${Math.round(y)}" r="13" fill="var(--sang)" opacity=".1"/>`; }) + D('M0,250H400V300H0Z', '#e6d6cb') + D('M0,250H400V256H0Z', '#fff7ee'),
  // Lift doors open on a corridor.
  'hanh-lang': () => D('M0,0H400V300H0Z', '#0d1515') + D('M86,0H314V300H86Z', '#101c1b') + D('M150,60H250V196H150Z', '#070c0c') + D('M86,300L150,196H250L314,300Z', '#1a2a29') + N('M86,0L150,60M314,0L250,60M86,300L150,196M314,300L250,196', '#294341', 2) + S('M184,60H216L230,196H170Z', 0.1) + S('M182,54H218V60H182Z', 0.9)
    + D('M0,0H86V300H0ZM314,0H400V300H314Z', '#33494a') + D('M76,0H86V300H76ZM314,0H324V300H314Z', '#5d7a7a'),
  // Inside the lift: brushed steel, a rail, one tube of light.
  'trong-thang': () => D('M0,0H400V300H0Z', '#1a2828') + lap(4, (i) => D(`M${4 + i * 99},8H${98 + i * 99}V300H${4 + i * 99}Z`, i % 2 ? '#22383a' : '#1f3233')) + S('M130,0H270V9H130Z', 0.95) + S('M130,9H270L330,300H70Z', 0.08) + N('M0,196H400', '#7f9b9b', 7),
  // Exam room: the end of the blackboard, a window with the moon, wall lines.
  lop: () => D('M0,0H400V300H0Z', '#161a20') + D('M0,24H150V150H0Z', '#1c3a30') + N('M0,24H150V150H0', '#4f3a22', 8) + N('M18,60H96M18,84H118M18,108H70', '#9db8a8', 3) + D('M262,22H372V158H262Z', '#0a1020') + '<circle cx="338" cy="60" r="14" fill="#cdd8ec"/>' + N('M262,22H372V158H262ZM317,22V158M262,90H372', '#39414e', 6) + D('M0,214H400V300H0Z', '#101318') + S('M262,22L372,158L250,300H120Z', 0.05),
  // Photo studio: paper roll, one soft lamp.
  studio: () => D('M0,0H400V300H0Z', '#17121c') + D('M92,16H308V220Q308,250 330,300H70Q92,250 92,220Z', '#3b3046') + D('M84,8H316V22H84Z', '#5b4a6a') + S('M330,30L392,16V104L330,90Z', 0.85) + S('M330,30V90L150,250V120Z', 0.07) + N('M362,100V300', '#0c0910', 5),
  // Night market: tarps, a line of bulbs, dark stalls behind.
  cho: (o) => D('M0,0H400V300H0Z', '#120b0a') + D('M0,150H400V300H0Z', '#1c110d') + lap(4, (i) => D(`M${i * 110 - 30},86L${i * 110 + 24},56L${i * 110 + 78},86V96H${i * 110 - 30}Z`, i % 2 ? '#2d1a14' : '#24201c')) + (o.mua ? MUA : '') + N('M0,30Q100,58 200,32T400,34', '#3d2a20', 2)
    + lap(6, (i) => { const x = 34 + i * 66; const y = [40, 47, 38, 33, 41, 38][i]; return `<circle cx="${x}" cy="${y + 6}" r="5" fill="var(--sang)"/><circle cx="${x}" cy="${y + 6}" r="24" fill="var(--sang)" opacity=".1"/>`; }) + D('M0,236H400V300H0Z', '#3b2318') + D('M0,236H400V243H0Z', '#7c4d2f'),
  // A house front in the alley: open door, a lit altar inside, wires above.
  hem: (o) => D('M0,0H400V300H0Z', '#0f0e0a') + N('M0,24Q200,50 400,18M0,38Q200,58 400,34', '#2c281d', 2) + D('M40,70H360V300H40Z', '#1f1b13') + D('M118,92H282V300H118Z', '#2b2416') + S('M118,92H282V300H118Z', 0.14) + D('M206,172H268V180H206Z', '#5e3a22') + '<circle cx="224" cy="164" r="3" fill="#ff6b4a"/><circle cx="250" cy="164" r="3" fill="#ff6b4a"/>' + D('M229,144H245V170H229Z', '#7b6a4a') + (o.mua ? MUA : '')
    + D('M100,84H118V300H100ZM282,84H300V300H282Z', '#3b3322') + D('M90,76H310V90H90Z', '#3b3322'),
  // Archive: shelves of folders, one desk lamp.
  'kho-giay': () => D('M0,0H400V300H0Z', '#13100c') + lap(3, (r) => D(`M0,${64 + r * 74}H400V${72 + r * 74}H0Z`, '#3a2c1c') + lap(22, (i) => { const x = i * 18.4 + ((r * 7) % 9); const c = 34 + ((i * 13 + r * 11) % 22); return `<rect x="${x}" y="${64 + r * 74 - c}" width="13" height="${c}" fill="${['#3d3425', '#4a3b2a', '#33302a', '#53442f'][(i + r) % 4]}"/>`; })) + S('M330,40L250,300H400V300Z', 0.1) + S('M314,30H346L356,52H304Z', 0.85) + D('M0,246H400V300H0Z', '#2a1f14'),
};
/** SVG text for one backdrop. o: { mua } adds rain outside. */
export const phongNen = (k, o = {}) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${(NEN[k] || NEN['trong-xe'])(o)}</svg>`;
