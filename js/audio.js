import { state, save } from './store.js';
let ac;
function tone(freq, at, dur, type = 'triangle', vol = 0.16, to) {
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, s);
  if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur);
  g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.001, s + dur);
  o.connect(g).connect(ac.destination); o.start(s); o.stop(s + dur);
}
const sounds = {
  tap: () => tone(500, 0, .06),
  ok: n => { const b = 520 * 2 ** (Math.min(n || 0, 12) / 12); tone(b, 0, .1); tone(b * 1.5, .08, .18); },
  ng: () => tone(220, 0, .28, 'sine', .2, 110),
  blow: () => tone(700, 0, .22, 'sine', .15, 180),
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .25)),
};
export function play(name, n) {
  if (state.mute) return;
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); sounds[name](n); } catch { /* 音が出なくても遊べる */ }
}
export function speak(text) {
  if (state.mute || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .8; speechSynthesis.speak(u);
}
export function toggleMute() { state.mute = !state.mute; if (state.mute) window.speechSynthesis?.cancel(); save(); }
