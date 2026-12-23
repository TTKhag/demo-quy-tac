// Line icons for the dock and the small round buttons. 24 x 24, drawn by hand, no icon font.
const HINH = {
  giay: '<path d="M6,3H15L19,7V21H6Z"/><path d="M15,3V7H19M9,11H16M9,14.5H16M9,18H13"/>',
  so: '<path d="M6,3H18V21H6Z"/><path d="M9,3V21M12,8H15.5M12,11.5H15.5"/>',
  ve: '<path d="M3,7H21V10A2,2 0 0 0 21,14V17H3V14A2,2 0 0 0 3,10Z"/><path d="M14.5,7.5V9M14.5,11.2V12.8M14.5,15V16.5"/>',
  thiep: '<path d="M3,6H21V18H3Z"/><path d="M3,6.5L12,13L21,6.5"/>',
  'ban-do': '<path d="M3,6L9,4L15,6L21,4V18L15,20L9,18L3,20Z"/><path d="M9,4V18M15,6V20"/>',
  lich: '<path d="M4,5H20V20H4Z"/><path d="M4,9.5H20M8.5,3V6.5M15.5,3V6.5M8,13.5H11M8,16.5H14"/>',
  xe: '<path d="M2,7H14V16H2ZM14,10H18L21.5,13V16H14Z"/><path d="M8,9.3V13.3M6,11.3H10"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  nha: '<path d="M3,11L12,4L21,11"/><path d="M5,9.7V20H19V9.7M10,20V14H14V20"/>',
  mat: '<path d="M2,12Q6.5,5.5 12,5.5T22,12Q17.5,18.5 12,18.5T2,12Z"/><circle cx="12" cy="12" r="2.8"/>',
  'ho-so': '<path d="M4,5H20V16H11L7,20V16H4Z"/><path d="M8,9H16M8,12H13"/>',
  nguoi: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3,20V18Q3,13.5 9,13.5T15,18V20"/><path d="M15.5,5.6A3.1,3.1 0 0 1 15.5,11.4M17.5,14Q21,15 21,18.4V20"/>',
  tuong: '<circle cx="12" cy="6.2" r="3"/><path d="M7.5,19V15Q7.5,10.5 12,10.5T16.5,15V19M5,20.5H19"/>',
  goi: '<path d="M4,8L12,4L20,8V17L12,21L4,17Z"/><path d="M4,8L12,12L20,8M12,12V21"/>',
  but: '<path d="M4,20L5,15.5L16,4.5L19.5,8L8.5,19Z"/><path d="M14,6.5L17.5,10"/>',
  nghe: '<path d="M7.5,9.5A4.6,4.6 0 0 1 16.7,9.5C16.7,12.8 14,13.3 14,16A2.7,2.7 0 0 1 9,17.3"/><path d="M10.2,9.7A1.9,1.9 0 0 1 14,9.7C14,11.2 12.4,11.4 12.2,13"/>',
  dong: '<path d="M6,6L18,18M18,6L6,18"/>',
  lui: '<path d="M14.5,5L8,12L14.5,19"/>',
  toi: '<path d="M9.5,5L16,12L9.5,19"/>',
  kinh: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15,15L20.5,20.5"/>',
  thu: '<path d="M9.5,3H14.5M10.5,3V9L5,19Q4.5,21 6.5,21H17.5Q19.5,21 19,19L13.5,9V3"/><path d="M7.5,15H16.5"/>',
};
export const bieuTuong = (k) => `<svg class="bieu-tuong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINH[k]}</svg>`;
