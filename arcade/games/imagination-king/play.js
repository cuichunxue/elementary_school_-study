// 冒険モード：つくる ⇄ うごかす
const $ = i => document.getElementById(i), rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KEY = 'imagination-king-v1';
const S = Object.assign({ found: {}, inv: {}, crea: [], city: {}, ideas: [], hyp: [], act: {}, made: [], mute: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const act = (k, n = 1) => { S.act[k] = (S.act[k] || 0) + n; save(); };
let AC; const snd = (f, d = .12, type = 'triangle', to = f, v = .12, at = 0) => { if (S.mute) return; try { AC = AC || new (window.AudioContext || webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) { } };
const SFX = { tap: () => snd(620, .07), put: () => snd(300, .12, 'triangle', 520), mix: () => [440, 660, 990].forEach((f, i) => snd(f, .16, 'triangle', f * 1.1, .12, i * .07)), jump: () => snd(330, .16, 'square', 700, .05), boing: () => snd(180, .3, 'sine', 900, .2), splash: () => snd(500, .4, 'sawtooth', 60, .07), flip: () => snd(200, .5, 'sine', 1100, .14), win: () => [523, 659, 784, 1047].forEach((f, i) => snd(f, .3, 'triangle', f, .14, i * .11)), no: () => snd(220, .15, 'sine', 150) };
// 曲：世界ごとに調とテンポが変わる、その場で作るBGM
const BGM = { th: 'sky', n: 0, at: 0, KEY: { grass: [60, 112], candy: [65, 124], lava: [57, 104], sky: [62, 108], space: [59, 92] }, CH: { grass: [0, 5, 7, 0, 9, 5, 7, 7], lava: [0, 8, 5, 7, 0, 3, 8, 7], space: [0, 9, 5, 7, 4, 9, 5, 7] }, MEL: [4, 2, 0, 2, 4, 4, 7, -1, 5, 4, 2, 4, 5, 7, 4, -1, 7, 9, 7, 4, 2, 4, 0, -1, 2, 2, 4, 5, 4, 2, 0, -1],
  run() { if (S.mute || !AC || AC.state !== 'running' || document.hidden) { BGM.at = 0; return; } if (!BGM.g) { BGM.g = AC.createGain(); BGM.g.gain.value = .5; BGM.g.connect(AC.destination); } const [k, bpm] = BGM.KEY[BGM.th], st = 30 / bpm; if (BGM.at < AC.currentTime) BGM.at = AC.currentTime + .06; while (BGM.at < AC.currentTime + .3) { BGM.step(BGM.n++, k, st, BGM.at); BGM.at += st; } },
  note(m, t, d, v, ty) { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(BGM.g); o.start(t); o.stop(t + d + .02); },
  step(n, k, st, t) { const mn = BGM.th === 'lava', C = (BGM.CH[BGM.th] || BGM.CH.grass)[(n >> 3) % 8], b = n % 8, q = mn ? [0, 3, 7] : [4, 9].includes(C) ? [0, 3, 7] : [0, 4, 7], N = BGM.note; if (b === 0 || b === 5) N(k - 24 + C, t, st * 2.6, .17, 'triangle'); if (b % 2 === 0) q.forEach((x, i) => N(k + C + x - (C > 6 ? 12 : 0), t + i * .012, st * 1.5, .028, 'sine')); if (b % 4 === 2) N(96, t, .04, .018, 'square'); const m = BGM.MEL[(n >> 1) % 32]; if (n % 2 === 0 && m >= 0 && (n >> 6) % 4 !== 3) N(k + 12 + (mn ? { 0: 0, 2: 3, 4: 5, 5: 7, 7: 8, 9: 12 }[m] : m), t, st * 2.2, .055, 'triangle'); if (BGM.th === 'space' && b % 2) N(k + 24 + q[(n >> 1) % 3], t, st, .016, 'sine'); }
};
setInterval(() => BGM.run(), 90);
let toastT; const toast = (s, ms = 2200) => { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };

let fx = []; // かけら
const burst = (x, y, z, cs, n = 16, v = 6) => { for (let i = 0; i < n; i++) fx.push({ x, y, z, vx: rnd(-v, v), vy: rnd(0, v * 1.3), vz: rnd(-v, v) * .5, r: rnd(.1, .3), c: cs[i % cs.length], t: rnd(.6, 1.3) }); };
const drawFx = dt => { fx = fx.filter(f => (f.t -= dt) > 0); for (const f of fx) { f.vy -= 12 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.d) { f.vy += 9 * dt; G.put('sph', M4.make(f.x, f.y, f.z, 0, 0, 0, f.r * Math.min(1.4, .5 + (.5 - f.t) * 3) * Math.min(1, f.t * 7)), f.c, .3); } else G.put('rb', M4.make(f.x, f.y, f.z, f.t * 6, f.t * 4, 0, f.r * Math.min(1, f.t * 3)), f.c, .4); } };
const dust = (x, y, n) => { for (let i = 0; i < n; i++) fx.push({ x: x + rnd(-.2, .2), y, z: rnd(-.2, .4), vx: rnd(-1.6, 1.6), vy: rnd(.5, 2.4), vz: rnd(-.4, .4), r: rnd(.12, .26), c: '#fffaf0', t: rnd(.25, .5), d: 1 }); };
const setPal = T => { BGM.th = Object.keys(THEME).find(k => THEME[k] === T); Object.assign(G.pal, { a: T.a, b: T.b, fog: T.fog }); };

const A = { st: null, design: [], run: false, sel: -1, mixing: false, mimic: 0, used: new Set(), inp: { x: 0, j: false, jb: 0 }, view: { x: 5, y: 2.5, w: 18 }, t: 0 };

function buildTerrain(st) {
  const T = { box: [], zone: [], ceil: [], deco: [] }; let x = -6, y = 0; T.x0 = x; const sd = (i => () => (i = (i * 16807) % 2147483647) / 2147483647)(st.seg.length * 977 + (st.n || '').length * 131 + 7);
  const B = (x0, x1, y0, y1, k) => T.box.push({ x0, x1, y0, y1, k });
  st.seg.forEach(([k, w, h, c], i) => {
    if (k === 'g' || k === 't') { B(x, x + w, -14, h, 'g'); y = h; if (k === 't') { B(x, x + w, h + c, h + c + 2.4, 'r'); } for (let q = x + .8; q < x + w - .6; q += 1.3 + sd() * 1.8) T.deco.push({ x: q, y: k === 't' ? h + c + 2.4 : h, z: -1.7 - sd() * .5, k: sd() < .45 ? 0 : sd() < .6 ? 1 : 2, s: .7 + sd() * .6 }); }
    if (k === 'i') { B(x, x + w, h - 1.2, h, 'i'); y = h; }
    if (k === 'w' || k === 'l') { B(x, x + w, -14, -2.6, 'b'); T.zone.push({ x0: x, x1: x + w, lv: -.5, k }); }
    if (i === st.seg.length - 1 || (k === 'i' && i === st.seg.length - 2)) if (!T.goal) T.goal = [x + w - 2.2, y];
    x += w;
  });
  T.x1 = x; T.ceil = st.ceil || [[T.x0 - 2, T.x1 + 2]]; for (const c of T.ceil) B(c[0], c[1], 9.4, 11.4, 'c'); if (st.low) B(st.low[0] + 4, st.low[1], st.low[2], st.low[2] + 1.3, 'r');
  T.bodies = T.box.map(b => { const o = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, a: 0, vx: 0, vy: 0, w: 0, im: 0, ii: 0, shapes: [Phys.box(b.x1 - b.x0, b.y1 - b.y0)], k: b.k }; Phys.upd(o); return o; });
  return T;
}
const allow = p => !(A.st.no || []).includes(p);
function openStage(st, id, opt = {}) {
  Object.assign(A, { st, id, opt, T: buildTerrain(st), design: opt.design || [], run: false, sel: -1, mixing: false, mimic: 0, used: new Set(), rules: opt.rules || {}, failed: false });
  A.view = { x: (A.T.x0 + A.T.x1) / 2, y: 2.6, w: Math.min(A.T.x1 - A.T.x0, 21) }; setPal(THEME[st.th]); show('play', scPlay); $('ttl').textContent = st.n; $('mis').textContent = st.m; scPlay.c = { x: A.T.goal[0], y: A.T.goal[1] + 1.4, w: 9 }; A.intro = opt.design ? 0 : 1.9; A.coach = id === 'hira0' && !(S.found[id] || []).length; build(); $('mis').classList.remove('pop'); void $('mis').offsetWidth; $('mis').classList.add('pop'); if (st.tip && !A.coach) toast('ヒント：' + st.tip, 6500);
}
const left = k => (A.st.tools[k] || 0) - A.design.reduce((s, o) => s + o.parts.filter(p => p.it === k && !(p.half === 2)).length, 0);
function build() { A.run = false; A.sel = -1; A.mixing = false; A.W = null; $('play').classList.remove('run'); $('win').hidden = true; panel(); found(); }
const found = () => { const n = (S.found[A.id] || []).length; $('fnd').innerHTML = A.opt.free ? 'じっけん' : Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'o' : ''}"></i>`).join('') + `<b>${n}</b>`; };

// ---- はじめての人への案内（「こわれた橋」だけ）
function coach() {
  const e = $('coach'); document.querySelectorAll('.hint').forEach(x => x.classList.remove('hint')); if (!A.coach || A.done) { e.hidden = true; return; }
  const D = A.design, big = D.find(o => o.parts.length > 1 || pDim(o.parts[0])[0] > 7.4), n = D.filter(o => o.parts[0].it === 'plank').length; let m, q;
  if (A.run) { m = '▶ をおして、旗まで歩こう！'; q = '#bR'; } else if (A.mixing) m = 'もう1まいの板をタップ！'; else if (big) { const g = Math.abs(big.x - 4.5) < 1.1 && big.y < 2.2; m = g ? 'かんぺき！「うごかす！」をおそう' : '長い板を指で引っぱって、川の上にのせよう'; q = g && '#go'; }
  else if (n > 1) { m = A.sel < 0 ? '板を1まいタップしてえらぼう' : '「合体」をおして、2まいをつなげよう'; q = A.sel >= 0 && '[data-p="mix"]'; } else if (A.sel >= 0) { m = '1まいだと川より短いね。「できた」をおそう'; q = '[data-p="done"]'; } else { m = n ? 'もう1まい、木の板を出そう' : 'まずは「木の板」をタップ！'; q = '[data-it="plank"]'; }
  e.hidden = false; e.firstElementChild.textContent = m; if (q) document.querySelector(q)?.classList.add('hint');
}
// ---- つくる画面のパネル
function panel() { panel0(); coach(); }
function panel0() {
  const o = A.design[A.sel], q = [];
  if (o) {
    const p = o.parts[0], c = (k, l, s = '') => q.push(`<button data-p="${k}"><b>${l}</b><small>${s}</small></button>`);
    if (A.mixing) { $('tray').innerHTML = `<p class="ask">合体させる相手の道具をタップしてね</p>`; $('pw').innerHTML = '<button data-p="cancel"><b>やめる</b></button>'; return; }
    $('tray').innerHTML = `<p class="ask"><strong>${esc(objName(o))}</strong>どの「はつめいの力」を使う？</p><button class="ok" data-p="done">できた</button>`;
    c('rot', 'まわす', '45度'); if (A.design.length > 1) c('mix', '合体', '2つを1つに'); if (!ITEMS[p.it].kin) { c('split', '分ける', o.parts.length > 1 ? 'バラバラ' : '半分に'); c('big', '大きく', '×' + p.s.toFixed(1)); c('small', '小さく', '×' + p.s.toFixed(1)); c('form', '形を変える', SHAPES[p.va]); c('dim', '立体に', 'あつさ×' + p.th); c('mat', '材料チェンジ', MATS[p.mat].n); c('fn', '機能プラス', FNS[p.fn].n); } c('del', 'けす', '');
  } else {
    $('tray').innerHTML = Object.keys(A.st.tools).map(k => { const n = left(k); return `<button class="it" data-it="${k}" ${n < 1 ? 'disabled' : ''}><img src="${TH[k]}" alt="" draggable="false"><b>${ITEMS[k].n}</b><i>${n}</i></button>`; }).join('') || '<p class="ask">道具はなし！ 自分の力だけで進もう。</p>';
    if (allow('mimic')) q.push(`<button data-p="mimic" class="${A.mimic ? 'on' : ''}"><b>生き物のまね</b><small>${MIMIC[A.mimic].n}${A.mimic ? '：' + MIMIC[A.mimic].d : ''}</small></button>`);
    if (allow('drone') && !A.design.some(o => o.parts[0].it === 'drone')) q.push('<button data-p="drone"><b>ドローンをよぶ</b><small>乗せて運ぶ</small></button>');
    if (A.st.tip) q.push('<button data-p="tip"><b>ヒント</b><small>見てみる</small></button>'); if (A.design.length) q.push('<button data-p="clear"><b>ぜんぶけす</b><small></small></button>');
  }
  $('pw').innerHTML = q.join('');
}
const objName = o => { const u = [...new Set(o.parts.map(p => p.it))]; return u.length === 1 ? (o.parts.length > 1 ? 'つなげた' : '') + ITEMS[u[0]].n : u.length === 2 ? invName(u[0], u[1]) : u.map(k => ITEMS[k].n).slice(0, 3).join('＋') + 'マシン'; };
function addItem(k, x, y) {
  if (k !== 'drone' && left(k) < 1) return; const o = { x, y, a: 0, parts: [part(k)] };
  if (k === 'umbrella') o.a = 0; A.design.push(o); A.sel = A.design.length - 1; settle(o); SFX.put(); panel(); return o;
}
// 地面にめりこんだら外へ出す
function settle(o) { center(o); for (let i = 0; i < 40; i++) { const b = toBody(o); let m = false; for (const s of A.T.bodies) { const h = Phys.over(s, b); if (h) { o.x += h.nx * (h.p[0][2] + .02); o.y += h.ny * (h.p[0][2] + .02); m = true; } } if (!m) break; } }
function merge(i, j) {
  const a = A.design[i], b = A.design[j]; if (i === j || !b) return;
  const pl = o => o.parts.every(p => p.it === 'plank' && !p.va), ln = o => { let m = 0; for (const p of o.parts) m = Math.max(m, Math.abs(p.x) + pDim(p)[0] / 2); return m; };
  if (pl(a) && pl(b) && Math.abs(Math.sin(a.a - b.a)) < .2) { const d = (b.x - a.x) * Math.cos(a.a) + (b.y - a.y) * Math.sin(a.a) < -.1 ? -1 : 1, q = (ln(a) + ln(b) - .12) * d; b.a = a.a; b.x = a.x + Math.cos(a.a) * q; b.y = a.y + Math.sin(a.a) * q; }
  for (let k = 0; k < 400; k++) { const x = toBody(a), y = toBody(b); if (Phys.over(x, y)) break; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, gx = Math.max(x.bb[0] - y.bb[2], y.bb[0] - x.bb[2]), gy = Math.max(x.bb[1] - y.bb[3], y.bb[1] - x.bb[3]); if (gx > 0) b.x += Math.sign(dx) * .06; else if (gy > 0) b.y += Math.sign(dy) * .06; else { b.x += dx / d * .06; b.y += dy / d * .06; } }
  const c = Math.cos(-a.a), s = Math.sin(-a.a), cb = Math.cos(b.a), sb = Math.sin(b.a);
  for (const p of b.parts) { const wx = b.x + p.x * cb - p.y * sb - a.x, wy = b.y + p.x * sb + p.y * cb - a.y; p.x = wx * c - wy * s; p.y = wx * s + wy * c; p.a += b.a - a.a; a.parts.push(p); }
  A.design.splice(j, 1); A.sel = A.design.indexOf(a); settle(a); SFX.mix(); burst(a.x, a.y, 1, ['#ffc928', '#ffffff', '#ff5a4e'], 22);
  const u = [...new Set(a.parts.map(p => p.it))]; if (u.length > 1) { const k = u.slice(0, 2).sort((p, q) => TOOL.indexOf(p) - TOOL.indexOf(q)).join('+'); if (!u.includes('drone') && !S.inv[k]) { S.inv[k] = 1; save(); toast(`新発明！「${invName(u[0], u[1])}」を図かんに登録したよ`, 3200); } else toast(objName(a) + 'ができた！'); } else toast('ぴったりつながった！');
}
function power(k) {
  const o = A.design[A.sel]; SFX.tap();
  if (k === 'mimic') { A.mimic = (A.mimic + 1) % 5; panel(); return; }
  if (k === 'tip') return toast(A.st.tip, 6500); if (k === 'clear') { A.design = []; panel(); return; }
  if (k === 'drone') { addItem('drone', (A.T.x0 + A.T.x1) / 2, .4); return; }
  if (k === 'done') { A.sel = -1; panel(); return; } if (k === 'cancel') { A.mixing = false; panel(); return; } if (!o) return;
  const all = f => o.parts.forEach(f), rs = f => all(p => { const n = clamp(p.s * f, .45, 2.6), r = n / p.s; p.s = n; p.x *= r; p.y *= r; });
  if (k === 'rot') o.a += Math.PI / 4; if (k === 'mix') { A.mixing = true; } if (k === 'big') rs(1.25); if (k === 'small') rs(.8);
  if (k === 'form') all(p => p.va = (p.va + 1) % 3); if (k === 'dim') all(p => p.th = p.th >= 4 ? 1 : p.th * 2); if (k === 'mat') all(p => p.mat = (p.mat + 1) % 5); if (k === 'fn') o.parts[0].fn = (o.parts[0].fn + 1) % 5;
  if (k === 'del') { A.design.splice(A.sel, 1); A.sel = -1; }
  if (k === 'split') {
    const c = Math.cos(o.a), s = Math.sin(o.a); A.design.splice(A.sel, 1);
    if (o.parts.length > 1) o.parts.forEach((p, i) => { const n = { x: o.x + (p.x * c - p.y * s) * 1.25, y: o.y + (p.x * s + p.y * c) * 1.25 + i * .2, a: o.a + p.a, parts: [Object.assign(p, { x: 0, y: 0, a: 0 })] }; A.design.push(n); settle(n); });
    else if (o.parts[0].half) { toast('これ以上は分けられないよ'); A.design.push(o); } else { const w = pDim(o.parts[0])[0] / 3.6; for (const d of [-1, 1]) { const n = { x: o.x + d * w * c, y: o.y + d * w * s, a: o.a, parts: [Object.assign(clone(o.parts[0]), { half: d < 0 ? 1 : 2, x: 0, y: 0 })] }; A.design.push(n); settle(n); } }
    A.sel = A.design.length - 1;
  } else if (A.design[A.sel] && k !== 'mix') settle(o);
  panel();
}

// ---- うごかす
function start() {
  A.run = true; A.sel = -1; A.used = new Set(); A.done = false; A.t = 0; A.flip = 1; A.nodeath = 0; act('try'); const R = A.rules, wm = R.light ? .3 : 1;
  const src = clone(A.design), dy = src.map(o => toBody(o, wm)); for (const b of dy) for (const p of b.parts) if (ITEMS[p.it].rkt) p.fuel = 2.4;
  const pins = []; for (const b of dy) for (const p of b.parts) if (p.it === 'rope' && !p.va) {
    const w = pDim(p)[0] / 2; b.isRope = b.parts.length === 1; for (const e of [-w, w]) { const lx = p.x + e * Math.cos(p.a), ly = p.y + e * Math.sin(p.a), c = Math.cos(b.a), s = Math.sin(b.a), x = b.x + lx * c - ly * s, y = b.y + lx * s + ly * c; if (A.T.box.some(q => x > q.x0 - .7 && x < q.x1 + .7 && y > q.y0 - .7 && y < q.y1 + .7)) { pins.push({ b, lx, ly, x, y }); b.pinned = (b.pinned || 0) + 1; } }
  }
  const h = { hero: true, x: A.T.x0 + 2, y: 1, a: 0, vx: 0, vy: 0, w: 0, ii: 0, s: 1, face: 1, parts: [], gt: 9, wet: 0, flap: 0 }; A.h = h; heroSize(1);
  A.mon = null; if (A.st.mon !== undefined) { const m = { mon: true, x: A.st.mon + 2, y: 1.1, a: 0, vx: 0, vy: 0, w: 0, ii: 0, m: 3, im: 1 / 3, s: 1, parts: [], shapes: [Phys.cir(1.05)] }; A.mon = m; dy.push(m); }
  dy.push(h); A.W = { st: A.T.bodies, dy, pins, onHit }; if (R.flip) A.flip = -1, h.y = 8.4;
  $('play').classList.add('run'); coach(); $('bMon').hidden = !A.mon; $('bFlip').hidden = !allow('flip'); $('bSize').hidden = !allow('size'); hold(null);
}
function heroSize(s) { const h = A.h, d = s - h.s; h.s = s; if (d > 0) h.y += d * .8 * (A.flip || 1); h.m = .55 * s * s; h.im = 1 / h.m; h.shapes = [Phys.cir(.36 * s, 0, -.44 * s), Phys.cir(.34 * s, 0, .4 * s), Phys.box(.6 * s, .8 * s)]; Phys.upd(h); }
const up = () => A.flip;
function onHit(a, b, s, t, h) {
  const R = A.rules, pa = s.p, pb = t.p, ma = pa ? MATS[pa.mat] : {}, mb = pb ? MATS[pb.mat] : {}; let mu = .6, e = Math.max(ma.e || 0, mb.e || 0, pa && ITEMS[pa.it].bnc || 0, pb && ITEMS[pb.it].bnc || 0, R.bounce ? .92 : 0);
  if (b.hero && a.isRope && Math.abs(Math.sin(a.a)) > .45) { b.climb = a; A.used.add('rope'); return false; }
  const spr = (p, o, n) => { if (!p || !(ITEMS[p.it].spr || p.fn === 2) || p.va) return 0; const an = o.a + p.a, k = -Math.sin(an) * n[0] + Math.cos(an) * n[1]; return k > .6 ? (p.fn === 2 && !ITEMS[p.it].spr ? 11.5 : 14.5) * Math.sqrt(Math.min(p.s, 1.7)) : 0; };
  const v = spr(pa, a, [h.nx, h.ny]); if (v && b.im && !a.kin) { const vn = b.vx * h.nx + b.vy * h.ny; if (vn < v) { const f = b.hero ? v / Math.sqrt(1) : v * .8; b.vx += h.nx * (f - vn); b.vy += h.ny * (f - vn); if (b.hero) { mark(a); SFX.boing(); b.gt = 9; } } return false; }
  if (s.wh && (a.parts.length > 1 || a.parts[0].it === 'bike')) mu = .02; if (t.wh && (b.parts.length > 1 || (b.parts[0] && b.parts[0].it === 'bike'))) mu = .02; if (ma.mu || mb.mu) mu = .02;
  if (b.mon) { mu = .3; e = 0; if (Math.abs(h.nx) > .6) b.blk = h.nx; } if (b.hero) {
    a.go = 1; e = R.bounce ? .85 : a.im && ma.e ? ma.e : 0; const g = h.ny * up(); if (g > .5) { b.gr = a; b.gt = 0; if (a.im || a.kin) mark(a); return { mu: ma.mu ? .12 : 1.4, e, vt: b.ride ? 0 : A.inp.x * spd() }; }
    if (Math.abs(h.nx) > .6) { b.wall = -Math.sign(h.nx); const lip = h.p[0][1]; b.lip = (lip - b.y) * up() < -.42 * b.s && !a.mon; } return { mu: 0, e: 0 };
  } return { mu, e };
}
const spd = () => 5 * Math.sqrt(A.h.s) * (A.rules.choco && A.h.wetNow ? .6 : 1);
const mark = b => { if (b.mon) A.used.add('mon'); else (b.label || []).forEach(k => A.used.add(k)); if (b.parts) for (const p of b.parts) { if (p.mat) A.used.add('mat' + p.mat); if (p.fn) A.used.add('fn' + p.fn); } };
function hold(b) { const h = A.h; if (h.hold) { const o = h.hold; o.x = h.x + h.face * (.9 * h.s + .4); o.y = h.y + up() * .9; o.vx = h.vx; o.vy = h.vy; o.w = 0; A.W.dy.unshift(o); h.hold = null; } if (b) { A.W.dy.splice(A.W.dy.indexOf(b), 1); h.hold = b; b.a = 0; mark(b); SFX.put(); } $('bGrab').firstElementChild.textContent = h.hold ? 'はなす' : 'つかむ'; }
function grab() { const h = A.h; if (h.hold) return hold(null); let best, m = 2.1 * Math.max(1, h.s); for (const b of A.W.dy) if (!b.hero && !b.mon && !b.kin && !b.pinned) { const q = b.bb, d = Math.hypot(Math.max(q[0] - h.x, 0, h.x - q[2]), Math.max(q[1] - h.y, 0, h.y - q[3])); if (d < m) { m = d; best = b; } } if (best) hold(best); else { SFX.no(); toast('近くに道具がないよ', 1200); } }
const water = x => A.T.zone.find(z => x > z.x0 && x < z.x1);

function sub(dt) {
  const { W, h, inp, rules: R } = A, u = up(), g = 20 * (R.moon ? .25 : 1); A.t += dt;
  // 物体
  for (const b of W.dy) {
    b.flt = 0; if (b.kin) { b.vx = Math.sin(A.t * .7) * 4; b.vy = 0; b.w = 0; continue; } if (b.hero) continue; b.vy -= u * g * dt; if (R.wind) b.vx += 5 * dt / Math.max(.3, b.m);
    if (b.mon) { const z = water(b.x); if (b.fr && z && b.y < z.lv + .5) { b.vy += (g * 1.6 * clamp(z.lv + .9 - b.y, 0, 1.2) - b.vy * 2) * dt; } const rid = h.gr === b && h.gt < .15; b.vx += ((b.fr ? (rid ? inp.x * 5 : clamp((A.T.box[0].x1 - 1.6 - b.x) * 2, -3, 3) * (b.x < A.T.box[0].x1)) : -1.4) - b.vx) * 5 * dt; if (b.fr && rid && b.x > h.x - 3) { const over = !A.T.box.some(q => b.x > q.x0 && b.x < q.x1 && q.y1 < b.y && q.y1 > -3); if (over && u > 0) b.vy += (g * 1.2 + 14 * (.9 - b.y) - b.vy * 5) * dt; } continue; }
    const c = Math.cos(b.a), s = Math.sin(b.a), solo = b.parts.length === 1, go = b.go && !(solo && !b.parts[0].fn); let ang = .2;
    for (const p of b.parts) {
      const d = ITEMS[p.it], x = b.x + p.x * c - p.y * s, y = b.y + p.x * s + p.y * c, an = b.a + p.a, ux = -Math.sin(an), uy = Math.cos(an), k = p.s * p.s, hi = clamp((7.5 - y) / 3, 0, 1);
      if (d.lift) { if (go && !solo) b.fly = 1; if (go) Phys.force(b, 0, (d.lift * k - b.vy * 1.5) * hi, x, y, dt); else if (solo) { Phys.force(b, 0, u * g * b.m * .97, x, y, dt); b.vx *= 1 - dt; b.vy *= 1 - 2 * dt; } }
      if (p.fn === 4 && go) { Phys.force(b, 0, (b.m * g * 1.5 / b.parts.length + 8 - b.vy * 3) * hi, x, y, dt); ang = 3; b.fly = 1; } if (p.fn === 3 && go) Phys.force(b, Math.cos(an) * 7, Math.sin(an) * 7, x, y, dt);
      if (d.thr && go) { const f = (d.thr * k - (b.vx * ux + b.vy * uy) * 3) * (uy > .3 ? hi : 1); Phys.force(b, ux * f, uy * f, x, y, dt); ang = 2.5; b.fly = 1; if (b.parts.length > 1) b.w -= Math.sin(b.a) * 9 * dt; }
      if (d.rkt && go && p.fuel > 0) { p.fuel -= dt; Phys.force(b, ux * 26 * k, uy * 26 * k, x, y, dt); if (Math.random() < .2) burst(x - ux, y - uy, 0, ['#ffb52e', '#ff5a4e'], 1, 1); }
      if (d.fan) blow(x, y, Math.cos(an), Math.sin(an), k, b, dt);
      const bu = (d.bu || 0) * (MATS[p.mat].bu || 1) + (p.fn === 1 ? 6 : 0), [w, hh] = pDim(p), n = w > 2 ? 5 : 2;
      for (let i = 0; i < n; i++) { const o = ((i + .5) / n - .5) * w, px = x + o * Math.cos(an), py = y + o * Math.sin(an), z = water(px); if (!z || u < 0) continue; const f = clamp((z.lv - py) / Math.max(.3, hh * .8) + .5, 0, 1); if (f <= 0 || py < -3) continue; b.flt += f / n; const lift = Math.min(bu * (d.arc ? 1 : Math.max(.5, w * hh * .8)), 9) * k ** .2 * g * .8 * (R.choco ? 1.6 : 1) * f / n, dr = b.m * (R.choco ? 5 : 1.6) * f / n; Phys.force(b, -b.vx * dr, lift - b.vy * dr * 2.5, px, py, dt); b.w *= 1 - 1.5 * f / n * dt; }
    } b.w *= 1 - ang * dt; b.vx *= 1 - .15 * dt;
  }
  // 主人公
  const gb = h.gr, on = h.gt < .09, mim = A.mimic; h.gt += dt; h.vy -= u * g * dt; if (R.wind) h.vx += 4 * dt; if (inp.x) h.face = Math.sign(inp.x);
  h.ride = on && gb && (gb.im || gb.mon) && !gb.pinned && (gb.mon ? gb.fr : (gb.wheels && !(gb.parts.length === 1 && gb.parts[0].it === 'tire' && !gb.flt) || gb.flt > .1 || gb.fly)); if (h.ride && !gb.mon) {
    if (inp.x) { if (Math.abs(gb.vx) < .35) h.stk = (h.stk || 0) + dt; else h.stk = 0; if (h.stk > .5) h.ride = false; const F = (gb.m + h.m) * 13; Phys.force(gb, clamp((inp.x * 5.5 - gb.vx) * (gb.m + h.m) * 9, -F, F), 0, gb.x, gb.y, dt); } if (h.ride) { h.vx += (gb.vx - h.vx) * Math.min(1, 9 * dt); if (gb.fly) { gb.w += (-Math.sin(gb.a) * 8 - gb.w) * 12 * dt; Phys.force(gb, 0, u * h.m * g * 1.02 * clamp(8 - h.y, 0, 1), gb.x, gb.y, dt); } else { gb.w *= 1 - 3 * dt; gb.w -= Math.sin(gb.a) * (gb.wheels ? 14 : 0) * dt; } } }
  if (!on) { const T = inp.x * spd(); if (inp.x || !R.wind) h.vx += clamp(T - h.vx, -1, 1) * (inp.x ? 24 : 6) * dt; }
  if (inp.jb > 0) { inp.jb -= dt; const J = 8.8 * Math.sqrt(h.s) * (mim === 1 ? 1.55 : 1); if (h.gt < .12) { h.vy = u * J + (gb && gb.im ? gb.vy * .5 : 0); h.gt = 9; inp.jb = 0; h.flap = 0; SFX.jump(); } else if (mim === 4 && h.flap < 3) { h.vy = u * 7.6; h.flap++; inp.jb = 0; A.used.add('bird'); SFX.jump(); } }
  if (mim === 1 && !on) A.used.add('frog'); if (on) h.flap = 0;
  if (h.climb) { if (inp.j) h.vy = u * 4.2; else if (h.vy * u < 0) h.vy *= 1 - 12 * dt; if (inp.x) h.vx = inp.x * 3; } h.climb = null;
  if (h.wall && inp.x === h.wall && mim === 3) { h.vy = u * 4.2; A.used.add('gecko'); } else if (h.wall && inp.x === h.wall && h.lip && h.vy * u < 3) h.vy = u * 3.2; h.wall = 0; h.lip = false;
  if (R.fly && inp.j) h.vy += (u * 5 - h.vy) * 8 * dt;
  let float = 0; const H = h.hold; if (H) { let L = 0, gl = 0; for (const p of H.parts) { const d = ITEMS[p.it], k = p.s * p.s; if (d.lift) L += d.lift * k; if (p.fn === 4) L += 15; if (d.glide && !p.va) gl = Math.max(gl, p.s); if (d.thr && inp.j) L += d.thr * k * 1.1; if (d.rkt && p.fuel > 0) { p.fuel -= dt; h.vx += h.face * 40 * dt; L += 22 * k; burst(h.x, h.y - .8 * u, 0, ['#ffb52e', '#ff5a4e'], Math.random() < .3 ? 1 : 0, 2); } if (d.fan) blow(h.x + h.face * .8, h.y, h.face, 0, k, h, dt); if (p.fn === 1) float += 6; if (p.fn === 3) h.vx += h.face * 12 * dt; float += (d.bu || 0) * (MATS[p.mat].bu || 1) * k; }
    if (L) { const hi = clamp((8 - h.y) / 2, 0, 1); h.vy += (Math.max(0, L - H.m * g * .4) - h.vy * h.m * 4) * hi * h.im * dt; } if (gl && h.vy * u < -1.9 / gl) h.vy += (-u * 1.9 / gl - h.vy) * 14 * dt; }
  // 水・溶岩
  const z = water(h.x), s = u > 0 && z ? clamp((z.lv - (h.y - .8 * h.s)) / (1.6 * h.s), 0, 1) : 0; h.wetNow = s > .15;
  if (z && z.k === 'l' && s > .05) return fail('あちち！ 溶岩だ！', '#ff7a2e');
  if (s > 0) { if (R.choco) { h.vy += (g * 1.5 * s - h.vy * 5 * s) * dt; h.gt = Math.min(h.gt, .05); h.wet = 0; h.gr = null; } else if (mim === 2) { h.vy += (g * .95 - h.vy * 3) * s * dt; if (inp.j) h.vy += (5 - h.vy) * 9 * dt; A.used.add('fish'); h.wet = 0; if (inp.jb > 0 && s < .75) { h.vy = 9.5; inp.jb = 0; } } else if (float > 1.2) { h.vy += (g * 1.9 * s - h.vy * 4 * s) * dt; h.wet = 0; if (s < .8) h.gt = Math.min(h.gt, .1), h.gr = null; } else if (s > .8) { h.vy += g * .5 * dt; h.wet += dt; if (h.wet > .45) return fail('ざぶーん！ びしょぬれ！', '#8fe3ff'); } } else h.wet = 0;
  if (h.y < -8) return fail('ひゅ〜〜ん！ 落ちちゃった！', '#ffffff'); if (h.y > 15) return fail('お空のかなたへ〜！', '#ffffff');
  if (h.x < A.T.x0 + .5) { h.x = A.T.x0 + .5; h.vx = Math.max(0, h.vx); } if (h.x > A.T.x1 - .5) { h.x = A.T.x1 - .5; h.vx = Math.min(0, h.vx); }
  if (A.t > .3 && u < 0) A.used.add('flip'); if (h.s > 1.2) A.used.add('giant'); if (h.s < .8) A.used.add('tiny');
  Phys.step(W, dt); h.a = 0; h.w = 0; W.dy = W.dy.filter(b => b.hero || (b.y > -16 && b.y < 22));
  const G0 = A.T.goal; if (Math.abs(h.x - G0[0]) < .9 * Math.max(1, h.s) && h.y - .8 * h.s < G0[1] + 3.6 && h.y > G0[1] - .3) win();
}
function blow(x, y, dx, dy, k, me, dt) { for (const b of A.W.dy) { if (b === me || b.kin || (b.src && b.src === me.src)) continue; const rx = b.x - x, ry = b.y - y, l = rx * dx + ry * dy, q = Math.abs(rx * dy - ry * dx); if (l < 0 || l > 9 * k || q > 1.7) continue; let f = 5 * k * (1 - l / (10 * k)); const um = (b.hold ? b.hold.parts : b.parts).some(p => ITEMS[p.it].glide); if (um) f *= 2.6; b.vx += dx * f * b.im * dt; b.vy += dy * f * b.im * dt; if (b.hero) { A.used.add('fan'); if (um && Math.abs(dy) < .5) b.vy += 12 * dt; } } if (Math.random() < .12) fx.push({ x: x + dx * .5, y: y + rnd(-.6, .6), z: rnd(-.5, .5), vx: dx * 9, vy: dy * 9 + 2, vz: 0, r: .12, c: '#ffffff', t: .7 }); }
function fail(msg, c) { if (A.dead) return; A.dead = true; A.shk = .5; A.failed = true; act('fail'); burst(A.h.x, Math.max(A.h.y, -1), 1, [c, '#ffffff'], 30, 8); SFX.splash(); toast(msg + ' じっけんデータ ゲット！'); const w = A.W; setTimeout(() => { A.dead = false; if (A.run && A.W === w) build(); }, 1500); }
const UN = { flip: '重力さかさま', giant: '巨大化', tiny: 'ミニ化', mon: 'モンスターと友だち', frog: 'カエルジャンプ', fish: '魚およぎ', gecko: 'ヤモリのぼり', bird: '鳥のはばたき', mat1: '氷', mat2: 'ゴム', mat3: '鉄', mat4: 'スポンジ', fn1: 'うく機能', fn2: 'はねる機能', fn3: 'すすむ機能', fn4: 'とぶ機能' };
const useName = u => u.length ? u.map(k => ITEMS[k] ? ITEMS[k].n : UN[k]).join('＋') : '自分の足だけ';
function win() {
  if (A.done) return; A.done = true; A.doneT = A.t; A.coach = false; coach(); const u = [...A.used].sort(), k = u.join(','), L = S.found[A.id] = S.found[A.id] || [], T = A.T.goal; burst(T[0], T[1] + 1.5, 1, ['#ffc928', '#ff5a4e', '#18b5a6', '#ffffff'], 50, 9); SFX.win();
  act('clear'); if (A.failed) { act('improve'); A.failed = false; } u.forEach(x => { S.act['u_' + x] = 1; }); const nw = !L.includes(k); if (nw) { L.push(k); act('sol'); if (u.length > 1) act('rare'); } save(); found();
  const n = L.length; $('win').innerHTML = `<h2>${nw ? '新しい正解を発見！' : 'せいこう！'}</h2><p class="how">${esc(useName(u))}</p><p>${A.opt.free ? A.opt.after || 'じっけん成功！' : nw ? (n < 5 ? `このステージの解き方は ${n}こ目。まだほかにもあるかも？` : `${n}こ目の解き方！ きみは発明王だ！`) : 'この方法は発見ずみ。ちがう道具や力でも、できるかな？'}</p>${n > 1 && !A.opt.free ? '<ul>' + L.map(x => `<li>${esc(useName(x ? x.split(',') : []))}</li>`).join('') + '</ul>' : ''}<div class="row"><button id="wAgain" class="ok">べつの方法でためす</button><button id="wNext">ステージをえらぶ</button></div>`;
  const w0 = A.W; setTimeout(() => { if (!A.run || A.W !== w0) return; $('win').hidden = false; $('wAgain').onclick = () => { A.design = []; build(); }; $('wNext').onclick = back; }, 1700); for (let i = 1; i < 5; i++) setTimeout(() => A.done && burst(T[0] + rnd(-3, 3), T[1] + rnd(2, 4), rnd(-1, 1), ['#ffc928', '#ff5a4e', '#18b5a6', '#ff8fae', '#ffffff'], 26, 6), i * 260);
  if (A.opt.onwin) A.opt.onwin();
}

// ---- 描く
const tuft = (x, y, z, s, c, t) => { for (const [a, b] of [[-.09, .35], [0, 0], [.1, -.3]]) G.put('blade', M4.make(x + a, y + .16 * s, z, 0, 0, b * .8 + Math.sin(t * 2 + x * 1.3) * .14, .1 * s, .42 * s, .06 * s), c); };
function plant(d, th, H, t) { // 世界ごとの植物
  const { x, y, z, s } = d, w = Math.sin(t * 1.4 + x) * .035;
  if (d.k === 0) {
    if (th === 'candy') { G.put('cyl', M4.make(x, y + .8 * s, z, 0, 0, w, .13 * s, 1.6 * s, .13 * s), '#ffffff'); for (const [r, c] of [[1.25, '#ff5f93'], [.92, '#ffffff'], [.6, '#ffc928'], [.28, '#ffffff']]) G.put('cyl', M4.make(x, y + 2 * s, z + (1.3 - r) * .12, 1.57, 0, t * .3 + x, r * s, .22 * s, r * s), c); }
    else if (th === 'lava') { for (const [a, h, r, k] of [[0, 1.9, 0, 0], [.35, 1.2, -.45, 1], [-.32, 1, .4, 1]]) G.put('blade', M4.make(x + a * s, y + h * s * .45, z, 0, k, r, .5 * s, h * s, .5 * s), k ? '#ff7d4a' : '#ffb65c', .75); }
    else if (th === 'space') { G.put('cyl', M4.make(x, y + .5 * s, z, 0, 0, w, .16 * s, s, .16 * s), '#e9dcff'); G.put('dome', M4.make(x, y + .9 * s, z, 0, 0, w, 1.5 * s, 1.2 * s, 1.5 * s), '#ff7ad1', .25); for (let i = 0; i < 4; i++) G.put('sph', M4.make(x + Math.cos(i * 1.7) * .45 * s, y + 1.25 * s, z + .35 * s, 0, 0, 0, .2 * s), '#fff3a8', 1); }
    else { G.put('cyl', M4.make(x, y + .5 * s, z, 0, 0, w, .24 * s, 1.1 * s, .24 * s), '#8a5a34'); for (const [a, b, c, r, q] of [[0, 1.55, 0, 1.45, 0], [.45, 1.2, .25, .95, 1], [-.48, 1.25, .1, 1, 1], [.1, 2, .1, .95, 2]]) G.put('sph', M4.make(x + (a + w * b) * s, y + b * s, z + c * s, 0, 0, 0, r * s, r * s * .92, r * s), th === 'sky' ? ['#ff9f43', '#f58a2e', '#ffb866'][q] : ['#4fb653', '#3b9c4b', '#74cc58'][q]); if (th === 'grass') for (let i = 0; i < 3; i++) G.put('sph', M4.make(x + Math.cos(i * 2.2) * .5 * s, y + (1.35 + i * .25) * s, z + .62 * s, 0, 0, 0, .17 * s), K.red); }
  } else if (d.k === 1) { G.put('sph', M4.make(x, y + .16, z, 0, x, 0, .95, .72, .8), th === 'candy' ? '#ffd27a' : '#9aa3ad'); G.put('sph', M4.make(x + .5, y + .08, z + .2, 0, 0, 0, .45, .34, .4), th === 'candy' ? '#b8f0e0' : '#b4bcc4'); }
  else { for (let i = 0; i < 3; i++) { const a = x + (i - 1) * .32, h = .42 + (i % 2) * .16; G.put('cyl', M4.make(a, y + h / 2, z + .6, 0, 0, w * 2, .04, h, .04), H.tree); for (let j = 0; j < 5; j++) G.put('sph', M4.make(a + Math.cos(j * 1.257) * .1, y + h + Math.sin(j * 1.257) * .1, z + .62, 0, 0, 0, .13), ['#ffffff', '#ffd23f', '#ff7f9f'][i]); G.put('sph', M4.make(a, y + h, z + .68, 0, 0, 0, .1), '#ffb01f'); } }
}
function farView(T, th, t) { // 遠くの景色
  const H = THEME[th], W = T.x1 - T.x0, cx = (T.x0 + T.x1) / 2, sp = th === 'space';
  for (let l = 0; l < 2; l++) for (let i = -3; i < 9; i++) { const x = T.x0 + i * 9 + l * 5, r = (i * i * 31 + 7 + l * 5 & 15) / 15; G.put('big', M4.make(x, -7 - l, -15 - l * 13 - r * 5, 0, 0, 0, 15 + l * 6, 9 + r * 7 + l * 9, 9), H.hill[(i + 3 + l) % 3]); }
  if (!sp) for (let i = 0; i < 9; i++) { const x = T.x0 - 14 + (i * 11.3 + t * .35) % (W + 40), y = 11 + (i * 37 % 11), z = -14 - i % 3 * 5; for (const [a, b, s] of [[0, 0, 3], [1.6, -.2, 2.3], [-1.6, -.3, 2.2], [.7, .55, 1.9], [2.7, -.4, 1.3]]) G.put('sph', M4.make(x + a, y + b, z + a * .1, 0, 0, 0, s * 1.3, s * .82, s), th === 'lava' ? '#c96a86' : '#ffffff', .3); }
  if (th === 'grass' || th === 'sky') { for (let i = 0; i < 3; i++) { const x = cx - 12 + i * 12 + Math.sin(t * .2 + i) * 1.5, y = 13 + i % 2 * 4 + Math.sin(t * .5 + i * 2) * .6, c = [K.red, K.yel, K.tl][i]; G.put('sph', M4.make(x, y, -12 - i * 2, 0, 0, 0, 2.6, 3, 2.6), c); G.put('sph', M4.make(x, y, -12 - i * 2, 0, 0, 0, 1.3, 3.04, 2.66), '#fffaf0'); G.put('rb', M4.make(x, y - 2.3, -12 - i * 2, 0, 0, 0, .8, .6, .8), K.wood2); for (const a of [-.35, .35]) G.put('cyl', M4.make(x + a, y - 1.7, -12 - i * 2, 0, 0, a * .4, .04, 1, .04), '#6b4a2c'); } for (let i = 0; i < 6; i++) { const x = T.x0 - 6 + (t * 1.6 + i * 1.2 + (i % 2) * .5) % (W + 24), y = 11.8 + Math.abs(i - 2.5) * -.35 + Math.sin(t * .4) * .5, f = Math.sin(t * 9 + i) * .5; for (const a of [-1, 1]) G.put('rb', M4.make(x, y, -7 + a * .24, a * f, 0, 0, .22, .05, .5), '#ffffff', .2); } }
  if (th === 'candy') for (let i = 0; i < 5; i++) { const x = T.x0 + i * 7, y = 1 + i % 2 * 1.4; G.put('cyl', M4.make(x, y - 2, -11, 0, 0, 0, 2.4, 8, 2.4), i % 2 ? '#ffe3b8' : '#ffd0e0'); G.put('dome', M4.make(x, y + 2, -11, 0, 0, 0, 3, 2, 3), '#ff7fa8'); for (let j = 0; j < 6; j++) G.put('sph', M4.make(x + Math.cos(j) * 1.3, y + 1.9 - j % 2 * .4, -11 + Math.sin(j) * 1.3, 0, 0, 0, .7, 1.1, .7), '#ff7fa8'); G.put('sph', M4.make(x, y + 3.3, -11, 0, 0, 0, .9), K.red); }
  if (th === 'lava') { G.put('cone', M4.make(cx + 3, 2, -19, 0, 0, 0, 20, 15, 12), '#5b2b4c'); G.put('cyl', M4.make(cx + 3, 9.2, -19, 0, 0, 0, 2.4, .9, 2, 0), '#ff9a3a', 1); for (let i = 0; i < 5; i++) { const q = (t * .12 + i * .2) % 1; G.put('sph', M4.make(cx + 3 + q * 4 * Math.sin(i), 10 + q * 8, -19, 0, 0, 0, 1.4 + q * 3), '#7a4468', .1); } for (let i = 0; i < 24; i++) { const q = (t * (.07 + i % 5 * .012) + i * .137) % 1; G.put('sph', M4.make(T.x0 + (i * 7.3 % W) + Math.sin(t + i) * .5, -1 + q * 11, -3 + i % 4 * 1.5, 0, 0, 0, .1 * (1 - q) + .03), '#ffcf5a', 1); } }
  if (sp) { for (let i = 0; i < 70; i++) { const x = cx - 32 + i * 53.7 % 64, y = 2 + i * 29.3 % 24, k = .1 + .09 * Math.sin(t * 2 + i * 3); G.put('sph', M4.make(x, y, -30, 0, 0, 0, Math.max(.05, k + i % 3 * .05)), i % 4 ? '#ffffff' : '#ffe08a', 1); } G.put('big', M4.make(cx - 7, 15, -24, 0, 0, .4, 6), '#ffb35c', .35); G.put('tor', M4.make(cx - 7, 15, -24, .35, 0, .4, 11, 1.4, 11), '#ffe3b0', .5); G.put('big', M4.make(cx + 11, 17, -27, 0, 0, 0, 3.4), '#7fe3ff', .4); const q = (t * .16) % 1.6; if (q < 1) for (let i = 0; i < 6; i++) G.put('sph', M4.make(cx + 16 - (q * 34 - i * .5), 21 - (q * 34 - i * .5) * .4, -22, 0, 0, 0, .34 - i * .05), '#fffbe0', 1); }
  else for (let i = 0; i < 12; i++) G.put('sph', M4.make(T.x0 + (i * 5.9 + t * .4) % W, 1.6 + Math.sin(t * .8 + i * 2) * 1 + i % 3, 1 + i % 3 * .5, 0, 0, 0, .07), '#fff7c8', 1);
}
function drawWorld(T, th, t) {
  const H = THEME[th];
  for (const b of T.box) {
    const w = b.x1 - b.x0, x = (b.x0 + b.x1) / 2;
    if (b.k === 'c') { G.put('box', M4.make(x, b.y0 + .9, -.6, 0, 0, 0, w, 1.6, 4), '#ffffff', .35); for (let i = 0; i < w / 1.5; i++) G.put('sph', M4.make(b.x0 + .7 + i * 1.5, b.y0 + .75 + Math.sin(t + i) * .04, .9 + (i % 2) * .5, 0, 0, 0, 2, 1.45, 1.6), '#ffffff', .25); continue; }
    if (b.k === 'b') { G.put('box', M4.make(x, (b.y0 + b.y1) / 2, -.6, 0, 0, 0, w, b.y1 - b.y0, 5.2), H.dk, 5); for (let i = 0; i < w / 1.3; i++) G.put('sph', M4.make(b.x0 + .5 + i * 1.3, b.y1 + .05, 1.2 - i % 3 * .9, 0, i, 0, .7, .4, .6), H.side); continue; }
    const top = .45; G.put('box', M4.make(x, (b.y0 + b.y1 - top) / 2, -.6, 0, 0, 0, w, b.y1 - b.y0 - top, 5), H.side, 5); G.put('box', M4.make(x, b.y1 - top / 2, -.6, 0, 0, 0, w + .12, top, 5.2), H.top, 4);
    for (let i = 0; i < w / 1.1; i++) G.put('sph', M4.make(b.x0 + .55 + i * 1.1, b.y1 - top, 2, 0, 0, 0, 1.05, .6 + (i % 3) * .16, .3), H.top);
    if (th !== 'candy') for (let i = 0; i < w * 3; i++) { const q = (i * 7919 % 97) / 97, r = i % 4; tuft(b.x0 + .15 + (i + q * .6) / (w * 3) * (w - .4), b.y1, [1.85, -1.1, 1.5, -2.4][r], .7 + q * .7, r ? H.top : th === 'grass' ? '#93dd4f' : H.top, t); }
    else for (let i = 0; i < w * 2.2; i++) { const q = (i * 7919 % 97) / 97; G.put('rb', M4.make(b.x0 + .3 + q * (w - .6), b.y1 + .02, -2.6 + (i * 37 % 40) / 10, 0, i, 0, .3, .07, .09), ['#ffffff', '#ffd23f', '#5fd6ff', '#8f6bff'][i % 4]); }
    if (b.k !== 'i' && b.k !== 'r') for (let i = 0; i < w * 1.1; i++) { const q = (i * 7919 % 97) / 97, r = (i * 104729 % 89) / 89; G.put('rb', M4.make(b.x0 + .4 + q * (w - .8), b.y1 - 1.3 - r * 7, 1.88, 0, 0, q * .5, .45 + r * .5, .34, .22), th === 'candy' ? ['#ffb3c9', '#c9b8f0', '#ffd27a'][i % 3] : th === 'space' && i % 3 === 0 ? '#7df0ff' : H.dk, th === 'space' && i % 3 === 0 ? .8 : 0); }
    if (b.k === 'i') for (let i = 0; i < 5; i++) G.put('cone', M4.make(b.x0 + (i + .5) * w / 5, b.y0 - .7 - (i % 2) * .5, -.6, Math.PI, 0, 0, w / 3, 1.9 + (i % 2) * 1.2, 3), H.side, 5);
  }
  for (const d of T.deco) plant(d, th, H, t);
  for (const z of T.zone) {
    const w = z.x1 - z.x0, x = (z.x0 + z.x1) / 2, lava = z.k === 'l', cho = A.rules && A.rules.choco;
    if (lava) { G.put('box', M4.make(x, (z.lv - 2.65) / 2, -.6, 0, 0, 0, w, z.lv + 2.6, 4.8), '#ff6a1f', 3); for (let i = 0; i < 5; i++) { const q = (t * .5 + i * .37) % 1; G.put('sph', M4.make(z.x0 + (i * 2.7 + 1) % w, z.lv + q * .25 - .1, .8 - i % 3, 0, 0, 0, .5 * Math.sin(q * 3.14)), '#ffd257', .9); } if (Math.random() < .03) fx.push({ x: rnd(z.x0, z.x1), y: z.lv, z: rnd(-1, 1), vx: rnd(-1, 1), vy: 6, vz: 0, r: .22, c: '#ffb52e', t: .9 }); }
    else if (cho) { G.put('box', M4.make(x, (z.lv - 2.65) / 2, -.6, 0, 0, 0, w, z.lv + 2.6, 4.8), '#6b3a1e'); for (let i = 0; i < w; i++) G.put('sph', M4.make(z.x0 + i + .5, z.lv - .04 + Math.sin(t * 1.4 + i) * .05, 1.6 - i % 3, 0, 0, 0, 1.3, .2, 1), '#8a5230'); }
    else { G.put('box', M4.make(x, (z.lv - 2.65) / 2, -.6, 0, 0, 0, w, z.lv + 2.6, 4.8), '#19b2ea', 2); for (let i = 0; i < 3; i++) { const q = (t * .09 + i * .33) % 1, d = i % 2 ? 1 : -1, fx0 = d > 0 ? z.x0 + q * w : z.x1 - q * w, c = [K.red, K.yel, '#ff8fae'][i], y = -1.3 - i * .4 + Math.sin(t * 2 + i) * .1; G.put('sph', M4.make(fx0, y, .6, 0, 0, 0, .55, .34, .2), c); G.put('cone', M4.make(fx0 - d * .36, y, .6, 0, 0, d * -1.57, .34, .3, .1), c); G.put('sph', M4.make(fx0 + d * .15, y + .05, .7, 0, 0, 0, .08), '#1d1a26'); } }
  }
  farView(T, th, t);
  const g = T.goal; G.put('cyl', M4.make(g[0], g[1] + 1.4, -.5, 0, 0, 0, .12, 2.8, .12), '#ffffff'); for (let i = 0; i < 8; i++) G.put('box', M4.make(g[0] + .15 + i * .19, g[1] + 2.3 + Math.sin(t * 5 - i * .7) * .035 * i, -.5 + Math.sin(t * 5 - i * .7) * .05 * i, 0, Math.cos(t * 5 - i * .7) * .3, 0, .22, .9, .06), i & 2 ? '#ffffff' : K.red); G.put('sph', M4.make(g[0], g[1] + 2.9, -.5, 0, 0, 0, .35), K.yel, .9); G.put('tor', M4.make(g[0], g[1] + .06, 0, 0, 0, 0, 2.2 + Math.sin(t * 4) * .15, .5, 2.2), K.yel, 1);
  for (let i = 0; i < 9; i++) { const q = (t * .3 + i / 9) % 1, a = i * 2.4 + t; G.put('sph', M4.make(g[0] + Math.cos(a) * .95, g[1] + q * 3.2, Math.sin(a) * .95, 0, 0, 0, .15 * (1 - q)), '#fff0a0', 1); }
}
const scPlay = {
  frame(t, dt) {
    if (A.run && !A.dead && A.W) { const n = A.rules.slow ? 1 : 2, h0 = A.h.gt, v0 = A.h.vy; if (A.done) { dt *= A.t < A.doneT + .5 ? .3 : 1; } if (A.done) A.inp.x = 0; for (let i = 0; i < n && A.run && !A.dead; i++) sub(Math.min(dt, .034) / (A.rules.slow ? 2.4 : 2)); if (A.W && !A.dead) { const q = A.h, ft = q.y - A.flip * .78 * q.s; if (h0 > .2 && q.gt < .05) { q.sv = -Math.min(9, Math.abs(v0)); dust(q.x, ft, 7); snd(q.s > 1.2 ? 70 : 150, .09, 'sine', 60, .1); if (q.s > 1.2) A.shk = .35; } if (h0 < .1 && q.gt > 5) { q.sv = 7; dust(q.x, ft, 5); } if (q.gt < .1 && A.inp.x && !q.ride && (A.stp = (A.stp || 0) + dt) > .21) { A.stp = 0; dust(q.x - q.face * .25, ft, 2); snd(q.s > 1.2 ? 80 : 240, .04, 'sine', 170, .035); } } }
    A.shk = Math.max(0, (A.shk || 0) - dt * 1.2); A.intro = Math.max(0, (A.intro || 0) - dt); const h = A.h, v = A.view; let x = v.x, y = v.y, w = v.w; if (A.run) { x = h.x + 1.5; y = clamp(h.y * .5 + 1.8, 0, 6); w = A.done ? 9 : 15 * Math.max(1, h.s * .6); if (A.done) { x = h.x; y = h.y + .4; } } else if (A.intro > 1.1) { x = A.T.goal[0]; y = A.T.goal[1] + 1.4; w = 9; }
    const c = scPlay.c = scPlay.c || { x, y, w }, k = Math.min(1, dt * (A.run ? 5 : 3.4)); c.x += (x - c.x) * k; c.y += (y - c.y) * k; c.w += (w - c.w) * k;
    const top = 92, bot = A.run ? $('ctl').offsetHeight : $('bp').offsetHeight, fr = (G.h - top - bot) / G.h, tf = Math.tan(.32), ds = Math.max(c.w / 2 / (tf * G.w / G.h), 6.2 / (tf * Math.max(.25, fr))); G.cam = { eye: [c.x - ds * .05, c.y + ds * .2, ds], tgt: [c.x, c.y, 0], fov: .64, shift: (bot - top) / G.h }; if (A.shk) { const q = A.shk * .5; G.cam.eye[0] += Math.sin(t * 71) * q; G.cam.tgt[1] += Math.sin(t * 93) * q * .4; } G.R = Math.min(24, c.w * .95); G.shadowAt = [c.x, c.y, 0];
    drawWorld(A.T, A.st.th, t);
    if (!A.run) {
      drawHero(M4.make(A.T.x0 + 2, .8, 0, 0, .7, 0), t, { mimic: A.mimic }); if (A.st.mon !== undefined) drawMon(M4.make(A.st.mon + 2, 1.05, 0, 0, -.6), t);
      A.design.forEach((o, i) => { const on = i === A.sel; o.z = 0; drawObj(o, t, false); if (on) { const b = toBody(o).bb, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + .5; A.kn = [o.x + Math.cos(o.a + 1.57) * r, o.y + Math.sin(o.a + 1.57) * r]; for (let j = 0; j < 20; j++) { const q = j / 20 * 6.283 + t; G.put('sph', M4.make(o.x + Math.cos(q) * r, o.y + Math.sin(q) * r, .9, 0, 0, 0, .15), '#ffffff', 1); } G.put('sph', M4.make(A.kn[0], A.kn[1], 1, 0, 0, 0, .62), K.red, .5); G.put('tor', M4.make(A.kn[0], A.kn[1], 1.1, 1.57, 0, 0, .9), '#ffffff', .6); } });
    } else {
      for (const b of A.W.dy) if (b.mon) drawMon(M4.make(b.x, b.y, 0, 0, b.fr ? .7 : -.7, 0, b.s), t, b.fr); else if (!b.hero) drawObj(b, t, b.kin || b.label.includes('fan') || (b.go && (b.parts.length > 1 || b.parts[0].fn > 0)));
      if (!A.dead) { const s = h.s; h.sv = (h.sv || 0) + (-(h.sz || 0) * 260 - (h.sv || 0) * 17) * dt; h.sz = clamp((h.sz || 0) + h.sv * dt, -.32, .3); const sq = 1 + h.sz; h.yaw = (h.yaw || 0) + (h.face * 1.15 - (h.yaw || 0)) * Math.min(1, dt * 12); h.rl = (h.rl || 0) + ((A.flip < 0 ? Math.PI : 0) - (h.rl || 0)) * Math.min(1, dt * 9); drawHero(M4.mul(M4.make(h.x, h.y, 0, 0, 0, h.rl), M4.make(0, 0, 0, 0, A.done ? 0 : h.yaw * A.flip, 0, s * (2 - sq) ** .6, s * sq, s * (2 - sq) ** .6)), t, { walk: h.gt < .1 && A.inp.x && !h.ride ? 1 : 0, air: h.gt > .15 || A.done, hold: h.hold, mimic: A.mimic, happy: A.done }); if (h.hold) { const o = h.hold, u = A.flip, q = Math.min(...o.shapes.map(s => s.r ? s.y - s.r : Math.min(...s.v.map(p => p[1])))); drawObj({ x: h.x + h.face * .12, y: h.y + u * (.72 * s - q + (o.parts[0].it === 'balloon' ? .5 : o.parts[0].it === 'umbrella' ? .6 : 0)), z: .1, a: u < 0 ? Math.PI : 0, parts: o.parts }, t, true); } }
    }
    drawFx(dt);
  },
  down(px, py) {
    if (A.run) return; if (A.intro) { A.intro = 0; } const p = G.pick(px, py); A.dr = { px, py, p, vx: A.view.x, vy: A.view.y, mv: false }; const o = A.design[A.sel]; if (o && A.kn && !A.mixing && Math.hypot(p[0] - A.kn[0], p[1] - A.kn[1]) < .75) { A.dr.rot = o; return; }
    let hit = -1, m = .7; A.design.forEach((o, i) => { const b = toBody(o).bb, d = Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[3])) + (i === A.sel ? -.05 : 0); if (d < m) { m = d; hit = i; } });
    if (A.mixing) { if (hit >= 0 && hit !== A.sel) { A.mixing = false; merge(A.sel, hit); panel(); } A.dr = null; return; }
    if (hit >= 0) { const o = A.design[hit]; if (A.sel !== hit) { A.sel = hit; SFX.tap(); panel(); } A.dr.o = o; A.dr.ox = o.x - p[0]; A.dr.oy = o.y - p[1]; }
  },
  move(px, py) { const d = A.dr; if (!d || A.run) return; if (Math.hypot(px - d.px, py - d.py) > 7) d.mv = true; if (!d.mv) return; const p = G.pick(px, py); if (d.rot) { let a = Math.atan2(p[1] - d.rot.y, p[0] - d.rot.x) - Math.PI / 2; const s = Math.PI / 12; d.rot.a = Math.round(a / s) * s; } else if (d.o) { d.o.x = clamp(p[0] + d.ox, A.T.x0, A.T.x1); d.o.y = clamp(p[1] + d.oy, -3, 9); } else { const k = G.unitPx(); A.view.x = clamp(d.vx - (px - d.px) / k, A.T.x0, A.T.x1); A.view.y = clamp(d.vy + (py - d.py) / k, -1, 7); } },
  up() { const d = A.dr; A.dr = null; if (!d || A.run) return; if (d.o || d.rot) { settle(d.o || d.rot); coach(); } else if (!d.mv && A.sel >= 0) { A.sel = -1; panel(); } },
  zoom(f) { A.view.w = clamp(A.view.w * f, 9, 32); }
};
const doFlip = () => { if (!A.run || A.dead) return; A.flip *= -1; A.h.gt = 9; A.h.vy = 0; SFX.flip(); act('flip'); };
const doSize = () => { if (!A.run || A.dead) return; const h = A.h, o = h.s, y = h.y, n = o > 1.2 ? .45 : o < .8 ? 1 : 2.2; heroSize(n); if (n > o) { const b = { bb: h.bb, shapes: [Phys.box(.5 * n, 1.3 * n, 0, .1 * n)], x: h.x, y: h.y, a: 0 }; Phys.upd(b); if (A.T.bodies.some(q => Phys.over(q, b))) { heroSize(o); h.y = y; toast('ここはせまくて大きくなれない！', 1400); return SFX.no(); } } SFX.flip(); };
const doMon = () => { const m = A.mon; if (!m || m.fr) return; if (Math.abs(m.x - A.h.x) > 9) return toast('もう少し近づいてね', 1400); m.fr = true; m.s = .8; m.y -= .2; m.shapes = [Phys.cir(.84)]; A.used.add('mon'); SFX.mix(); burst(m.x, m.y + 1, 1, ['#ff8fae', '#ff5a4e', '#ffffff'], 26); toast('なかよくなった！ ついて行って、上に乗ってみよう'); };
