// Shift time is counted in minutes from 00:00 of the evening the shift starts,
// so 23:40 = 1420 and 00:15 = 1455. Values stay comparable across midnight.
export const NUA_DEM = 1440;
export const HAI_GIO = NUA_DEM + 120;
export const BA_GIO = NUA_DEM + 180;
export const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

const hai = (n) => String(n).padStart(2, '0');
export const gioChu = (p) => `${hai(Math.floor((((p % 1440) + 1440) % 1440) / 60))}:${hai(((p % 60) + 60) % 60)}`;

// Evening on which the shift starts.
export function ngayBatDau(rng) {
  return new Date(2025, rng.nguyen(0, 11), rng.nguyen(1, 27)).getTime();
}
export function ngayLuc(goc, phut) {
  const t = new Date(goc);
  t.setDate(t.getDate() + Math.floor(phut / 1440));
  return t;
}
export const ngayThang = (t) => `${hai(t.getDate())}/${hai(t.getMonth() + 1)}`;
export const tenThu = (t) => THU[t.getDay()];
