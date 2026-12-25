// ゲーム本体：保存・画面・5つのモード
{
const $ = id => document.getElementById(id), K = MathKing, PI = Math.PI, S = Math.sin, C = Math.cos;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a+(b-a)*k, ease = k => 1-(1-k)**3;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODES = {
  battle: { n: '暗算バトル', s: '正解でこうげき、連続で必殺技！', c: 'var(--re)', i: '<path d="M27 3l-3 9-11 11-4-4L20 8zM8 20l6 6-3 1-2-1-4 4-3-3 4-4-1-2z" fill="#fff"/>' },
  race: { n: 'レーシング', s: '3連続でニトロ', c: 'var(--bl)', i: '<path d="M2 20l3-2 4-7h11l5 7 5 1v5h-3a4 4 0 0 1-8 0h-6a4 4 0 0 1-8 0H2z" fill="#fff"/>' },
  ninja: { n: '忍者', s: '正しい足場へとべ', c: 'var(--vi)', i: '<path d="M16 1l4 11 11 4-11 4-4 11-4-11L1 16l11-4z" fill="#fff"/><circle cx="16" cy="16" r="3" fill="#6a3cf0"/>' },
  chest: { n: 'トレジャー', s: '暗証番号をとけ', c: '#c96a00', i: '<path d="M4 13c0-5 3-8 7-8h10c4 0 7 3 7 8zM4 15h9v4h6v-4h9v12H4z" fill="#fff"/>' },
  flash: { n: 'フラッシュ', s: 'おぼえて合計', c: '#00839a', i: '<path d="M19 1L5 18h9l-3 13 16-19h-9z" fill="#fff"/>' }
};
const KINDS = { weapon: 'ぶき', pet: 'ペット', car: 'のりもの', suit: '服' };

// ---------- 保存 ----------
const KEY = 'mental-math-king-3d', blank = () => ({ v: 1, grade: 1, auto: true, prac: false, aok: true, lite: false, se: true, bgm: true, voice: false, xp: 0, items: ['w0','p0','v0','c0'], eq: { weapon: 'w0', pet: 'p0', car: 'v0', suit: 'c0' }, world: 0, best: {}, days: {}, fl: 1, fr: {}, un: 0, sel: 0, egg: 15, hair: { s: 0, c: 0 }, st: 0, math: K.fresh(1) });
let sv = blank(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) sv = { ...sv, ...o, eq: { ...sv.eq, ...o.eq } }; if (o && o.v === 1 && o.un === undefined) { sv.un = Math.min(3, o.world||0); sv.st = 1; } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };
const EGG = 25, link = () => { K.bind(sv.math); X.fr = sv.fr; X.hair = sv.hair; }; link(); A.set(sv.se, sv.bgm);
const day = (o = 0) => sv.days[K.today(o)] || { n: 0, ok: 0, ms: 0, best: {} };
const dayW = () => { const k = K.today(); if (!sv.days[k]) { sv.days[k] = { n: 0, ok: 0, ms: 0, best: {} }; const l = Object.keys(sv.days).sort(); while (l.length > 60) delete sv.days[l.shift()]; } return sv.days[k]; };
const lvInfo = xp => { let l = 1, n = 90; while (xp >= n && l < 99) { xp -= n; l++; n = 60+l*30; } return { l, x: xp, n }; };
const stage = () => X.stageOf(lvInfo(sv.xp).l), item = id => X.ITEMS.find(i => i.id === id);
function roll(b = 0) { const w = { N: 50-b*18, R: 32, SR: 13+b*9, SSR: 5+b*5 }; let r = Math.random()*Object.values(w).reduce((a, c) => a+c), k = 'N'; for (k in w) if ((r -= w[k]) <= 0) break;
  let l = X.ITEMS.filter(i => i.r === k), nw = l.filter(i => !sv.items.includes(i.id)); if (!nw.length && Math.random() < .3) nw = X.ITEMS.filter(i => !sv.items.includes(i.id)); const it = K.pick(nw.length ? nw : l), dup = sv.items.includes(it.id);
  if (dup) sv.xp += 30; else sv.items.push(it.id); save(); return { ...it, dup }; }
const lootTag = i => `<span style="color:${X.RAR[i.r].c}">${i.n}（${i.dup ? '2こ目 → 経験値30' : X.RAR[i.r].n}）</span>`;

// ---------- 画面きりかえ ----------
let scr = 'home', G = null, T = 0, dockEl = $('hd');
const SCR = { map: 'map', hat: 'hat', mis: 'mis', sto: 'sto', fin: 'fin', home: 'home', play: 'play', res: 'res', col: 'col', rec: 'rec', set: 'set' };
function show(s) { scr = s; for (const k in SCR) $(SCR[k]).hidden = k !== s; $('pau').hidden = true; dockEl = s === 'home' ? $('hd') : s === 'play' ? $('kd') : $(SCR[s]); dockEl.scrollTop = 0; camSnap = true; if (s !== 'res') { says.length = 0; E.post.fev = 0; } if (s === 'home') home(); }
function free() { const w = innerWidth, h = innerHeight, r = dockEl.getBoundingClientRect(); const top = scr === 'home' ? 44 : scr === 'play' ? 62 : 0; return r.left > 40 && r.top < 40 ? { x: 0, y: top*.6, w: r.left, h: h-top*.6 } : { x: 0, y: top, w, h: Math.max(120, r.top-top-(scr === 'home' ? 34 : 0)) }; }

function home() {
  A.song('home'); const i = lvInfo(sv.xp), t = day(), y = day(1);
  $('wn').textContent = `Lv.${i.l} ${X.STAGES[X.stageOf(i.l)][1]}`; $('wx').textContent = `あと${i.n-i.x}`; $('wb').style.width = i.x/i.n*100+'%';
  $('day').textContent = t.n ? `今日 ${t.ok}問せいかい${y.ok ? `（きのう ${y.ok}問${t.ok > y.ok ? '、もうこえた！' : ''}）` : ''}` : y.ok ? `きのうは${y.ok}問せいかい。今日はこえられる？` : '1日5分、すきなゲームからはじめよう';
  const eg = $('eg'), left = EGG-sv.egg; eg.textContent = left > 0 ? `たまご あと${left}問` : 'たまごが生まれる！'; eg.className = 'pill'+(left > 0 ? '' : ' hot'); $('mi').textContent = `ミッション ${misDone()}/3`;
  [...$('gr').children].forEach((b, k) => b.setAttribute('aria-pressed', k+1 === sv.grade)); $('bpr').setAttribute('aria-pressed', sv.prac);
}
$('modes').innerHTML = Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" style="background:${m.c}"><svg viewBox="0 0 32 32" aria-hidden="true">${m.i}</svg><span>${m.n}<small>${m.s}</small></span></button>`).join('');
$('gr').innerHTML = ['1年','2年','3年','4年','5年','6年','天才'].map(n => `<button>${n}</button>`).join('');
$('modes').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m === 'battle') { A.start(); A.play('key'); show('map'); map(); } else play(b.dataset.m); };
$('gr').onclick = e => { const k = [...$('gr').children].indexOf(e.target); if (k < 0) return; sv.grade = k+1; sv.math.rate = k+1.1; sv.fl = 1+Math.round(k*2.5); save(); A.start(); A.play('key'); home(); };
$('bpr').onclick = () => { sv.prac = !sv.prac; save(); A.start(); A.play('key'); home(); if (sv.prac) toast('時間せいげんなしで あそべます'); };
$('bwk').onclick = () => { if (!K.weakSkills().length && !sv.math.wrong.length) return toast('にがてはまだ ありません'); play('battle', true); };
$('bco').onclick = () => { A.start(); A.play('key'); show('col'); col('pal'); }; $('bre').onclick = () => { A.start(); A.play('key'); show('rec'); rec(); }; $('bset').onclick = () => { A.start(); A.play('key'); show('set'); sets(); };
$('eg').onclick = () => { A.start(); A.play('key'); if (sv.egg >= EGG) hatch(); else toast(`あと${EGG-sv.egg}問せいかいで 生まれるよ`); }; $('mi').onclick = () => { A.start(); A.play('key'); show('mis'); missions(); };
// ---------- 冒険マップ・ミッション・たまご・物語 ----------
function map() {
  $('map').innerHTML = `<h2>ぼうけんマップ</h2><div id="wl">${X.WORLDS.map((w, i) => { const l = X.SPEC.filter(s => s.w === i), n = l.filter(s => sv.fr[s.id]).length, ok = i <= sv.un; return `<button data-w="${i}" ${ok ? '' : 'disabled'} aria-pressed="${sv.sel === i}"><span>${w.n}<small>${ok ? `ボス：${l.find(s => s.boss).n}` : `${X.WORLDS[i-1].n}のボスをたおすと 行けるよ`}</small></span><b>${ok ? `なかま ${n}/4` : 'まだ'}</b></button>`; }).join('')}</div><p style="font-size:14px">ノーミスで たおしたモンスターは、かならず なかまになる！</p><div class="two"><button data-b>もどる</button><button class="big" data-go>しゅっぱつ！</button></div>`;
  $('map').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { sv.sel = +b.dataset.w; save(); A.play('key'); map(); } else if ('go' in b.dataset) play('battle'); else { A.play('key'); show('home'); } };
}
const MIS = [['20問せいかいする', 20, d => d.ok], ['10コンボする', 10, d => d.mc||0], ['2つのゲームを さいごまで あそぶ', 2, d => (d.md||[]).length], ['バトルで 1回かつ', 1, d => d.wb||0], ['フラッシュ暗算で 4問せいかい', 4, d => d.fo||0], ['フィーバーを 1回だす', 1, d => d.fv||0]];
const misL = () => { const n = +K.today().replace(/-/g, '')%5; return [MIS[0], MIS[1+n], MIS[1+(n+2)%5]]; }, misDone = () => { const d = day(); return misL().filter(m => m[2](d) >= m[1]).length; };
const claim = () => { const d = dayW(), k = misDone(), n = k-(d.cl||0); if (n > 0) { d.cl = k; sv.egg += n*5; sv.xp += n*20; save(); } return Math.max(0, n); };
function missions() { const d = day(); $('mis').innerHTML = `<h2>今日のミッション</h2>${misL().map(([n, g, f]) => { const v = Math.min(g, f(d)); return `<div class="mi ${v >= g ? 'ok' : ''}"><span>${n}</span><b>${v >= g ? 'できた！' : `${v}/${g}`}</b><span class="pb"><i style="width:${v/g*100}%"></i></span></div>`; }).join('')}<p style="font-size:14px">1つできるごとに、たまごが5問ぶん早く生まれるよ。明日は新しいミッション！</p><button class="big" data-b>もどる</button>`; $('mis').onclick = e => { if (e.target.closest('[data-b]')) { A.play('key'); show('home'); } }; }
let egg = null;
function hatch() {
  egg = { n: 0, s: null, t: 0 }; show('hat'); const paint = () => { $('hat').innerHTML = egg.s ? `<h2>${egg.new ? `${egg.s.n}が生まれた！` : egg.sh ? `いろちがいの${egg.s.n}に へんしん！` : `${egg.s.n}と もっと なかよしに！`}</h2><p>${egg.s.d}</p>${egg.sh ? '<p><span class="new">めずらしい いろちがい</span></p>' : ''}<div class="two"><button data-b>もどる</button><button class="big" data-g>いっしょに行く</button></div>` : `<h2>${['たまごが ゆれている…','ヒビが はいった！','もうすこし！'][egg.n]}</h2><p>たまごを トントンしてみよう</p><button class="big" data-t>トントン</button>`; }; paint();
  egg.tap = () => { if (egg.s) return; egg.n++; egg.t = 1; A.play('hit'); E.burst(0, .8, 1, 14, { cs: [0xfff6e0,0xffe14a], v: 3, k: 4, g: 6, s: .2 }); if (egg.n >= 3) { const l = X.SPEC.filter(s => !s.boss), nw = l.filter(s => !sv.fr[s.id]), s = nw.length && Math.random() < .8 ? K.pick(nw) : K.pick(l), had = sv.fr[s.id]; egg.sh = Math.random() < .16 || (had && !had.sh && Math.random() < .4); egg.new = !had; sv.egg = Math.max(0, sv.egg-EGG); if (!had) sv.fr[s.id] = { x: 0, sh: egg.sh }; else { had.x += 15; if (egg.sh) had.sh = true; } egg.s = s; save(); A.play('open'); E.burst(0, 1, .6, 80, { cs: [0xffe14a,0xff6a8a,0x7ae8ff,0xffffff], v: 6, k: 1, s: .55, up: 2, g: 4, l: 1.2 }); say('eg', 0, 2.35, .5, s.pal, 3); } paint(); };
  $('hat').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('t' in b.dataset) return egg.tap(); if ('g' in b.dataset) sv.eq.pet = 'm:'+egg.s.id; save(); A.play('key'); egg = null; show('home'); };
}
function ending() { show('fin'); A.song('end'); $('fin').innerHTML = `<h2>数字が もどってきた！</h2><p style="font-size:17px">ゼロ大王は、ほんとうは 友だちが ほしかっただけ。<br>「0がないと、10も100も つくれないよ」<br>きみの ことばで、ゼロ大王も なかまになった。</p><button class="big" data-n>けっかを 見る</button>`; $('fin').onclick = e => { if (e.target.closest('[data-n]')) { A.play('key'); A.song(null); show('res'); } }; }
let stp = 0;
function story() { stp = 0; const P = [['たいへんだ！','数の国の数字を、ゼロ大王が ぜんぶ ぬすんでいった！'],['きみの出番だ','暗算で モンスターとたたかって、なかまにしよう。4つの世界のさきで ゼロ大王がまっている。'],['ふしぎなたまご','正解するたびに たまごが あたたまる。何が生まれるかは おたのしみ！']]; show('sto'); const paint = () => { $('sto').innerHTML = `<h2>${P[stp][0]}</h2><p style="font-size:18px;min-height:4.4em">${P[stp][1]}</p><div class="two"><button data-s>とばす</button><button class="big" data-n>${stp === 2 ? 'ぼうけんへ' : 'つぎへ'}</button></div>`; }; paint();
  $('sto').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.start(); A.play('key'); if ('s' in b.dataset || ++stp > 2) { sv.st = 1; save(); show('home'); } else { camSnap = true; paint(); } }; }
