// Screens are loaded only when a job is opened.
const TEP = {
  'xe-buyt': () => import('./01-xe-buyt/giao-dien.js'), 'khach-san': () => import('./02-khach-san/giao-dien.js'), 'tong-dai': () => import('./03-tong-dai/giao-dien.js'),
  'ngu-thu': () => import('./04-ngu-thu/giao-dien.js'), 'du-tiec': () => import('./05-du-tiec/giao-dien.js'), 'thang-may': () => import('./06-thang-may/giao-dien.js'),
  'bao-tang': () => import('./07-bao-tang/giao-dien.js'), 'giam-thi': () => import('./08-giam-thi/giao-dien.js'), 'chup-anh': () => import('./09-chup-anh/giao-dien.js'),
  'cho-dem': () => import('./10-cho-dem/giao-dien.js'), 'giao-hang': () => import('./11-giao-hang/giao-dien.js'), 'phuc-hoi': () => import('./12-phuc-hoi/giao-dien.js'),
};
export const taiGiaoDien = async (id) => (await TEP[id]()).default;
