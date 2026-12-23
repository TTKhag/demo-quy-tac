// All sound is synthesised, no audio files. Starts after the first tap, as browsers require.
import { luu } from './luu.js';

let ac = null;
let tong = null;
let nen = null;
const bat = () => luu.caiDat.am;

function mo() {
  if (!bat()) return null;
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ac = new C();
    tong = ac.createGain();
    tong.gain.value = 0.8;
    tong.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function on(giay) {
  const b = ac.createBuffer(1, ac.sampleRate * giay, ac.sampleRate);
  const x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  return b;
}
function tieng({ tu = 440, den = tu, dai = 0.1, to = 0.1, kieu = 'sine', tre = 0 }) {
  const t = ac.currentTime + tre;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = kieu;
  o.frequency.setValueAtTime(tu, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, den), t + dai);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(to, t + Math.min(0.02, dai / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  o.connect(g).connect(tong);
  o.start(t);
  o.stop(t + dai + 0.05);
}
function xi({ dai = 0.2, to = 0.1, loc = 1200, kieu = 'bandpass', q = 1, tre = 0 }) {
  const t = ac.currentTime + tre;
  const s = ac.createBufferSource();
  s.buffer = on(dai);
  const f = ac.createBiquadFilter();
  f.type = kieu; f.frequency.value = loc; f.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(to, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  s.connect(f).connect(g).connect(tong);
  s.start(t);
}

const TIENG = {
  bam: () => xi({ dai: 0.03, to: 0.12, loc: 2600, q: 3 }),
  giay: () => { xi({ dai: 0.16, to: 0.1, loc: 3400, q: 0.7 }); xi({ dai: 0.12, to: 0.07, loc: 2200, q: 0.7, tre: 0.09 }); },
  noi: () => tieng({ tu: 190, den: 150, dai: 0.07, to: 0.045, kieu: 'triangle' }),
  quay: () => { xi({ dai: 0.22, to: 0.07, loc: 420, q: 0.6 }); xi({ dai: 0.16, to: 0.03, loc: 1500, q: 0.8, tre: 0.05 }); },
  chot: () => { tieng({ tu: 92, den: 46, dai: 0.32, to: 0.32 }); xi({ dai: 0.1, to: 0.12, loc: 500 }); },
  tin: () => { tieng({ tu: 660, dai: 0.12, to: 0.06 }); tieng({ tu: 880, dai: 0.2, to: 0.05, tre: 0.13 }); },
  chuong: () => { for (const [i, f] of [196, 392.5, 590, 787].entries()) tieng({ tu: f, dai: 2.6 - i * 0.4, to: 0.12 / (i + 1) }); },
  reo: () => { for (let i = 0; i < 8; i++) tieng({ tu: i % 2 ? 480 : 440, dai: 0.06, to: 0.06, kieu: 'square', tre: i * 0.06 }); },
  sang: () => { tieng({ tu: 330, dai: 0.5, to: 0.05 }); tieng({ tu: 494, dai: 0.9, to: 0.05, tre: 0.22 }); },
  // Death scene steps
  tat: () => { xi({ dai: 0.05, to: 0.3, loc: 900 }); tieng({ tu: 60, den: 38, dai: 0.6, to: 0.3 }); },
  tho: () => { xi({ dai: 1.1, to: 0.09, loc: 520, q: 0.8 }); xi({ dai: 1.3, to: 0.06, loc: 340, q: 0.8, tre: 1.2 }); },
  ren: () => { tieng({ tu: 58, den: 71, dai: 2.2, to: 0.16, kieu: 'sawtooth' }); tieng({ tu: 61, den: 69, dai: 2.2, to: 0.12, kieu: 'sawtooth' }); },
  chet: () => { tieng({ tu: 110, den: 28, dai: 1.8, to: 0.5 }); xi({ dai: 0.9, to: 0.35, loc: 260, kieu: 'lowpass' }); for (const f of [523, 554, 587, 622]) tieng({ tu: f, den: f * 1.02, dai: 1.1, to: 0.035, kieu: 'sawtooth' }); },
};
export function phat(ten) { if (!mo()) return; try { TIENG[ten](); } catch { /* sound is optional */ } }

/** Low room tone under a shift. mua = rain on top. */
export function moNen(tan = 55, mua = false) {
  tatNen();
  if (!mo()) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.05, ac.currentTime + 3);
  g.connect(tong);
  const ds = [];
  for (const [k, v] of [[1, 0.5], [1.007, 0.4], [1.5, 0.12]]) {
    const o = ac.createOscillator(); const a = ac.createGain();
    o.frequency.value = tan * k; a.gain.value = v;
    o.connect(a).connect(g); o.start(); ds.push(o);
  }
  const s = ac.createBufferSource(); s.buffer = on(4); s.loop = true;
  const f = ac.createBiquadFilter(); f.type = mua ? 'highpass' : 'lowpass'; f.frequency.value = mua ? 900 : 240;
  const a = ac.createGain(); a.gain.value = mua ? 0.7 : 0.9;
  s.connect(f).connect(a).connect(g); s.start(); ds.push(s);
  nen = { g, ds, mua };
}
export function tatNen() {
  if (!nen) return;
  const { g, ds } = nen;
  nen = null;
  try { g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4); setTimeout(() => ds.forEach((x) => x.stop()), 1800); } catch { /* already stopped */ }
}
export const dangMua = () => !!(nen && nen.mua);
