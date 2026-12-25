'use strict';
{
const $ = s => document.querySelector(s), panel = $('#panel'), app = $('#app'), KEY = 'jiyu-kenkyu-king-1', IDS = ORDER, now = () => performance.now() / 1000;
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
const fresh = () => ({ v: 1, ts: 0, xp: 0, pt: 0, gear: {}, disc: {}, labs: {}, miss: '', mc: 0, combo: 0, ruby: 1, snd: 1, name: '' });
let S = fresh(), V = { view: 'home', id: '', step: 'q' }, R = null, run = null, last = null, mi = 0, glass = 0, zoomed = 0, wipe = 0;
const lab = id => S.labs[id] || (S.labs[id] = { p: { ...LABS[id].start }, vk: '', hy: '', tr: [], jd: '', cm: '', nx: '', rep: {}, real: [], rn: '' });

/* ---- 保存：この端末＋（使えれば）アカウント ---- */
let dbDoc = null, dbT = 0, busy = 0, again = 0;
const good = d => d && d.v === 1 && d.labs && typeof d.xp === 'number';
const push = async () => { if (!dbDoc) return; if (busy) { again = 1; return } busy = 1; try { await dbDoc.set(JSON.parse(JSON.stringify(S))) } catch (e) { } busy = 0; if (again) { again = 0; push() } };
const save = () => { S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } clearTimeout(dbT); dbT = setTimeout(push, 1500) };
const boot = async () => { try { const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user'); if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/save`), s = await doc.get(); if (!s.exists && s.metadata?.fromCache) return; const d = s.exists && JSON.parse(JSON.stringify(s.data())); dbDoc = doc; if (good(d) && d.ts > S.ts) { S = Object.assign(fresh(), d); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } if (V.view === 'home' || V.view === 'note') draw() } else if (S.ts > (d?.ts || 0)) push() } catch (e) { } };

/* ---- 音 ---- */
let ac; const beep = (f, t = 0, d = .12, ty = 'triangle', v = .12) => { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d) } catch (e) { } };
const noise = (d, v, up) => { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = up ? 'bandpass' : 'lowpass'; f.frequency.setValueAtTime(up ? 500 : 1400, ac.currentTime); f.frequency.exponentialRampToValueAtTime(up ? 2600 : 120, ac.currentTime + d); g.gain.value = v; o.buffer = b; o.connect(f).connect(g).connect(ac.destination); o.start() } catch (e) { } };
const snd = { tap: () => beep(660, 0, .06), go: () => [392, 523, 784].forEach((f, i) => beep(f, i * .08)), ok: () => beep(587, 0, .2), win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i * .1, .22)), find: () => [784, 988, 1175, 1568].forEach((f, i) => beep(f, i * .07, .25, 'sine')), bam: () => { noise(.5, .3); beep(90, 0, .35, 'sine', .3) }, pop: () => [523, 880].forEach((f, i) => beep(f, i * .05, .1, 'square', .05)), fan: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => beep(f, i * .11, .28, 'triangle', .14)), whoosh: () => noise(.7, .14, 1), crash: () => [140, 95, 70].forEach((f, i) => beep(f, i * .06, .3, 'sawtooth', .1)) };

/* ---- レベル ---- */
const lvXP = n => 30 * (n - 1) + 2 * (n - 1) ** 2, level = () => { let n = 1; while (n < 100 && S.xp >= lvXP(n + 1)) n++; return n };
const TITLES = [[100, '世界一の天才科学者'], [70, '天才科学者'], [45, '大博士'], [25, '博士'], [12, '主任研究員'], [5, '研究員'], [1, '研究見習い']], title = n => TITLES.find(t => n >= t[0])[1];
const toast = t => { const p = document.createElement('p'); p.textContent = t; $('#toast').append(p); setTimeout(() => p.remove(), 2800) };
const gain = n => { const a = level(); S.xp += n; S.pt += n; const b = level(); if (b > a) { for (const e of $('#toast').children) if (e.textContent.startsWith('レベル')) e.remove(); toast(`レベル ${b}！「${title(b)}」`); snd.win() } };
const GEAR = [['gl', '力メガネ', 60, '見えない力や熱の流れが、色と矢印で見える。'], ['sp', '月面・深海ラボ', 150, '月や深海の特別な条件で実験できる。'], ['rb', '自動実験ロボ', 250, '調べる条件だけを変えて、5回まとめて実験してくれる。']];
const mission = () => { const d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return MISSIONS[n % MISSIONS.length] };
const rk = id => LABS[id].rk || 'v', TOTAL = IDS.length * 4, nd = () => Object.keys(S.disc).length;
/* 自己ベスト。大きさがちがう火山のように、くらべられない条件は分ける */
const best = (id, p) => { const L = LABS[id], k = rk(id), t = (S.labs[id]?.tr || []).filter(q => q.p.env !== 'moon' && (!p || !L.grp || q.p[L.grp] === p[L.grp])); return t.length ? t.reduce((a, b) => b.m[k] > a.m[k] ? b : a) : null };
const head = (id, m) => LABS[id].head ? LABS[id].head(m) : LABS[id].m[0].f(m.v), pals = () => IDS.flatMap(id => LABS[id].disc.map((d, i) => S.disc[d.id] ? [id, i] : 0).filter(Boolean));
/* 図鑑の絵：同じ3Dを小さく描いて画像にする */
const thumbs = {}; const thumb = (id, i) => { const kn = S.disc[LABS[id].disc[i].id] ? 1 : 0, key = id + i + kn; if (thumbs[key]) return thumbs[key]; const c = { ...G.cam }, W = G.cv.width, H = G.cv.height; try { G.cv.width = G.cv.height = 200; thumbScene(id, i, kn); Object.assign(G.cam, { yaw: 0, pitch: .12, dist: 3.1, tx: 0, ty: .8, tz: 0, zoom: 1 }); G.render(.3, 200, 200); const o = document.createElement('canvas'); o.width = o.height = 200; o.getContext('2d').drawImage(G.cv, 0, 0); thumbs[key] = o.toDataURL('image/jpeg', .85) } catch (e) { } G.cv.width = W; G.cv.height = H; Object.assign(G.cam, c); return thumbs[key] || '' };

