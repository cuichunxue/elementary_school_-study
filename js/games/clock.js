import { h, timers } from '../ui.js';
import { play } from '../audio.js';
import { clockQuestion, fmt } from '../data/clock.js';
import { starsFor } from '../store.js';
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text) e.textContent = text; return e; };
export default {
  id: 'clock', title: 'とけいの はり', subject: '算数', icon: '🕒', color: '#9ed36a',
  lead: 'はりを まわして じかんを あわせよう！',
  how: ['ながい はりを ぐるっと まわそう。みじかい はりも いっしょに うごくよ。', 'ボタンでも うごかせるよ。', 'あわせたら「これで OK」！ ぜんぶで 5もん。'],
  mount(root, ctx) {
    const tm = timers(), no = h('b'), q = h('div', { class: 'question', 'aria-live': 'polite' }), hint = h('p', { class: 'hint', 'aria-live': 'polite' });
    const svg = s('svg', { viewBox: '0 0 300 300', class: 'clock', role: 'img', 'aria-label': 'とけい' });
    svg.append(s('circle', { cx: 150, cy: 150, r: 142, fill: '#fffdf7', stroke: '#b3342b', 'stroke-width': 12 }));
    for (let i = 0; i < 60; i++) svg.append(s('line', { x1: 150, y1: 18, x2: 150, y2: i % 5 ? 24 : 30, stroke: '#2b1d14', 'stroke-width': i % 5 ? 1.5 : 4, transform: `rotate(${i * 6} 150 150)` }));
    for (let i = 1; i <= 12; i++) { const r = i * Math.PI / 6; svg.append(s('text', { x: 150 + 104 * Math.sin(r), y: 150 - 104 * Math.cos(r), 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'num' }, `${i}`)); }
    const hh = s('line', { x1: 150, y1: 150, x2: 150, y2: 84, stroke: '#2b1d14', 'stroke-width': 12, 'stroke-linecap': 'round' });
    const mh = s('line', { x1: 150, y1: 150, x2: 150, y2: 42, stroke: '#b3342b', 'stroke-width': 7, 'stroke-linecap': 'round' });
    svg.append(hh, mh, s('circle', { cx: 150, cy: 150, r: 9, fill: '#ffc928', stroke: '#2b1d14', 'stroke-width': 3 }));
    let now = 720, item, n = 0, ok = 0, locked = false, drag = false, raw = 0; // raw: きざみに丸める前の はりの位置
    const show = m => { now = ((m % 720) + 720) % 720; mh.setAttribute('transform', `rotate(${now % 60 * 6} 150 150)`); hh.setAttribute('transform', `rotate(${now / 2} 150 150)`); };
    const move = e => {
      if (!drag || locked) return;
      const r = svg.getBoundingClientRect(), step = ctx.grade === 1 ? 30 : ctx.grade === 2 ? 1 : 5;
      const deg = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI;
      const at = (deg + 360) % 360 / 6; let d = at - raw % 60;
      if (d > 30) d -= 60; if (d < -30) d += 60; // 12をまたいだら「時」も進める
      raw = (raw + d + 720) % 720; show(Math.round(raw / step) * step);
    };
    svg.addEventListener('pointerdown', e => { drag = true; raw = now; svg.setPointerCapture(e.pointerId); move(e); });
    svg.addEventListener('pointermove', move); for (const ev of ['pointerup', 'pointercancel']) svg.addEventListener(ev, () => { drag = false; });
    const add = (t, m) => h('button', { class: 'btn small', type: 'button', onclick: () => { if (!locked) { show(now + m); play('tap'); } } }, t);
    const okBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      if (locked) return; locked = true; const good = now === item.ans; if (good) ok++;
      ctx.answer(good, item); play(good ? 'ok' : 'ng', n);
      hint.textContent = good ? 'ぴったり！' : `${fmt(now)}に なっているよ。こたえは ${item.a}`; if (!good) tm.after(900, () => show(item.ans));
      n++; tm.after(good ? 1100 : 3200, next);
    } }, 'これで OK');
    root.append(h('div', { class: 'hud' }, h('span', {}, 'もんだい', no)), q, svg, h('div', { class: 'row' }, add('−1じかん', -60), add('＋1じかん', 60), add('−5ふん', -5), add('＋5ふん', 5), ctx.grade === 2 && add('−1ふん', -1), ctx.grade === 2 && add('＋1ふん', 1)), okBtn, hint);
    function next() {
      if (n >= 5) return ctx.finish({ score: ok * 200, correct: ok, total: 5, stars: starsFor(ok, 5, 5) });
      item = clockQuestion(ctx.grade); locked = false; no.textContent = `${n + 1}/5`; q.textContent = item.prompt; hint.textContent = ''; show(item.ans === 0 ? 180 : 0);
    }
    next(); return () => tm.stop();
  },
};
