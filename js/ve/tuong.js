// One wax statue. Left and right are the viewer's left and right.
const MAU = ['#7c4a43', '#4f5d6b', '#5d5a45', '#6b4f66', '#47615a', '#75603c'];
const KY = ['mu', 'non', 'toc', 'khan', 'troc'];
const TAY = { 0: [[-36, -50], [-32, -84]], 1: [[-40, 14], [2, -4]], 2: [[-52, 12], [-20, 34]], 3: [[-38, -8], [-51, -30]], 4: [[-36, 24], [-36, 62]] };

/** t: { id, nay: {tay, viec, dau}, tre, khan, quay } */
export function veTuong(t) {
  const n = +t.id.slice(1);
  const ao = MAU[n % MAU.length];
  const ky = KY[(n * 7) % KY.length];
  const k = t.tre ? 0.78 : 1;
  if (t.khan) return `<svg class="tuong" viewBox="0 0 120 170" aria-hidden="true"><ellipse cx="60" cy="160" rx="40" ry="6" fill="#000" opacity=".4"/><path d="M60,${t.tre ? 44 : 16}C38,${t.tre ? 44 : 16} 34,${t.tre ? 66 : 42} 33,70C20,92 20,130 14,160Q24,152 34,160T54,160T74,160T94,160T106,160C100,130 100,92 87,70C86,${t.tre ? 66 : 42} 82,${t.tre ? 44 : 16} 60,${t.tre ? 44 : 16}Z" fill="#cfc7b8"/><path d="M50,60Q44,110 40,156M72,64Q80,110 82,156M60,80V156" stroke="#8f8779" stroke-width="2" fill="none"/></svg>`;
  const s = t.nay.tay ? -1 : 1;
  const [khuyu, ban] = TAY[t.nay.viec];
  const [k2, b2] = TAY[4];
  const canh = (m, [a, b]) => `M${m * -20},-26L${m * a[0]},${a[1]}L${m * b[0]},${b[1]}`;
  const dx = t.quay ? 0 : { 0: -6, 1: 6 }[t.nay.dau] || 0;
  const dy = { 2: 5, 3: -5 }[t.nay.dau] || 0;
  const da = '#d6b98a';
  const mat = t.quay ? '' : t.nay.dau === 2 ? `<path d="M${-6 + dx},-52h5M${1 + dx},-52h5" stroke="#1a1210" stroke-width="1.8"/>` : t.nay.dau < 2 ? `<circle cx="${dx * 1.35 - 3}" cy="${-58 + dy}" r="1.7" fill="#1a1210"/><circle cx="${dx * 1.35 + 4}" cy="${-58 + dy}" r="1.7" fill="#1a1210"/><path d="M${dx * 1.9},-54l${dx > 0 ? 3 : -3},4" stroke="#1a1210" stroke-width="1.4"/>` : `<circle cx="-5" cy="${-58 + dy}" r="1.8" fill="#1a1210"/><circle cx="5" cy="${-58 + dy}" r="1.8" fill="#1a1210"/><path d="M-4,${-48 + dy}h8" stroke="#1a1210" stroke-width="1.5"/>`;
  const tren = { mu: `<path d="M${-14 + dx},${-70 + dy}h28v-4h-6v-14h-16v14h-6Z" fill="#1d1a1c"/>`, non: `<path d="M${-22 + dx},${-66 + dy}L${dx},${-86 + dy}L${22 + dx},${-66 + dy}Z" fill="#b59a62"/>`, toc: `<path d="M${-13 + dx},${-56 + dy}C${-17 + dx},${-80 + dy} ${17 + dx},${-80 + dy} ${13 + dx},${-56 + dy}Q${dx},${-72 + dy} ${-13 + dx},${-56 + dy}Z" fill="#2a1d18"/>`, khan: `<path d="M${-14 + dx},${-50 + dy}C${-19 + dx},${-80 + dy} ${19 + dx},${-80 + dy} ${14 + dx},${-50 + dy}Q${dx},${-74 + dy} ${-14 + dx},${-50 + dy}Z" fill="#4d3b52"/>`, troc: '' }[ky];
  return `<svg class="tuong${t.quay ? ' quay' : ''}" viewBox="0 0 120 170" aria-hidden="true"><ellipse cx="60" cy="160" rx="34" ry="6" fill="#000" opacity=".4"/><rect x="34" y="150" width="52" height="9" fill="#2d2520"/><g transform="translate(60,${t.tre ? 112 : 100}) scale(${k})"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="10"><path d="${canh(-s, [k2, b2])}" stroke="${ao}"/><path d="${canh(s, [khuyu, ban])}" stroke="${ao}"/></g><path d="M-22,-34Q0,-44 22,-34L26,50H-26Z" fill="${ao}"/><path d="M4,-40L22,-34L26,50H8Z" fill="#000" opacity=".28"/><circle cx="${s * ban[0]}" cy="${ban[1]}" r="6" fill="${da}"/><circle cx="${-s * b2[0]}" cy="${b2[1]}" r="6" fill="${da}"/><rect x="${-5 + dx / 2}" y="${-48 + dy / 2}" width="10" height="12" fill="${da}"/><ellipse cx="${dx}" cy="${-57 + dy}" rx="13" ry="15" fill="${t.quay ? '#4a3a2c' : da}"/>${mat}${tren}${t.quay ? '<path d="M-22,-34Q0,-44 22,-34L26,50H-26Z" fill="#000" opacity=".35"/>' : ''}</g></svg>`;
}