/* ---- 画面 ---- */
const steps = ['疑問', '仮説', '条件', '実験', '分析', '改良', '発表'], stepBar = i => `<ol class="st nr">${steps.map((s, k) => `<li class="${k === i ? 'on' : k < i ? 'ok' : ''}"${k === i ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
const tries = l => l.vk ? series(LABS[V.id], l.vk, l.tr).n : 0;
const IC = { back: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4 6 11l7 7"/></svg>', on: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9q2 3 0 6"/></svg>', off: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6m0-6-5 6"/></svg>' };

/* ホームで見せる3びき：仲間になった新しい順、足りなければまだ見ぬ影 */
const pick = () => { const a = pals().reverse().slice(0, 2), h = []; for (const id of ['volcano', 'egg', 'rocket', ...IDS]) for (let i = 0; i < 4 && a.length + h.length < 3; i++) if (!S.disc[LABS[id].disc[i].id] && !h.some(q => q[0] === id)) h.push([id, i]); return [...a, ...h].slice(0, 3) };
const P = {
  home() {
    const n = level(), a = lvXP(n), b = lvXP(n + 1), m = mission(), dn = S.miss === day();
    return `<h1 class="logo nr">自由研究 KING</h1><p class="tag nr">SCIENCE ADVENTURE</p>
<div class="row" style="margin-top:12px"><b>レベル${n}</b><div class="bar"><i style="width:${n > 99 ? 100 : (S.xp - a) / (b - a) * 100}%"></i></div><span class="sub">${title(n)}</span></div>
${nd() ? '' : '<button class="go" data-a="quick">いきなり大ふん火！<small>最初の実験をやってみる</small></button>'}
<button class="zk" data-a="note"><span><b class="mk">フシギ生物 ${nd()}/${TOTAL}</b><span class="sub">${nd() ? '発見するたび、町に仲間がふえる。' : '発見すると、仲間になって町に住む。'}</span></span>${pick().map(q => `<img src="${thumb(q[0], q[1])}" alt="">`).join('')}</button>
<button class="mis${dn ? ' d' : ''}" data-a="lab" data-v="${m[0]}"><span class="sub" style="color:inherit">${dn ? '今日のミッション達成！' : '今日の研究ミッション（+80）'}</span><b>${m[1]}</b></button>
<h2>研究テーマ</h2>${IDS.map(id => { const L = LABS[id], l = S.labs[id], B = best(id); return `<button class="li" data-a="lab" data-v="${id}"><i style="background:${L.color}"></i><span><b>${L.q}</b><span class="sub">${L.place}${l?.tr.length ? `・実験${l.tr.length}回・最高 ${(B ? head(id, B.m) : head(id, l.tr[0].m))}` : '・まだ調べていない'}</span></span></button>` }).join('')}
<button class="go b" data-a="note">研究ノート<small>図鑑・実験室の設備・設定　ポイント ${S.pt}</small></button>`;
  },
  q() {
    const L = LABS[V.id], l = lab(V.id); return `${stepBar(0)}<h2>${L.q}</h2><p class="odd tx">${L.odd(R)}</p><button class="go" data-a="step" data-v="free">やってみる！<small>好きに条件を変えて、すぐ実験</small></button><h3>本気で研究する：どの条件を調べる？</h3><div class="pk c2">${L.vars.map(v => `<button data-a="vk" data-v="${v.k}" class="${l.vk === v.k ? 'on' : ''}">${v.n}</button>`).join('')}</div>${l.tr.length ? `${l.vk && l.hy ? '<button class="go b" data-a="step" data-v="set">前の研究を続ける</button>' : ''}` : ''}<button class="go b" data-a="step" data-v="real">家での本当の実験を書く</button>`;
  },
  hy() {
    const L = LABS[V.id], l = lab(V.id), v = vdef(L, l.vk), hs = v.o ? [...v.o.filter(o => !lock(o[0])).map(o => o[0]), 'none'] : v.hy || ['up', 'down', 'mid', 'none'];
    return `${stepBar(1)}<h2>「${v.n}」を変えると、どうなると思う？</h2><p>まちがってもだいじょうぶ。予想があると、結果を見るのがおもしろくなる。</p><div class="pk">${hs.map(h => `<button data-a="hy" data-v="${h}" class="${String(l.hy) === String(h) ? 'on' : ''}">${hyText(L, v, h)}</button>`).join('')}</div>`;
  },
  set() {
    const L = LABS[V.id], l = lab(V.id), pr = l.tr[l.tr.length - 1], ch = pr ? L.vars.filter(v => pr.p[v.k] !== l.p[v.k]) : [];
    return `${stepBar(l.tr.length ? 5 : 2)}<h2>${l.tr.length ? '条件を変えて、もう一回' : '好きな条件を決めよう'}</h2>${L.sling ? '<p><b>3D画面を指でひっぱって、はなすと発射！</b></p>' : ''}${pr ? `<p>前の結果は <b class="nr">${head(V.id, pr.m)}</b>。次はどうなる？ 予想して、下のボタンでスタート。${S.combo > 1 ? `<b>予想 ${S.combo}回れんぞく正解中！</b>` : ''}</p>` : ''}${l.vk && !V.free ? `<p>「${vdef(L, l.vk).n}」だけを変えて、ほかはそろえるのがコツ。</p>` : ''}<div id="warn">${warn(ch, l)}</div>
${L.vars.map(v => `<div class="v${v.k === l.vk && !V.free ? ' t' : ''}"><div>${v.o ? `<span class="l">${v.n}</span>` : `<label for="r-${v.k}">${v.n}</label>`}${v.k === l.vk && !V.free ? '<small>調べる条件</small>' : ''}<em class="nr" id="o-${v.k}">${v.o && !v.panel ? '' : vtxt(v, l.p[v.k])}</em></div>${v.o ? `<div class="sg">${v.o.map(o => `<button data-a="opt" data-k="${v.k}" data-v="${o[0]}" class="${l.p[v.k] === o[0] ? 'on' : ''}" aria-pressed="${l.p[v.k] === o[0]}" ${lock(o[0]) ? 'disabled style="opacity:.5"' : ''}>${o[1]}${lock(o[0]) ? '（設備が必要）' : ''}</button>`).join('')}</div>${v.panel ? `<div class="pn">${[...l.p[v.k]].map((c, i) => `<button data-a="pan" data-v="${i}" aria-label="${i + 1}番目のわくのななめの棒を変える"><svg viewBox="0 0 50 40" stroke="#e8742c" stroke-width="4">${+c & 1 ? '<path d="M0 40 50 0"/>' : ''}${+c & 2 ? '<path d="M0 0 50 40"/>' : ''}</svg></button>`).join('')}</div><p class="sub">わくをタップすると、ななめの棒を1つずつ組みかえられる。</p>` : ''}` : `<div class="sl"><button data-a="nud" data-k="${v.k}" data-v="-1" aria-label="${v.n}をへらす">−</button><input type="range" id="r-${v.k}" data-k="${v.k}" min="${v.min}" max="${v.max}" step="${v.st}" value="${l.p[v.k]}"><button data-a="nud" data-k="${v.k}" data-v="1" aria-label="${v.n}をふやす">＋</button></div>`}</div>`).join('')}
${S.gear.rb && l.vk ? `<button class="go b" data-a="robo">自動実験ロボに5回まかせる<small>「${vdef(L, l.vk).n}」だけを変える</small></button>` : ''}`;
  },
  res() {
    const L = LABS[V.id], l = lab(V.id), t = l.tr[l.tr.length - 1], pr = l.tr[l.tr.length - 2], M = L.m[mi] || L.m[0], vk = l.vk || L.vars[0].k, v = vdef(L, vk), n = series(L, vk, l.tr).n, ok = n >= need(v), ch = pr ? L.vars.filter(q => pr.p[q.k] !== t.p[q.k]) : [], df = pr ? t.m.v - pr.m.v : 0;
    const cmp = !pr ? '' : !ch.length ? `同じ条件でもう一度。前は ${L.m[0].f(pr.m.v)}。${V.id === 'plane' ? '人が投げるので、少しずつちがう。' : 'このモデルでは同じ結果になる。'}` : `前の実験は ${L.m[0].f(pr.m.v)}。変えたのは「${ch.map(q => q.n).join('」と「')}」${ch.length === 1 ? 'だけ。' : `の${ch.length}つ。どれのせいで変わったかは、まだ言えない。`}`;
    return `${stepBar(4)}<div class="row" style="flex-wrap:wrap"><span class="big nr">${head(V.id, t.m)}</span>${last?.rec ? '<span class="nw">新記録！</span>' : ''}</div>${last?.bet ? `<p class="bt ${last.bet}">${{ hit: `予想的中！ ${S.combo}れんぞく +${last.bp}`, no: '予想とちがった！ なぜだろう？', same: '前とほとんど同じだった！' }[last.bet]}</p>` : ''}<p>${L.m[0].n}${L.head ? ' ' + L.m[0].f(t.m.v) : ''}${L.m.slice(1).map(m => `・${m.n} ${m.f(t.m[m.k])}`).join('')}</p>${cmp ? `<p class="sub">${cmp}</p>` : ''}
${last?.robo ? `<p class="wn">ロボが${last.robo}回の実験を終えた。グラフを見てみよう。</p>` : ''}${last?.miss ? '<div class="dc"><b>今日のミッション達成！</b>+80ポイント</div>' : ''}${(last?.found || []).map(d => `<div class="dc im"><img src="${thumb(V.id, L.disc.indexOf(d))}" alt=""><span><b>発見！ ${d.n}</b><span class="tx">${d.d}</span></span></div>`).join('')}
<h3>「${v.n}」のグラフ</h3>${L.m.length > 1 ? `<div class="sg">${L.m.map((m, i) => `<button data-a="mi" data-v="${i}" class="${i === mi ? 'on' : ''}" aria-pressed="${i === mi}">${m.n}</button>`).join('')}</div>` : ''}<canvas class="ch" id="ch" role="img" aria-label="${v.n}と${M.n}のグラフ"></canvas><p class="sub">${v.o ? '条件をそろえた実験だけをならべている。' : '青い線は、ほかの条件をそろえた実験。うすい丸はそれいがい。'}</p>
<p class="wn">${ok ? 'データが集まった。もっとふやしてもいいし、まとめてもいい。' : `まとめるには、「${v.n}」を変えた実験があと${need(v) - n}種類いる。`}<br>ヒント：${L.tip[l.tr.length % L.tip.length]}</p>
<button class="go" data-a="step" data-v="set">条件を変えて、もう一回！</button>${V.id === 'plane' ? '<button class="go b" data-a="same">同じ条件でもう一回</button>' : ''}<button class="go b" data-a="step" data-v="${l.vk && l.hy ? 'rep' : 'q'}" ${ok || !l.vk || !l.hy ? '' : 'disabled'}>${l.vk && l.hy ? '研究をまとめて発表する' : '調べる条件を決めて研究にする'}</button>
<details><summary>自分の記録ランキング</summary><table>${[...l.tr].filter(q => q.p.env !== 'moon').sort((a, b) => b.m[rk(V.id)] - a.m[rk(V.id)]).slice(0, 5).map((q, i) => `<tr><td>${i + 1}位</td><td>${L.vars.map(z => vtxt(z, q.p[z.k])).join('・')}</td><td>${head(V.id, q.m)}</td></tr>`).join('') || '<tr><td>地球での実験をすると、ここにのる。</td></tr>'}</table></details>`;
  },
  rep() {
    const L = LABS[V.id], l = lab(V.id), v = vdef(L, l.vk), pt = means(v, series(L, l.vk, l.tr).tr, 'v'), sh = shape(v, pt, L.low), hit = String(sh) === String(l.hy), top = pt.reduce((a, b) => b[1] > a[1] ? b : a), low = pt.reduce((a, b) => b[1] < a[1] ? b : a);
    const fact = sh === 'none' ? `このデータでは、「${v.n}」を変えても結果はほとんど同じ。` : `一番大きかったのは ${vtxt(v, top[0])} で ${L.m[0].f(top[1])}。一番小さかったのは ${vtxt(v, low[0])} で ${L.m[0].f(low[1])}。`;
    const fb = !l.jd ? '' : l.jd === 'un' ? 'それも大切な答え。もっと条件をふやすと、はっきりするかもしれない。' : (l.jd === 'yes') === hit ? `データもそう見える。${hit ? '予想どおり！' : 'ちがったことに気づけたのが、大きな発見。'}` : `データは「${hyText(L, v, sh)}」に近く見える。グラフをもう一度たしかめよう。`;
    return `${stepBar(6)}<h2>研究をまとめよう</h2><p>予想：${hyText(L, v, l.hy)}</p><canvas class="ch" id="ch" role="img" aria-label="${v.n}と${L.m[0].n}のグラフ"></canvas><p>${fact}</p>
<h3>予想とくらべてどうだった？</h3><div class="pk">${[['yes', '予想どおりだった'], ['no', '予想とちがった'], ['un', 'まだ分からない']].map(j => `<button data-a="jd" data-v="${j[0]}" class="${l.jd === j[0] ? 'on' : ''}">${j[1]}</button>`).join('')}</div>${fb ? `<p class="wn">${fb}</p>` : ''}
${l.jd ? `<details${l.jd === 'un' ? '' : ' open'}><summary>どうしてそうなる？</summary><p>${L.why}</p></details>
<h3><label for="cm">考察（自分の言葉で）</label></h3><div class="sg">${['グラフを見ると、', 'その理由は、', 'おどろいたのは、'].map(s => `<button data-a="ins" data-v="${s}">${s}</button>`).join('')}</div><textarea id="cm" maxlength="240" placeholder="わかったことと、そう考えた理由を書こう"></textarea>
<h3><label for="nx">次に調べたいこと</label></h3><div class="sg">${L.next.map(s => `<button data-a="nx" data-v="${s}">${s}</button>`).join('')}</div><textarea id="nx" maxlength="120" style="min-height:60px"></textarea>
<h3><label for="nm">レポートにのせる名前</label></h3><input type="text" id="nm" maxlength="14" placeholder="ニックネームでもいい">
<button class="go" data-a="mk">レポートを作る</button><div id="rp"></div>` : ''}<button class="go b" data-a="step" data-v="real">家での本当の実験も書く</button><button class="go b" data-a="new">べつの疑問を調べる</button>`;
  },
  real() {
    const L = LABS[V.id], H = L.home, l = lab(V.id); return `<h2>家でやる本当の実験</h2><p>ゲームの結果とは分けて記録する。レポートでも「本当の実験」と書かれる。</p><h3>用意する物</h3><p>${H.need}</p><h3>やり方</h3><ol>${H.how.map(s => `<li>${s}</li>`).join('')}</ol><p class="wn r"><b>注意：</b>${H.care}</p><h3>はかった結果</h3><div class="rr sub" style="margin-top:4px"><span>条件</span><span>結果</span><span></span></div><div id="rows">${(l.real.length ? l.real : [{}, {}, {}]).map((_, i) => `<div class="rr"><input type="text" id="rc${i}" maxlength="20" aria-label="${i + 1}つ目の条件" placeholder="${i ? '' : '例：' + H.c}"><input type="text" id="rv${i}" maxlength="20" aria-label="${i + 1}つ目の結果" placeholder="${i ? '' : '例：' + H.v}"><button data-a="del" data-v="${i}" aria-label="${i + 1}行目を消す">×</button></div>`).join('')}</div>${l.real.length < 8 ? '<button class="go b" data-a="add">行をふやす</button>' : ''}<h3><label for="rn">気づいたこと</label></h3><textarea id="rn" maxlength="200"></textarea><button class="go" data-a="step" data-v="${l.jd && tries(l) >= need(vdef(L, l.vk) || L.vars[0]) ? 'rep' : l.tr.length ? 'res' : 'q'}">ゲームの研究へもどる</button>`;
  },
  get() { const L = LABS[V.id], d = last.found[V.gi]; return `<p class="sub">「${d.n}」を発見！</p><h2 class="nr" style="font-size:36px;color:var(--red)">${d.c}</h2><p>が仲間になった！ 町に住みはじめたよ。</p>` },
  note() {
    return `<h2>研究ノート</h2><p>研究ポイント <b>${S.pt}</b></p><h3>実験室の設備</h3>${GEAR.map(g => `<div class="ge"><span><b>${g[1]}</b><span class="sub">${g[3]}</span></span><button data-a="buy" data-v="${g[0]}" ${S.gear[g[0]] || S.pt < g[2] ? 'disabled' : ''}>${S.gear[g[0]] ? '設置ずみ' : `${g[2]}ポイント`}</button></div>`).join('')}
<h3>フシギ図鑑 ${nd()}/${TOTAL}</h3><p>実験で発見すると、仲間になる。影の子はヒントを読んでさがそう。</p>${IDS.map(id => `<h3 style="font-size:17px">${LABS[id].n}</h3><div class="zg">${LABS[id].disc.map((d, i) => S.disc[d.id] ? `<div class="f"><img src="${thumb(id, i)}" alt=""><b class="mk">${d.c}</b><b>${d.n}</b><span class="sr tx">${d.d}</span></div>` : `<button data-a="lab" data-v="${id}"><img src="${thumb(id, i)}" alt=""><b class="mk">？？？</b><span class="sr">ヒント：${d.h}</span></button>`).join('')}</div>`).join('')}
<h3>設定</h3><div class="sg"><button data-a="ruby" class="${S.ruby ? 'on' : ''}" aria-pressed="${!!S.ruby}">ふりがな</button><button data-a="snd" class="${S.snd ? 'on' : ''}" aria-pressed="${!!S.snd}">音</button><button data-a="wipe">${wipe ? '本当に全部消す' : '記録を全部消す'}</button></div><p class="sub" style="margin-top:14px">実験の数値は、かんたんな式で計算したモデルです。本物の測定値ではありません。</p><button class="go b" data-a="home">町へもどる</button>`;
  }
};
const lock = x => (x === 'moon' || x === 'deep') && !S.gear.sp;
const warn = (ch, l) => ch.length > 1 ? `<p class="wn r">前の実験から${ch.length}つ変えている（${ch.map(v => v.n).join('・')}）。どれのせいか分からなくなるかも。</p>` : '';

const cur = () => V.view === 'lab' ? V.step : V.view;
function draw(keep) {
  const c = cur(), y = panel.scrollTop; panel.innerHTML = c === 'run' ? `${stepBar(3)}<h2>実験中…</h2><p>何が起きるか、よく見よう。画面を指でなぞると、向きを変えられる。</p>` : P[c]();
  app.className = (V.view === 'home' ? 'home ' : c === 'run' || c === 'get' ? 'run ' : '') + (S.ruby ? 'rb' : ''); if (S.ruby) addRuby(panel); panel.scrollTop = keep ? y : 0;
  const l = V.id && S.labs[V.id], bind = (id, o, k) => { const e = $('#' + id); if (e) { e.value = o[k] || ''; e.oninput = () => { o[k] = e.value; save() } } };
  if (c === 'rep') { bind('cm', l, 'cm'); bind('nx', l, 'nx'); bind('nm', S, 'name') }
  if (c === 'real') { if (!l.real.length) l.real = [1, 2, 3].map(() => ({ c: '', v: '' })); l.real.forEach((r, i) => { bind('rc' + i, r, 'c'); bind('rv' + i, r, 'v') }); bind('rn', l, 'rn') }
  $('#top').innerHTML = V.view === 'home' ? `<u></u>${btnS()}` : `<button data-a="${V.view === 'note' ? 'home' : 'back'}" aria-label="もどる">${IC.back}</button><u></u>${S.gear.gl && V.view === 'lab' ? `<button data-a="glass" aria-pressed="${!!glass}">力メガネ</button>` : ''}${btnS()}`;
  $('#hud').innerHTML = c === 'get' ? '<button class="go" style="width:auto;margin:0;padding:0 34px" data-a="got">やったー！</button>' : c === 'set' ? l.tr.length && LABS[V.id].bet ? LABS[V.id].bet.map((b, i) => `<button class="go be" data-a="run" data-v="${i}">${b}</button>`).join('') : '<button class="go" style="width:auto;margin:0;padding:0 30px" data-a="run">実験スタート！</button>' : c === 'run' ? '<button data-a="fast">早送り</button><button data-a="skip">結果を見る</button>' : c === 'res' || c === 'q' ? '<button data-a="replay">もう一度見る</button>' : '';
  $('#spots').hidden = V.view !== 'home'; if (V.view !== 'home') $('#spots').innerHTML = ''; else { $('#spots').innerHTML = IDS.map(id => { const done = S.labs[id]?.tr.length; return `<button data-a="lab" data-v="${id}" class="${done ? 'f' : ''}"><i>${done ? '✓' : '？'}</i>${SHORT[id]}</button>` }).join('') }
  graph();
}
const btnS = () => `<button data-a="snd" aria-label="音" aria-pressed="${!!S.snd}" style="background:#fff">${S.snd ? IC.on : IC.off}</button>`;
const graph = () => { const e = $('#ch'); if (!e) return; const L = LABS[V.id], l = lab(V.id), d = Math.min(3, devicePixelRatio || 1), w = e.clientWidth, h = e.clientHeight; e.width = w * d; e.height = h * d; const c = e.getContext('2d'); c.scale(d, d); const g = getComputedStyle(panel), k = getComputedStyle($('.big') || $('h2')); const dark = getComputedStyle(document.body).color.match(/\d+/)[0] > 128; chart(c, 0, 0, w, h, L, l.vk || L.vars[0].k, l.tr, cur() === 'rep' ? 0 : mi, dark ? { ink: '#eef2ff', sub: '#b3bfe0', grid: '#2b3b6c', line: '#7db4ff', dot: '#ff8595', dim: '#7f8fbb' } : PAL) };

/* ---- 実験 ---- */
const model = (id, p, seed) => { const r = LABS[id].run(p, seed); r.sec = r.sec ?? 0; return r };
const show = (id, p, on) => { R = model(id, p); run = { id, p: { ...p }, r: R, r0: id === 'ice' ? simIce({ ...p, wrap: 'none', salt: 0, wind: 0 }) : null, on, t: now(), sp: 1, off: 0, best: best(id, p)?.m.v || 0 }; if (LABS[id].sling) run.ghosts = [] };
const start = b => { const id = V.id, l = lab(id); V.bet = b === '0' || b === '1' ? +b : -1; shook = 0; show(id, l.p, 1); if (id === 'plane') { R = run.r = model(id, l.p, l.tr.length * 7 + 3); } if (LABS[id].sling) run.ghosts = l.tr.slice(-3).map(t => model(id, t.p, id === 'plane' ? t.s : 0).path); run.live = 1; { const B = best(id, l.p), k = rk(id); run.rec = B ? run.r[k] > B.m[k] : run.r[k] > 0 } V.step = 'run'; snd.go(); draw() };
const store = (id, p, r, s) => { const L = LABS[id], l = lab(id), B = best(id, p), k = rk(id), m = {}; for (const q of L.m) m[q.k] = +(+r[q.k]).toFixed(3); const dup = l.tr.some(t => L.vars.every(v => t.p[v.k] === p[v.k])); const rec = p.env !== 'moon' && !!B && m[k] > B.m[k]; l.tr.push({ p: { ...p }, m, s }); if (l.tr.length > 60) { const i = l.tr.findIndex(t => t !== best(id)); l.tr.splice(i, 1) } gain(dup ? 2 : 10); if (rec) gain(15); const found = L.disc.filter(d => !S.disc[d.id] && d.t(p, r)); for (const d of found) { S.disc[d.id] = 1; gain(40) } let miss = 0; const M = mission(); if (M[0] === id && S.miss !== day() && M[2](p, r)) { S.miss = day(); S.mc++; miss = 1; gain(80) } return { rec, found, miss } };
const reveal = i => { V.step = 'get'; V.gi = i; run.off = 1e3; V.gt = now(); Object.assign(G.cam, { yaw: 0, pitch: .12, dist: 8 }); snd.fan(); draw() };
const finish = () => {
  if (!run?.live) return; run.live = 0; run.off = 1e3; const l = lab(V.id), pv = l.tr[l.tr.length - 1]; last = store(V.id, run.p, run.r, l.tr.length * 7 + 3);
  if (V.bet >= 0 && pv) { const d = run.r.v - pv.m.v, f = Math.abs(d) / Math.max(.01, Math.abs(pv.m.v), Math.abs(run.r.v)); last.bet = f < .015 ? 'same' : (d > 0) === (V.bet === 0) ? 'hit' : 'no'; if (last.bet === 'hit') { S.combo++; last.bp = Math.min(25, S.combo * 5); gain(last.bp) } else if (last.bet === 'no') S.combo = 0 }
  save(); if (last.found.length) return reveal(0); V.step = 'res'; V.rt = last.rec || last.bet === 'hit' || last.miss ? now() : 0; last.rec || last.miss ? snd.win() : last.bet === 'hit' ? snd.find() : snd.ok(); draw() };
const robo = () => { const L = LABS[V.id], l = lab(V.id), v = vdef(L, l.vk), xs = v.o ? v.o.map(o => o[0]).filter(x => !lock(x)) : [0, 1, 2, 3, 4].map(i => +(v.min + Math.round((v.max - v.min) * i / 4 / v.st) * v.st).toFixed(2)); const a = { rec: 0, found: [], miss: 0, robo: xs.length }; for (const x of xs) { const p = { ...l.p, [v.k]: x }, s = l.tr.length * 7 + 3, r = model(V.id, p, V.id === 'plane' ? s : 0), o = store(V.id, p, r, s); a.rec = a.rec || o.rec; a.miss = a.miss || o.miss; a.found.push(...o.found) } last = a; show(V.id, l.tr[l.tr.length - 1].p, 1); run.off = 1e3; V.step = 'res'; save(); if (a.found.length) return reveal(0); snd.find(); draw() };

let pages = null, shook = 0, sl = null;
const ACT = {
  home() { V = { view: 'home', id: '', step: 'q' }; run = null; wipe = 0; Object.assign(G.cam, { yaw: .15, pitch: .5, dist: 21 }); draw() },
  back() { const c = V.step; if (c === 'get') return ACT.got(); if (c === 'q' || !run) return ACT.home(); if (c === 'hy' || V.free && c === 'set' && !lab(V.id).tr.length) return go('q'); if (c === 'set') return go(lab(V.id).tr.length ? 'res' : 'hy'); if (c === 'run') { run.live = 0; return go('set') } if (c === 'rep') return go('res'); if (c === 'real') return go(lab(V.id).tr.length ? 'res' : 'q'); go('q') },
  note() { V = { view: 'note' }; run = null; Object.assign(G.cam, { yaw: .15, pitch: .5, dist: 21 }); draw() },
  quick() { ACT.lab('volcano'); Object.assign(lab('volcano').p, { size: 'pool', soda: 6, vin: 100, soap: 2 }); ACT.step('free'); start() },
  got() { if (V.gi + 1 < last.found.length) return reveal(V.gi + 1); cam(V.id); V.step = 'res'; V.rt = last.rec || last.bet === 'hit' ? now() : 0; draw() },
  lab(id) { V = { view: 'lab', id, step: 'q' }; last = null; mi = 0; cam(id); lab(id); go('q') },
  vk(k) { const l = lab(V.id); if (l.vk !== k) { l.vk = k; l.hy = ''; l.jd = '' } V.free = 0; save(); go('hy') },
  hy(h) { const l = lab(V.id), v = vdef(LABS[V.id], l.vk); l.hy = v.o ? v.o.map(o => o[0]).find(o => String(o) === h) ?? 'none' : h; l.jd = ''; save(); go('set') },
  step(s) { if (s === 'free') { V.free = 1; s = 'set' } go(s) },
  opt(x, e) { const v = vdef(LABS[V.id], e.dataset.k); lab(V.id).p[v.k] = v.o.find(o => String(o[0]) === x)[0]; upd() },
  pan(i) { const p = lab(V.id).p, a = [...p.dg]; a[i] = (+a[i] + 1) % 4; p.dg = a.join(''); upd() },
  nud(d, e) { const v = vdef(LABS[V.id], e.dataset.k), p = lab(V.id).p; p[v.k] = +clamp(p[v.k] + v.st * d, v.min, v.max).toFixed(2); upd() },
  run: b => start(b), same: () => start(), robo, skip: finish,
  fast() { if (run) { const s = (now() - run.t) * run.sp + run.off; run.off = s; run.t = now(); run.sp = 4 } },
  replay() { if (run) { run.t = now(); run.off = 0; run.sp = 1; run.on = 1 } },
  mi(i) { mi = +i; draw(1) }, glass() { glass ^= 1; draw(1) }, snd() { S.snd ^= 1; save(); draw(1); snd.tap() }, ruby() { S.ruby ^= 1; save(); draw(1) },
  jd(j) { const l = lab(V.id); l.jd = j; save(); draw(1) },
  ins(s) { const e = $('#cm'); e.value += s; e.oninput(); e.focus() }, nx(s) { const e = $('#nx'); e.value = s; e.oninput() },
  new() { const l = lab(V.id); l.vk = l.hy = l.jd = l.cm = l.nx = ''; save(); go('q') },
  async mk() { const l = lab(V.id); try { await Promise.race([Promise.all([document.fonts.load('40px "Yusei Magic"', LABS[V.id].q), document.fonts.load('24px "BIZ UDPGothic"', '研究'), document.fonts.load('bold 24px "BIZ UDPGothic"', '研究')]), new Promise(r => setTimeout(r, 4000))]) } catch (e) { } pages = reportPages({ L: LABS[V.id], st: l, name: S.name, date: day().replace(/-/g, '/') }); if (!l.rep[l.vk]) { l.rep[l.vk] = 1; gain(100); toast('研究発表 +100'); snd.win() } save();
    const b = $('#rp'); if (!b) return; b.innerHTML = `<h3>できあがり！</h3><button class="rp" data-a="zoom" aria-label="レポートを大きく見る">${pages.map((p, i) => `<img alt="自由研究レポート ${i + 1}ページ目" src="${p.toDataURL('image/jpeg', .85)}">`).join('')}</button><p class="sub">タップすると大きくなる。</p><button class="go" data-a="pdf" id="pdf" hidden>PDFを保存する</button><p id="pm" class="sub" role="status"></p>`; b.scrollIntoView({ block: 'start', behavior: 'smooth' });
    const dl = await window.claude?.use?.('downloads').catch(() => null); const e = $('#pdf'); if (e && dl) e.hidden = false; else if ($('#pm')) $('#pm').textContent = 'この画面ではPDFを保存できない。レポートを大きくして、スクリーンショットで残そう。' },
  zoom(_, e) { e.classList.toggle('z') },
  async pdf() { const m = $('#pm'); try { const dl = await window.claude.use('downloads'); await dl.save({ filename: `自由研究_${LABS[V.id].n}.pdf`, data: toPDF(pages) }); if (m) m.textContent = 'PDFをわたした。先生や家の人に見せよう。' } catch (e) { if (m) m.textContent = e?.code === 'declined' ? '保存をやめた。' : '保存できなかった。Claudeをブラウザで開いて、もう一度ためしてみよう。' } },
  add() { const y = panel.scrollTop; lab(V.id).real.push({ c: '', v: '' }); save(); draw(1); panel.scrollTop = y }, del(i) { const r = lab(V.id).real; r.splice(+i, 1); if (!r.length) r.push({ c: '', v: '' }); save(); draw(1) },
  buy(k) { const g = GEAR.find(q => q[0] === k); if (S.pt < g[2] || S.gear[k]) return; S.pt -= g[2]; S.gear[k] = 1; if (k === 'gl') glass = 1; save(); snd.win(); toast(`${g[1]}を手に入れた！`); draw(1) },
  wipe() { if (!wipe) { wipe = 1; draw(1); return } S = fresh(); wipe = 0; save(); draw() }
};
const CAM = { plane: [.12, .2, 9.5], bridge: [.3, .2, 14.5], ice: [.1, .3, 14], plant: [.2, .2, 13.5], quake: [.35, .16, 13], egg: [.12, .16, 11.5], volcano: [.1, .16, 12.5], rocket: [.12, .16, 12] }, cam = id => Object.assign(G.cam, { yaw: CAM[id][0], pitch: CAM[id][1], dist: CAM[id][2] });
function go(s) { V.step = s; const l = lab(V.id); if (s === 'q') show(V.id, LABS[V.id].p0, 1); else if (s === 'set' || s === 'hy') { show(V.id, l.p, 0); if (l.tr.length) last = last || {} } else if (s === 'res' || s === 'rep') { const t = l.tr[l.tr.length - 1]; if (t && !(run && run.on && run.off > 100)) { show(V.id, t.p, 1); if (V.id === 'plane') R = run.r = model('plane', t.p, t.s); run.off = 1e3 } } draw() }
function upd() { const l = lab(V.id); save(); show(V.id, l.p, 0); draw(1) }

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (!['run', 'same', 'snd'].includes(a)) snd.tap(); const id = b.id, sel = `[data-a="${a}"]${b.dataset.k ? `[data-k="${b.dataset.k}"]` : ''}${b.dataset.v !== undefined ? `[data-v="${b.dataset.v}"]` : ''}`; ACT[a](b.dataset.v, b); if (['opt', 'nud', 'pan', 'mi', 'jd', 'ruby', 'snd', 'glass'].includes(a)) document.querySelector(sel)?.focus({ preventScroll: true }) });
/* スライダー：動かしている間はパネルを作り直さない */
panel.addEventListener('input', e => { const t = e.target; if (t.type !== 'range') return; const v = vdef(LABS[V.id], t.dataset.k), l = lab(V.id); l.p[v.k] = +(+t.value).toFixed(2); $('#o-' + v.k).textContent = vtxt(v, l.p[v.k]); show(V.id, l.p, 0); const pr = l.tr[l.tr.length - 1]; $('#warn').innerHTML = pr ? warn(LABS[V.id].vars.filter(q => pr.p[q.k] !== l.p[q.k]), l) : ''; save() });

