// Picks a line that has not been heard recently tonight, so people do not sound alike.
export function chonCau(d, mang) {
  const cu = d.vuaNoi || (d.vuaNoi = []);
  const nay = d.dangNoi || (d.dangNoi = []);
  const ds = mang.filter((c) => !cu.includes(c) && !nay.includes(c));
  const c = d.rng.chon(ds.length ? ds : mang);
  nay.push(c);
  return c;
}
