import { h } from '../ui.js';
import { play } from '../audio.js';
import { shuffle } from '../data/math.js';
import { QUIZ } from '../data/quiz.js';
import { starsFor } from '../store.js';
export function runQuiz(root, items, ctx) {
  let i = 0, ok = 0, run = 0, pts = 0;
  function next() {
    if (i >= items.length) return ctx.finish({ score: pts, correct: ok, total: items.length, stars: starsFor(ok, items.length, items.length) });
    const it = items[i], ex = h('div', { class: 'explain', 'aria-live': 'polite' });
    const btns = shuffle(it.choices).map(c => h('button', { class: 'choice', type: 'button', onclick: e => {
      const good = c === it.a; ctx.answer(good, it); play(good ? 'ok' : 'ng', run);
      if (good) { ok++; run++; pts += 100 + run * 10; } else run = 0;
      btns.forEach(b => { b.disabled = true; if (b.textContent === it.a) b.classList.add('right'); });
      if (!good) e.currentTarget.classList.add('wrong');
      i++;
      const go = h('button', { class: 'btn primary', type: 'button', onclick: next }, i < items.length ? 'つぎへ' : 'けっかを 見る');
      ex.append(h('p', {}, h('b', {}, good ? 'せいかい！ ' : `こたえは「${it.a}」。 `), it.ex || ''), go); go.focus({ preventScroll: true }); ex.scrollIntoView({ block: 'nearest' });
    } }, c));
    root.replaceChildren(h('div', { class: 'hud' }, h('span', {}, 'もんだい', h('b', {}, `${i + 1}/${items.length}`)), h('span', {}, it.subject)), h('div', { class: 'question long' }, it.q), h('div', { class: 'choices' }, btns), ex);
  }
  next(); return () => {};
}
export default {
  id: 'quiz', title: 'はかせクイズ', subject: '理科・社会', icon: '🔬', color: '#b79be8',
  lead: 'しぜんと くらしの ふしぎに ちょうせん！',
  how: ['4つの 中から こたえを えらぼう。', 'じかんは むせいげん。ゆっくり かんがえてね。', 'こたえの あとに かいせつが 出るよ。'],
  mount: (root, ctx) => runQuiz(root, shuffle(QUIZ[ctx.grade]).slice(0, 8), ctx),
};