const toast = s => { const t = $('day'); t.textContent = s; clearTimeout(toast.t); toast.t = setTimeout(() => scr === 'home' && home(), 2600); };

let colK = 'pal', colS = null;
function col(kind) {
  colK = kind; const own = sv.items, T6 = { pal: 'なかま', ...KINDS, hair: 'かみ' }; let body;
  if (kind === 'pal') { colS = X.sp(colS || (sv.eq.pet[1] === ':' ? sv.eq.pet.slice(2) : Object.keys(sv.fr)[0])) ? (colS || (sv.eq.pet[1] === ':' ? sv.eq.pet.slice(2) : Object.keys(sv.fr)[0])) : null; const s = colS && X.sp(colS), f = s && sv.fr[colS], st = s && X.palStage(colS);
    body = `${s ? `<p class="dex"><b>${s.n}</b>${f.sh ? '（いろちがい）' : ''} ${['','ほし1つ','王かんつき'][st]}<br>${s.d}<br>${st < 2 ? `いっしょに あと${(st ? 100 : 30)-f.x}問せいかいで 進化` : 'さいごまで 進化した！'}</p>` : '<p>バトルで たおすか、たまごから生まれると なかまになるよ</p>'}<div id="its" class="t3">${X.SPEC.map(x => sv.fr[x.id] ? `<button data-p="${x.id}" aria-pressed="${sv.eq.pet === 'm:'+x.id}">${x.n}</button>` : `<button disabled>？？？<small>${X.WORLDS[x.w].n.slice(-2)}</small></button>`).join('')}</div>`; }
  else if (kind === 'hair') body = `<div id="its" class="t3">${X.HSTY.map((n, i) => `<button data-hs="${i}" aria-pressed="${sv.hair.s === i}">${n}</button>`).join('')}${X.HAIR.map(([n, c], i) => `<button data-hc="${i}" aria-pressed="${sv.hair.c === i}"><i style="display:inline-block;width:18px;height:18px;border-radius:9px;border:2px solid var(--ink);vertical-align:-4px;background:#${c.toString(16).padStart(6, '0')}"></i> ${n}</button>`).join('')}</div>`;
  else body = `<div id="its">${X.ITEMS.filter(i => i.k === kind).map(i => { const h = own.includes(i.id); return `<button data-i="${i.id}" ${h ? '' : 'disabled'} aria-pressed="${sv.eq[kind] === i.id}">${h ? i.n : '？？？'}<small style="color:${X.RAR[i.r].c}">${X.RAR[i.r].n}</small></button>`; }).join('')}</div><p style="font-size:14px">トレジャーとボスたいじで手に入るよ</p>`;
  $('col').innerHTML = `<h2>${kind === 'pal' ? `なかま図鑑 ${Object.keys(sv.fr).length}/${X.SPEC.length}` : `コレクション ${own.length}/${X.ITEMS.length}`}</h2><div class="tab">${Object.entries(T6).map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div>${body}<button class="big" style="margin-top:10px" data-b>もどる</button>`;
  $('col').onclick = e => { const b = e.target.closest('button'), d = b && b.dataset; if (!b) return; A.play('key'); if (d.k) return col(d.k); if ('b' in d) return show('home'); if (d.i) sv.eq[kind] = d.i; if (d.p) { sv.eq.pet = 'm:'+d.p; colS = d.p; says.length = 0; say('co', 0, 2.5, .5, X.sp(d.p).pal, 1.8); } if (d.hs) sv.hair.s = +d.hs; if (d.hc) sv.hair.c = +d.hc; save(); col(kind); E.burst(0, 1.2, 0, 24, { k: 1, cs: [0xffe14a,0xffffff,0x46e8ff], v: 3, s: .4 }); };
}
function rec() {
  const m = sv.math, all = Object.values(sv.days).reduce((a, d) => ({ n: a.n+d.n, ok: a.ok+d.ok, ms: a.ms+d.ms }), { n: 0, ok: 0, ms: 0 }), wk = K.weakSkills(), ds = [6,5,4,3,2,1,0].map(o => ({ o, d: day(o) })), mx = Math.max(10, ...ds.map(x => x.d.ok));
  const rows = Object.values(K.S).filter(s => m.skills[s.id]).map(s => { const k = m.skills[s.id], p = Math.round(k.ok/k.n*100); return `<div class="sk ${wk.includes(s) ? 'wk' : ''}"><span>${s.n}${wk.includes(s) ? '（にがて）' : ''}</span><span class="pb"><i style="width:${p}%"></i></span><span>${p}％ ${k.ms ? (k.ms/1000).toFixed(1)+'秒' : ''}</span></div>`; }).join('');
  $('rec').innerHTML = `<h2>きろく</h2><div id="res" style="display:contents"><div class="st"><div>正答率<b>${all.n ? Math.round(all.ok/all.n*100)+'％' : 'まだ'}</b></div><div>平均時間<b>${all.ok ? (all.ms/all.ok/1000).toFixed(1)+'秒' : 'まだ'}</b></div><div>にがて克服<b>${m.cleared}問</b></div></div></div><p>この1週間の正解数</p><div id="wk">${ds.map(({ o, d }) => `<div>${d.ok || ''}<i style="height:${d.ok/mx*68}%"></i>${o ? o === 1 ? 'きのう' : o+'日前' : '今日'}</div>`).join('')}</div>${rows || '<p>あそぶと、計算の種類ごとの記録がここに出ます。</p>'}${m.wrong.length ? `<p style="font-size:15px">あとで もう一度出す問題：${m.wrong.length}問</p>` : ''}<p style="font-size:15px">自己ベスト：${Object.keys(MODES).filter(k => sv.best[k]).map(k => `${MODES[k].n} ${sv.best[k].toLocaleString()}`).join('、') || 'まだありません'}</p><button class="big" data-b>もどる</button>`;
  $('rec').onclick = e => { if (e.target.closest('[data-b]')) { A.play('key'); show('home'); } };
}
function sets() {
  const O = [['auto','むずかしさ自動調整','実力にあわせて学年をこえて変化'],['aok','正しい答えで自動けってい','合っていれば「決定」をおさなくてOK'],['lite','かるい表示','動きが カクカクするときに オン'],['se','こうか音',''],['bgm','音楽',''],['voice','数字のよみあげ','フラッシュ暗算で声が出ます（音声暗算）']];
  $('set').innerHTML = `<h2>せってい</h2>${O.map(([k, n, s]) => `<button class="op" role="switch" data-o="${k}" aria-checked="${!!sv[k]}"><span>${n}${s ? `<small>${s}</small>` : ''}</span><b>${sv[k] ? 'オン' : 'オフ'}</b></button>`).join('')}<div class="two"><button data-x>記録を消す</button><button class="big" data-b>もどる</button></div>`;
  $('set').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.play('key'); if (b.dataset.o) { sv[b.dataset.o] = !sv[b.dataset.o]; A.set(sv.se, sv.bgm); save(); sets(); } else if ('b' in b.dataset) show('home'); else if ('x' in b.dataset) { if (b.dataset.x) { sv = blank(); link(); save(); story(); } else { b.dataset.x = 1; b.textContent = '本当に消す？'; b.style.background = 'var(--re)'; b.style.color = '#fff'; } } };
}

