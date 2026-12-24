import { h, replay, timers } from '../ui.js';
import { play } from '../audio.js';
import { shuffle } from '../data/math.js';
import { KANJI } from '../data/kanji.js';
import { starsFor } from '../store.js';
export default {
  id: 'kanji', title: 'かんじペア', subject: '国語', icon: '字', color: '#f0785a',
  lead: 'かんじと よみを つなげよう！',
  how: ['かんじを 1つ、よみを 1つ えらんで ペアに しよう。', '6くみ そろえたら つぎへ。ぜんぶで 3かい。', 'はやく、まちがえずに できると こうとくてん！'],
  mount(root, ctx) {
    const tm = timers(), pool = shuffle(KANJI[ctx.grade]).slice(0, 18), t0 = performance.now();
    const rd = h('b'), miss = h('b', {}, '0'), hint = h('p', { class: 'hint', 'aria-live': 'polite' }), left = h('div', { class: 'col' }), right = h('div', { class: 'col' });
    root.append(h('div', { class: 'hud' }, h('span', {}, 'ラウンド', rd), h('span', {}, 'まちがい', miss)), h('div', { class: 'pairs' }, left, right), hint);
    let round = 0, ok = 0, bad = 0, sel = {};
    function deal() {
      const set = pool.slice(round * 6, round * 6 + 6); let remain = 6; sel = {}; rd.textContent = `${round + 1}/3`; hint.textContent = 'かんじと よみを えらんでね';
      const card = (x, side) => {
        const b = h('button', { class: `card ${side}`, type: 'button', 'aria-pressed': 'false', onclick: () => {
          sel[side]?.b.setAttribute('aria-pressed', 'false'); sel[side] = { x, b }; b.setAttribute('aria-pressed', 'true'); play('tap');
          if (!sel.word || !sel.read) return;
          const { word: w, read: r } = sel, good = w.x === r.x; sel = {};
          ctx.answer(good, { subject: '国語', q: `「${w.x.word}」の よみは？`, a: w.x.read, choices: shuffle([w.x.read, ...shuffle(KANJI[ctx.grade].filter(k => k !== w.x)).slice(0, 3).map(k => k.read)]) });
          for (const c of [w.b, r.b]) { c.setAttribute('aria-pressed', 'false'); if (good) { c.disabled = true; c.classList.add('hit'); } else replay(c, 'shake'); }
          if (good) {
            ok++; remain--; play('ok', ok); hint.textContent = `${w.x.word} ＝ ${w.x.read}`;
            if (!remain) { round++; tm.after(800, round < 3 ? deal : end); }
          } else { bad++; miss.textContent = bad; play('ng'); hint.textContent = 'ざんねん！ もういちど'; }
        } }, x[side]);
        return b;
      };
      left.replaceChildren(...shuffle(set).map(x => card(x, 'word'))); right.replaceChildren(...shuffle(set).map(x => card(x, 'read')));
    }
    function end() {
      const sec = (performance.now() - t0) / 1000;
      ctx.finish({ score: Math.max(100, Math.round(ok * 100 + Math.max(0, 120 - sec) * 10 - bad * 50)), correct: ok, total: ok + bad, stars: starsFor(ok, ok + bad, 18) });
    }
    deal(); return () => tm.stop();
  },
};
