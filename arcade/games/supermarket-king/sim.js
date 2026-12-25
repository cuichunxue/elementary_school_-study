// SUPERMARKET KING ― けいえいシミュレーション本体（画面には さわらない）
(function (root) {
'use strict';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = () => Math.random();
const pick = a => a[Math.floor(rnd() * a.length)];

// 商品：cost=仕入れ代, max=だれも買わなくなる値段, pop=人気, life=もつ日数
const P0 = [
  ['apple', 'りんご', 'veg', 1, 80, 333, 1, 4], ['banana', 'バナナ', 'veg', 1, 50, 230, .95, 3], ['carrot', 'にんじん', 'veg', 1, 40, 180, .75, 5],
  ['tomato', 'トマト', 'veg', 1, 60, 260, .8, 3], ['cabbage', 'キャベツ', 'veg', 1, 90, 360, .6, 4], ['berry', 'いちご', 'veg', 1, 180, 620, .7, 2],
  ['onigiri', 'おにぎり', 'food', 2, 70, 270, 1, 1], ['juice', 'ジュース', 'drink', 2, 60, 250, .95, 30], ['chips', 'ポテトチップス', 'snack', 2, 70, 270, .8, 40],
  ['choco', 'チョコレート', 'snack', 2, 50, 220, .75, 60], ['cake', 'ケーキ', 'sweet', 2, 200, 750, .5, 2], ['umbrella', 'かさ', 'goods', 2, 250, 900, .14, 99],
  ['bread', 'パン', 'food', 3, 80, 310, 1, 2], ['milk', '牛乳', 'drink', 3, 110, 400, .9, 4, 1], ['egg', 'たまご', 'food', 3, 130, 460, .8, 7],
  ['fish', '魚', 'fresh', 3, 180, 620, .65, 2, 1], ['meat', '肉', 'fresh', 3, 250, 880, .75, 3, 1], ['ice', 'アイス', 'sweet', 3, 70, 280, .6, 60, 1],
  ['bento', 'おべんとう', 'food', 4, 240, 820, .85, 1], ['flower', '花たば', 'goods', 4, 150, 620, .35, 3], ['toy', 'ぬいぐるみ', 'goods', 4, 500, 1900, .25, 99],
  ['sushi', 'おすし', 'fresh', 5, 400, 1450, .65, 1, 1], ['melon', 'メロン', 'veg', 5, 700, 2600, .3, 5],
].map(a => ({ id: a[0], name: a[1], cat: a[2], lv: a[3], cost: a[4], max: a[5], pop: a[6], life: a[7], cold: !!a[8] }));
const PAIRS = [['bread', 'milk'], ['onigiri', 'juice'], ['tomato', 'cabbage'], ['chips', 'juice'], ['berry', 'cake'], ['meat', 'cabbage'], ['egg', 'bread'], ['fish', 'carrot'], ['choco', 'banana'], ['flower', 'cake'], ['bento', 'juice'], ['ice', 'choco']];
const isPair = (a, b) => PAIRS.some(p => p[0] === a && p[1] === b || p[1] === a && p[0] === b);

const LV = [null,
  { name: '小さな八百屋', W: 6, D: 5, vis: 24, len: 62, cost: 0, rent: 300, max: 6, sp: 1, news: '野菜と くだものを 売ろう' },
  { name: 'コンビニ', W: 7, D: 6, vis: 32, len: 70, cost: 15000, rent: 900, max: 10, sp: .8, need: ['sold', 80], news: 'おかし・ジュース・かさ・ケーキが 仕入れられる' },
  { name: '地域スーパー', W: 9, D: 7, vis: 42, len: 78, cost: 45000, rent: 2200, max: 16, sp: .6, need: ['sat', 55], news: '冷ぞうケースと 商品開発が 使える' },
  { name: '大型スーパー', W: 10, D: 7, vis: 58, len: 86, cost: 100000, rent: 4000, max: 23, sp: .6, need: ['prod', 10], news: '従業員・セルフレジ・ロボットが 使える' },
  { name: 'ショッピングモール', W: 11, D: 8, vis: 72, len: 92, cost: 210000, rent: 9000, max: 28, sp: .55, need: ['sat', 60], news: '専門店を よんで 家ちんを もらえる' },
  { name: '全国チェーン', W: 12, D: 8, vis: 80, len: 96, cost: 420000, rent: 14000, max: 31, sp: .5, need: ['biz5', 3], news: '日本の 町に 支店を 出せる' },
  { name: '世界的企業', W: 13, D: 9, vis: 90, len: 100, cost: 1000000, rent: 22000, max: 36, sp: .5, need: ['biz6', 4], news: '海外の 町に 店を 出せる' }];
const FIX = {
  shelf: { name: 'たな', cost: 1500, lv: 1, info: '12こ ならぶ。じょう温の 商品用' },
  wagon: { name: '特売ワゴン', cost: 3000, lv: 1, one: 1, info: '目立つので、よらない 人も 見に来る' },
  cold: { name: '冷ぞうケース', cost: 6000, lv: 3, info: '魚・肉・牛乳・アイス用' },
  reg: { name: 'レジ', cost: 8000, lv: 4, info: '1台ふやすごとに レジ係が 1人 いる' },
  self: { name: 'セルフレジ', cost: 20000, lv: 4, info: '係が いらない。機械代だけ' },
  plant: { name: 'かんよう植物', cost: 600, lv: 1, info: '見た人の 気分が 少し よくなる' },
};
const STAFF = { cashier: { name: 'レジ係', wage: 2500, info: '2台目からの レジを 動かす' }, stocker: { name: '品出し係', wage: 2200, info: '空いた たなに 商品を 運ぶ' }, cleaner: { name: 'そうじ係', wage: 1600, info: 'ゆかの ごみを かたづける' } };
const BIZ = [
  ['robo', 4, 'おそうじロボット', 40000, 0, 'ごみを 自動で きれいに する'], ['auto', 4, '品出しロボット', 90000, 0, '品出し係 2人分の はたらき'],
  ['book', 5, '本屋さん', 60000, 9000, 'モールの 専門店。家ちんが 入る'], ['cafe', 5, 'カフェ', 90000, 15000, 'モールの 専門店。家ちんが 入る'], ['wear', 5, '洋服屋さん', 120000, 17000, 'モールの 専門店。家ちんが 入る'], ['film', 5, '映画館', 200000, 34000, 'モールの 専門店。家ちんが 入る'],
  ['hub', 6, '物流センター', 200000, 0, '支店と 海外店の もうけが 1.4倍'], ['sapporo', 6, '札幌店', 150000, 24000, '日本の 支店'], ['nagoya', 6, '名古屋店', 170000, 30000, '日本の 支店'], ['osaka', 6, '大阪店', 200000, 38000, '日本の 支店'], ['fukuoka', 6, '福岡店', 160000, 27000, '日本の 支店'],
  ['paris', 7, 'パリ店', 450000, 90000, '海外の 店'], ['ny', 7, 'ニューヨーク店', 600000, 130000, '海外の 店'], ['nairobi', 7, 'ナイロビ店', 350000, 72000, '海外の 店'], ['sydney', 7, 'シドニー店', 400000, 78000, '海外の 店'],
].map(a => ({ id: a[0], lv: a[1], name: a[2], cost: a[3], inc: a[4], info: a[5] }));

const EV = {
  none: { t: 'いつもの 日', d: 'おだやかな 1日に なりそう。', w: 'sun' },
  heat: { t: '猛暑！', d: '気温 35度。つめたい ものが ほしくなる 日。', w: 'heat', lv: 2, m: { juice: 3, ice: 4, melon: 2, onigiri: .7, choco: .4 }, tip: '売れそうな ものを 多めに' },
  rain: { t: '大雨', d: 'お客さんは 少なめ。ぬれて こまる 人が いそう。', w: 'rain', lv: 2, m: { umbrella: 14 }, v: .75 },
  xmas: { t: 'クリスマス', d: '家族で お祝いする 日。いつも 売れない ものが 売れるかも。', w: 'snow', lv: 2, m: { cake: 5, berry: 2, toy: 5, flower: 2, juice: 1.3 }, v: 1.2 },
  crowd: { t: '団体の お客さん', d: 'バスで たくさんの 人が 来る。レジは だいじょうぶ？', w: 'sun', lv: 2, v: 1.7 },
  rival: { t: 'ライバル店 出現', d: '近くに 安売りの 店が 開店。高い 商品は きびしく 見られる。', w: 'cloud', lv: 2, v: .85, max: .82 },
  truck: { t: '配送トラブル', d: 'いつもの トラックが 来ない。べつの 仕入れ先は 少し 高い。', w: 'cloud', lv: 1 },
  left: { t: 'もったいない デー', d: 'ねびきシールの 商品を さがす 人が ふえる。', w: 'sun', lv: 1 },
  robot: { t: 'ロボット 展示会', d: '今日だけ ロボットが 30％引き。「会社」を 見てみよう。', w: 'sun', lv: 4 },
  sns: { t: 'SNSで 大人気', d: '', w: 'sun', lv: 1, v: 1.15 },
  cup: { t: 'スーパー大会', d: '今日の 売上・利えき・満足度で、ほかの 店と 勝負！', w: 'sun', lv: 1, v: 1.2 },
};

let S = null, R = null, custom = [];
const prods = () => P0.concat(S ? S.custom : []);
const prod = id => P0.find(p => p.id === id) || (S && S.custom.find(p => p.id === id));
const open = () => prods().filter(p => p.lv <= S.lv);
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const stockN = id => (S.stock[id] || []).reduce((a, b) => a + b.n, 0);
const shownN = id => S.fix.reduce((a, f) => a + (f.p === id ? f.n : 0), 0);
const isShelf = f => f.k === 'shelf' || f.k === 'cold' || f.k === 'wagon';
const isReg = f => f.k === 'reg' || f.k === 'self';
const buyCost = id => { const p = prod(id); return S.ev.k === 'truck' && S.ev.ids && S.ev.ids.includes(id) ? Math.round(p.cost * 1.5 / 10) * 10 : p.cost; };
const cartCost = () => Object.keys(S.cart).reduce((a, id) => a + S.cart[id] * buyCost(id), 0);
const door = () => ({ x: S.lv < 3 ? L().W - 2 : Math.floor(L().W / 2), z: L().D - 1 });
const L = () => LV[S.lv];

function fresh(name, grade) {
  R = null;   S = { v: 1, name, grade, day: 1, money: 10000, lv: 1, rep: 60, fid: 10, fix: [], stock: {}, cart: {}, price: {}, sale: {}, hist: [], staff: { cashier: 0, stocker: 0, cleaner: 0 }, biz: {}, custom: [], dots: {}, sold: 0, ev: { k: 'none' }, next: null, flyer: 0, seen: {}, found: {}, cup: 0, ended: 0, math: 0 };
  P0.forEach(p => S.price[p.id] = p.id === 'apple' ? 150 : Math.round(p.cost * 1.6 / 10) * 10);
  S.fix = [{ id: 1, k: 'shelf', x: 1, z: 1, p: 'apple', n: 0 }, { id: 2, k: 'shelf', x: 2, z: 1, p: 'banana', n: 0 }, { id: 3, k: 'shelf', x: 1, z: 3, p: 'carrot', n: 0 }, { id: 4, k: 'shelf', x: 2, z: 3, p: null, n: 0 }, { id: 5, k: 'reg', x: 4, z: 1 }];
  S.next = roll(2); S.ach = {}; S.stamp = 0; S.req = null; return S;
}
function load(o) { S = o; R = null; S.fix.forEach(f => { if (isShelf(f)) f.n = 0; }); S.found = S.found || {}; S.ach = S.ach || {}; S.stamp = S.stamp || 0; if (S.fix.some(f => f.x >= L().W || f.z >= L().D)) tidy(); if (!S.req) S.req = ask(); return S; }

function roll(day) {
  if (day === 2) return { k: 'none' };
  if (day % 10 === 0) return { k: 'cup' };
  if (day === 3) return { k: 'sns', ids: ['tomato'] };
  if (S.lv >= 2 && !S.seen.xmas && S.ev.k !== 'xmas' && day >= 6) return { k: 'xmas' };
  if (rnd() < .3) return { k: 'none' };
  const last = S.ev.k, c = Object.keys(EV).filter(k => !['none', 'cup'].includes(k) && k !== last && (EV[k].lv || 1) <= S.lv && !(k === 'xmas' && rnd() < .7));
  const k = pick(c), e = { k };
  if (k === 'sns') e.ids = [pick(open().filter(p => p.pop > .3)).id];
  if (k === 'truck') { const cat = pick([...new Set(open().map(p => p.cat))]); e.ids = open().filter(p => p.cat === cat).map(p => p.id); }
  return e;
}
// 常連さんの おねがい（毎日の 目標）
const REG = [[1, 'ミミさん'], [2, 'トラきち'], [3, 'コロさん'], [4, 'ケロ先生'], [5, 'パンじい'], [6, 'ブブおばさん'], [7, 'ピヨくん']];
function ask() {
  const [who, name] = pick(REG), on = [...new Set(S.fix.filter(f => f.p).map(f => prod(f.p)).filter(p => p && p.pop > .4))], h = S.hist.slice(-3), av = h.length ? h.reduce((a, d) => a + d.profit - (d.biz || 0), 0) / h.length : 2000, V = L().vis * .8, p = on.length ? pick(on) : prod('apple');
  const o = [{ k: 'sell', id: p.id, n: Math.max(5, Math.round(V * p.pop * .34 / Math.sqrt(on.length / 4 || 1) * evMul(p.id))) }, { k: 'cheap', id: p.id, n: Math.max(4, Math.round(V * p.pop * .3 / Math.sqrt(on.length / 4 || 1))), y: Math.round((p.cost + p.max * .45) / 2 / 10) * 10 }, { k: 'sat', n: clamp(S.rep + 3, 55, 85) }, { k: 'reg', n: 2 }, { k: 'left', n: Math.round(5 + S.lv * 2) }];
  if (h.length) o.push({ k: 'gain', n: Math.max(1000, Math.round(av * 1.12 / 100) * 100) }, { k: 'waste', n: 0 }); const q = pick(o.filter(a => !S.req || a.k !== S.req.k)); return { ...q, who, name, prize: [0, 800, 2000, 4000, 8000, 14000, 22000, 40000][S.lv] };
}
const reqText = q => ({ sell: () => `${prod(q.id).name}を ${q.n}個 売ってほしいな`, cheap: () => `${prod(q.id).name}を ${q.y}円より 安くして、${q.n}個 売って`, sat: () => `満足度 ${q.n}点を めざして！`, reg: () => `レジ打ちを ${q.n}回 せいかいして`, left: () => `買えなかった 人を ${q.n}人 までに おさえて`, gain: () => `今日の もうけ ${q.n.toLocaleString('ja-JP')}円に ちょうせん！`, waste: () => 'すてる 商品を 0個に してほしいの' })[q.k]();
const reqNow = d => { const q = S.req, st = d || R.st; return q.k === 'sell' || q.k === 'cheap' ? [st.sold[q.id] || 0, q.n] : q.k === 'reg' ? [st.math, q.n] : q.k === 'left' ? [sum(st.miss), q.n] : q.k === 'gain' ? [d ? d.profit - d.biz : st.sales - st.cogs - running(), q.n] : q.k === 'sat' ? [d ? d.sat : Math.round(clamp((st.moodN ? st.mood / st.moodN : 3) - 1, 0, 4) * 25), q.n] : [d ? d.wasteN : 0, 0]; };
const reqOK = d => { const q = S.req, [a, n] = reqNow(d); return q.k === 'left' || q.k === 'waste' ? a <= n && d.cust > 4 : q.k === 'cheap' ? a >= n && S.price[q.id] <= q.y : a >= n; };
const ACH = [['first', 'はじめての 開店', d => 1], ['black', 'もうけ 5,000円', d => d.profit >= 5000], ['zero', 'すてた 商品 ゼロ（10人いじょう）', d => !d.wasteN && d.cust >= 10], ['sat', '満足度 80点', d => d.sat >= 80], ['math', 'レジ打ち 10回 せいかい', d => S.math >= 10], ['math2', 'レジ打ち 50回 せいかい', d => S.math >= 50], ['pair', '名コンビを 1つ 発見', d => Object.keys(S.found).length >= 1], ['pair2', '名コンビを 6つ 発見', d => Object.keys(S.found).length >= 6], ['combo', 'コンボ 10', d => d.combo >= 10], ['cup', '大会で 1位', d => S.cup > 0], ['dev', '100点の 商品を 開発', d => S.custom.some(p => p.score >= 95)], ['big', '1日の 売上 10万円', d => d.sales >= 100000], ['sold', '全部で 1,000個 売る', d => S.sold >= 1000], ['stamp', 'おねがいを 10回 かなえる', d => S.stamp >= 10], ['lv4', '大型スーパーに なる', d => S.lv >= 4], ['lv7', '世界的企業に なる', d => S.lv >= 7]];
const act = () => { if (!R) return 0; R.combo = R.t < (R.cT || 0) ? (R.combo || 0) + 1 : 1; R.cT = R.t + 7; R.cMax = Math.max(R.cMax || 0, R.combo); return R.combo; };
const evMul = id => { const e = EV[S.ev.k]; let m = e.m && e.m[id] || 1; if (S.ev.k === 'sns' && S.ev.ids[0] === id) m *= 3.5; const p = prod(id); if (p.base) { if (S.ev.k === 'xmas' && p.base === 'cake') m = 4; if (S.ev.k === 'heat' && p.base === 'juice') m = 3; } return m; };

// 値段の実験室：100人の お客さんが 見たとき、いくつ 売れるか
const lab = (id, price) => { const p = prod(id); const q = Math.max(0, Math.round(100 * p.pop * (1 - price / p.max))); return { q, sales: q * price, profit: q * (price - p.cost) }; };
const nowPrice = id => S.sale[id] ? Math.round(S.price[id] * .7 / 10) * 10 : S.price[id];
const buyP = (id, eager = 1) => { const p = prod(id), mx = p.max * (EV[S.ev.k].max || 1) * (evMul(id) > 1.5 ? 1.15 : 1) * eager; let v = 1.5 * (1 - nowPrice(id) / mx); if (S.sale[id]) v *= S.ev.k === 'left' ? 1.6 : 1.2; return clamp(v, 0, .97); };

// ---- 店の マス目 ----
const at = (x, z) => S.fix.find(f => f.x === x && f.z === z);
const inside = (x, z) => x >= 0 && z >= 0 && x < L().W && z < L().D;
const free = (x, z) => inside(x, z) && !at(x, z);
const D4 = [[0, 1], [1, 0], [-1, 0], [0, -1]];
function flood(tx, tz) {
  const W = L().W, d = new Int16Array(W * L().D).fill(-1), q = [[tx, tz]]; d[tz * W + tx] = 0;
  for (let i = 0; i < q.length; i++) { const [x, z] = q[i]; for (const [a, b] of D4) if (free(x + a, z + b) && d[(z + b) * W + x + a] < 0) { d[(z + b) * W + x + a] = d[z * W + x] + 1; q.push([x + a, z + b]); } }
  return d;
}
function path(fx, fz, tx, tz) {
  const W = L().W, d = flood(tx, tz), out = []; let x = fx, z = fz;
  if (!inside(x, z) || d[z * W + x] < 0) return [[tx, tz]];
  while (x !== tx || z !== tz) { let b = null; for (const [a, c] of D4) if (inside(x + a, z + c) && d[(z + c) * W + x + a] >= 0 && d[(z + c) * W + x + a] < d[z * W + x]) { if (!b || rnd() < .5) b = [x + a, z + c]; } if (!b) break; [x, z] = b; out.push(b); }
  return out.length ? out : [[tx, tz]];
}
function standCell(f, d) {
  const W = L().W, c = (isReg(f) ? [[0, 1]] : D4).map(([a, b]) => [f.x + a, f.z + b]).filter(([x, z]) => free(x, z) && (!d || d[z * W + x] >= 0));
  if (!c.length) return null; return !isReg(f) && c.length > 1 && rnd() < .3 ? pick(c) : c[0];
}
function layoutOK() {
  const dr = door(); if (at(dr.x, dr.z)) return 'door';
  const d = flood(dr.x, dr.z);
  for (const f of S.fix) if (f.k !== 'plant') { if (!standCell(f, d)) return f; }
  return true;
}
function move(f, x, z) { if (!inside(x, z) || at(x, z)) return 'full'; const o = [f.x, f.z]; f.x = x; f.z = z; const r = layoutOK(); if (r !== true) { [f.x, f.z] = o; return r === 'door' ? 'door' : 'block'; } return true; }
function addFix(k) {
  const F = FIX[k]; if (S.fix.length >= L().max) return 'max'; if (F.one && S.fix.some(f => f.k === k)) return 'one'; if (S.money - cartCost() < F.cost) return 'money';
  for (let z = 1; z < L().D - 1; z++) for (let x = 0; x < L().W; x++) if (free(x, z)) { const f = { id: ++S.fid, k, x, z, p: null, n: 0 }; S.fix.push(f); if (layoutOK() === true) { S.money -= F.cost; autoAssign(); return f; } S.fix.pop(); }
  return 'full';
}
function delFix(f) { if (isReg(f) && S.fix.filter(isReg).length < 2) return false; S.fix.splice(S.fix.indexOf(f), 1); S.money += Math.round(FIX[f.k].cost * .5); return true; }
const fits = (f, id) => { const p = prod(id); return f.k === 'cold' ? p.cold : !p.cold; };
function assign(f, id) { f.p = id; f.n = 0; }
function autoAssign() {
  for (const id of Object.keys({ ...S.cart, ...S.stock })) if ((S.cart[id] || 0) + stockN(id) > 0 && !S.fix.some(f => f.p === id)) { const f = S.fix.find(f => isShelf(f) && f.k !== 'wagon' && !f.p && fits(f, id)); if (f) assign(f, id); }
}
const unshelved = () => Object.keys({ ...S.cart, ...S.stock }).filter(id => (S.cart[id] || 0) + stockN(id) > 0 && !S.fix.some(f => f.p === id));

// ---- 開店 ----
const visitors = () => Math.round(L().vis * (EV[S.ev.k].v || 1) * (.7 + S.rep / 200) * (S.flyer ? 1.3 : 1) * (S.day === 1 ? .7 : 1));
function fill(f) { if (!f.p) return 0; const back = stockN(f.p) - shownN(f.p), n = Math.min(12 - f.n, back); if (n > 0) f.n += n; return Math.max(0, n); }
function settleCart() { const c = cartCost(); S.money -= c; for (const id in S.cart) if (S.cart[id] > 0) (S.stock[id] = S.stock[id] || []).push({ n: S.cart[id], d: prod(id).life }); S.last = { ...S.cart }; S.cart = {}; return c; }
function start() {
  autoAssign(); const spent = settleCart(); S.fix.forEach(f => f.n = 0); S.fix.forEach(f => isShelf(f) && fill(f));
  const N = visitors(); R = { t: 0, len: L().len, N, made: 0, ag: [], dirt: [], ev: [], spent, close: false, over: false, uid: 0, st: { sales: 0, cogs: 0, cust: 0, sold: {}, miss: {}, high: {}, left: 0, mood: 0, moodN: 0, pair: {}, imp: {}, hour: Array(12).fill(0), math: 0, tip: 0 }, help: [] };
  const n = (S.staff.stocker || 0) + (S.biz.auto ? 2 : 0); for (let i = 0; i < n; i++) R.help.push({ id: 'h' + i, role: i < S.staff.stocker ? 'stocker' : 'bot', x: 0, z: L().D - 1.6, path: [], st: 'idle', t: i * .5 });
  if (S.staff.cleaner) for (let i = 0; i < S.staff.cleaner; i++) R.help.push({ id: 'c' + i, role: 'cleaner', x: L().W - 1, z: L().D - 1.6, path: [], st: 'idle', t: 1 });
  if (S.biz.robo) R.help.push({ id: 'rb', role: 'robo', x: 0, z: 0, path: [], st: 'idle', t: 1 });
  R.help.forEach(h => { h.x = door().x; h.z = door().z; });
  return R;
}
const say = (a, s, c) => R.ev.push({ k: 'say', a, s, c });
const workReg = () => { let c = 1 + S.staff.cashier; return S.fix.filter(f => f.k === 'self' || f.k === 'reg' && c-- > 0); };
function wish() {
  const shelved = [...new Set(S.fix.filter(f => f.p).map(f => f.p))], w = [], n = 1 + Math.floor(rnd() * 2 + S.lv * .45 + .6);
  const pool = open().filter(p => shelved.includes(p.id) || rnd() < .1).map(p => [p.id, p.pop * evMul(p.id)]);
  for (let i = 0; i < n && pool.length; i++) { let t = pool.reduce((a, b) => a + b[1], 0) * rnd(), j = 0; while (j < pool.length - 1 && (t -= pool[j][1]) > 0) j++; w.push(pool.splice(j, 1)[0][0]); }
  const wg = S.fix.find(f => f.k === 'wagon' && f.p && f.n); if (wg && !w.includes(wg.p) && rnd() < .45) w.unshift(wg.p);
  return w;
}
function spawn() {
  const dr = door(), s = rnd() < .5 ? -1 : 1, a = { id: ++R.uid, kind: Math.floor(rnd() * 8), col: Math.floor(rnd() * 10), size: rnd() < .25 ? .78 : 1, x: dr.x + s * (7 + rnd() * 3), z: L().D + 1.3, ox: (rnd() - .5) * .42, oz: (rnd() - .5) * .3, path: [[dr.x, L().D + 1.1], [dr.x, L().D], [dr.x, dr.z]], st: 'in', w: wish(), cart: [], mood: 3.6, t: 0, wait: 0, sp: 1.9 + rnd() * .5, h: 0, mv: 0 };
  R.ag.push(a); R.made++; R.ev.push({ k: 'in', a });
}
const cell = a => [clamp(Math.round(a.x), 0, L().W - 1), clamp(Math.round(a.z), 0, L().D - 1)];
function walk(a, dt) {
  if (!a.path.length) { a.mv = 0; return true; }
  let s = a.sp * dt; a.mv = 1;
  while (s > 0 && a.path.length) { const [tx, tz] = a.path[0], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d > .001) a.h = Math.atan2(dx, dz); if (d <= s) { a.x = tx; a.z = tz; s -= d; a.path.shift(); } else { a.x += dx / d * s; a.z += dz / d * s; s = 0; } }
  return !a.path.length;
}
function next(a) {
  while (a.w.length) {
    const id = a.w.shift(), fs = S.fix.filter(f => f.p === id), nm = prod(id).name;
    if (!fs.length) { R.st.miss[id] = (R.st.miss[id] || 0) + 1; if (rnd() < .5) say(a, nm + 'は ないの？', 'no'); a.mood -= .08; continue; }
    const f = fs.find(f => f.n > 0) || fs[0], c = standCell(f); if (!c) continue;
    a.goal = f; a.path = path(...cell(a), c[0], c[1]); a.st = 'go'; return;
  }
  if (!a.cart.length) return leave(a, a.mood < 3.2 ? 'また こんど…' : null);
  if (!a.near) { a.near = 1; const rg = workReg(); for (const f of S.fix) if (isShelf(f) && f.n && !a.cart.some(c => c.id === f.p) && rg.some(r => Math.abs(r.x - f.x) + Math.abs(r.z - f.z) <= 2)) { const p = prod(f.p); if (rnd() < (p.cat === 'snack' ? .42 : .1) * buyP(f.p)) { R.st.imp[f.p] = (R.st.imp[f.p] || 0) + 1; a.w.push(f.p); a.sure = f.p; return next(a); } } }
  const rg = workReg(); let b = null, bn = 1e9; for (const r of rg) { const n = R.ag.filter(o => o.reg === r).length + (r.k === 'self' ? .5 : 0) + rnd() * .3; if (n < bn) { bn = n; b = r; } }
  a.reg = b; a.st = 'line'; a.wait = 0; a.join = R.t + a.id * 1e-6; a.slot = -1;
}
function leave(a, s) {
  if (s) say(a, s, 'no'); a.st = 'out'; a.reg = null; const dr = door(), d = rnd() < .5 ? -1 : 1;
  a.path = path(...cell(a), dr.x, dr.z).concat([[dr.x, L().D], [dr.x, L().D + 1.1], [dr.x + d * 9, L().D + 1.4]]);
  if (!a.cart.length) R.st.left++;
  if (R.t < (R.cT || 0)) a.mood += Math.min(.4, R.combo * .04); const dirt = R.dirt.length; a.mood -= Math.min(1, dirt * .12); a.mood += Math.min(.3, S.fix.filter(f => f.k === 'plant').length * .08);
  R.st.mood += clamp(a.mood, 1, 5); R.st.moodN++; if (a.mood >= 4.2) say(a, null, 'heart');
}
function look(a) {
  const f = a.goal, id = f.p; if (!id) return next(a);
  const p = prod(id);
  if (!f.n) { R.st.miss[id] = (R.st.miss[id] || 0) + 1; a.mood -= .5; say(a, '売り切れ…', 'no'); return next(a); }
  if (a.sure === id || rnd() < buyP(id)) {
    const cheap = 1 - nowPrice(id) / p.max; let q = 1 + (rnd() < cheap * .9 ? 1 : 0) + (rnd() < cheap * .5 ? 1 : 0); if (p.pop < .3) q = 1; q = Math.min(q, f.n);
    f.n -= q; take(id, q); a.cart.push({ id, q, pr: nowPrice(id) }); a.mood += .34; R.ev.push({ k: 'take', f, a, q }); if (rnd() < .3) say(a, pick(['あった！', 'おいしそう', 'これにしよう']), 'yes');
    for (const g of S.fix) if (g.p && g.n && g.p !== id && Math.abs(g.x - f.x) + Math.abs(g.z - f.z) === 1 && !a.w.includes(g.p) && !a.cart.some(c => c.id === g.p)) { if (isPair(id, g.p) ? rnd() < .5 : rnd() < .06) { if (isPair(id, g.p)) { const k = [id, g.p].sort().join('+'); R.st.pair[k] = (R.st.pair[k] || 0) + 1; } a.w.unshift(g.p); a.sure = g.p; break; } }
  } else { R.st.high[id] = (R.st.high[id] || 0) + 1; a.mood -= .16; if (rnd() < .75) say(a, 'ちょっと 高いな', 'no'); }
  next(a);
}
function take(id, q) { const b = S.stock[id]; b.sort((x, y) => x.d - y.d); while (q > 0 && b.length) { const n = Math.min(q, b[0].n); b[0].n -= n; q -= n; if (!b[0].n) b.shift(); } }
const total = a => a.cart.reduce((s, c) => s + c.q * c.pr, 0), items = a => a.cart.reduce((s, c) => s + c.q, 0);
function pay(a, bonus) {
  let t = total(a), cg = 0; for (const c of a.cart) { cg += c.q * prod(c.id).cost; R.st.sold[c.id] = (R.st.sold[c.id] || 0) + c.q; S.sold += c.q; }
  S.money += t; R.st.sales += t; R.st.cogs += cg; R.st.cust++; R.st.hour[clamp(Math.floor(R.t / R.len * 12), 0, 11)] += t;
  if (bonus) { a.mood += .8; R.st.math++; S.math++; } R.ev.push({ k: 'pay', a, t, f: a.reg, bonus }); leave(a);
}
function qpos(r) { const c = [r.x, r.z + 1], dr = door(), pts = [c, ...path(c[0], c[1], dr.x, dr.z)], out = []; let i = 0, u = 0; for (let k = 0; k < 9; k++) { const a = pts[Math.min(i, pts.length - 1)], b = pts[Math.min(i + 1, pts.length - 1)]; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); u += .62; if (u >= 1) { u -= 1; i++; } } return out; }
function tick(dt) {
  if (!R || R.over) return; R.t += dt; const pr = R.t / R.len;
  const want = R.N * clamp(pr / .86, 0, 1), curve = R.N * (.5 - .5 * Math.cos(Math.PI * clamp(pr / .86, 0, 1))) * .4 + want * .6; if (R.made < curve && R.made < R.N) spawn();
  if (pr >= 1 && !R.close) { R.close = true; R.ev.push({ k: 'close' }); }
  for (const r of workReg()) {
    const q = R.ag.filter(a => a.reg === r).sort((a, b) => a.join - b.join); if (!r.qp || r.qk !== r.x + ',' + r.z + S.fix.length) { r.qp = qpos(r); r.qk = r.x + ',' + r.z + S.fix.length; }
    q.forEach((a, i) => { const t = r.qp[Math.min(i, 8)]; if (a.slot !== i) { const far = Math.hypot(a.x - t[0], a.z - t[1]); a.path = a.slot < 0 && far > 1.2 ? path(...cell(a), Math.round(t[0]), Math.round(t[1])).concat([t]) : [t]; a.slot = i; } const here = walk(a, dt); a.wait += dt; if (here) a.h = Math.PI; if (i === 0 && here && !R.hold) { a.t += dt * (R.t < (R.boost || 0) ? 2 : 1); a.serv = 1; const need = (1.3 + items(a) * .28) * (r.k === 'self' ? 1.15 : L().sp); if (a.t >= need) pay(a); } });
    q.forEach(a => { if (a.reg && a.wait > 17 && a.slot > 1 && !a.mad) { a.mad = 1; a.mood -= .9; say(a, 'レジ、まだかな…', 'no'); } });
  }
  for (const a of R.ag) {
    if (a.st === 'in') { if (walk(a, dt)) next(a); } else if (a.st === 'go') { if (walk(a, dt)) { a.st = 'look'; a.t = .5 + rnd() * .5; a.h = Math.atan2(a.goal.x - a.x, a.goal.z - a.z); } } else if (a.st === 'look') { if ((a.t -= dt) <= 0) { a.t = 0; look(a); } } else if (a.st === 'out') { if (walk(a, dt)) a.gone = 1; }
  }
  R.ag = R.ag.filter(a => !a.gone);
  if (S.lv > 1 && R.dirt.length < 7 && !R.close && rnd() < dt * .035 * S.lv) { const x = Math.floor(rnd() * L().W), z = Math.floor(rnd() * L().D); if (free(x, z)) { const d = { id: ++R.uid, x: x + (rnd() - .5) * .5, z: z + (rnd() - .5) * .5, k: Math.floor(rnd() * 3) }; R.dirt.push(d); } }
  for (const h of R.help) helper(h, dt);
  if (R.auto) for (const f of S.fix) if (isShelf(f) && f.n < 5 && rnd() < dt * .8) fill(f);
  if (R.close && !R.ag.some(a => a.st !== 'out') || R.t > R.len + 45) { R.over = true; R.ev.push({ k: 'over' }); }
}
function helper(h, dt) {
  h.sp = h.role === 'robo' ? 1.6 : 2.3;
  if (h.st === 'idle') {
    h.mv = 0; if ((h.t -= dt) > 0) return;
    if (h.role === 'stocker' || h.role === 'bot') { const f = S.fix.filter(f => isShelf(f) && f.p && f.n < 8 && stockN(f.p) > shownN(f.p) && !R.help.some(o => o !== h && o.goal === f)).sort((a, b) => a.n - b.n)[0]; if (f) { const c = standCell(f); if (c) { h.goal = f; h.path = path(...cell(h), c[0], c[1]); h.st = 'go'; h.box = 1; return; } } }
    else { const d = R.dirt.find(d => !R.help.some(o => o !== h && o.goal === d)); if (d) { h.goal = d; h.path = path(...cell(h), clamp(Math.round(d.x), 0, L().W - 1), clamp(Math.round(d.z), 0, L().D - 1)); h.st = 'go'; return; } }
    h.t = .4;
  } else if (h.st === 'go') { if (walk(h, dt)) { h.st = 'work'; h.t = .7; } }
  else if ((h.t -= dt) <= 0) { if (h.goal.k !== undefined && isShelf(h.goal)) fill(h.goal), R.ev.push({ k: 'fill', f: h.goal }); else R.dirt = R.dirt.filter(d => d !== h.goal); h.goal = null; h.box = 0; h.st = 'idle'; h.t = .2; }
}
const running = () => Math.round((L().rent + Object.keys(STAFF).reduce((a, k) => a + S.staff[k] * STAFF[k].wage, 0) + S.fix.filter(f => f.k === 'self').length * 500) * [1, .5, .6, .7, .8, 1, 1][S.grade] / 10) * 10;
const bizInc = b => Math.round(b.inc * (S.biz.hub && b.lv >= 6 ? 1.4 : 1));
function finish() {
  const st = R.st, d = { day: S.day, ev: S.ev.k, sales: st.sales, cogs: st.cogs, cust: st.cust, left: st.left, N: R.N, sold: st.sold, miss: st.miss, high: st.high, pair: st.pair, imp: st.imp, hour: st.hour, math: st.math, price: {} };
  for (const id in st.sold) d.price[id] = nowPrice(id);
  let w = 0, wn = 0; d.waste = {}; for (const id in S.stock) { for (const b of S.stock[id]) { b.d--; if (b.d <= 0) { w += b.n * prod(id).cost; wn += b.n; d.waste[id] = (d.waste[id] || 0) + b.n; } } S.stock[id] = S.stock[id].filter(b => b.d > 0); if (!S.stock[id].length) delete S.stock[id]; }
  d.wasteY = w; d.wasteN = wn; d.run = running(); d.biz = 0; for (const b of BIZ) if (S.biz[b.id] && b.inc) d.biz += Math.round(bizInc(b) * (.85 + rnd() * .3) / 10) * 10;
  S.money += d.biz - d.run; d.profit = d.sales - d.cogs - d.wasteY - d.run + d.biz;
  d.sat = Math.round(clamp((st.moodN ? st.mood / st.moodN : 3) - 1, 0, 4) * 25); S.rep = Math.round(S.rep * .6 + d.sat * .4); d.rep = S.rep;
  for (const k in st.pair) if (st.pair[k] >= 2 && !S.found[k]) { S.found[k] = 1; d.newPair = k; }
  if (S.ev.k === 'cup') { const base = [0, 3200, 7000, 15000, 30000, 45000, 60000, 80000][S.lv]; const sc = (sales, prof, sat) => Math.round(sales / base * 25 + Math.max(0, prof) / base * 90 + sat * .7); const me = { n: S.name, me: 1, s: sc(d.sales, d.profit - d.biz, d.sat) }; const rv = ['まるやすストア', 'ひかりマート', 'グリーン市場', 'スター百貨'].map((n, i) => ({ n, s: Math.round(54 + S.lv * 4 + i * 15 + rnd() * 18) })); d.cup = [me, ...rv].sort((a, b) => b.s - a.s); d.place = d.cup.indexOf(me) + 1; d.prize = [0, 1.5, .7, .3, 0, 0][d.place] * base | 0; S.money += d.prize; if (d.place === 1) S.cup++; }
  S.seen[S.ev.k] = 1; d.combo = R.cMax || 0; if (S.req) { d.req = { ...S.req, now: reqNow(d)[0], ok: reqOK(d) }; if (d.req.ok) { S.stamp++; S.money += S.req.prize; if (S.stamp % 5 === 0) { d.card = 1; S.rep = Math.min(100, S.rep + 6); } } } d.ach = ACH.filter(a => !S.ach[a[0]] && a[2](d)).map(a => { S.ach[a[0]] = S.day; return a[1]; }); if (S.money < 600 && !Object.keys(S.stock).length || S.money < 0) { d.help = 3000 * S.lv + Math.max(0, -S.money); S.money += d.help; }
  S.hist.push(d); if (S.hist.length > 60) S.hist.shift();
  S.fix.forEach(f => { f.n = 0; delete f.qp; }); S.sale = {}; S.flyer = 0; S.day++; S.ev = S.next; S.next = roll(S.day + 1); S.req = ask(); R = null; return d;
}
// ---- 成長 ----
function need() { const n = LV[S.lv + 1]; if (!n) return null; const [k, v] = n.need || ['', 0]; const cur = k === 'sold' ? S.sold : k === 'sat' ? S.rep : k === 'prod' ? new Set(S.fix.filter(f => f.p).map(f => f.p)).size : k === 'biz5' ? BIZ.filter(b => b.lv === 5 && S.biz[b.id]).length : BIZ.filter(b => b.lv === 6 && S.biz[b.id]).length; return { k, v, cur, cost: n.cost, okM: S.money - cartCost() >= n.cost, ok: cur >= v, n, t: { sold: '全部で 売った数', sat: 'お店の 評判', prod: 'たなの 商品の 種類', biz5: 'モールの 専門店', biz6: '支店と 物流センター' }[k] }; }
function upgrade() {
  const q = need(); if (!q || !q.ok || !q.okM) return false; const o = L(); S.money -= q.cost; S.lv++; const n = L(), dx = 0;
  const add = { 2: ['shelf', 'shelf', 'shelf'], 3: ['cold', 'cold', 'shelf', 'shelf'], 4: ['cold', 'shelf', 'shelf', 'reg'], 5: ['shelf', 'cold', 'self'], 6: ['shelf', 'self'], 7: ['shelf', 'cold', 'self'] }[S.lv];
  if (S.lv === 4) S.staff.cashier = Math.max(1, S.staff.cashier);
  tidy(add.map(k => ({ id: ++S.fid, k, p: null, n: 0 }))); return true;
}
// きれいに ならべなおす
function tidy(extra = []) {
  const W = L().W, D = L().D, all = S.fix.concat(extra), reg = all.filter(isReg), sh = all.filter(isShelf), pl = all.filter(f => f.k === 'plant'); S.fix = [];
  const dr = door(); reg.forEach((f, i) => { f.x = W - 1 - i % 5 * 1; f.z = D - 3 - (i >= 5 ? 2 : 0); if (S.lv === 1) { f.x = 4; f.z = 1; } });
  const cells = [], zs = []; { const cap = W - 2, rows = Math.max(1, Math.ceil((sh.length - W + (W > 6 ? 0 : 0)) / Math.max(3, cap - (S.lv > 3 ? 1 : 0))) + 1), last = D - 3, mxR = Math.floor(last / 2) + 1, r = Math.min(mxR, Math.max(2, rows)); if (S.lv === 1) zs.push(1, 3); else for (let i = 0; i < r; i++) zs.push(Math.round(i * last / r + (i ? .5 : 0)) || 0); for (let i = 1; i < zs.length; i++) if (zs[i] - zs[i - 1] < 2) zs[i] = zs[i - 1] + 2; } for (const z of zs) if (z < D - 1) for (let x = 0; x < W; x++) { if (z > 0 && (x === (W >> 1) || x === 0 && W > 6)) continue; if (reg.some(r => r.x === x && Math.abs(r.z - z) < 2 || r.x === x && r.z + 1 === z)) continue; if (S.lv === 1 && (x === 0 || x > 3)) continue; if (reg.some(r => Math.abs(r.x - x) < 2 && Math.abs(r.z - z) < 2)) continue; cells.push([x, z]); }
  const cat = { fresh: 0, veg: 1, drink: 2, food: 3, sweet: 4, goods: 5, snack: 6 }; sh.sort((a, b) => (a.p ? cat[prod(a.p).cat] : 9) - (b.p ? cat[prod(b.p).cat] : 9)); const w = sh.findIndex(f => f.k === 'wagon'); if (w >= 0) sh.push(sh.splice(w, 1)[0]);
  S.fix.push(...reg); for (const f of [...sh, ...pl]) { let ok = false; const list = f.k === 'plant' ? cells.slice().reverse() : cells; for (const c of list) if (!at(c[0], c[1]) && !(c[0] === dr.x && c[1] >= D - 2)) { f.x = c[0]; f.z = c[1]; S.fix.push(f); if (layoutOK() === true) { ok = true; break; } S.fix.pop(); } if (!ok) for (let z = 0; z < D - 1 && !ok; z++) for (let x = 0; x < W && !ok; x++) if (free(x, z)) { f.x = x; f.z = z; S.fix.push(f); if (layoutOK() === true) ok = true; else S.fix.pop(); } if (!ok) S.money += FIX[f.k].cost; }
  autoAssign();
}
const bizCost = b => S.ev.k === 'robot' && b.lv === 4 ? Math.round(b.cost * .7) : b.cost;
function buyBiz(id) { const b = BIZ.find(b => b.id === id), c = bizCost(b); if (S.biz[id] || S.money - cartCost() < c || S.lv < b.lv) return false; S.money -= c; S.biz[id] = S.day; return true; }
// ---- 商品開発 ---- 味・見た目・健康の 3つの 点
const TAG = { apple: [3, 3, 3], banana: [3, 2, 3], carrot: [1, 3, 4], tomato: [2, 4, 4], cabbage: [1, 2, 4], berry: [4, 5, 3], onigiri: [3, 1, 2], juice: [3, 2, 1], chips: [4, 1, 0], choco: [5, 3, 0], cake: [5, 4, 0], bread: [3, 2, 2], milk: [3, 1, 4], egg: [3, 4, 4], fish: [4, 3, 5], meat: [5, 3, 3], ice: [5, 2, 0], melon: [5, 5, 3], sushi: [5, 5, 3] };
const BASE = { bento: { name: 'べんとう', cost: 90, good: ['egg', 'meat', 'fish', 'onigiri', 'tomato', 'carrot', 'cabbage', 'sushi'], life: 1, cat: 'food' }, juice: { name: 'ジュース', cost: 40, good: ['apple', 'banana', 'berry', 'carrot', 'tomato', 'melon', 'milk', 'ice'], life: 5, cat: 'drink' }, cake: { name: 'ケーキ', cost: 110, good: ['berry', 'choco', 'milk', 'egg', 'banana', 'melon', 'apple', 'ice'], life: 2, cat: 'sweet' } };
function taste(base, ing) {
  const B = BASE[base], t = [0, 0, 0]; ing.forEach(i => TAG[i].forEach((v, k) => t[k] += v / 3)); const fit = ing.filter(i => B.good.includes(i)).length, uniq = new Set(ing).size; let pr = 0; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (isPair(ing[i], ing[j])) pr++;
  const score = Math.round(clamp((t[0] * 9 + t[1] * 5 + t[2] * 5) * (.4 + fit * .2) * (uniq === 1 ? .6 : uniq === 2 ? .85 : 1) + pr * 8, 5, 100)); const cost = Math.round((B.cost + ing.reduce((a, i) => a + prod(i).cost * .45, 0)) / 10) * 10;
  const tip = fit < 3 ? BASE[base].name + 'に 合わない 材料が 入っているかも' : uniq < 3 ? 'ちがう 材料に すると、もっと 楽しい 味に なりそう' : t[2] < 2.3 ? '体に よさそうな 材料が あると うれしいな' : t[1] < 3 ? '見た目が もっと 明るいと いいな' : t[0] < 3 ? 'もう少し おいしさが ほしいな' : score < 80 ? 'おいしい！ 相性の いい 材料どうしなら、もっと 上がるかも' : 'とっても おいしい！'; return { t, score, cost, tip };
}
function develop(base, ing, name) { const r = taste(base, ing), id = 'c' + S.day + '_' + S.custom.length, p = { id, base, ing, name, cat: BASE[base].cat, lv: 1, cost: r.cost, max: Math.round(r.cost * (2 + r.score / 45) / 10) * 10, pop: +(0.25 + r.score / 90).toFixed(2), life: BASE[base].life, cold: false, score: r.score }; S.custom.push(p); S.price[id] = Math.round(r.cost * 1.7 / 10) * 10; return p; }

root.SIM = { ask, reqText, reqNow, reqOK, ACH, act,  get S() { return S; }, get R() { return R; }, P0, LV, FIX, STAFF, BIZ, EV, BASE, TAG, PAIRS, clamp, rnd, pick, sum, prods, prod, open, stockN, shownN, isShelf, isReg, buyCost, cartCost, door, L, fresh, load, evMul, lab, nowPrice, buyP, at, free, inside, move, addFix, delFix, fits, assign, autoAssign, unshelved, visitors, fill, start, tick, pay, total, items, finish, need, upgrade, tidy, bizCost, bizInc, buyBiz, running, taste, develop, workReg, layoutOK };
if (typeof module !== 'undefined') module.exports = root.SIM;
})(typeof window !== 'undefined' ? window : globalThis);
