import { h, toast } from './ui.js';
import * as store from './store.js';
import { play, toggleMute } from './audio.js';
import { ANIMALS } from './data/animals.js';
import { ARCADE, arcadeFor } from './data/arcade.js';
import { shuffle } from './data/math.js';
import catchGame from './games/catch.js';
import candle from './games/candle.js';
import kanji from './games/kanji.js';
import spell from './games/spell.js';
import clock from './games/clock.js';
import quiz, { runQuiz } from './games/quiz.js';

const GAMES = [catchGame, candle, kanji, quiz, spell, clock];
const { state } = store, app = document.getElementById('app'), mute = document.getElementById('mute');
let cleanup = () => {}, subject = 'すべて';
const SUBJECTS = ['すべて', '算数', '国語', '理科・社会', '英語', 'タイピング', '総合'];
const inSubject = s => subject === 'すべて' || s === subject || (s === '理科' && subject === '理科・社会');
const label = s => s === '理科・社会' && state.grade < 3 ? '生活' : s;
const chipLabel = s => s === '理科・社会' && state.grade < 3 ? '生活・理科' : s;
// 日付できまる「きょうの1本」。まいにち入れかわる
const daily = () => { const d = new Date(); return GAMES[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % GAMES.length]; };
const stars = n => h('span', { class: 'stars', role: 'img', 'aria-label': `ほし ${n}つ` }, '★'.repeat(n), h('i', {}, '★'.repeat(3 - n)));

function chrome() {
  mute.textContent = state.mute ? 'おと OFF' : 'おと ON'; mute.setAttribute('aria-pressed', String(!state.mute));
  const c = document.getElementById('wrongCount'); c.hidden = !state.wrong.length; c.textContent = state.wrong.length;
}
mute.addEventListener('click', () => { toggleMute(); chrome(); play('tap'); });
const view = (...kids) => { app.replaceChildren(...kids); chrome(); };

