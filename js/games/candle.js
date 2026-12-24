import { h, replay, timers } from '../ui.js';
import { play } from '../audio.js';
import { cake, shuffle } from '../data/math.js';
import { starsFor } from '../store.js';
export default {
  id: 'candle', title: 'ろうそくフーッ！', subject: '算数', icon: '🎂', color: '#ff8fb1',
  lead: 'おなじ こたえの 火を ぜんぶ けそう！',
  how: ['「12に なるのは？」と きかれたら、こたえが 12の しきを ぜんぶ タップ。', 'ぜんぶ けすと つぎの ケーキが くるよ。', '45びょうで なんこ けせるかな？'],
  mount(root, ctx) {
    const tm = timers();
    const time = h('b'), score = h('b', {}, '0'), cakes = h('b', {}, '0'), q = h('div', { class: 'question', 'aria-live': 'polite' }), hint = h('p', { class: 'hint', 'aria-live': 'polite' });
    const box = h('div', { class: 'candles' });
    root.append(h('div', { class: 'hud' }, h('span', {}, 'のこり', time), h('span', {}, 'スコア', score), h('span', {}, 'ケーキ', cakes)), q,
      h('div', { class: 'party' }, box, h('div', { class: 'cake', 'aria-hidden': 'true' })), hint);
    let left = 45, pts = 0, ok = 0, total = 0, done = 0, run = 0, busy = false, last = performance.now(), raf;
    function next() {
      const c = cake(ctx.grade); let need = c.candles.filter(x => x.value === c.target).length; busy = false;
      q.replaceChildren(h('strong', {}, String(c.target)), ' に なるのは？'); hint.textContent = `あと ${need}ほん`;
      box.replaceChildren(...c.candles.map(x => {
        const b = h('button', { class: 'candle', type: 'button', onclick: () => {
          if (busy || b.disabled) return;
          const good = x.value === c.target; total++;
          ctx.answer(good, { subject: '算数', q: x.text, a: String(x.value), choices: shuffle([x.value, x.value + 1, x.value + 2, Math.max(0, x.value - 1)].map(String)) });
          if (good) {
            b.disabled = true; b.classList.add('out'); ok++; run++; need--; pts += 100 + Math.min(run, 10) * 10; play('blow');
            hint.textContent = need ? `あと ${need}ほん` : 'きれいに きえた！';
            if (!need) { busy = true; done++; pts += 300; cakes.textContent = done; play('ok', done); tm.after(700, next); }
          } else { run = 0; replay(b, 'shake'); play('ng'); left -= 2; hint.textContent = `${x.text} は ${x.value} だよ（−2びょう）`; }
          score.textContent = pts;
        } }, h('span', { class: 'flame', 'aria-hidden': 'true' }), h('span', { class: 'stick' }, x.text));
        return b;
      }));
    }
    function frame(t) {
      left -= Math.min((t - last) / 1000, .1); last = t; time.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0) return ctx.finish({ score: pts, correct: ok, total, stars: starsFor(ok, total, 12) });
      raf = requestAnimationFrame(frame);
    }
    next(); raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); tm.stop(); };
  },
};
