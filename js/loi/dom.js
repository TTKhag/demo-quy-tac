// Tiny element builder. Text always goes in as text nodes, so names typed by the player are safe.
const NS = 'http://www.w3.org/2000/svg';
const SVG = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'text', 'polyline', 'polygon', 'defs', 'clipPath', 'tspan']);

export function h(the, thuoc, ...con) {
  const svg = SVG.has(the);
  const e = svg ? document.createElementNS(NS, the) : document.createElement(the);
  for (const [k, v] of Object.entries(thuoc || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k === 'html') e.innerHTML = v;                    // only for drawings made by our own code
    else if (k === 'value') e.value = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  gan(e, con);
  return e;
}
function gan(e, con) {
  for (const c of con) {
    if (c === null || c === undefined || c === false || c === '') continue;
    if (Array.isArray(c)) gan(e, c);
    else e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
export function thay(e, ...con) { e.textContent = ''; gan(e, con); return e; }
export const doi = (ms) => new Promise((r) => setTimeout(r, ms));
export const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);

let hen;
/** Short message at the top of the screen. */
export function bao(chu, giay = 2.6) {
  const e = document.getElementById('bao');
  e.textContent = chu;
  e.classList.add('hien');
  clearTimeout(hen);
  hen = setTimeout(() => e.classList.remove('hien'), giay * 1000);
}
