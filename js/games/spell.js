import { h, replay, timers } from '../ui.js';
import { play, speak } from '../audio.js';
import { shuffle } from '../data/math.js';
import { WORDS } from '../data/words.js';
import { starsFor } from '../store.js';
export default {
  id: 'spell', title: 'えいごスペル', subject: '英語', icon: 'Aa', color: '#6ab7e8',
  lead: 'もじを ならべて えいごを つくろう！',
  how: ['えを 見て、もじを じゅんばんに タップ。', '「きく」ボタンで はつおんが きけるよ。', '1〜2年生は うすい もじが おてほん。'],
  mount(root, ctx) {
    const tm = timers(), bank = WORDS[ctx.grade], list = shuffle(bank).slice(0, 6), guide = ctx.grade <= 2;
    const no = h('b'), stage = h('div', { class: 'spell' }); let i = 0, ok = 0, pts = 0, press = () => {};
    root.append(h('div', { class: 'hud' }, h('span', {}, 'もんだい', no)), stage);
    function next() {
      if (i >= list.length) return ctx.finish({ score: pts, correct: ok, total: list.length, stars: starsFor(ok, list.length, 6) });
      const w = list[i]; let at = 0, slips = 0; no.textContent = `${i + 1}/${list.length}`;
      const slots = [...w.en].map(c => h('span', { class: 'slot' }, guide ? c : ''));
      const extra = ctx.grade >= 4 ? shuffle([...'abcdefghijklmnoprstuwy'].filter(c => !w.en.includes(c))).slice(0, 2) : [];
      const hint = h('p', { class: 'hint', 'aria-live': 'polite' }, w.ja);
      const tap = b => {
        if (b.disabled || at >= w.en.length) return;
        if (b.textContent === w.en[at]) {
          slots[at].textContent = w.en[at]; slots[at].classList.add('on'); b.disabled = true; at++; play('tap');
          if (at === w.en.length) {
            const good = slips === 0; if (good) ok++; pts += Math.max(20, 100 - slips * 20);
            ctx.answer(good, { subject: '英語', q: `${w.emoji} ${w.ja}は えいごで？`, a: w.en, choices: shuffle([w.en, ...shuffle(bank.filter(x => x !== w)).slice(0, 3).map(x => x.en)]) });
            play('ok', i * 2); speak(w.en); hint.textContent = `${w.en} ＝ ${w.ja}！`; i++; tm.after(1500, next);
          }
        } else { slips++; replay(b, 'shake'); play('ng'); if (slips >= 2) slots[at].textContent = w.en[at]; }
      };
      const tiles = shuffle([...w.en, ...extra]).map(c => h('button', { class: 'tile', type: 'button', onclick: e => tap(e.currentTarget) }, c));
      press = c => { const live = tiles.filter(t => !t.disabled), b = live.find(t => t.textContent === c); if (b) tap(b); };
      stage.replaceChildren(h('div', { class: 'pic', 'aria-hidden': 'true' }, w.emoji), hint, h('button', { class: 'btn small', type: 'button', onclick: () => speak(w.en) }, 'きく'),
        h('div', { class: 'slots' }, slots), h('div', { class: 'tiles' }, tiles));
    }
    const key = e => { if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) press(e.key.toLowerCase()); };
    addEventListener('keydown', key); next();
    return () => { tm.stop(); removeEventListener('keydown', key); window.speechSynthesis?.cancel(); };
  },
};