/* 指・マウスで見回す */
const st = $('#stage'), pt = new Map(); let pin = 0;
st.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; if (V.view === 'lab' && V.step === 'set' && LABS[V.id].sling && !pt.size) { sl = { id: e.pointerId, x: e.clientX, y: e.clientY, on: 0 }; cam(V.id) } pt.set(e.pointerId, [e.clientX, e.clientY]); try { st.setPointerCapture(e.pointerId) } catch (x) { } });
st.addEventListener('pointermove', e => { const o = pt.get(e.pointerId); if (!o) return; if (sl && pt.size > 1) sl = null; if (sl) { const dx = sl.x - e.clientX, dy = e.clientY - sl.y, d = Math.hypot(dx, dy); if (d > 14) { sl.on = d; const L = LABS[V.id], p = lab(V.id).p, a = vdef(L, 'ang'), put = (v, x) => { p[v.k] = +clamp(v.min + Math.round((x - v.min) / v.st) * v.st, v.min, v.max).toFixed(2) }; put(a, Math.atan2(dy, dx) * 57.3); const w = vdef(L, 'pow') || vdef(L, 'air'); put(w, w.min + (w.max - w.min) * clamp((d - 20) / 130)); show(V.id, p, 0); for (const v of [a, w]) { const q = $('#o-' + v.k), z = $('#r-' + v.k); if (q) q.textContent = vtxt(v, p[v.k]); if (z) z.value = p[v.k] } sl.t = `${vtxt(a, p.ang)}　${w.n} ${vtxt(w, p[w.k])}`; if (Math.floor(d / 22) !== sl.n) { sl.n = Math.floor(d / 22); beep(220 + d * 2.2, 0, .05, 'square', .03) } } return } if (pt.size === 1) { G.cam.yaw -= (e.clientX - o[0]) * .007; G.cam.pitch = clamp(G.cam.pitch + (e.clientY - o[1]) * .005, .05, 1.35) } pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) G.cam.dist = clamp(G.cam.dist * pin / d, 6, 30); pin = d } });
for (const x of ['pointerup', 'pointercancel']) st.addEventListener(x, e => { pt.delete(e.pointerId); pin = 0; if (sl && sl.id === e.pointerId) { const f = sl.on > 34 && x === 'pointerup'; sl = null; if (f) { save(); start() } } });
st.addEventListener('wheel', e => { e.preventDefault(); G.cam.dist = clamp(G.cam.dist * (1 + Math.sign(e.deltaY) * .07), 6, 30) }, { passive: false });