// ---------- ラベル（3D上の文字） ----------
const labs = new Map(), floats = [];
function lab(id, x, y, z, html, cls, fn, sc = 1) { let l = labs.get(id); if (!l) { const e = document.createElement(fn ? 'button' : 'div'); e.className = cls; e.innerHTML = html; if (fn) { e.tabIndex = -1; e.addEventListener('pointerdown', ev => { ev.preventDefault(); l.fn(); }); } $('lab').append(e); l = { e, h: html, c: cls }; labs.set(id, l); }
  if (l.h !== html) l.e.innerHTML = l.h = html; if (l.c !== cls) l.e.className = l.c = cls; l.fn = fn; l.on = true; const p = E.project(x, y, z); l.e.style.display = p.w > .3 ? '' : 'none'; l.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`; }
const says = [], say = (id, x, y, z, h, l = 2) => { const o = says.find(q => q.id === id); if (o) says.splice(says.indexOf(o), 1); says.push({ id, x, y, z, h, l, t: 0 }); };
const pop = (x, y, z, h, c = 'dmg') => floats.push({ x, y, z, h, c, t: 0, id: 'f'+Math.random() });
function banner(s, c = '#ffd21f') { const b = $('ban'), r = free(); b.textContent = s; b.style.color = c; b.style.top = r.y+r.h*.34+'px'; b.style.right = innerWidth-r.w+'px'; b.style.fontSize = Math.min(50, r.w*.88/s.length)+'px'; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); clearTimeout(banner.t); banner.t = setTimeout(() => b.textContent = '', 1150); }

// ---------- 出題と採点 ----------
const later = (s, fn) => G.tm.push([G.t+s, fn]);
function play(mode, weak = false) {
  A.start(); A.play('key'); sv.math.count++;
  G = { mode, weak, prac: sv.prac || weak, t: 0, tm: [], score: 0, combo: 0, max: 0, ok: 0, n: 0, ms: 0, hp: 5, miss: [], loot: [], pals: [], fev: 0, slow: 0, cine: 0, lv0: lvInfo(sv.xp).l, st0: stage(), xp0: sv.xp, active: false, p: null, inp: '', won: 0, hold: true };
  labs.forEach(l => l.e.remove()); labs.clear(); says.length = floats.length = 0; E.parts.length = 0;
  $('exb').hidden = true; $('foe').hidden = true; $('hp').hidden = true; $('fl').textContent = ''; $('ban').textContent = ''; $('ag').hidden = true;
  $('play').classList.remove('ci'); G.M = GAME[mode](); show('play'); blankAsk(MODES[mode].n+(G.prac ? '・練習' : '')); hud(); A.song({ battle: 'battle', race: 'race', ninja: 'ninja', chest: 'cave', flash: 'zen' }[mode]);
  const cd = $('cd'); [['3',.2],['2',.75],['1',1.3],['スタート',1.85]].forEach(([s, t], i) => later(t, () => { const r = free(); cd.style.cssText = `left:0;width:${r.w}px;top:${r.y+r.h*.3}px;font-size:${i === 3 ? 56 : 110}px`; cd.textContent = s; A.play(i === 3 ? 'go' : 'cd'); }));
  later(2.4, () => { cd.textContent = ''; G.hold = false; G.M.next(); });
}
const HEART = c => `<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.300 12 6c1-1.700 3-3 5.200-3C19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z" fill="${c}" stroke="#1b1740" stroke-width="2"/></svg>`;
function hud() { $('sco').textContent = G.score.toLocaleString(); $('com').textContent = G.combo; $('c2l').textContent = G.fev ? 'FEVER' : 'コンボ'; $('c2l').parentNode.classList.toggle('fv', !!G.fev); A.fast(G.fev ? 1.18 : 1); if (!$('hp').hidden) $('hp').innerHTML = [0,1,2,3,4].map(i => HEART(i < G.hp ? '#ff3d5a' : '#d4d4e6')).join(''); }
const ex = (l, v) => { $('exb').hidden = false; $('exl').textContent = l; $('ex').textContent = v; };
const pad = [['7'],['8'],['9'],['消す','s'],['4'],['5'],['6'],['.','s'],['1'],['2'],['3'],['/','s'],['0','w'],['決定','w e']];
$('pad').innerHTML = pad.map(([k, c = '']) => `<button class="${c}" data-k="${k}" ${k === '/' ? 'aria-label="分数の線"' : k === '.' ? 'aria-label="小数点"' : ''}>${k === '/' ? '／' : k === '.' ? '小数点' : k}</button>`).join('');
const pb = k => $('pad').querySelector(`[data-k="${k}"]`);
function blankAsk(s) { $('ask').hidden = false; $('fix').hidden = true; $('kl').textContent = s; $('kr').textContent = ''; $('q').innerHTML = 'よーい…'; $('q').className = ''; $('num').hidden = false; $('cho').hidden = true; $('in').textContent = ''; }
const opt = () => ({ auto: sv.auto, grade: sv.grade, weak: G.weak });
function ask(p, ch) {
  G.p = p; G.qt = 0; G.inp = ''; G.active = true; G.ch = ch || null; $('in').classList.remove('no'); $('ask').hidden = false; $('fix').hidden = true; $('ag').hidden = true;
  $('kl').textContent = p.flash ? 'フラッシュ暗算' : p.rev ? '答えから式をさがせ' : K.S[p.s].n; $('kr').textContent = p.f === 'frac' && !ch ? '分子 ／ 分母 の順に入力' : p.re ? 'リベンジ問題！' : G.prac ? '時間せいげんなし' : '';
  const t = p.show || (p.q.includes('□') || /で|何/.test(p.q) ? p.q : p.q+'＝'); $('q').innerHTML = K.html(t); $('q').className = t.length > 12 && !t.includes('{') ? 'lo' : '';
  $('num').hidden = !!ch; $('cho').hidden = !ch; $('sg').style.visibility = G.prac ? 'hidden' : '';
  if (ch) { $('cho').className = ch.length === 3 ? 't' : ''; $('cho').innerHTML = ch.map((c, i) => `<button data-i="${i}">${K.html(c.t)}</button>`).join(''); }
  else { pb('.').disabled = p.f !== 'dec' && !(p.q && p.q.includes('.')); pb('/').disabled = p.f !== 'frac' && !(p.q && p.q.includes('{')); showIn(); }
}
const showIn = () => { const v = G.inp; $('in').innerHTML = v.includes('/') ? K.html(/^\d+\/\d+$/.test(v) ? `{${v}}` : v.replace('/', ' ／ ')) : v || '<span style="opacity:.35">？</span>'; };
function key(k) {
  if (!G || scr !== 'play' || G.pause) return; if (!$('fix').hidden) { if (k === '決定') $('fg').click(); return; } if (!G.active || G.ch) return;
  if (k === '消す') { G.inp = G.inp.slice(0, -1); A.play('del'); showIn(); return; }
  if (k === '決定') { if (!G.inp) return; const v = K.parse(G.inp); if (v) answer(K.same(v, G.p.a)); return; }
  if (pb(k).disabled || G.inp.length >= 8 || ((k === '.' || k === '/') && /[./]/.test(G.inp)) || (k === '/' && !G.inp)) return;
  G.inp += k; A.play('key'); showIn(); if (sv.aok && K.same(K.parse(G.inp), G.p.a)) answer(true);
}
const press = (box, fn) => { box.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; e.preventDefault(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); fn(b); }); box.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b && !b.disabled) fn(b); } }); };
press($('pad'), b => key(b.dataset.k)); press($('cho'), b => choose(+b.dataset.i));
const choose = i => { if (G && G.active && G.ch && !G.pause && G.ch[i]) { G.pick = i; answer(G.ch[i].ok); } };
addEventListener('keydown', e => { if (scr !== 'play' || e.metaKey || e.ctrlKey) return; const k = e.key; if (k === 'Escape') { G.pause ? resume() : pause(); return; } if (G.ch && G.active && /^[1-4]$/.test(k)) return choose(k-1); const m = /^[0-9./]$/.test(k) ? k : k === 'Backspace' ? '消す' : k === 'Enter' ? '決定' : null; if (m && !(k === 'Enter' && document.activeElement.closest?.('#fix,#pau'))) { e.preventDefault(); key(m); } });
function answer(ok) {
  const p = G.p, par = p.flash ? 6 : K.S[p.s].par; G.active = false; const ms = Math.min(G.qt, 90)*1000, d = dayW(); G.n++; d.n++;
  const won = p.flash ? false : K.record(p, ok, ms);
  if (ok) {
    G.ok++; G.combo++; G.max = Math.max(G.max, G.combo); G.ms += ms; d.ok++; d.ms += ms;
    const sp = G.prac ? 1 : 1+.6*clamp((par*1.5-G.qt)/(par*1.2), 0, 1); G.score += (G.fev ? 2 : 1)*Math.round(100*sp*(1+Math.min(G.combo, 20)*.05)/5)*5; sv.xp += 10+Math.min(G.combo, 10); sv.egg++; d.mc = Math.max(d.mc||0, G.combo); if (p.flash) d.fo = (d.fo||0)+1; if (G.fev) G.fev--;
    if (G.combo%10 === 0) { G.fev = 5; d.fv = (d.fv||0)+1; later(1, () => { banner('フィーバー！ 点数2ばい', '#ffd21f'); A.play('up'); }); }
    const bd = buddy(); if (bd) { const a = X.palStage(bd); sv.fr[bd].x++; if (X.palStage(bd) > a) { G.pe = bd; later(1.2, () => { banner(`${X.sp(bd).n}が しんか！`, '#8dffb8'); A.play('up'); }); } }
    A.play('ok', Math.min(12, G.combo)); if (p.re) G.won++; if (won) banner('にがて克服！', '#8dffb8');
    $('in').innerHTML = K.html(K.ansStr(p)); G.M.good({ sp, c: G.combo, fast: sp > 1.35 });
  } else {
    G.combo = Math.floor(G.combo/2); G.fev = 0; A.play('no'); $('in').classList.remove('no'); void $('in').offsetWidth; $('in').classList.add('no'); if (G.miss.length < 8) G.miss.push(p); G.M.bad();
    later(.45, () => { $('ask').hidden = true; $('fix').hidden = false; $('fa').innerHTML = K.html(K.full(p)); $('fp').innerHTML = K.html(p.tip); });
  }
  hud(); save();
}
$('fg').onclick = () => { if (!G || $('fix').hidden) return; A.play('key'); $('fix').hidden = true; $('ask').hidden = false; blankAsk(''); $('q').innerHTML = ''; if (G.hp <= 0) end(false); else G.M.next(); };
const cine = (s, sub, l) => { G.cine = l; $('tc').innerHTML = `<small>${sub}</small>${s}`; $('play').classList.add('ci'); later(l, () => { $('play').classList.remove('ci'); camSnap = true; }); };
const buddy = () => sv.eq.pet[1] === ':' ? sv.eq.pet.slice(2) : null;
const hurt = () => { if (G.prac || $('hp').hidden) return; G.hp--; A.play('hurt'); hud(); };
const pause = () => { if (scr !== 'play' || G.over || G.pause) return; G.pause = true; $('pau').hidden = false; $('kd').hidden = true; $('lab').hidden = true; };
const resume = () => { G.pause = false; $('pau').hidden = true; $('kd').hidden = false; $('lab').hidden = false; };
$('bpa').onclick = pause; $('pc').onclick = () => { A.play('key'); resume(); }; $('pq').onclick = () => { resume(); A.play('key'); G.n ? end(false, true) : show('home'); };
document.addEventListener('visibilitychange', () => { if (document.hidden && scr === 'play') pause(); });
function end(win, quit) {
  if (G.over) return; G.over = true; G.active = false; G.win = win; if (win) sv.xp += 40; A.fast(1); const m = G.mode, d = dayW(), pb0 = sv.best[m]||0, y = day(1).best[m], nb = !G.prac && G.score > pb0; if (!G.prac) { sv.best[m] = Math.max(pb0, G.score); d.best[m] = Math.max(d.best[m]||0, G.score); } if (!quit) { d.md ||= []; if (!d.md.includes(m)) d.md.push(m); if (win && m === 'battle') d.wb = (d.wb||0)+1; } d.pt = (d.pt||0)+G.t; const mc = claim(), rest = d.pt-(d.rs||0) > 1200; if (rest) d.rs = d.pt; save();
  A.song(null); A.play(win ? 'win' : 'lose'); const l = lvInfo(sv.xp), s = stage(), acc = G.n ? Math.round(G.ok/G.n*100) : 0; G.evo = s > G.st0;
  $('res').innerHTML = `<h2>${win ? G.M.title || 'クリア！' : quit ? 'おつかれさま！' : 'よくがんばった！'} ${nb && pb0 ? '<span class="new">自己ベスト</span>' : ''}</h2><div class="sc d">${G.score.toLocaleString()}</div><p class="cmp">${G.prac ? '練習はベスト記録に入りません' : y ? (G.score > y ? `きのうの自分に${(G.score-y).toLocaleString()}点勝った！` : `きのうの自分まであと${(y-G.score).toLocaleString()}点`) : pb0 ? `自己ベスト ${Math.max(pb0, G.score).toLocaleString()}` : 'はじめての記録！'}</p><div class="st"><div>正答率<b>${acc}％</b></div><div>平均時間<b>${G.ok ? (G.ms/G.ok/1000).toFixed(1)+'秒' : 'なし'}</b></div><div>最大コンボ<b>${G.max}</b></div></div><p>${G.evo ? `<span class="new">進化</span> ${X.STAGES[s][1]}になった！` : l.l > G.lv0 ? `レベルアップ！ Lv.${G.lv0} → Lv.${l.l}` : `経験値 +${sv.xp-G.xp0}（次のレベルまで${l.n-l.x}）`}</p>${G.pals.length ? `<p><span class="new">なかま</span> ${G.pals.map(i => X.sp(i).n).join('、')}</p>` : ''}${mc ? `<p><span class="new">ミッション</span> ${mc}つ できた！</p>` : ''}<p>${sv.egg >= EGG ? '<b style="color:#c81e3c">たまごが 生まれそう！ ホームで見てみよう</b>' : `たまごが生まれるまで あと${EGG-sv.egg}問`}</p>${rest ? '<p style="background:#d8f6e4;border-radius:13px;padding:8px 12px">たくさん がんばったね。遠くを見て、目を休ませよう。</p>' : ''}${G.loot.length ? `<div class="loot">${G.loot.map(lootTag).join('')}</div>` : ''}${G.miss.length ? `<p style="font-size:15px">まちがえた問題は、またあとで出てくるよ</p>${G.miss.slice(0, 5).map(p => `<div class="mis">${K.html(K.full(p))}</div>`).join('')}` : acc === 100 && G.n ? '<p>ぜんぶ正解！ すごい！</p>' : ''}<div class="two"><button data-h>ホームへ</button><button class="big" data-r>もう一回</button></div>`;
  if (G.evo || l.l > G.lv0) setTimeout(() => A.play('up'), 900);
  $('res').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('r' in b.dataset) play(G.mode, G.weak); else { A.play('key'); show('home'); } }; show('res'); if (G.M.fin && win) ending(); labs.forEach(l => l.e.remove()); labs.clear(); says.length = floats.length = 0;
}