function gradePicker() {
  return h('div', { class: 'grades', role: 'group', 'aria-label': 'がくねん' }, [1, 2, 3, 4, 5, 6].map(g =>
    h('button', { type: 'button', 'aria-pressed': String(state.grade === g), onclick: () => { state.grade = g; store.save(); play('tap'); home(); } }, h('b', {}, g), '年生')));
}
function farm() {
  const mine = state.animals.map(i => ANIMALS[i]).filter(Boolean), show = mine.slice(-12);
  const left = store.EGG_COST - state.feed, all = mine.length === ANIMALS.length;
  return h('section', { class: 'farm' }, h('div', { class: 'barn', 'aria-hidden': 'true' }),
    h('div', { class: 'herd', 'aria-hidden': 'true' }, show.map((a, i) => h('span', { style: `left:${4 + (i * 37) % 88}%;bottom:${6 + (i * 23) % 26}%;animation-delay:${-i * .7}s` }, a.emoji))),
    h('div', { class: 'farm-text' }, h('h1', {}, 'あそんで、そだてて、', h('br'), 'かしこくなる！'),
      state.grade ? [h('p', {}, all ? 'どうぶつが ぜんいん そろった！ すごい！' : left > 0 ? `えさ ${state.feed}こ。あと ${left}こで たまごが かえるよ` : 'たまごが かえりそう！'),
        !all && h('div', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.min(100, state.feed / store.EGG_COST * 100)}%` })),
        !all && left <= 0 && h('a', { class: 'btn primary', href: '#/zukan' }, 'たまごを かえす')] : h('p', {}, 'まずは がくねんを えらんでね')));
}
function home() {
  const t = state.grade ? store.today() : null, n = store.streak();
  const pick = daily(), big = arcadeFor(state.grade).filter(g => inSubject(g.subject)), mini = GAMES.filter(g => inSubject(g.subject));
  view(farm(), gradePicker(), ...(!state.grade ? [] : [
    h('section', { class: 'daily', style: `--c:${pick.color}` }, h('span', { class: 'art', 'aria-hidden': 'true' }, pick.icon),
      h('div', {}, h('small', {}, 'きょうの 1本'), h('h2', {}, pick.title), h('p', {}, pick.lead)),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `#/play/${pick.id}` }, 'あそぶ'),
        h('button', { class: 'btn', type: 'button', onclick: () => { location.hash = `#/play/${shuffle(GAMES)[0].id}`; } }, 'おまかせ'))),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'きょうか' }, SUBJECTS.map(x => h('button', { type: 'button', 'aria-pressed': String(subject === x), onclick: () => {
      subject = x; play('tap'); const y = scrollY; home(); scrollTo(0, y); [...app.querySelectorAll('.chips button')][SUBJECTS.indexOf(x)].focus({ preventScroll: true }); } }, chipLabel(x)))),
    big.length > 0 && h('h2', { class: 'shelf' }, 'ぼうけんゲーム'),
    big.length > 0 && h('section', { class: 'games', 'aria-label': 'ぼうけんゲーム' }, big.map(g => h('a', { class: 'game adv', href: `#/arcade/${g.id}` },
      h('img', { src: `arcade/thumbs/${g.id}.webp`, alt: '', width: 480, height: 360, loading: 'lazy' }),
      h('span', { class: 'body' }, h('small', {}, `${g.subject}・${g.from === g.to ? `${g.from}年生` : `${g.from}〜${g.to}年生`}`), h('b', {}, g.title), h('span', {}, g.lead))))),
    mini.length > 0 && h('h2', { class: 'shelf' }, 'ミニゲーム'),
    mini.length > 0 && h('section', { class: 'games', 'aria-label': 'ミニゲーム' }, mini.map(g => {
      const b = state.best[`${g.id}:${state.grade}`];
      return h('a', { class: 'game', href: `#/play/${g.id}`, style: `--c:${g.color}` }, h('span', { class: 'art', 'aria-hidden': 'true' }, g.icon),
        h('span', { class: 'body' }, h('small', {}, label(g.subject)), h('b', {}, g.title), h('span', {}, g.lead), stars(b?.stars || 0)));
    })),
    h('section', { class: 'panel' }, h('h2', {}, 'きょうの ミッション'), n > 0 && h('p', {}, `${n}日 れんぞくで がんばっているよ！`),
      h('ul', { class: 'missions' }, store.MISSIONS.map(m => { const done = t.done.includes(m.id);
        return h('li', { class: done ? 'done' : '' }, h('span', {}, m.text), h('b', {}, done ? 'できた！' : `${Math.min(m.now(t), m.goal)}/${m.goal}`)); })),
      h('p', { class: 'note' }, `1つ できると えさ ${store.MISSION_FEED}こ。ミッションと えさは「ミニゲーム」で たまるよ。`))].filter(Boolean)));
}
// ぼうけんゲームは iframe で全画面表示する（元のゲームのファイルには手を入れない）
function arcade(id) {
  const g = ARCADE.find(x => x.id === id);
  if (!g) { location.hash = '#/'; return; }
  const frame = h('iframe', { src: `arcade/games/${g.id}/index.html`, title: g.title, allow: 'autoplay; fullscreen' });
  frame.addEventListener('load', () => {
    const w = frame.contentWindow; if (!w) return;
    try { if (w.navigator.audioSession) w.navigator.audioSession.type = 'playback'; } catch { /* iPhone以外は不要 */ }
    w.focus();
  });
  view(h('section', { class: 'player' }, h('div', { class: 'player-bar' }, h('a', { class: 'btn small', href: '#/' }, 'もどる'), h('b', {}, g.title)), frame));
  document.body.classList.add('playing');
  cleanup = () => { document.body.classList.remove('playing'); frame.remove(); };
}
function result(title, r, id, again) {
  const out = id ? store.recordGame(id, r) : null; play('clear');
  view(h('section', { class: 'panel center result' }, h('h1', {}, title), stars(r.stars), h('p', { class: 'big' }, r.score, h('small', {}, 'てん')),
    out?.isBest && r.score > 0 && h('p', { class: 'ribbon' }, 'じこベスト！'),
    h('p', {}, `${r.total}もん中 ${r.correct}もん せいかい。えさを ${r.correct}こ もらったよ！`),
    out?.missions.map(m => h('p', { class: 'ribbon' }, `ミッション「${m.text}」クリア！ えさ +${store.MISSION_FEED}`)),
    r.correct < r.total && h('p', {}, 'まちがえた もんだいは「にがて」で ふくしゅう できるよ。'),
    h('div', { class: 'row' }, again && h('button', { class: 'btn primary', type: 'button', onclick: again }, 'もういちど'),
      state.feed >= store.EGG_COST && state.animals.length < ANIMALS.length && h('a', { class: 'btn', href: '#/zukan' }, 'たまごを かえす'), h('a', { class: 'btn', href: '#/' }, 'ホームへ'))));
  scrollTo(0, 0); app.focus({ preventScroll: true });
}
function start(run, onEnd, fromReview) {
  cleanup(); const root = h('section', { class: 'stage' }); view(root); scrollTo(0, 0);
  let ended = false;
  cleanup = run(root, { grade: state.grade,
    answer: (ok, item) => { store.recordAnswer(ok, item, { fromReview }); chrome(); },
    finish: r => { if (ended) return; ended = true; cleanup(); cleanup = () => {}; onEnd(r); } });
}
function game(id) {
  const g = GAMES.find(x => x.id === id);
  if (!g || !state.grade) { location.hash = '#/'; return; }
  const go = () => start(g.mount.bind(g), r => result(g.title, r, g.id, go)), b = state.best[`${id}:${state.grade}`];
  view(h('section', { class: 'panel center intro', style: `--c:${g.color}` }, h('div', { class: 'art', 'aria-hidden': 'true' }, g.icon), h('h1', {}, g.title), h('p', {}, `${state.grade}年生の もんだい`),
    h('ol', {}, g.how.map(x => h('li', {}, x))), b && h('p', {}, `じこベスト ${b.score}てん`),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: go }, 'スタート'), h('a', { class: 'btn', href: '#/' }, 'もどる'))));
}
function review() {
  const go = () => start((root, ctx) => runQuiz(root, shuffle(state.wrong).slice(0, 8), ctx), r => result('ふくしゅう おつかれさま！', r, null, null), true);
  view(h('section', { class: 'panel center' }, h('h1', {}, 'にがてノート'), state.wrong.length
    ? [h('p', {}, `まちがえた もんだいが ${state.wrong.length}こ あるよ。せいかいすると ノートから きえるよ。`), h('button', { class: 'btn primary', type: 'button', onclick: go }, 'ふくしゅうする'),
      h('ul', { class: 'wrongs' }, state.wrong.slice(-10).reverse().map(w => h('li', {}, h('small', {}, w.subject), w.q)))]
    : [h('p', {}, 'いまは にがてな もんだいが ないよ。まちがえた もんだいが ここに あつまるよ。'), h('a', { class: 'btn primary', href: '#/' }, 'ゲームで あそぶ')]));
}
function zukan(born) {
  const can = state.feed >= store.EGG_COST && state.animals.length < ANIMALS.length;
  view(h('section', { class: 'panel center' }, h('h1', {}, 'どうぶつずかん'), h('p', {}, `${state.animals.length}/${ANIMALS.length}ひき ・ えさ ${state.feed}こ`),
    born && h('div', { class: 'born', role: 'status' }, h('div', { class: 'pic' }, born.emoji), h('h2', {}, `${born.name}が うまれた！`), h('p', {}, born.fact)),
    can ? h('button', { class: 'btn primary', type: 'button', onclick: () => { const a = store.hatch(); if (a) { play('clear'); zukan(a); scrollTo(0, 0); } } }, `えさ ${store.EGG_COST}こで たまごを かえす`)
      : state.animals.length < ANIMALS.length && h('p', { class: 'note' }, `せいかい 1つで えさ 1こ。あと ${store.EGG_COST - state.feed}こで かえるよ。`),
    h('ul', { class: 'zukan' }, ANIMALS.map(a => state.animals.includes(a.id)
      ? h('li', {}, h('button', { type: 'button', onclick: () => toast(`${a.name}：${a.fact}`) }, h('span', { 'aria-hidden': 'true' }, a.emoji), a.name))
      : h('li', { class: 'unknown' }, h('span', { class: 'egg', 'aria-hidden': 'true' }), '？？？')))));
}
function parents() {
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { label: `${d.getMonth() + 1}/${d.getDate()}`, ...(state.days[store.dayKey(d)] || { correct: 0, total: 0 }) }; });
  view(h('section', { class: 'panel prose' }, h('h1', {}, 'おうちの方へ'),
    h('p', {}, 'たまごスクールは、小学1〜6年生が短いゲームで学習内容を練習するサイトです。正解するとえさがたまり、動物が生まれます。課金や広告、会員登録はありません。'),
    h('h2', {}, '教科ごとの正答率'), Object.keys(state.stats).length
      ? h('table', {}, h('tr', {}, h('th', {}, '教科'), h('th', {}, '正解 / 解答'), h('th', {}, '正答率')), Object.entries(state.stats).map(([k, s]) => h('tr', {}, h('td', {}, k), h('td', {}, `${s.correct} / ${s.total}`), h('td', {}, `${Math.round(s.correct / s.total * 100)}%`))))
      : h('p', {}, 'まだ記録がありません。'),
    h('h2', {}, '最近7日間'), h('table', {}, h('tr', {}, h('th', {}, '日付'), h('th', {}, '解いた数'), h('th', {}, '正解')), days.map(d => h('tr', {}, h('td', {}, d.label), h('td', {}, d.total), h('td', {}, d.correct)))),
    h('h2', {}, '記録の保存について'), h('p', {}, '学習記録はこの端末のブラウザの中だけに保存され、外部には送信されません。「ぼうけんゲーム」の進みぐあいは各ゲームが別に保存しており、上の表や下のボタンの対象外です。ブラウザのデータを消すと記録も消えます。文字の表示には Google Fonts を利用しています。'),
    h('h2', {}, '使っている素材'), h('p', {}, '漢字の書き順データ：KanjiVG © Ulrich Apel（CC BY-SA 3.0）。3D表示：Three.js（MIT License）。'),
    h('button', { class: 'btn', type: 'button', onclick: () => { if (confirm('ミニゲームの学習記録と動物をすべて消します。元に戻せません。よろしいですか？')) { store.reset(); location.hash = '#/'; } } }, 'ミニゲームの記録をすべて消す')));
}
function route() {
  cleanup(); cleanup = () => {};
  const [, page, id] = location.hash.split('/');
  if (page === 'play') game(id); else if (page === 'arcade') arcade(id); else if (page === 'zukan') zukan(); else if (page === 'review') review(); else if (page === 'parents') parents(); else home();
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