/* ---- 毎フレーム ---- */
const lb = $('#labels'), pool = [], still = matchMedia('(prefers-reduced-motion:reduce)').matches; let crashed = 0;
function frame(T) {
  const W = st.clientWidth, H = st.clientHeight, d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (!w || !h) return; if (G.cv.width !== w || G.cv.height !== h) { G.cv.width = w; G.cv.height = h }
  const zm = G.cam.zoom || 1; if (run) { const L = LABS[run.id], hitT = run.id === 'bridge' ? 5 : run.id === 'quake' ? run.r.fail >= 0 ? run.r.tf : 0 : run.id === 'egg' ? run.r.t + .7 : 0; let s = run.on ? (now() - run.t) * run.sp + run.off : 0; if (hitT && run.off < 100) { const a = hitT - .12; if (s > a) s = s < a + 1.2 ? a + (s - a) / 3 : s - .8 } if (V.step === 'get') { getScene(V.id, LABS[V.id].disc.indexOf(last.found[V.gi]), now() - V.gt, T) } else SC[run.id](run.p, run.r, s, T, { on: run.on, gl: glass && S.gear.gl, ghosts: run.ghosts, best: run.best, r0: run.r0, rec: run.rec }); if (sl?.on) G.label(G.cam.tx, 3.4, 0, sl.t, 'big'); if (V.step === 'res' && V.rt) confetti(now() - V.rt, G.cam.tx, G.cam.ty - .5, 0, 2.1 * (G.cam.zoom || 1)); const bang = hitT || { volcano: 1, rocket: .6, plane: .4 }[run.id] || 0; if (run.on && run.off < 100 && bang) { if (s > bang && !crashed) { crashed = 1; if (run.id === 'rocket' || run.id === 'plane') snd.whoosh(); else if (run.id === 'egg' && run.r.ok) snd.pop(); else snd.bam(); shook = run.id === 'plane' || run.id === 'egg' && run.r.ok ? 0 : now() } else if (s < bang) crashed = 0 } if (shook && !still && V.step !== 'get') { const q = now() - shook; if (q < .6) { G.cam.ty += Math.sin(q * 70) * .16 * (1 - q / .6); G.cam.tx += Math.sin(q * 57) * .1 * (1 - q / .6) } } if (run.live && s > L.sec(run.r)) finish() } else { townScene(T, pals()); if (!pt.size && !still && V.view === 'home') G.cam.yaw = .15 + Math.sin(T * .12) * .35 }
  if (run && V.step !== 'get' && run.id === V.zid) G.cam.zoom = zm + (G.cam.zoom - zm) * .08; V.zid = V.step === 'get' ? 0 : run?.id; G.render(T, w, h);
  let n = 0; for (const [x, y, z, t, c] of G.labels) { const q = G.proj(x, y, z); if (!q || q[0] < -.1 || q[0] > 1.1 || q[1] < -.1 || q[1] > 1.1) continue; const e = pool[n] || (pool[n] = lb.appendChild(document.createElement('span'))); if (e._t !== t) { e.textContent = e._t = t; e._w = 0 } if (e._c !== c) { e.className = e._c = c || ''; e._w = 0 } if (!e._w) { e.style.display = ''; e._w = e.offsetWidth; e._h = e.offsetHeight } e.style.display = ''; const px = clamp(q[0] * W, e._w / 2 + 4, W - e._w / 2 - 4), py = clamp(q[1] * H, e._h / 2 + (c === 'big' ? 60 : 4), H - e._h / 2 - 4); e.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; n++ } for (; n < pool.length; n++) pool[n].style.display = 'none';
  if (V.view === 'home') { const bs = $('#spots').children; const at = []; IDS.forEach((id, i) => { const b = bs[i], q = G.proj(...SPOTS[id]); if (!b || !q) return; const bw = b._w || (b._w = b.offsetWidth); at.push({ b, w: bw, x: clamp(q[0] * W, bw / 2 + 6, W - bw / 2 - 6), y: clamp(q[1] * H, 26, H - 26) }) });
    /* 名札が重ならないように、上下へ少しずらす */ for (let n = 0; n < 12; n++) for (const a of at) for (const c of at) if (a !== c && a.y <= c.y && Math.abs(a.x - c.x) < (a.w + c.w) / 2 + 3) { const o = 40 - (c.y - a.y); if (o > 0) { a.y = clamp(a.y - o / 2, 26, H - 26); c.y = clamp(c.y + o / 2, 26, H - 26) } }
    for (const a of at) { const b = a.b, k = b._x === undefined ? 1 : .15; b._x = (b._x ?? a.x) + (a.x - (b._x ?? a.x)) * k; b._y = (b._y ?? a.y) + (a.y - (b._y ?? a.y)) * k; b.style.transform = `translate(${b._x}px,${b._y}px) translate(-50%,-50%)` } }
}
const loop = () => { if (!window.__stop) { try { frame(now()) } catch (e) { console.error(e) } } requestAnimationFrame(loop) };

const begin = d => {
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (good(j)) S = Object.assign(fresh(), j) } catch (e) { }
  if (good(d?.S) && d.S.ts >= S.ts) S = Object.assign(fresh(), d.S);
  if (!G.ok) { panel.innerHTML = '<h1 class="logo">自由研究 KING</h1><p>この端末では3Dを表示できませんでした。ChromeかSafariを新しくして、もう一度開いてください。</p>'; return }
  ACT.home(); if (d?.V?.view === 'lab' && LABS[d.V.id]) { V = d.V; if (V.step === 'run' || V.step === 'get') V.step = V.step === 'get' ? 'res' : 'set'; cam(V.id); go(V.step) }
  loop(); boot(); addEventListener('resize', graph); document.fonts?.ready.then(() => { graph(); for (const b of $('#spots').children) b._w = 0; for (const e of pool) e._w = 0 }); new MutationObserver(graph).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
};
window.__t = { get S() { return S }, get V() { return V }, get run() { return run }, ACT, frame, now, set S(x) { S = x } };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, V: { view: V.view, id: V.id, step: V.step, free: V.free } })); hot?.ready ? hot.ready(begin) : begin(hot?.data ?? {});
}