// ---------- カメラ ----------
let camSnap = true; const cam = E.cam;
function view(e, t, fov, dt, sp = 5, minA = .85) { const k = camSnap ? 1 : 1-Math.exp(-sp*dt); camSnap = false; for (let i = 0; i < 3; i++) { cam.e[i] = mix(cam.e[i], e[i], k); cam.t[i] = mix(cam.t[i], t[i], k); } cam.fov = mix(cam.fov, fov, k); cam.minA = minA; }
const me = (o = {}) => X.hero({ t: T, stage: stage(), w: sv.eq.weapon, c: sv.eq.suit, ...o });
const at = (x, y, z, r, fn, s = 1) => { E.push(); E.tr(x, y, z); E.ry(r); E.sc(s); fn(); E.pop(); };
const trail = (x, y, z, c, s = .5, l = .35) => E.spawn({ x, y, z, c, s, l, vx: (Math.random()-.5), vy: (Math.random()-.5), vz: (Math.random()-.5) });

// ---------- 5つのモード ----------
const GAME = {
  battle() {
    const wi = sv.sel, W = X.WORLDS[wi], power = 1+(lvInfo(sv.xp).l-1)*.015+{ N: 0, R: .05, SR: .1, SSR: .16 }[item(sv.eq.weapon).r], grow = 1+Math.min(sv.world, 12)*.06;
    const SP = X.SPEC.filter(x => x.w === wi && !x.boss), BO = X.SPEC.find(x => x.w === wi && x.boss), mid = K.pick(SP), L = [[SP[0]],[SP[1]],[SP[2]],[mid,1],[SP[1]],[SP[0]],[SP[2]],[BO,2]].slice(0, G.weak ? 4 : 8);
    let i = -1, e = null, fsy = 0, atk = 0, mat = 0, th = 0, lim = 20, fx = null; $('foe').hidden = false; $('hp').hidden = false; $('ftw').hidden = G.prac;
    const spawn = () => { i++; const [sp, boss] = L[i], h = Math.round([100,200,320][boss||0]*grow); e = { sp, n: (boss === 1 ? 'でっかい ' : '')+sp.n, m: sp.id, k: sp.k, boss, hp: h, max: h, in: 0, hurt: 0, die: 0, y: boss ? 1.9 : 1, clean: true }; th = 0; if (boss === 2) { A.song('boss'); blankAsk('大ボス とうじょう'); cine(sp.n, X.WORLDS[wi].n+'のボス', 2.7); camSnap = true; later(.95, () => { A.play('roar'); mat = 1; if (!calm) cam.shake = .5; for (let j = 0; j < 3; j++) E.spawn({ x: .25, y: 2.4, z: -2, s: .5, s2: 7+j*3, l: .7+j*.2, k: 2, c: 0xffffff }); E.burst(.25, .3, -2.3, 50, { cs: [0xffffff,0xd8c8b0], v: 6, s: .9, drag: 2, l: 1 }); }); } else if (boss) { banner('でっかいのが きた！', '#ff7a8c'); A.play('big'); } if (i) later(boss === 2 ? 3 : boss ? 1.15 : .35, () => foeSay(sp.say)); else later(2.5, () => foeSay(sp.say)); ex('たおした', `${i}/${L.length}`); bars(); };
    const foeSay = h => say('foe', e.boss === 2 ? .2 : .3, e.boss ? 3.1 : 2.2, -1.9, h, 2.1); let bud = 0, fan = 0;
    const bars = () => { $('fn').textContent = e.n+(e.boss ? '（ボス）' : sv.fr[e.sp.id] ? '（ともだち）' : ''); $('fh').textContent = `HP ${Math.max(0, e.hp)}/${e.max}`; $('fb').style.width = clamp(e.hp/e.max, 0, 1)*100+'%'; }; spawn(); $('ban').textContent = '';
    const q = () => { const rv = i >= 1 && Math.random() < .14 && !G.weak ? K.reverse(opt(), 4) : null, p = rv || K.next(opt()); lim = K.S[p.s].par*3+5; ask(p, rv && rv.ch); if (e.rage) lim *= .8; if (e.boss === 2 && !G.weak && e.hp <= e.max*.3) { if (!e.fin) { banner('とどめの一問！', '#ffd21f'); A.play('up'); } e.fin = 1; $('kr').textContent = 'とどめの一問！'; } };
    const cheer = () => Object.keys(sv.fr);
    const foeHit = () => { mat = 1; e.clean = false; later(.32, () => { E.burst(0, 1, 2.2, 16, { cs: [0xff4a5a,0xffffff], v: 4, k: 1, s: .4 }); if (!calm) cam.shake = .25; hurt(); if (!G.prac) pop(.3, 2.2, 2.4, '−1', 'dmg h'); }); };
    return { title: '勝利！', next: q,
      good({ sp, c }) {
        const tech = c%10 === 0 ? 3 : c%5 === 0 ? 2 : c%5 === 3 ? 1 : 0, dmg = Math.round(34*power*sp*(1+Math.min(c, 12)*.03)*[1,1.5,2,3][tech]); atk = .001; th = 0; fx = { k: tech, t: 0 }; const bd = buddy(), bx = bd && c%2 === 0 ? Math.round((10+X.palStage(bd)*8)*power) : 0; if (bx) later(.18, () => { bud = .001; });
        if (tech) banner(['','いなずま斬り！','炎竜波！','メテオKING！'][tech], ['','#7ae8ff','#ff9a3a','#ffd21f'][tech]); const T1 = e.fin ? 2.1 : tech === 3 ? 1.2 : tech === 2 ? .95 : tech ? .5 : .32, tgt = e; fan = 1; if (e.fin) { fx = { k: 4, t: 0, l: [...new Set([...(bd ? [bd] : []), ...cheer()])].filter(x => x !== e.m).slice(0, 7) }; atk = 0; camSnap = true; banner(fx.l.length ? 'みんなで こうげき！' : 'ひっさつ キング斬り！', '#ff9ad0'); A.play('nitro'); fx.l.forEach((_, j) => later(.75+j*.17, () => { A.play('hit'); tgt.hurt = .5; if (!calm) cam.shake = .18; E.burst((j%3-1)*.6, 1.2+(j%2)*.8, -1.6, 22, { cs: [X.CAN[j], 0xffffff], v: 5, k: 1, s: .5 }); })); } else if (tech > 1) { fx.t = -.45; atk = 0; later(.45, () => { atk = .001; }); if (!calm) camSnap = true; A.play('nitro'); later(.45, () => { if (!calm) camSnap = true; }); }
        later(T1, () => { tgt.hp -= dmg+bx; if (tgt.fin) { tgt.hp = 0; camSnap = true; if (!calm) cam.shake = .9; } else if (tgt.boss === 2 && !G.weak) tgt.hp = Math.max(Math.round(tgt.max*.12), tgt.hp); if (tgt.boss === 2 && !tgt.rage && tgt.hp <= tgt.max*.55 && tgt.hp > 0) { tgt.rage = 1; later(.15, () => { A.play('roar'); mat = .7; banner('いかりモード！', '#ff5a4a'); foeSay('もう おこったぞー！'); if (!calm) cam.shake = .4; }); } tgt.hurt = 1; if (bx) { pop(1, tgt.y+.5, -1.2, bx, 'dmg g'); E.burst(.6, tgt.y, -1.6, 12, { cs: [0x8dffb8,0xffffff], v: 3, k: 1, s: .4 }); } bars(); A.play(tech > 1 ? 'big' : 'hit'); if (!calm) cam.shake = [.1,.25,.35,.7][tech]; pop((Math.random()-.5)*.8, tgt.y+1.1, -1.6, dmg); E.burst(0, tgt.y, -1.9, [16,26,40,70][tech], { cs: [[0xffffff,0xffe14a],[0x7ae8ff,0xffffff],[0xff7a1a,0xffe14a],[0xffe14a,0xff4a5a,0xffffff]][tech], v: 4+tech*2, k: tech === 1 ? 1 : 0, s: .4+tech*.14, drag: 1.5 }); E.spawn({ x: 0, y: tgt.y, z: -1.8, s: .4, s2: 3+tech*1.4, l: .4, k: 2, c: 0xffffff });
          if (tgt.hp <= 0) { tgt.die = .001; E.burst(0, tgt.y, -2.4, 40, { cs: [tgt.k, 0xffffff, 0xffe14a], v: 6, k: 4, s: .34, g: 6, up: 3, l: 1 }); if (tgt.boss > 1 && !calm) G.slow = 1.1; const jn = !sv.fr[tgt.sp.id] && (tgt.clean || Math.random() < .35); if (jn) { sv.fr[tgt.sp.id] = { x: 0 }; G.pals.push(tgt.sp.id); tgt.join = 1; later(.55, () => { A.play('open'); banner(`${tgt.sp.n}が なかまに！`, '#ff9ad0'); say('foe', .2, 1.9, -1, tgt.sp.pal, 1.4); E.burst(.2, 1, -1, 26, { cs: [0xff6a9a,0xffffff,0xffb0d0], v: 3, k: 4, s: .3, up: 1.5, g: 2 }); }); } if (tgt.boss) { const it = roll(1); G.loot.push(it); later(.5, () => { A.play('item'); pop(0, 2.4, -1, `${it.n} をゲット！`, 'dmg g'); }); } later(jn ? 2 : tgt.boss ? 1.5 : .75, () => { if (i+1 >= L.length) { if (!G.weak) { sv.world++; if (wi === 3) { G.M.title = '数の国に平和がもどった！'; G.M.fin = true; } else if (sv.un === wi) { sv.un++; G.M.title = `「${X.WORLDS[wi+1].n}」へ 行けるようになった！`; } } ex('たおした', `${L.length}/${L.length}`); later(.4, () => end(true)); } else { spawn(); later(e.boss === 2 ? 2.8 : .45, q); } }); } else q(); });
      },
      bad() { foeHit(); },
      step(dt) { if (G.active && !G.prac) { th += dt/lim; if (th >= 1) { th = 0; foeHit(); if (G.hp <= 1) { G.active = false; later(.9, () => end(false)); } } $('ft').style.width = clamp(th, 0, 1)*100+'%'; } },
      draw(dt) {
        const over = scr === 'res'; X.setEnv(W.env); X.field(wi, T, { arena: 4.6, clear: 5.4, back: 1 }); fan = Math.max(0, fan-dt*.9); { const PC = [0xf4ead0,0x7a4a50,0xd0e8ff,0xb0a0ff][wi], FC = [0xff4a6a,0xff8a1a,0x46c8ff,0xff6ad8][wi]; [-1.25,-.85,.85,1.25].forEach((a, j) => at(S(a)*5.5, 0, -C(a)*5.5, -a, () => { E.hex(0, .3, 0, 1.25, .6, 1.25, PC); E.hex(0, 1.7, 0, .78, 2.8, .78, PC); E.hex(0, 3.15, 0, 1.15, .36, 1.15, PC); E.gem(0, 3.95+S(T*2+j)*.12, 0, .55, .95, .55, FC, { e: .7, g: 1 }); E.box(0, 2, .44, .62, 1.5, .05, FC); E.sph(0, 2.15, .48, .34, .34, .05, 0xffffff, { o: 0 }); })); }
        Object.keys(sv.fr).filter(x => 'm:'+x !== sv.eq.pet && (!e || x !== e.m)).slice(0, 6).forEach((id, j) => { const s = j%2 ? 1 : -1, u = j>>1; if (!(fx && fx.k === 4)) at(s*(2.5+u*.95), Math.abs(S(T*(fan ? 9 : 3)+j))*(fan ? .5 : .07), -4.3+u*1.1, -s*.35, () => X.friend(id, T+j), .95); }); X.ambient(wi, dt); if (atk) { atk += dt*2.2; if (atk >= 1) atk = 0; } mat = Math.max(0, mat-dt*1.7); if (bud) { bud += dt*2.4; if (bud >= 1) bud = 0; } const bl = bud ? S(bud*PI) : 0; if (fx) { fx.t += dt; if (fx.t > (fx.k === 4 ? 2.4 : 1.2)) fx = null; }
        const big = e && e.boss; if (over) view([1.6, 2.1, 6.6], [0, 1.15, 2], .75, dt, 3); else if (G.cine && $('play').classList.contains('ci')) view([-1.5+S(T*.5)*.4, 1, 4.1], [.25, 2.05, -2.3], .92, dt, 1.4, .82); else if (fx && fx.k === 4 && fx.t < 2.1) view([3.7, 2.5, 4.9-fx.t*.5], [-.2, 1.45, -1.2], .86, dt, 3, .95); else if (fx && fx.t < 0 && !calm) view([-2.1, 1.1, -1.7], [-.72, 1.15, 1.75], .7, dt, 2.5, .8); else view([1.5+S(T*.4)*.15, big ? 3 : 2.7, 6.2+(big ? 1 : 0)-(G.slow > 0 ? 2.4 : 0)], [-.05, big ? 2.15 : 1.25, -.8], .78, dt, 4, .8);
        const lunge = atk ? S(Math.min(1, atk)*PI)*1.5 : 0; E.setFlash(0); const ci = $('play').classList.contains('ci'); if (!ci) at(-.75, 0, 1.75-lunge, over ? .35 : PI-.3, () => me({ atk: over ? 0 : atk, cheer: over && G.win }), .92); if (!ci && !(fx && fx.k === 4 && buddy())) at(over ? -2 : 1.45-bl*.6, bl*.9, over ? 1.9 : 2.3-bl*2.6, over ? .3 : PI+.4, () => X.pet(sv.eq.pet, T, { atk: bl }), .95); if (over && G.pals.length) G.pals.slice(0, 3).forEach((id, j) => at([.75,1.9,-1.1][j], Math.abs(S(T*5+j*2))*.22, [1.7,1,.6][j], -.2, () => X.friend(id, T)));
        if (over && G.win) return; if (e && e.join && e.die > .55) { e.die += dt*1.8; at(.2, Math.abs(S(T*7))*.35, -1, 0, () => X.friend(e.m, T, { s: 1.3 })); } else if (e) { e.in = Math.min(1, e.in+dt*2.4); e.hurt = Math.max(0, e.hurt-dt*3.5); if (e.die) e.die += dt*1.8; if (e.die < 1) { const k = ease(e.in)*(1-e.die), lg = S(clamp(mat, 0, 1)*PI)*2; E.setFlash(e.hurt > .5 ? .75 : e.die*.8); at(e.hurt*S(T*70)*.12+.25, (1-e.in)*4, -2.3+lg-e.hurt*.4, 0, () => { E.sc(Math.max(.01, k)); X.MON[e.m]({ t: T*(e.rage ? 1.7 : 1), k: e.rage && e.hp > 0 ? [0xff3a3a,0xff5a2a][Math.floor(T*6)%2] : e.k, atk: clamp(mat*1.5, 0, 1) }); }, e.boss === 2 ? .82 : e.boss ? 1.6 : 1.06); E.setFlash(0); } }
        if (e.rage && e.hp > 0 && Math.random() < dt*26) E.spawn({ x: .25+(Math.random()-.5)*2.4, y: .2+Math.random()*2.2, z: -2.4, vy: 2.4, c: [0xff4a1a,0xffb01a][Math.random()*2|0], s: .7, l: .7 }); if (fx && fx.t < 0) for (let j = 0; j < 2; j++) { const a = Math.random()*6.3; E.spawn({ x: -.75+S(a)*1.1, y: .1, z: 1.75+C(a)*1.1, vy: 4, c: fx.k === 3 ? 0xffd21f : 0xff7a1a, s: .55, l: .6 }); } if (fx && fx.k === 4) { fx.l.forEach((id, j) => { const q = clamp((fx.t-.25-j*.17)/.5, 0, 1), b = clamp((fx.t-.75-j*.17)/.45, 0, 1); at(mix(mix(-2.3+j*.45, (j%3-1)*.7, q), (j%3-1)*2.4, b), S(q*PI)*1.2+S(b*PI)*1.6, mix(mix(2.6+(j%2)*.5, -1.3, q), 1.1+(j%2)*.6, b), PI, () => { E.rx(-b*PI*2*(b < 1 ? 1 : 0)); X.friend(id, T, { atk: q > .6 && !b ? 1 : 0, s: 1.15 }); }); if (q > 0 && q < 1) trail(mix(-2.3+j*.45, (j%3-1)*.7, q), .5+S(q*PI)*1.2, mix(2.6, -1.3, q), X.CAN[j], .7); }); const z = clamp((fx.t-1.95)/.15, 0, 1); if (z > 0) for (let j = 0; j < 7; j++) trail((Math.random()-.5)*3, Math.random()*3, -1.6, X.CAN[j], 1.6, .5); } if (fx && fx.t >= 0) { const k = fx.t; if (fx.k === 0 && k < .34) { const q = k/.32; for (let j = 0; j < 3; j++) trail(mix(-.7, 0, q), 1.2, mix(1.6, -1.8, q), j ? 0xffe14a : 0xffffff, .6); at(mix(-.7, 0, q), 1.2, mix(1.5, -1.8, q), 0, () => { E.rz(T*20); E.tor(0, 0, 0, .8, .5, .8, 0xffe14a, { e: 1, o: 0 }); }); }
          if (fx.k === 1 && k > .35 && k < .8) for (let b = 0; b < 3; b++) { let x = (b-1)*.8, y = 7; for (let j = 0; j < 7; j++) { const nx = (b-1)*.5+(Math.random()-.5)*.9, ny = y-1; at((x+nx)/2, (y+ny)/2, -2, 0, () => { E.rz(Math.atan2(x-nx, 1)*-1); E.box(0, 0, 0, .13, 1.25, .13, j%2 ? 0xffffff : 0x7ae8ff, { e: 1, o: 0 }); }); x = nx; y = ny; } }
          if (fx.k === 2 && k < .7) { const q = Math.min(1, k/.5); for (let j = 0; j < 7; j++) { const a = T*18+j*.9; E.spawn({ x: mix(-.7, 0, q)+S(a)*.7*q, y: 1.2+C(a)*.7*q, z: mix(1.6, -2, q), c: [0xff5a1a,0xffc81a,0xffe88a][j%3], s: 1.1, l: .5, vy: .8 }); } }
          if (fx.k === 3 && k < .76) { const q = k/.75; at(mix(-6, 0, q), mix(10, 1.2, q), mix(-9, -2.2, q), 0, () => { E.rx(T*6); E.sph(0, 0, 0, 2.1, 2.1, 2.1, 0xff6a1a, { e: .8 }); E.sph(.4, .5, .5, 1.3, 1.3, 1.3, 0xffe14a, { e: 1, o: 0 }); }); for (let j = 0; j < 6; j++) trail(mix(-6, 0, q), mix(10, 1.2, q), mix(-9, -2.2, q), j%2 ? 0xff5a1a : 0xffe14a, 1.7, .5); } }
      } };
  },
  race() {
    const PS = Object.values(K.S).filter(x => x.g === (sv.auto ? Math.floor(sv.math.rate) : sv.grade)), LEN = Math.round(4.8*PS.reduce((a, x) => a+x.par, 0)/PS.length)*100, wi = [0,3,2,1][K.R(0,3)], W = X.WORLDS[wi]; let cj = 0, fly = 0, d = 0, v = 0, nit = 0, spin = 0, done = 0, x = -1.7, par = 6, place = 4; const R = [0,1,2].map(i => ({ d: 6+i*5, v: 0, b: 35+i*2.6, x: [1.7,-5,5][i], k: [0x2ad07a,0xff8a1a,0xb04af0][i], sp: X.SPEC.filter(s => s.w === wi && !s.boss)[i] })); const it = [0,1,2,3,4,5,6,7,8,9].map(i => [K.R(0,3), Math.random()*4, .9+Math.random()*.8, Math.random()*6]);
    const q = () => { const p = K.next(opt()); par = p ? K.S[p.s].par : 6; ask(p); };
    return { title: '', next() { if (!v) v = 24; if (!done) q(); },
      good({ sp, c }) { v = Math.min(66, v+13*sp); if (c%3 === 0) { nit = 2.2; fly = .001; v = Math.min(82, v+16); banner('ニトロジャンプ！', '#7ae8ff'); A.play('nitro'); } else A.play('jump'); later(.25, () => !done && q()); }, bad() { v *= .62; spin = 1; },
      step(dt) { if (!$('fix').hidden) dt *= .04; if (!v) return; nit = Math.max(0, nit-dt); const fl = G.prac ? 26 : 20; v = Math.max(fl, v-dt*(v > 66 && !nit ? 14 : 15/(par*1.25))); d += v*dt; if (fly) { fly += dt*.95; if (fly >= 1) { fly = 0; if (!calm) cam.shake = .25; A.play('hit'); E.burst(x, .2, 0, 20, { c: 0xffffff, v: 4, s: .8, drag: 2 }); } } for (const j = Math.floor(d/13); cj < j;) { cj++; if (cj%9 < 5) { G.score += 10; A.play('coin'); E.burst(x, 1, -.5, 5, { c: 0xffd21f, v: 3, k: 1, s: .4 }); hud(); } }
        for (const r of R) { const tv = r.b+clamp((d-r.d)*.12, -9, 9)-(G.prac ? 9 : 0); r.v = mix(r.v, tv, dt*.8); r.d += r.v*dt; } place = 1+R.filter(r => r.d > d).length; if (!done) { ex('順位', `${place}位`); } if (d >= LEN && !done) { done = place; G.active = false; G.M.title = `${place}位でゴール！`; G.score += [0,1000,600,300,100][place]; banner(`${place}位でゴール！`); A.play('win'); if (place === 1) { G.loot.push(roll(.5)); } later(1.7, () => end(true)); } },
      draw(dt) {
        const cv = scr === 'res' ? 0 : 1, bx = S(d*.0042)*.0022, by = -.0012+S(d*.003)*.0009; X.setEnv(W.env, { bend: [bx, by, 2], f0: 45, f1: 125, area: 14, focus: [0,0,-3], scroll: d }); spin = Math.max(0, spin-dt*1.4); E.post.spd = calm || !cv ? 0 : mix(E.post.spd, nit > 0 ? 1.5 : v > 55 ? .5 : 0, Math.min(1, dt*5)); X.ambient(wi, dt);
        for (let k = -2; k < 16; k++) { const z = -k*10; E.box(0, -.5, z, 190, 1, 10.7, W.gr, { o: 0, p: 1 }); E.box(0, -.42, z, 15, 1, 10.7, wi === 3 ? 0x4a3a90 : 0x5a5e74, { o: 0, p: 4 }); }
        for (let i = 0; i < 9; i++) { const X0 = (i-4)*24+S(i*5)*7; E.cone(X0, 6, -108-S(i*3)*8, 30, 26+S(i*7)*10, 22, W.mt, { o: 0 }); if (wi === 0 || wi === 2) E.cone(X0, 14.5+S(i*7)*5, -108-S(i*3)*8, 10.5, 9+S(i*7)*3.4, 7.7, 0xffffff, { o: 0 }); }
        { const j0 = Math.floor(d/13); for (let j = j0+1; j < j0+8; j++) if (j%9 < 5) at(-1.7, .95+S(T*3+j)*.08, -(j*13-d), T*3, () => { E.rx(PI/2); E.cyl(0, 0, 0, .95, .16, .95, 0xffc928, { g: 1, e: .25 }); E.cyl(0, 0, 0, .62, .2, .62, 0xffe88a, { g: 1, e: .3, o: 0 }); }); }
        for (let k = -1; k < 12; k++) { const D = Math.floor(d/10)*10+k*10, u = ((D%620)+620)%620; if (u >= 330 && u < 450) { const z = -(D-d), c = wi === 3 ? 0x5a4ac8 : 0x8a88a8; for (const s of [-1,1]) { E.box(s*9, 3.6, z, .8, 7.6, 10.1, c, { p: 2 }); E.box(s*8.5, 3.2, z, .16, .34, 7, X.CAN[(D/10|0)%7+(((D/10|0)%7) < 0 ? 7 : 0)], { e: 1, o: 0 }); } E.box(0, 7.6, z, 18.8, .8, 10.1, c); E.box(0, 7.1, z, 3, .14, 4, 0xfff4c8, { e: 1, o: 0 }); } }
        const m = d%6; for (let k = -2; k < 26; k++) { const z = -k*6+m; for (const a of [-3.4,0,3.4]) E.box(a, .085, z, .2, .04, 2.6, 0xffffff, { o: 0 }); const c = (Math.floor(d/6)+k)&1; for (const s of [-1,1]) E.box(s*7.7, .1, z, .7, .3, 6.05, c ? 0xff3d5a : 0xffffff, { o: 0 }); }
        const n = d%11, b0 = Math.floor(d/11); for (let k = -1; k < 13; k++) for (const s of [-1,1]) { const j = it[(((b0+k)*7+(s > 0 ? 3 : 0))%10+10)%10]; at(s*(11.5+j[1]), 0, -k*11+n, j[3], () => X.tree(wi, j[0], j[2]*1.35, T, j[3])); }
        const g = d%150; for (let k = 0; k < 2; k++) { const z = -k*150+g-150+140; if (z < 8) arch(z, 0x2468ff, 0xffd21f); } const gz = -(LEN-d); if (gz > -130 && gz < 10) { arch(gz, 0xff3d5a, 0xffffff); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) E.box(-6.75+i*1.5, .09, gz-j*1.5, 1.5, .05, 1.5, (i+j)&1 ? 0x1b1740 : 0xffffff, { o: 0 }); }
        for (const r of R) { const z = -(r.d-d); if (z > -120 && z < 12) { at(r.x+S(T*1.3+r.b)*.2, .1, z, PI, () => { X.car('v0', T, { k: r.k, sp: 1 }); E.tr(0, .62, -.25); E.sc(.6); X.MON[r.sp.id]({ t: T+r.b, k: r.sp.k }); }); if (cv && z < -2 && z > -70) lab('r'+r.sp.id, r.x, 2.7, z, r.sp.n, 'riv'); } }
        const tx = -1.7; x = mix(x, tx, dt*4); const y = .1+S(fly*PI)*2.3; at(x, y, 0, PI+spin*PI*2+bx*60, () => { if (fly && !calm) { E.tr(0, .5, 0); E.rz(ease(fly)*PI*2); E.tr(0, -.5, 0); } X.car(sv.eq.car, T, { sp: v/40 }); E.tr(0, sv.eq.car === 'v4' ? .15 : .12, -.18); me({ sit: 1, happy: nit > 0, cheer: scr === 'res' ? 1 : 0 }); });
        if (nit > 0 || v > 60) for (const s of [-1,1]) for (let j = 0; j < 3; j++) E.spawn({ x: x+s*.45, y: .5, z: 1.6, vz: 9+Math.random()*5, vy: .4, c: [0x46e8ff,0xffffff,0xff8a1a][j], s: nit ? 1 : .55, l: .26 }); if (v > 40 && !calm) E.spawn({ x: (Math.random()-.5)*18, y: 1+Math.random()*6, z: -26, vz: v*1.5, c: 0xffffff, s: .14, l: .5, a: .7 });
        const k = clamp((v-20)/50, 0, 1); view([x*.55, 3.5-k*.4, 7.8-k*.6+(nit ? .7 : 0)], [x*.75, 1.25, -7], .84+k*.2, dt, 4, .8); if (cv) lab('sp', x+.1, -.05, 3.1, `${Math.round(v*4.2)} km/h　のこり${Math.max(0, Math.round(LEN-d))}m`, 'riv');
      } };
    function arch(z, a, b) { for (const s of [-1,1]) E.cyl(s*8.2, 3, z, .8, 6.2, .8, b); for (let i = 0; i < 9; i++) E.box(-7.2+i*1.8, 6.2, z, 1.85, 1.5, .7, i&1 ? a : b); }
  },
  ninja() {
    const N = 20, g = 3.7, hy = .32; let row = 0, px = 0, jump = 0, from = [0,0,0], to = [0,0,0], fall = 0, brk = -1, trap = 0, ch = null, danger = 0, lim = 12; $('hp').hidden = false; const pos = (r, l) => [(l-1)*2.7, r*hy, -r*g];
    const q = () => { const rv = Math.random() < .3 ? K.reverse(opt(), 3) : null, p = rv || K.next(opt()); ch = rv ? rv.ch : K.choices(p, 3); brk = -1; trap = (row+1)%5 === 0; danger = 0; lim = K.S[p.s].par*2.2+5; if (trap) { banner('わな！ 手裏剣だ！', '#ff7a8c'); } ask(p, ch); ex('ゴールまで', `${N-row}`); };
    const go = (l, ok) => { from = [px, row*hy, -row*g]; to = pos(row+1, l); jump = .001; A.play('jump'); };
    return { title: '忍術マスター！', next: q,
      good() { go(G.pick, 1); const l = G.pick; later(.5, () => { row++; px = to[0]; ch = null; danger = 0; E.burst(px, to[1]+.2, to[2], 12, { cs: [0xffe14a,0xffffff], v: 2.5, k: 1, s: .35 }); if (row >= N) { ex('ゴールまで', '0'); if (Math.random() < .6) G.loot.push(roll(.4)); banner('ゴール！'); later(1.4, () => end(true)); } else q(); }); },
      bad() { go(G.pick, 0); later(.48, () => { brk = G.pick; fall = .001; E.burst(to[0], to[1], to[2], 18, { cs: [0x9a94b8,0x6a6488], v: 3, k: 4, g: 8, s: .4 }); hurt(); }); later(1.25, () => { fall = 0; ch = null; E.burst(px, row*hy+1, -row*g, 20, { c: 0xffffff, v: 2, s: .9 }); }); },
      step(dt) { if (trap && G.active && !G.prac) { danger += dt/lim; if (danger >= 1) { danger = 0; trap = 0; hurt(); E.burst(px, row*hy+1, -row*g, 16, { c: 0xff4a5a, v: 4, k: 1, s: .4 }); if (!calm) cam.shake = .3; pop(px, row*hy+2.4, -row*g, '−1', 'dmg h'); if (G.hp <= 0) { G.active = false; later(.8, () => end(false)); } } } },
      draw(dt) {
        let x = px, y = row*hy, z = -row*g, jr = 0; if (jump) { jump += dt/.5; const k = Math.min(1, jump); x = mix(from[0], to[0], k); y = mix(from[1], to[1], k)+S(k*PI)*1.7; z = mix(from[2], to[2], k); jr = k; if (jump >= 1 && !fall && row*g === -to[2]) jump = 0; } if (fall) { fall += dt; y -= fall*fall*14; }
        const end_ = scr === 'res', cz = -row*g; X.setEnv(X.DUSK, { focus: [0, row*hy, cz-3], area: 12, f0: 26, f1: 90 });
        E.cyl(0, row*hy-9, cz, 300, 1, 300, 0xd84a5a, { o: 0, p: 3, e: .35 }); for (let i = 0; i < 9; i++) { const a = -1.3+i*.33; E.cone(S(a)*70, 4+row*hy, cz-C(a)*70, 34, 26+S(i*5)*8, 20, 0x8a3a78, { o: 0 }); }
        at(-17, row*hy-7, cz-40, .4, () => pagoda(1.5)); at(20, row*hy-8, cz-52, -.5, () => pagoda(1.9));
        const b = Math.floor(row/2)*2; for (let r = Math.max(0, b-2); r < b+12; r++) if (r%2 === 0) for (const s of [-1,1]) { const w = s*(6.6+(r%4)); at(w, r*hy-4.6, -r*g, r, () => { E.cyl(0, 0, 0, 1.5, 7, 1.5, 0x5a4a7a); E.dome(0, 3.45, 0, 2.1, .9, 2.1, 0x4a9a5a); E.cyl(0, 4.7, 0, .12, 1.8, .12, 0x3a2a4a); E.sph(0, 5.3, 0, .8, .95, .8, 0xff5a3a, { e: .6 }); E.cyl(0, 5.8, 0, .4, .14, .4, 0x2a1a3a); }); }
        for (let r = Math.max(0, row-1); r <= Math.min(N, row+4); r++) { const near = r === row+1; for (let l = 0; l < 3; l++) { const p = pos(r, l); if (r <= row && r > 0 && Math.abs(p[0]-px) > .1) continue; if (r === 0 && l !== 1) continue; if (r === N && l !== 1 && 0) continue; const br = near && brk === l ? fall*fall*12 : 0, bob = S(T*1.4+r+l*2)*.05; if (br > 8) continue; at(p[0], p[1]-.28+bob-br, p[2], br, () => { E.cyl(0, 0, 0, 2.15, .5, 2.15, r === N ? 0xffc928 : r%5 === 0 ? 0xc88a9a : 0xb0a8cc, { p: 2 }); E.cyl(0, .16, 0, 2.28, .16, 2.28, near ? 0xffd21f : 0x6a5a98); E.cone(0, -.85, 0, 1.8, 1.3, 1.8, 0x6a5a98); }); if (near && ch && G.active && !end_) lab('p'+l, p[0], p[1]+.95, p[2], K.html(ch[l].t), 'plt', () => choose(l)); } }
        const tz = -N*g; if (row > N-8) at(0, N*hy-.2, tz-3, 0, () => torii()); if (trap && !end_ && ch) { const k = danger, sz = mix(z-17, z-1.4, k); at(px, y+1.1, sz, 0, () => { E.rx(PI/2); E.ry(T*14); for (let i = 0; i < 4; i++) { E.push(); E.ry(i*PI/2); E.tr(0, 0, .75); E.rx(PI/2); E.cone(0, 0, 0, .8, 1.5, .2, 0xc8d4f0, { g: 1 }); E.pop(); } E.cyl(0, 0, 0, .7, .3, .7, 0x5a6484); }); }
        at(x, y, z, end_ ? 0 : PI, () => { if (jump && !fall && jr > .15 && jr < .85) { E.tr(0, 1, 0); E.rx((jr-.15)/.7*PI*2); E.tr(0, -1, 0); } me({ c: sv.eq.suit === 'c0' ? 'c1' : sv.eq.suit, jump: jump ? 1 : 0, cheer: end_ && G.win || fall ? 1 : 0 }); }, .95); at(x-(end_ ? 1.3 : .95), (jump ? y : row*hy)+(end_ ? 0 : .5), (jump ? z : cz)+.75, PI, () => X.pet(sv.eq.pet, T), .7);
        if (Math.random() < dt*10) E.spawn({ x: px+(Math.random()-.5)*16, y: row*hy+6, z: cz-Math.random()*12, vy: -.8, vx: .8, c: 0xffa8c8, k: 4, s: .17, l: 6, vr: 2 });
        if (end_) view([.8, y+1.9, z+4.6], [0, y+1, z], .8, dt, 3); else { const vz = jump ? z : cz; view([px*.3, row*hy+4.5, vz+6.4], [px*.2, row*hy+.75, vz-3], .82, dt, 6, .98); }
      } };
    function pagoda(s) { E.sc(s); for (let i = 0; i < 4; i++) { E.rb(0, 1.2+i*2.4, 0, 3.6-i*.55, 1.9, 3.6-i*.55, 0xb8324a); E.cone(0, 2.65+i*2.4, 0, 6.6-i*.9, 1.4, 6.6-i*.9, 0x3a2a5a); } E.cyl(0, 11.4, 0, .16, 2.6, .16, 0xffc928); }
    function torii() { const r = 0xe8323a; for (const s of [-1,1]) { E.cyl(s*2.6, 2.6, 0, .6, 5.6, .6, r); E.cyl(s*2.6, .1, 0, .9, .6, .9, 0x2a1a3a); } E.rb(0, 5.5, 0, 8, .6, .8, r); E.rb(0, 5.95, 0, 8.6, .4, 1, 0x2a1a3a); E.box(0, 4.3, 0, 6.2, .45, .5, r); E.box(0, 4.95, .1, .8, .9, .3, 0xffc928); }
  },
  chest() {
    const CH = 5; let c = 0, lock = 0, slots = ['？','？','？'], mist = 0, open = 0, op = 0, prize = null, sl = 1, shk = 0; const gold = [0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i => [(i%2 ? 1 : -1)*(3.6+(i*37%23)/10), -2.5-(i*53%40)/10, .7+(i*17%9)/10]);
    const q = () => { ex('宝箱', `${c+1}/${CH}`); ask(K.next(opt())); };
    return { title: 'たんけん成功！', next: q,
      good() { slots[lock] = K.ansStr(G.p); lock++; E.burst(-.72+(lock-1)*.72, .72, .4, 14, { cs: [0x8dffb8,0xffffff], v: 2.6, k: 1, s: .32 }); if (lock < 3) { later(.3, q); return; }
        later(.4, () => { op = 1; A.play('open'); const b = mist === 0 ? 1.2 : mist === 1 ? .5 : 0; prize = roll(b); G.loot.push(prize); if (mist === 0) { G.score += 200; hud(); } E.burst(0, 1.5, -.6, 60, { cs: [0xffe14a,0xffffff,0xffb01a], v: 5, up: 3, g: 5, k: 1, s: .45, l: 1.1 }); later(.5, () => banner(prize.n, prize.r === 'N' ? '#ffffff' : { R: '#7ac8ff', SR: '#ff9af8', SSR: '#ffd21f' }[prize.r])); });
        later(2.7, () => { c++; if (c >= CH) return end(true); prize = null; op = 0; open = 0; lock = 0; mist = 0; slots = ['？','？','？']; sl = 0; later(.4, q); }); },
      bad() { mist++; shk = 1; }, step() {},
      draw(dt) {
        const e = scr === 'res'; X.setEnv(X.CAVE, { f0: 14, f1: 48, area: 9, focus: [0,0,-1] }); open = mix(open, op, dt*5); sl = Math.min(1, sl+dt*2); shk = Math.max(0, shk-dt*2.5);
        E.cyl(0, -1, 0, 60, 2, 60, 0x7a6898, { o: 0, p: 2 }); for (let i = 0; i < 15; i++) { const a = -1.7+i*.243, r = 11+S(i*4); at(S(a)*r, 0, -C(a)*r, -a, () => { E.rb(0, 3, 0, 4.4, 8+S(i*3)*2, 3, 0x5a4484); if (i%2) { E.gem(.8, .9, 1.7, .9, 2.4, .9, i%4 === 1 ? 0x46e8ff : 0xff6ad8, { e: .5, g: 1 }); E.gem(1.5, .5, 1.8, .6, 1.4, .6, i%4 === 1 ? 0x9af4ff : 0xffa8ec, { e: .5, g: 1 }); } }); }
        for (const [x, z, s] of gold) { E.dome(x, 0, z, 1.9*s, 1*s, 1.7*s, 0xffc928, { p: 4 }); for (let j = 0; j < 4; j++) at(x+S(j*2+x)*.7*s, .36*s, z+C(j*2+x)*.6*s, j, () => { E.rx(.9); E.cyl(0, 0, 0, .34, .07, .34, 0xffe14a, { g: 1 }); }); }
        for (const s of [-1,1]) at(s*3.1, 0, -3.4, 0, () => { E.cyl(0, 1.1, 0, .22, 2.2, .22, 0x6a3a20); E.cyl(0, 2.2, 0, .5, .3, .5, 0x3a3458); E.sph(0, 2.6+S(T*9+s)*.05, 0, .5, .8, .5, 0xff8a1a, { e: 1, o: 0 }); E.sph(0, 2.52, .1, .28, .45, .28, 0xffe88a, { e: 1, o: 0 }); });
        E.cyl(0, .12, -1, 4.2, .28, 3.4, 0xa890c8, { p: 2 }); const cx = (1-ease(sl))*7+S(T*60)*.07*shk; if (!e || !G.win) at(cx, .25, -1, 0, () => X.chest(T, open, lock, c === CH-1 ? 3 : c%3), 1); if (!op && sl > .9 && !e) slots.forEach((s, i) => lab('s'+i, -.78+i*.78, .97, -.02, s, 'slot'+(i < lock ? ' k' : '')));
        if (op && open > .3) { E.cone(0, 3.6, -1.1, 3.4, 5, 2, 0xffe88a, { a: .16, o: 0, e: 1 }); if (prize) prizeAt(prize, 2.3+S(T*3)*.08, -.9); }
        at(-1.95, 0, .9, e ? .3 : PI-.75, () => me({ cheer: op && open > .5 || e ? 1 : 0, w: null })); at(1.8, 0, 1.6, e ? -.3 : PI+.8, () => X.pet(sv.eq.pet, T)); if (Math.random() < dt*6) E.spawn({ x: (Math.random()-.5)*8, y: Math.random()*4, z: -3+Math.random()*3, vy: .15, c: 0xffe8a0, k: 1, s: .28, l: 1.6 });
        if (e) view([-1.2, 2, 6.2], [-.6, 1.1, 1], .78, dt, 3); else view([.5+S(T*.3)*.25, 2.7, 5.9], [0, op ? 1.75 : 1.1, -.9], .76, dt, 3.5, .92);
      } };
  },
  flash() {
    const RN = 8; let r = 0, d = null, ag = 0, pulse = 0, ring = 0; const fl = $('fl');
    const run = again => { const f = d; G.active = false; blankAsk(`${f.ns.length}つの数をたすよ`); $('q').innerHTML = '数字を見てね'; $('ag').hidden = true; const ms = Math.max(f.ms, sv.voice ? 1150 : 0)/1000*(G.prac ? 1.35 : 1); let t = .7;
      f.ns.forEach((n, i) => { later(t, () => { const q = free(); fl.style.cssText = `left:0;width:${q.w}px;top:${q.y+q.h*.1}px`; fl.textContent = n; pulse = 1; $('kr').textContent = `${i+1}/${f.ns.length}`; if (sv.voice) A.say(String(n)); else A.play('flash'); }); later(t+ms*.78, () => fl.textContent = ''); t += ms; });
      later(t+.15, () => { ask({ flash: 1, q: '合計は', show: '合計は？', a: [f.sum, 1], f: 'int', tip: f.ns.join('＋')+`＝${f.sum}` }); if (!ag) $('ag').hidden = false; }); };
    $('ag').onclick = () => { if (G && G.active && G.mode === 'flash') { ag = 1; A.play('key'); run(); } };
    const next = () => { if (r >= RN) return end(true); r++; ag = 0; d = K.flash(sv.fl); ex('もんだい', `${r}/${RN}`); $('kr').textContent = ''; run(); };
    return { title: `集中力アップ！`, next,
      good({ c }) { if (!ag && !G.prac) sv.fl = Math.min(24, sv.fl+1); ring = 1; E.burst(0, 2.3, -1.5, 40, { cs: [0x7ae8ff,0xffffff,0xffe14a], v: 5, k: 1, s: .5, drag: 1 }); if (c%3 === 0) banner('すごい集中力！', '#7ae8ff'); later(1, next); },
      bad() { sv.fl = Math.max(1, sv.fl-1); }, step() {},
      draw(dt) {
        const e = scr === 'res'; X.setEnv(X.NIGHT, { f0: 30, f1: 100 }); pulse = Math.max(0, pulse-dt*3); ring = Math.max(0, ring-dt); E.cyl(0, -6, 0, 200, 1, 200, 0x1a6ab0, { o: 0, p: 3 });
        for (let i = 0; i < 7; i++) { const a = -1.4+i*.47; at(S(a)*(17+i%3*4), -1+S(T*.6+i)*.5, -C(a)*(17+i%3*4), i, () => { E.cone(0, -1.4, 0, 3.4, 3, 3.4, 0x4a4a9a); E.cyl(0, .1, 0, 3.8, .5, 3.8, 0x3ac0a0); E.gem(0, 1.6, 0, .9, 2.2, .9, i%2 ? 0x7ae8ff : 0xff8ae0, { e: .5, g: 1 }); }); }
        E.cyl(0, -.2, 1.2, 5, .4, 5, 0x5a6ae0, { p: 2 }); E.cyl(0, .02, 1.2, 4.1, .1, 4.1, 0x8a9aff); E.cone(0, -1.9, 1.2, 4.4, 3, 4.4, 0x3a3a90);
        for (let i = 0; i < 3; i++) at(0, 2.35, -2.2-i*.3, 0, () => { E.rx(PI/2+S(T*.7+i)*.2); E.ry(T*(i%2 ? -.6 : .8)); const s = 4.3+i*1.3+pulse*.35+ring*2; E.ring(0, 0, 0, s, s, s, [0x7ae8ff,0xffd21f,0xff6ad8][i], { e: .7, g: 1 }); for (let j = 0; j < 4; j++) E.gem(S(j*PI/2)*s*.46, 0, C(j*PI/2)*s*.46, .3, .5, .3, 0xffffff, { e: .8 }); });
        at(0, e ? 0 : .25+S(T*1.6)*.1, 1.5, e ? .2 : PI, () => me({ pray: !e, cheer: e, w: null }), .9); at(1.6, 0, 1.7, e ? -.2 : PI, () => X.pet(sv.eq.pet, T), .85); if (Math.random() < dt*14) { const a = Math.random()*6.3; E.spawn({ x: S(a)*2, y: 0, z: 1.2+C(a)*2, vy: 1.3, c: 0x7ae8ff, s: .3, l: 1.6 }); }
        if (e) view([.8, 2, 6.4], [.3, 1.1, 1.5], .75, dt, 3); else view([0, 2.9, 7], [0, 1.85, -1], .8, dt, 4, .95);
      } };
  }
};
function prizeAt(i, y, z) { E.push(); E.tr(0, y, z); E.ry(T*2); if (i.k === 'weapon') { E.rz(.4); E.tr(0, -.5, 0); X.weapon(i.id, T); } else if (i.k === 'pet') { E.sc(1.1); X.pet(i.id, T); } else if (i.k === 'car') { E.sc(.55); X.car(i.id, T); } else { E.sc(.55); X.hero({ t: T, c: i.id, stage: 0, cheer: 1 }); } E.pop(); }

