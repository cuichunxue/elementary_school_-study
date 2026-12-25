import { h } from './ui.js?v=8';
import { ARCADE, arcadeFor } from './data/arcade.js?v=8';

const KEY = 'tamagoSchool.v1', app = document.getElementById('app');
const SUBJECTS = ['すべて', '算数', '国語', '理科', '社会', '英語', '保健', 'タイピング', '総合'];
let grade = 0, subject = 'すべて', cleanup = () => {}; // grade 0 = ぜんぶの学年
try { const g = JSON.parse(localStorage.getItem(KEY))?.grade; if (g >= 1 && g <= 6) grade = g; } catch { /* 保存できない環境でも遊べる */ }

const list = () => grade ? arcadeFor(grade) : ARCADE;
const years = g => g.from === g.to ? `${g.from}年生` : `${g.from}〜${g.to}年生`;
const thumb = (g, lazy) => h('img', { src: `arcade/thumbs/${g.id}.webp`, alt: '', width: 480, height: 360, loading: lazy && 'lazy' });
// 日付できまる「きょうの1本」。まいにち入れかわる
function daily(games) {
  const d = new Date();
  return games[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % games.length];
}

// 押したボタンに位置とフォーカスを残したまま描きなおす
function choice(group, items, current, label, onpick) {
  return h('div', { class: group, role: 'group', 'aria-label': label }, items.map(([value, ...text], i) =>
    h('button', { type: 'button', 'aria-pressed': String(value === current), onclick: () => {
      const y = scrollY; onpick(value); home(); scrollTo(0, y);
      app.querySelectorAll(`.${group} button`)[i].focus({ preventScroll: true });
    } }, text)));
}
function home() {
  const games = list(), pick = daily(games), shown = games.filter(g => subject === 'すべて' || g.subject === subject);
  app.replaceChildren(
    h('section', { class: 'hero' }, thumb(pick), h('div', { class: 'hero-text' }, h('small', {}, `きょうの 1本・${pick.subject}`), h('h1', {}, pick.title), h('p', {}, pick.lead),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `#/play/${pick.id}` }, 'あそぶ'),
        h('button', { class: 'btn', type: 'button', onclick: () => { location.hash = `#/play/${games[Math.floor(Math.random() * games.length)].id}`; } }, 'おまかせ')))),
    choice('grades', [[0, 'ぜんぶ'], ...[1, 2, 3, 4, 5, 6].map(g => [g, h('b', {}, g), '年生'])], grade, 'がくねん', g => {
      grade = g; try { localStorage.setItem(KEY, JSON.stringify({ grade })); } catch { /* 保存なしで続ける */ }
    }),
    choice('chips', SUBJECTS.map(s => [s, s]), subject, 'きょうか', s => { subject = s; }),
    shown.length ? h('section', { class: 'games', 'aria-label': 'ゲーム' }, shown.map(g => h('a', { class: 'game', href: `#/play/${g.id}` }, thumb(g, true),
      h('span', { class: 'body' }, h('small', {}, `${g.subject}・${years(g)}`), h('b', {}, g.title), h('span', {}, g.lead)))))
      : h('p', { class: 'panel' }, `${grade}年生の「${subject}」の ゲームは まだ ないよ。ほかの きょうかを えらんでね。`));
}
// ゲームは iframe で全画面表示する（元のゲームのファイルには手を入れない）
function player(id) {
  const g = ARCADE.find(x => x.id === id);
  if (!g) { location.replace('#/'); return; }
  const frame = h('iframe', { src: `arcade/games/${g.id}/index.html`, title: g.title, allow: 'autoplay; fullscreen' });
  frame.addEventListener('load', () => {
    const w = frame.contentWindow; if (!w) return;
    try { if (w.navigator.audioSession) w.navigator.audioSession.type = 'playback'; } catch { /* iPhone以外は不要 */ }
    w.focus();
  });
  app.replaceChildren(h('section', { class: 'player' }, h('div', { class: 'player-bar' }, h('a', { class: 'btn small', href: '#/' }, 'もどる'), h('b', {}, g.title)), frame));
  document.body.classList.add('playing');
  cleanup = () => { document.body.classList.remove('playing'); frame.remove(); };
}
function parents() {
  app.replaceChildren(h('section', { class: 'panel prose' }, h('h1', {}, 'おうちの方へ'),
    h('p', {}, 'たまごスクールは、小学1〜6年生が遊びながら学べるゲームを22本集めたサイトです。課金や広告、会員登録はありません。'),
    h('h2', {}, '記録の保存について'), h('p', {}, '選んだ学年と各ゲームの進みぐあいは、この端末のブラウザの中だけに保存され、外部には送信されません。ブラウザのデータを消すと記録も消えます。文字の表示には Google Fonts を利用しています。'),
    h('h2', {}, '使っている素材'), h('p', {}, '漢字の書き順データ：KanjiVG © Ulrich Apel（CC BY-SA 3.0）を加工。3D表示：Three.js（MIT License）。'),
    h('a', { class: 'btn', href: '#/' }, 'ホームへ')));
}
function terms() {
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
  app.replaceChildren(h('section', { class: 'panel prose' }, h('h1', {}, '利用条件'),
    h('p', {}, 'たまごスクールのプログラム、文章、問題、画像、デザインの著作権は cuichunxue にあります。オープンソースではありません。'),
    h('h2', {}, '自由にできること'), h('p', {}, 'このサイトで遊ぶこと（家庭、学校、学童、塾の授業もふくみます）。このサイトへのリンクや、画面の一部を添えた紹介。'),
    h('h2', {}, '許可が必要なこと'), h('p', {}, '複製、改変、再配布、別のサイトやアプリへの掲載、販売などの営利利用。法令で認められる利用は制限しません。'),
    h('h2', {}, 'くわしい条件と相談先'), h('p', {}, link('https://github.com/cuichunxue/elementary_school_-study/blob/HEAD/LICENSE', '利用条件の全文'), '　', link('https://github.com/cuichunxue/elementary_school_-study/blob/HEAD/THIRD_PARTY_NOTICES.md', '他の作者の素材'), '　', link('https://github.com/cuichunxue/elementary_school_-study/issues', '許可の相談（GitHub）')),
    h('a', { class: 'btn', href: '#/' }, 'ホームへ')));
}
function route() {
  cleanup(); cleanup = () => {};
  const [, page, id] = location.hash.split('/');
  if (page === 'play') player(id); else if (page === 'parents') parents(); else if (page === 'terms') terms(); else home();
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
