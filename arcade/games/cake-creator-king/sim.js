// ルールと計算だけのファイル（画面なし）。評価・購入判断・原価・問題づくり。
'use strict';
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), rnd5 = v => Math.round(v / 5) * 5, sum = a => a.reduce((x, y) => x + y, 0);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const yen = n => Math.round(n).toLocaleString('ja-JP') + '円';
const num = (v, k = 2) => String(+(+v).toFixed(k));
// 内部は g・mL・個。見せるときだけ kg・L に直す
const amt = (v, u) => u === 'g' && v >= 1000 ? num(v / 1000) + 'kg' : u === 'mL' && v >= 1000 ? num(v / 1000) + 'L' : num(v, u === 'g' || u === 'mL' ? 0 : 2) + u;

// ---- ケーキの形と量。12cm・高さ6cm・1段・丸 を 1 とした大きさ f
const tierR = (r, i) => 1 - i * Math.min(.26, .72 / r.tiers);
const factor = r => sum(Array.from({ length: r.tiers }, (_, i) => tierR(r, i) ** 2)) * (r.d / 12) ** 2 * (r.h / 6) * SHAPE[r.shape].a;
const BASEQ = { flour: 100, sugar: 50, butter: 20, egg: 1, milk: 50 };
const autoQ = r => { const f = factor(r); return { flour: Math.max(10, rnd5(100 * f)), sugar: Math.max(5, rnd5(50 * f)), butter: Math.max(5, rnd5(20 * f)), egg: Math.max(1, Math.round(f)), milk: Math.max(5, rnd5(50 * f)) }; };
const creamML = r => { const s = r.d / 12, h = r.h / 6; let a = 0; for (let i = 0; i < r.tiers; i++) { const q = tierR(r, i) * s; a += 2 * q * h + q * q; } return rnd5(50 * r.creamT * a / 3); };
const needs = r => {
  const o = { ...r.q }, f = factor(r), add = (k, v) => { o[k] = (o[k] || 0) + v; };
  for (const [k, v] of Object.entries(SPONGE[r.sponge].add || {})) add(k, Math.max(1, Math.round(v * f)));
  const c = creamML(r); if (c) { add('cream', c); for (const [k, v] of Object.entries(CREAM[r.cream].add || {})) add(k, k === 'mango' ? +(v * c / 100).toFixed(1) : Math.ceil(v * c / 100)); }
  for (const t of r.tops) for (const [k, v] of Object.entries(TOP[t.t].use)) add(k, v);
  for (const k in o) { o[k] = +o[k].toFixed(3); if (!o[k]) delete o[k]; }
  return o;
};
const baseU = Object.fromEntries(Object.entries(ING).map(([k, v]) => [k, v.p / v.q]));
const costOf = (r, unit = baseU) => sum(Object.entries(needs(r)).map(([k, v]) => v * unit[k]));
const newRecipe = () => { const r = { id: 0, name: '', shape: 'round', d: 12, h: 6, tiers: 1, sponge: 'plain', cream: 'white', creamT: 2, tops: [], mix: .9, meas: 1, smooth: .8, T: 170, min: 20, cut: null }; r.q = autoQ(r); return r; };
// ---- 焼く：この大きさ・温度なら何分がちょうどいいか
const bakeIdeal = (r, T = r.T) => (20 + (r.d - 12) * .8 + (r.h - 6) * 2) / Math.exp((T - 170) * .02);
const done = r => r.min / bakeIdeal(r);
const heightCm = r => r.tiers * (r.h + (r.creamT ? .5 : 0));
const stability = r => { const lim = 3.1, t = heightCm(r) / r.d; const up = r.tops.filter(p => p.i === r.tiers - 1 && !p.s); const off = up.length ? Math.hypot(sum(up.map(p => p.x)), sum(up.map(p => p.z))) / up.length : 0; return clamp(100 * (1 - (t * (1 + off * .25)) / lim) + 20); }; // 20以下でくずれる
// ---- お客さんに関係ない、ケーキそのものの性質
const traits = r => {
  const f = factor(r), n = needs(r), g = k => (n[k] || 0) / f, cnt = {}; r.tops.forEach(t => cnt[t.t] = (cnt[t.t] || 0) + 1);
  const topS = (r.d / 12) ** 2 * tierR(r, 0) ** 2, fruit = sum(r.tops.map(t => TOP[t.t].fruit || 0)) / Math.max(.6, topS);
  const sweet = clamp(48 * r.q.sugar / (50 * f) + g('choco') * .16 + g('banana') * 8 + g('mango') * 7 + g('sprinkle') * .1 - g('lemon') * 9 - g('matcha') * .5);
  const sour = g('berry') * 2 + g('blue') * .25 + g('lemon') * 40, bitter = g('matcha') * 3.2 + g('choco') * .35, hot = g('chili') * 40;
  const D = done(r), wetR = r.q.milk / (r.q.flour * .5), has = k => n[k] > (k === 'cream' ? 20 : 0);
  let pg = null, pb = null, ps = 0; for (const [a, b, v] of PAIR) if (has(a) && has(b)) { ps += v; if (v > 0 && (!pg || v > pg[2])) pg = [a, b, v]; if (v < 0 && (!pb || v < pb[2])) pb = [a, b, v]; }
  const bakeS = D < 1 ? 1 - Math.min(1, (1 - D) * 2.6) : 1 - Math.min(1, (D - 1) * 2), hi = r.T > 200 ? .8 : 1;
  const wet = Math.max(0, fruit - 13) * .03, dry = Math.max(0, .85 - wetR), soggy = Math.max(0, wetR - 1.35), eggOff = Math.abs(r.q.egg - Math.max(1, Math.round(f))) / Math.max(1, f);
  const tex = clamp(100 * (.55 * bakeS * hi + .25 * r.mix + .2) - 100 * wet - 70 * dry - 45 * soggy - 12 * Math.min(2, eggOff) - (r.creamT ? 0 : 8) + Math.min(4, (r.q.butter / f - 20) * .2));
  // 見た目：量・対称性・色数・クリーム
  const m = r.tops.length, full = 1 - Math.exp(-m / (4.5 * topS)), tp = r.tops.filter(p => !p.s), cx = tp.length ? Math.hypot(sum(tp.map(p => p.x)), sum(tp.map(p => p.z))) / tp.length : 0, sym = clamp(1 - cx * 1.3, 0, 1), kinds = Object.keys(cnt).length;
  const cr = [.25, .7, 1, .95][r.creamT] * (.5 + .5 * r.smooth);
  let look = 22 + 30 * full + (m ? 18 * sym : 0) + 12 * [0, .5, .85, 1, 1, .9][Math.min(5, kinds)] + 16 * cr + Math.min(6, (r.tiers - 1) * 2) + (r.shape === 'round' ? 0 : 3) + (cnt.gold ? 4 : 0) - (D > 1.3 ? 10 : 0); look = clamp(look);
  const orig = clamp(38 + (r.shape === 'round' ? 0 : 9) + Math.min(28, (r.tiers - 1) * 5) + { plain: 0, choco: 3, matcha: 8, rainbow: 14 }[r.sponge] + { white: 0, choco: 2, pink: 4, matcha: 7, blue: 9, mango: 7 }[r.cream] + kinds * 4 + (cnt.gold ? 10 : 0) + (cnt.chili ? 24 : 0) + (cnt.lemon ? 5 : 0) + Math.min(15, m / 5));
  return { f, n, cnt, fruit, sweet, sour, bitter, hot, D, bakeS, tex, look, sym, orig, ps, pg, pb, wet, dry, soggy, full, kinds, m, wetR };
};
const mainTop = r => { const c = {}; r.tops.forEach(t => { if (TOP[t.t].fruit) c[t.t] = (c[t.t] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; };
// 商品：{r, unit:'whole'|'slice', price, cost, made, left, age}
const parts = p => p.unit === 'slice' ? p.r.cut.n : 1;
const mval = p => costOf(p.r) / parts(p) * (p.unit === 'slice' ? 1.12 : 1);
const fairPrice = (p, q) => mval(p) * (.75 + q / 100 * 1.5) + (p.unit === 'slice' ? 40 : 80);
const prefer = (c, t) => { const T = TYPE[c.type]; let v = 78 - Math.max(0, Math.abs(t.sweet - c.sw) - 4) * 1.5; if (T.like.some(k => t.n[k])) v += 16; if (t.hot) v += c.type === 'adv' ? 20 : -35; if (t.fruit < c.fr * .5) v -= 8; return clamp(v); };
// 試食のあと：点数と、その理由
const taste = (c, p, ctx = {}) => {
  const T = TYPE[c.type], r = p.r, t = traits(r), R = [], add = (k, w, d = {}) => R.push({ k, w, d }), f = t.f;
  const dS = t.sweet - c.sw, over = Math.max(0, Math.abs(dS) - 5); let ta = 93 - over * 1.9 - Math.max(0, Math.abs(t.D - 1) - .1) * 70 + t.ps * .8; const dg = Math.max(5, rnd5(Math.abs(dS) / (48 / (50 * f))));
  if (over > 3) add(dS > 0 ? 'sweet_hi' : 'sweet_lo', -over * 1.9, { n: dg });
  const mt = mainTop(r), top = mt ? TOP[mt].n : '', so = Math.max(0, t.sour - t.sweet * .55 - 4); if (so) { ta -= so * 1.4; if (so > 5) add('sour', -so * 1.4, { top: t.cnt.lemon ? 'レモン' : top }); }
  const bi = Math.max(0, t.bitter - (T.like.includes('matcha') ? 34 : 24)); if (bi) { ta -= bi; if (bi > 5) add('bitter', -bi); }
  if (T.like.some(k => t.n[k])) ta += 5; if (t.pg) add('pair_good', t.pg[2] * .6, { a: SHOPN[t.pg[0]], b: SHOPN[t.pg[1]] }); if (t.pb) add('pair_bad', t.pb[2], { a: SHOPN[t.pb[0]], b: SHOPN[t.pb[1]] });
  if (t.fruit < c.fr) { const w = (c.fr - t.fruit) * 2.2; ta -= w; const k = mt || 'berry'; add('fruit_lo', -w, { top: TOP[k].n, n: Math.max(1, Math.ceil((c.fr - t.fruit) * Math.max(.6, (r.d / 12) ** 2) / TOP[k].fruit)) }); } else if (mt) add('fruit_good', 3.6, { top });
  ta -= (1 - r.meas) * 60; r.meas > .97 ? add('meas_good', 2.6) : r.meas < .88 && add('meas_bad', -(1 - r.meas) * 60);
  let hot = 0; if (t.hot) { if (c.type === 'adv') { ta += 6; add('hot_love', 12); } else { hot = 1; add('hot', -90); ta = Math.min(ta, 12); } }
  let tx = t.tex; if (t.D > 1.12) add('over', -(t.D - 1) * 60, { n: Math.max(1, Math.round(r.min - bakeIdeal(r))) }); else if (t.D < .9) add('under', -(1 - t.D) * 80, { n: Math.max(1, Math.round(bakeIdeal(r) - r.min)) }); else add('bake_good', 3.2, { T: r.T, min: r.min });
  if (r.mix < .7) add('mix_bad', -(1 - r.mix) * 20); if (t.wet > .04) add('wet', -t.wet * 60, { n: Math.ceil(Math.max(1, (t.fruit - 13) * (r.d / 12) ** 2)) }); if (t.dry > .05) add('dry', -t.dry * 60, { n: Math.max(5, rnd5(r.q.flour * .5 - r.q.milk)) });
  if (r.creamT === 3 && T.sw < 50) { ta -= 6; add('cream_hi', -6); } else if (r.creamT < 1) { ta -= 8; add('cream_lo', -8); } else if (r.smooth > .75 && r.creamT > 1) add('cream_good', 2.8);
  if (p.age) { tx -= 14 * p.age; add('stale', -8 * p.age); }
  let lo = clamp(t.look + (ctx.look || 0)); if (lo >= 84) add('deco_good', 4.5); else if (t.m && t.sym < .6) add('deco_side', -6); else if (lo < 62) add('deco_lo', -(70 - lo) * .3);
  if (t.f > 5 && p.unit === 'whole') add('big_eat', 3.9); const og = clamp(t.orig + (ctx.rare || 0)); if (og >= 72) add('orig_hi', 5); else if (og < 48 && T.v[4] > 14) add('orig_lo', -4);
  if (p.unit === 'slice') { if (r.cut.even >= 90) add('even', 3.5); else if (r.cut.even < 72) { tx -= (72 - r.cut.even) * .5; add('uneven', -(80 - r.cut.even) * .4); } }
  ta = clamp(ta); tx = clamp(tx); const q = ta * .5 + lo * .25 + tx * .25, ref = fairPrice(p, q), pr = clamp(82 + (ref - p.price) / ref * 90 * c.sens);
  if (pr > 92) add('worth', 3.4, { price: p.price }); else if (pr < 58) add('pricey', -(62 - pr) * .35, { price: p.price, ref: Math.max(10, Math.floor(ref / 50) * 50) });
  const v = [ta, lo, tx, pr, og]; let s = sum(v.map((x, i) => x * T.v[i])) / 100; s = s * 1.12 - 14; if (hot) s = Math.min(s, 18);
  let imp = null; if (c.last) { const now = R.find(x => x.k === c.last.k); imp = c.last.k ? (now ? 'same' : 'improved') : null; if (imp === 'improved') s += 4; else if (imp !== 'same' && s > c.last.s + 3) imp = 'better'; }
  s = Math.round(clamp(s)); R.sort((a, b) => Math.abs(b.w) - Math.abs(a.w));
  return { s, star: s >= 90 ? 5 : s >= 75 ? 4 : s >= 55 ? 3 : s >= 30 ? 2 : 1, v: v.map(Math.round), R, imp, hot, sour: so > 12, sweet: dS > 16, t };
};
// 買うかどうか。味はまだ分からないので、見た目・材料・評判から考える
const judge = (c, p, ctx) => {
  const T = TYPE[c.type], t = traits(p.r), look = clamp(t.look + (ctx.look || 0) + (c.type === 'kid' && (t.cnt.sprinkle || t.cnt.berry) ? 5 : 0)), pref = clamp(prefer(c, t) + (ctx.fruit && t.fruit > 5 ? ctx.fruit : 0) + (c.type === 'birth' ? (p.unit === 'whole' ? 8 : -20) : 0));
  const eq = look * .4 + pref * .25 + ctx.rep * .35, ref = fairPrice(p, eq), pr = clamp(80 + (ref - p.price) / ref * 100 * c.sens * (ctx.sens || 1)), rare = clamp(t.orig + (ctx.rare || 0));
  const s = sum([look, pref, pr, ctx.rep, rare].map((x, i) => x * T.w[i])) / 100 - (p.age ? 6 : 0) + c.mood;
  return { s, pr, ref: Math.max(10, Math.floor(ref / 50) * 50), t, over: p.price > c.budget, look, pref, rare };
};
const visit = (c, prods, ctx) => { // -> {buy:[{p,q}], see:[key,d], price:[key,d], why}
  const L = prods.filter(p => p.left > 0); if (!L.length) return { buy: [], see: null, price: ['soldout', {}], why: 'soldout' };
  const J = L.map(p => ({ p, j: judge(c, p, ctx) })).sort((a, b) => (b.j.over ? -99 : b.j.s) - (a.j.over ? -99 : a.j.s)), { p, j } = J[0], t = j.t, mt = mainTop(p.r);
  const d = { name: p.r.name, price: p.price, ref: j.ref, budget: c.budget, top: mt ? TOP[mt].n : '', h: Math.round(heightCm(p.r)), tier: p.r.tiers, n: p.unit === 'slice' ? p.r.cut.n : 0, cnt: mt ? t.cnt[mt] + (mt === 'berry' ? 'こ' : 'か所') : '' };
  const see = p.r.tiers >= 4 ? 'see_big' : t.cnt.gold ? 'see_lux' : j.rare >= 74 ? 'see_rare' : j.look < 55 ? 'see_plain' : t.cnt[mt] >= 5 ? 'see_fruit' : p.unit === 'slice' && c.mood > 2 ? 'see_slice' : p.r.sponge === 'choco' || p.r.cream === 'choco' ? 'see_choco' : p.r.sponge === 'matcha' || p.r.cream === 'matcha' ? 'see_matcha' : 'see_cute';
  if (j.over) return { buy: [], p, see: [see, d], price: ['price_over', d], why: 'budget', j };
  if (j.s < 61) return { buy: [], p, see: [see, d], price: [j.pr < 62 ? 'price_high' : 'nolike', d], why: j.pr < 62 ? 'price' : 'pref', j };
  let q = 1; if (p.unit === 'slice' && ['birth', 'worker', 'reg', 'lux'].includes(c.type)) q = Math.min(p.left, 1 + Math.floor(c.r2 * 3), Math.floor(c.budget / p.price)); const buy = [{ p, q }];
  const k2 = J[1]; if (k2 && !k2.j.over && k2.j.s > 66 && k2.p.price + p.price * q <= c.budget) buy.push({ p: k2.p, q: 1 });
  return { buy, p, see: [see, d], price: [j.pr > 93 ? 'price_cheap' : 'price_ok', d], why: 'buy', j };
};
const makeCustomers = (seed, n, ctx = {}) => {
  const R = rng(seed), mix = ['kid', 'kid', 'student', 'student', 'worker', 'worker', 'health', 'birth', 'influ', 'adv', 'reg', 'reg', ...(ctx.rank >= 1 ? ['lux', 'critic'] : []), ...(ctx.rank >= 3 ? ['lux', 'birth'] : []), ...(ctx.add || []), ...(ctx.add || [])];
  const regs = REGS.slice(), out = []; let last = '';
  for (let i = 0; i < n; i++) { let k; if (ctx.add && i % 3 === 1) k = ctx.add[Math.floor(R() * ctx.add.length)]; else if (ctx.regs && i % 3 === 0 && regs.length) k = 'reg'; else do k = mix[Math.floor(R() * mix.length)]; while (k === last && R() < .7); last = k; const T = TYPE[k];
    const c = { type: k, sw: Math.round(T.sw + (R() - .5) * 8), fr: T.fr, sens: T.sens * (.85 + R() * .3), budget: Math.round(T.b * (.8 + R() * .5) * (1 + .15 * (ctx.rank || 0)) / 50) * 50, mood: (R() - .5) * 14, r2: R(), look: Math.floor(R() * 1e6), i };
    if (k === 'reg' && regs.length) { c.name = regs.splice(Math.floor(R() * regs.length), 1)[0]; c.look = REGS.indexOf(c.name) * 77 + 5; c.sw = 46 + REGS.indexOf(c.name) * 3; const h = ctx.hist && ctx.hist[c.name]; if (h) c.last = h; } out.push(c); }
  const old = Object.keys(ctx.hist || {}); [1, 3].forEach((p, j) => { if (j < old.length && p < out.length && !out.some((c, i) => i <= 3 && c.name === old[j])) { const i = out.findIndex(c => c.name === old[j]); if (i > 0) [out[p], out[i]] = [out[i], out[p]]; else { const T = TYPE.reg, w = REGS.indexOf(old[j]); out[p] = { ...out[p], type: 'reg', name: old[j], last: ctx.hist[old[j]], look: w * 77 + 5, sw: 46 + w * 3, fr: T.fr, sens: 1, budget: Math.round(T.b * (1 + .15 * (ctx.rank || 0)) / 50) * 50 }; } } }); // 前に買ってくれた常連さんは早めに来る
  return out;
};
// 比較実験：同じお客さん（同じ seed）で、条件だけ変える
const trial = (p, seed, n, ctx) => { p = { ...p, left: p.made }; const cs = makeCustomers(seed, n, ctx); let st = 0, rev = 0, sat = 0, buyers = 0; const why = {}; for (const c of cs) { const v = visit(c, [p], ctx); why[v.why] = (why[v.why] || 0) + 1; if (v.buy.length) { const q = v.buy[0].q; p.left -= q; st += q; rev += q * p.price; sat += taste(c, p, ctx).s; buyers++; } } return { sold: st, rev, profit: rev - p.cost * p.made, sat: buyers ? Math.round(sat / buyers) : 0, buyers, why, left: p.left }; };
// ---- コメント
const talkMem = [];
const say = (key, c, d = {}) => { const g = c ? TYPE[c.type].g : '', L = TALK[key].map((s, i) => ({ s, id: key + i })).filter(({ s }) => (s[1] !== '|' || s[0] === g) && !(s.match(/\{(\w+)\}/g) || []).some(m => d[m.slice(1, -1)] === undefined || d[m.slice(1, -1)] === '')); let P = L.filter(x => !talkMem.includes(x.id)); if (!P.length) P = [L.slice().sort((a, b) => talkMem.lastIndexOf(a.id) - talkMem.lastIndexOf(b.id))[0]]; const x = P[Math.floor(Math.random() * P.length)]; talkMem.push(x.id); if (talkMem.length > 40) talkMem.shift(); return x.s.replace(/^[kcp]\|/, '').replace(/\{(\w+)\}/g, (_, k) => typeof d[k] === 'number' && k !== 'h' ? d[k].toLocaleString('ja-JP') : d[k]); };
const review = (c, r) => { const pos = r.R.filter(x => x.w > 0).map(x => [x, x.w * (.4 + Math.random())]).sort((a, b) => b[1] - a[1]).map(x => x[0]), neg = r.R.filter(x => x.w < -3), out = []; if (r.imp) out.push(r.imp === 'better' ? say('improved', c, { topic: 'ケーキの味' }) : say(r.imp, c, { topic: TNAME[c.last.k] })); if (r.s >= 90) out.push(neg[0] || Math.random() < .5 ? say('wow', c) : say(pos[0].k, c, pos[0].d)); const pick = r.s >= 75 ? [pos[0], neg[0]] : [neg[0], r.s < 55 ? neg[1] : pos[0]]; for (const x of pick) if (x && out.length < 2) out.push(say(x.k, c, x.d)); if (!out.length) out.push(say('bye_mid', c)); return out; };
// ---- 練習問題。{s:分野, q:文, a:答え, u:単位, h:[ヒント4つ]}
const SKILL = { add: '足し算・引き算', mul: '掛け算・割り算', money: 'お金の計算', weight: '重さ・容量', unit: '単位の変換', time: '時間・温度', frac: '分数・割合', profit: '利益の計算', data: 'データ分析' };
const pick = a => a[Math.floor(Math.random() * a.length)], ri = (a, b, s = 1) => a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1));
const clock = m => `${Math.floor(m / 60) % 24}時${String(m % 60).padStart(2, '0')}分`;
const GEN = {
  1: [['add', () => { const a = ri(3, 9), b = ri(2, 8); return { q: `いちごが${a}こ、あとから${b}こ とどいたよ。ぜんぶで何こ？`, a: a + b, u: 'こ', dots: [a, b], h: ['いちごのえを、ゆびでさして数えてみよう。', `${a} + ${b} のしきになるよ。`, `${a}に、まず${Math.min(b, 10 - a)}をたすと${a + Math.min(b, 10 - a)}。`] }; }], ['add', () => { const a = ri(8, 16), b = ri(2, 7); return { q: `ケーキが${a}こ。${b}こ うれたよ。のこりは何こ？`, a: a - b, u: 'こ', dots: [a - b, b], h: [`${a}このえから、${b}こ かくしてみよう。`, `${a} − ${b} のしきだよ。`, `${b}に何をたすと${a}になるかな？`] }; }], ['money', () => { const a = ri(20, 80, 10); return { q: `${a}円のおかしを、100円玉でかったよ。おつりは何円？`, a: 100 - a, u: '円', h: ['10円玉10まいで100円だよ。', `100 − ${a} をけいさんしよう。`, `10円玉${a / 10}まいをわたすと、10円玉はのこり${10 - a / 10}まい。`] }; }]],
  2: [['mul', () => { const a = ri(2, 9), b = ri(2, 9); return { q: `1台に卵を${a}こ使うよ。${b}台分では何こ？`, a: a * b, u: 'こ', dots: Array(b).fill(a), h: [`${a}こ入りの箱が${b}つあるよ。`, `${a} × ${b} だよ。`, `${a}×${b - 1}＝${a * (b - 1)}。そこに${a}を足そう。`] }; }], ['unit', () => { const a = ri(1, 4), b = ri(1, 9); return { q: `牛乳が${a}L${b}dLあるよ。全部で何dL？`, a: a * 10 + b, u: 'dL', h: ['1L＝10dLだよ。', `${a}L＝${a * 10}dL`, `${a * 10} + ${b} を計算しよう。`] }; }], ['money', () => { const a = ri(12, 48) * 10; return { q: `${a}円の買い物に500円玉を出したよ。おつりは？`, a: 500 - a, u: '円', h: ['出したお金から、代金を引くよ。', `500 − ${a}`, `まず500 − ${Math.floor(a / 100) * 100}＝${500 - Math.floor(a / 100) * 100}`] }; }], ['unit', () => { const a = ri(1, 3), b = ri(5, 95, 5); return { q: `リボンが${a}m${b}cmあるよ。何cm？`, a: a * 100 + b, u: 'cm', h: ['1m＝100cmだよ。', `${a}m＝${a * 100}cm`, `${a * 100} + ${b}`] }; }]],
  3: [['unit', () => { const a = ri(1, 4), b = ri(50, 950, 50); return { q: `小麦粉${a}kg${b}gは、何g？`, a: a * 1000 + b, u: 'g', h: ['1kg＝1,000gだよ。', `${a}kg＝${a * 1000}g`, `${a * 1000} + ${b}`] }; }], ['mul', () => { const b = ri(3, 9), a = ri(3, 12); return { q: `いちご${a * b}こを${b}台のケーキに同じ数ずつのせるよ。1台に何こ？`, a, u: 'こ', h: [`${a * b}こを${b}つのお皿に分けるよ。`, `${a * b} ÷ ${b}`, `${b} × □ ＝ ${a * b} の□をさがそう。`] }; }], ['time', () => { const h = ri(9, 16), m = ri(5, 55, 5), t = ri(15, 50, 5); return { q: `${clock(h * 60 + m)}に焼き始めて${t}分焼くよ。終わるのは何時何分？`, clock: h * 60 + m + t, a: h * 60 + m + t, h: ['時計の長い針を進めてみよう。', `${m}分 + ${t}分 ＝ ${m + t}分`, m + t >= 60 ? `60分をこえたら1時間くり上げ。${m + t} − 60 ＝ ${m + t - 60}` : '60分より小さいから、時間はそのまま。'] }; }], ['time', () => { const a = ri(2, 9); return { q: `クリームを${a}分泡立てるよ。何秒？`, a: a * 60, u: '秒', h: ['1分＝60秒だよ。', `60 × ${a}`, `6 × ${a} ＝ ${6 * a}。その10倍。`] }; }]],
  4: [['frac', () => { const n = pick([4, 6, 8, 12]), k = ri(1, n - 1); return { q: `${n}等分したケーキを${k}切れ食べたよ。残りは何切れ？（全体は${n}/${n}）`, a: n - k, u: '切れ', pie: [n, k], h: ['絵の色がついていないところを数えよう。', `${n}/${n} − ${k}/${n}`, `分母はそのまま。分子だけ ${n} − ${k}`] }; }], ['frac', () => { const n = pick([4, 6, 8, 10, 12]); return { q: `丸いケーキを${n}等分したよ。1切れの角度は何度？`, a: 360 / n, u: '度', pie: [n, 1], h: ['ケーキ1周は360度だよ。', `360 ÷ ${n}`, `${n} × □ ＝ 360`] }; }], ['weight', () => { const a = ri(11, 39) / 10, b = ri(5, 9) / 10; return { q: `${num(a, 1)}Lの牛乳から${num(b, 1)}L使ったよ。残りは何L？`, a: +(a - b).toFixed(1), u: 'L', h: ['小数点の位置をそろえよう。', `${num(a, 1)} − ${num(b, 1)}`, `0.1Lが${Math.round(a * 10)}こ − ${Math.round(b * 10)}こ`] }; }], ['mul', () => { const a = ri(10, 30), b = ri(8, 25); return { q: `たて${a}cm、横${b}cmの四角いケーキ。上の面積は何cm²？`, a: a * b, u: 'cm²', h: ['1cm²の四角が、たてと横にならんでいるよ。', `${a} × ${b}`, `${a}×${Math.floor(b / 10) * 10 || b}＝${a * (Math.floor(b / 10) * 10 || b)}`] }; }]],
  5: [['frac', () => { const p = ri(4, 20) * 100, r = pick([10, 20, 25, 30, 50]); return { q: `${yen(p)}のケーキを${r}%引きにするよ。売る値段は？`, a: p * (100 - r) / 100, u: '円', bar: r, h: [`${r}%は、100こに分けた${r}こ分。`, `値引き額は ${p} × ${r / 100}`, `値引き額は${p * r / 100}円。${p} − ${p * r / 100}`] }; }], ['data', () => { const a = [ri(60, 80, 5), ri(70, 95, 5), ri(65, 90, 5)]; a.push(ri(16, 20) * 5); const t = sum(a); a[3] += (4 - (t / 5) % 4) % 4 * 5; return { q: `お客さんの点数は ${a.join('点、')}点。平均は何点？`, a: sum(a) / 4, u: '点', h: ['でこぼこを平らにした高さが平均だよ。', `(${a.join(' + ')}) ÷ 4`, `合計は${sum(a)}。`] }; }], ['frac', () => { const m = pick([20, 25, 40, 50]), s = pick([.6, .8, .4, .2]) * m; return { q: `${m}こ作って${s}こ売れたよ。販売率は何%？`, a: s / m * 100, u: '%', bar: s / m * 100, h: ['作った数を100%と考えるよ。', `${s} ÷ ${m} × 100`, `${s} ÷ ${m} ＝ ${s / m}`] }; }], ['profit', () => { const c = ri(20, 60) * 10, g = ri(10, 50) * 10, n = ri(3, 12); return { q: `原価${c}円、値段${c + g}円。${n}こ売れたら利益は？`, a: g * n, u: '円', h: ['1この利益を先に考えよう。', `1この利益 ＝ ${c + g} − ${c}`, `${g} × ${n}`] }; }]],
  6: [['frac', () => { const k = ri(2, 6), a = pick([2, 3, 4]), b = pick([1, 3, 5]); return { q: `小麦粉と砂糖の比は ${a * 2 + 1}：${b * 1}。小麦粉が${(a * 2 + 1) * k * 10}gのとき、砂糖は何g？`, a: b * k * 10, u: 'g', h: ['両方を同じ数倍しても、比は変わらないよ。', `${(a * 2 + 1) * k * 10} ÷ ${a * 2 + 1} ＝ ${k * 10}倍`, `${b} × ${k * 10}`] }; }], ['profit', () => { const m = ri(10, 30), l = ri(1, 5), c = ri(20, 40) * 10, p = c * 2; return { q: `原価${c}円のケーキを${m}こ作り、${p}円で売って${l}こ廃棄。利益は？`, a: (m - l) * p - m * c, u: '円', h: ['売上から、作るのに使ったお金を全部引くよ。', `売上 ＝ ${p} × ${m - l}`, `${(m - l) * p} − ${c} × ${m}`] }; }], ['data', () => { const a = [ri(10, 15), ri(18, 28), ri(8, 16)], P = [500, 700, 900], r = a.map((x, i) => x * (P[i] - 300)), b = r.indexOf(Math.max(...r)); return { q: `原価300円。500円なら${a[0]}こ、700円なら${a[1]}こ、900円なら${a[2]}こ売れたよ。利益が一番大きい値段は？`, a: P[b], u: '円', opt: P, h: ['1この利益 × 売れた数 をくらべるよ。', '500円なら1この利益は200円、700円なら400円、900円なら600円。', r.map((x, i) => `${P[i]}円：${x}円`).slice(0, 2).join('、')] }; }], ['mul', () => { const f = ri(12, 24) * 10, n = ri(2, 9); return { q: `4台で小麦粉${f * 4}g使うよ。${n}台では何g？（比例）`, a: f * n, u: 'g', h: ['まず1台分をもとめよう。', `${f * 4} ÷ 4 ＝ ${f}`, `${f} × ${n}`] }; }]]
};
const problem = g => { const [s, f] = pick(GEN[g]); return { s, ...f() }; };
if (typeof module !== 'undefined') module.exports = { traits, taste, visit, trial, newRecipe, costOf, needs, problem, GEN };