// ---------- 毎フレーム ----------
const SLOT = [[2.45,-1],[1.15,-2.5],[-1,-2.7],[3.6,-2.9],[-3.5,.9],[.1,-3.9]], hop = [0,0,0,0,0,0,0]; const pals = () => Object.keys(sv.fr).filter(i => 'm:'+i !== sv.eq.pet).slice(0, 6), slotP = i => [SLOT[i][0]+S(T*.5+i*2)*.3, SLOT[i][1]+C(T*.4+i)*.25];
$('cv').addEventListener('pointerdown', e => { if (scr === 'hat' && egg) return egg.tap(); if (scr !== 'home') return; let bi = -1, bd = 70; const l = pals(), pt = [...l.map((id, i) => [...slotP(i), id]), [1.5, 1.1, sv.eq.pet[1] === ':' ? sv.eq.pet.slice(2) : 'pet']]; pt.forEach(([x, z], i) => { const p = E.project(x, .6, z), d = Math.hypot(p.x-e.clientX, p.y-e.clientY); if (d < bd) { bd = d; bi = i; } }); if (bi < 0) return; const [x, z, id] = pt[bi]; hop[bi === l.length ? 6 : bi] = 1; A.play('jump'); say('h'+bi, x, 1.75, z, id === 'pet' ? 'えへへ♪' : X.sp(id).pal, 1.6); E.burst(x, 1, z, 10, { cs: [0xff6a9a,0xffffff], v: 2, k: 4, s: .2 }); });
const hp = i => { const h = hop[i]; return h ? S(h*PI*2)**2*.7 : 0; };
function drawIdle(dt) {
  const c = scr === 'col', st = scr === 'sto', w = scr === 'fin' ? 0 : st && stp === 0 ? 3 : sv.sel, V0 = X.WORLDS[w]; for (let i = 0; i < 7; i++) hop[i] = Math.max(0, hop[i]-dt*1.3);
  X.setEnv(V0.env); X.field(w, T, { clear: 5.5, back: 1 }); X.ambient(w, dt); E.cyl(0, .04, 0, 5, .16, 5, 0xe0c890, { p: 2 });
  if (scr === 'fin') { E.post.dof = .3; const l = ['zero', ...Object.keys(sv.fr).filter(i => i !== 'zero')].slice(0, 12); l.forEach((id, i) => { const a = i ? -1.35+(i-1)/Math.max(1, l.length-2)*2.7 : 0; at(i ? S(a)*3 : 1.05, Math.abs(S(T*4.5+i*.7))*.35, i ? 1.2-C(a)*3 : .7, i ? S(T*2+i)*.3 : -.15, () => X.friend(id, T+i, { s: i ? 1 : 1.35 })); }); at(-.55, .1, .8, .1+S(T*2)*.15, () => me({ cheer: 1 })); for (let i = 0; i < 20; i++) { const u = (T*.11+i/20)%1; at(mix(-9, 9, u), 2.6+S(u*PI)*3.6+S(T*2+i)*.2, -5-(i%3), S(T+i)*.5, () => X.digit(i%10, X.CAN[i%7], .55)); } if (Math.random() < dt*2.2) { const c = K.pick(X.CAN); E.burst((Math.random()-.5)*8, 4+Math.random()*2.5, -5, 46, { cs: [c, 0xffffff], v: 4.5, s: .4, g: 2.4, drag: 1.2, l: 1.4 }); } return view([S(T*.3)*1.2, 2.1, 7.4], [0, 1.7, 0], .82, dt, 3, .95); }
  if (st && stp === 0) { for (let i = 0; i < 14; i++) { const u = (T*.16+i/14)%1, a = i*2.4+u*5, q = (1-u)*4.6+.2; at(S(a)*q, 1.9+C(a)*q*.62, -.7-u*.4, 0, () => { E.rz(u*4); X.digit(i%10, X.CAN[i%7], .42*(1-u*.75)); }); } at(0, 0, -.6, S(T)*.15, () => X.MON.zero({ t: T, k: X.sp('zero').k, atk: .5+S(T*2)*.5 }), .85); if (Math.random() < dt*9) E.spawn({ x: (Math.random()-.5)*7, y: 0, z: -1, vy: 1.6, c: 0xffd21f, k: 1, s: .5, l: 2 }); return view([S(T*.3)*.8, 1.7, 7], [0, 1.95, 0], .8, dt, 4, .95); }
  if (scr === 'hat' || (st && stp === 2)) { if (egg) egg.t = Math.max(0, egg.t-dt*3); if (egg && egg.s) at(0, .12+Math.abs(S(T*4))*.2, .5, S(T*1.5)*.3, () => X.friend(egg.s.id, T, { s: 1.65, sh: egg.sh || undefined })); else at(0, .12, .5, 0, () => X.egg(T, st ? .3 : .5+(egg ? egg.t*.5 : 0), egg ? egg.n : 0), 1.7); if (Math.random() < dt*8) E.spawn({ x: (Math.random()-.5)*3, y: 0, z: .3, vy: 1.4, c: 0xfff0a0, k: 1, s: .4, l: 1.4 }); return view([S(T*.4)*.5, 1.9, 5.2], [0, 1.05, .4], .72, dt, 4, .92); }
  if (c && colK === 'pal' && colS) { at(0, .12, .5, T*.6, () => X.friend(colS, T, { s: X.sp(colS).boss ? 1.7 : 2 })); return view([S(T*.25)*.3, 1.9, 5.8], [0, 1.15, 0], .7, dt, 4, .92); }
  if (scr === 'map') { const l = X.SPEC.filter(x => x.w === w); l.forEach((x, i) => { const own = sv.fr[x.id]; at([-1.7,-.55,.65,0][i], .1+(own ? Math.abs(S(T*4+i))*.12 : 0), [1,1.4,1.2,-1.5][i], [.3,.1,-.2,0][i], () => { if (own) X.friend(x.id, T, { s: x.boss ? 1.7 : 1.1 }); else { E.sc(x.boss ? .5 : .5); X.MON[x.id]({ t: T, k: x.k, atk: x.boss ? .3 : 0 }); } }); }); at(1.85, .1, 1.2, -.35, () => me(), .72); return view([S(T*.25)*.6, 2.1, 6.4], [0, 1.15, 0], .74, dt, 4, 1); }
  at(c ? 0 : -.1, .12, .5, c ? T*.7 : .15+S(T*.5)*.12, () => me({ cheer: (T%9) < 1.1 ? 1 : 0, happy: 1 }), 1.12); if (!c) { at(1.5, .1+hp(6), 1.1, -.3, () => X.pet(sv.eq.pet, T), 1.15); pals().forEach((id, i) => { const [x, z] = slotP(i); at(x, .02+Math.abs(S(T*3+i*1.7))*.1+hp(i), z, S(T*.5+i)*.4-x*.08, () => X.friend(id, T+i), 1.1); }); at(-1.05, .12, 1.4, 0, () => X.egg(T, clamp(sv.egg/EGG, 0, 1)**3, 0), .85); } else at(1.6, .1, 1, -.3, () => X.pet(sv.eq.pet, T));
  at(-2.4, .1, -1.1, .55, () => X.car(sv.eq.car, T), .92); view([S(T*.25)*.5+.2, 2, c ? 6 : 6.6], [-.25, scr === 'home' ? 1.75 : 1.2, 0], .72, dt, 4, .92);
}
let q = 1, slow = 0, lastT = 0, qAt = 0; const okGL = E.init($('cv'));
if (!okGL) { $('logo').querySelector('p').textContent = '3D表示が使えないため、背景なしで遊べます'; }
function step(dt) {
  if (scr === 'play' && G && G.slow > 0 && !G.pause) { G.slow -= dt; dt *= .32; } T += dt; if (scr === 'home') { const f = free(), v = innerHeight-f.y-f.h-(f.y > 20 ? 24 : -10)+'px'; if ($('eg').style.bottom !== v) { $('eg').style.bottom = $('mi').style.bottom = v; $('mi').style.right = innerWidth-f.w+10+'px'; } } E.post.fev = mix(E.post.fev, scr === 'play' && G && G.fev && !$('play').classList.contains('ci') ? 1 : 0, .12); if (scr !== 'play' || G.mode !== 'race') E.post.spd = 0; for (const l of labs.values()) l.on = false; const run = scr === 'play' && G && !G.pause;
  if (run) { G.t += dt; if (G.active) { G.qt += dt; if (!G.prac && G.p) $('sg').firstElementChild.style.width = clamp(1-G.qt/((G.p.flash ? 6 : K.S[G.p.s].par)*1.5), 0, 1)*100+'%'; } const now = G.tm.filter(x => x[0] <= G.t); G.tm = G.tm.filter(x => x[0] > G.t); now.forEach(x => !G.over && x[1]()); if (!G.over && !G.hold) G.M.step(dt); }
  const paused = scr === 'play' && G && G.pause, vd = paused ? 0 : dt; cam.rect = free(); cam.shake *= Math.exp(-7*dt); if (cam.shake < .01) cam.shake = 0; E.stepParts(vd);
  E.resize(sv.lite ? Math.min(q, .7) : q); E.begin(); if (scr === 'play' || scr === 'res') { G.M.draw(vd); if (scr === 'res' && G.win && Math.random() < dt*22) E.spawn({ x: cam.t[0]+(Math.random()-.5)*7, y: cam.t[1]+4, z: cam.t[2]+(Math.random()-.5)*3, vy: -1.6, vx: Math.random()-.5, c: K.pick([0xff3d5a,0xffd21f,0x46c8ff,0x5ae08a]), k: 3, s: .16, l: 3.4, vr: 5 }); if (scr === 'res' && G.evo && Math.random() < dt*16) E.spawn({ x: cam.t[0]+(Math.random()-.5)*3, y: cam.t[1]-1, z: cam.t[2], vy: 3, c: 0xffe14a, k: 1, s: .5, l: 1.1 }); } else drawIdle(dt);
  E.post.hq = !sv.lite && q > .75; E.post.focus = Math.hypot(cam.e[0]-cam.t[0], cam.e[1]-cam.t[1], cam.e[2]-cam.t[2]); if (scr !== 'fin') E.post.dof = scr === 'play' ? (G.mode === 'battle' ? .75 : G.mode === 'race' ? 0 : .5) : .5;
  E.render(T);
  for (let i = floats.length-1; i >= 0; i--) { const f = floats[i]; f.t += vd; if (f.t > 1) { floats.splice(i, 1); continue; } lab(f.id, f.x, f.y+ease(Math.min(1, f.t*1.6))*.9, f.z, String(f.h), f.c, null, f.t < .12 ? .5+f.t*6 : f.t > .8 ? (1-f.t)*5 : 1.1); }
  for (let i = says.length-1; i >= 0; i--) { const q = says[i]; q.t += vd; if (q.t > q.l) says.splice(i, 1); else lab('say'+q.id, q.x, q.y, q.z, K.esc(q.h), 'bub', null, Math.min(1, q.t*7)); }
  labs.forEach((l, k) => { if (!l.on) { l.e.remove(); labs.delete(k); } });
}
function loop(t) { requestAnimationFrame(loop); if (window.__stop) return; const raw = (t-lastT)/1000||.016; lastT = t; const dt = Math.min(.05, Math.max(.001, raw)); if (raw < .3) slow = mix(slow, raw, .04); if (slow > .03 && q > .5 && t-qAt > 2500) { q -= .2; qAt = t; slow = .016; } step(dt); }
window.__K = { step, get G() { return G; }, get sv() { return sv; }, key, choose, show, play, home };
window.__K.story = story; window.__K.hatch = hatch; window.__K.col = col; window.__K.egg = () => egg;
sv.st || sv.xp ? home() : story(); requestAnimationFrame(loop);
addEventListener('pointerdown', () => A.start(), { once: true });
}
