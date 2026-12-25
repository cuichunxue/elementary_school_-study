// 道具・材質・機能・主人公・ステージのデータ
const K = { wood: '#d9964a', wood2: '#b8733a', card: '#d8b078', red: '#ff5a4e', yel: '#ffc928', blue: '#2a8fd8', nav: '#24476b', wht: '#fffaf0', gry: '#8f9aa6', drk: '#33404d', grn: '#5fbf4a', pnk: '#ff8fae', skin: '#ffd2ac', tl: '#18b5a6' };
// w,h:大きさ m:重さ bu:浮力の強さ lift:上に引く力 thr:プロペラの力
const ITEMS = {
  plank: { n: '木の板', w: 4.4, h: .3, m: .7, bu: 2.4, draw: [['box', 0, 0, 0, 4.4, .24, 1.7, 0, 0, 0, K.wood], ['box', 0, .02, .43, 4.41, .25, .05, 0, 0, 0, K.wood2], ['box', 0, .02, -.43, 4.41, .25, .05, 0, 0, 0, K.wood2], ['box', -1.9, .02, 0, .22, .3, 1.74, 0, 0, 0, K.wood2], ['box', 1.9, .02, 0, .22, .3, 1.74, 0, 0, 0, K.wood2]] },
  box: { n: 'ダンボール', w: 1.35, h: 1.35, m: .45, bu: 2, draw: [['rb', 0, 0, 0, 1.35, 1.35, 1.35, 0, 0, 0, K.card], ['box', 0, 0, 0, .26, 1.37, 1.37, 0, 0, 0, '#f0d6a4'], ['box', .3, .1, .68, .34, .26, .02, 0, 0, 0, K.wood2]] },
  balloon: { n: '風船', w: 1.2, h: 1.3, m: .08, cir: .62, lift: 17, bu: 1, draw: [['sph', 0, .05, 0, 1.24, 1.42, 1.24, 0, 0, 0, K.red], ['cone', 0, -.7, 0, .2, .2, .2, 0, 0, 0, '#d9392f'], ['cyl', 0, -1.05, 0, .035, .6, .035, 0, 0, 0, K.wht], ['sph', .28, .35, .42, .16, .26, .1, 0, .5, -.5, '#ffd9d4', 1]] },
  umbrella: { n: '傘', w: 2.6, h: 1.2, m: .25, bu: 2.6, glide: 1, arc: 1.3, draw: [['dome', 0, -.35, 0, 2.6, 2.1, 2.6, 0, 0, 0, K.blue], ['tor', 0, -.33, 0, 2.66, .8, 2.66, 0, 0, 0, K.wht], ['cyl', 0, -.55, 0, .09, 1.6, .09, 0, 0, 0, K.wood2], ['cone', 0, .8, 0, .16, .3, .16, 0, 0, 0, K.yel], ['tor', .16, -1.34, 0, .42, .42, .42, 1.57, 0, 0, K.wood2]] },
  prop: { n: 'プロペラ', w: .8, h: .5, m: .25, thr: 27, draw: [['cyl', 0, -.05, 0, .75, .42, .75, 0, 0, 0, K.yel], ['cyl', 0, .22, 0, .14, .4, .14, 0, 0, 0, K.drk], ['sph', 0, .42, 0, .26, .2, .26, 0, 0, 0, K.red]] },
  tire: { n: 'タイヤ', w: 1.3, h: 1.3, m: .5, cir: .66, whl: 1, bu: 2.6, bnc: .55, draw: [['tor', 0, 0, 0, 1.32, 2.6, 1.32, 1.57, 0, 0, '#3a3f4a'], ['cyl', 0, 0, 0, .72, .3, .72, 1.57, 0, 0, K.yel], ['box', 0, 0, .17, .6, .1, .03, 0, 0, 0, K.wht], ['box', 0, 0, .17, .1, .6, .03, 0, 0, 0, K.wht]] },
  spring: { n: 'ばね', w: 1.1, h: .7, m: .4, spr: 1, draw: [['cyl', 0, .29, 0, 1.15, .12, 1.15, 0, 0, 0, K.pnk], ['tor', 0, .14, 0, .85, .9, .85, 0, 0, .08, K.gry], ['tor', 0, 0, 0, .85, .9, .85, 0, 0, -.08, K.gry], ['tor', 0, -.14, 0, .85, .9, .85, 0, 0, .08, K.gry], ['cyl', 0, -.29, 0, 1.15, .12, 1.15, 0, 0, 0, K.nav]] },
  rope: { n: 'くっつきロープ', w: 6.4, h: .2, m: .4, bu: 2, rope: 1, draw: Array.from({ length: 13 }, (_, i) => ['rb', (i - 6) * .49, 0, 0, .56, .2, .2, .6 * i, 0, 0, i % 2 ? '#f2d28a' : '#e0b45c']).concat([['sph', -3.2, 0, 0, .42, .42, .42, 0, 0, 0, K.grn], ['sph', 3.2, 0, 0, .42, .42, .42, 0, 0, 0, K.grn]]) },
  bottle: { n: 'ペットボトル', w: .62, h: 1.5, m: .12, bu: 5, draw: [['cyl', 0, -.1, 0, .62, 1.05, .62, 0, 0, 0, '#9fe3f5', .3, .6], ['dome', 0, .42, 0, .62, .5, .62, 0, 0, 0, '#9fe3f5', .3, .6], ['cyl', 0, .72, 0, .24, .18, .24, 0, 0, 0, K.blue], ['cyl', 0, -.08, 0, .64, .42, .64, 0, 0, 0, K.wht], ['box', 0, -.08, .31, .3, .2, .06, 0, 0, 0, K.tl]] },
  bike: { n: '自転車', w: 2.4, h: 1.2, m: .6, whl: 1, ride: 1, draw: [['tor', -.85, -.3, 0, 1.1, 1, 1.1, 1.57, 0, 0, K.drk], ['tor', .85, -.3, 0, 1.1, 1, 1.1, 1.57, 0, 0, K.drk], ['cyl', -.4, 0, 0, .1, 1.05, .1, 0, 0, -.95, K.red], ['cyl', .3, .02, 0, .1, 1.1, .1, 0, 0, .75, K.red], ['cyl', 0, .28, 0, .1, 1.35, .1, 0, 0, 1.57, K.red], ['cyl', .75, .1, 0, .09, .95, .09, 0, 0, .25, K.gry], ['rb', -.45, .42, 0, .6, .16, .4, 0, 0, 0, K.drk], ['cyl', .62, .58, 0, .08, .7, .08, 1.57, 0, 0, K.drk]] },
  fan: { n: 'せんぷうき', w: 1, h: 1.6, m: .8, fan: 1, draw: [['cyl', 0, -.72, 0, .9, .16, .9, 0, 0, 0, K.tl], ['cyl', 0, -.4, 0, .12, .6, .12, 0, 0, 0, K.wht], ['tor', .1, .2, 0, 1.15, 1, 1.15, 0, 0, 1.57, K.wht], ['sph', .05, .2, 0, .4, .3, .3, 0, 0, 0, K.tl]] },
  rocket: { n: '花火ロケット', w: .55, h: 1.6, m: .3, rkt: 1, draw: [['cyl', 0, 0, 0, .5, 1.1, .5, 0, 0, 0, K.wht], ['cone', 0, .78, 0, .55, .5, .55, 0, 0, 0, K.red], ['cyl', 0, .1, 0, .52, .2, .52, 0, 0, 0, K.blue], ['wedge', -.36, -.45, 0, .3, .45, .08, 0, 0, 0, K.red], ['wedge', .36, -.45, 0, .3, .45, .08, 0, Math.PI, 0, K.red]] },
  drone: { n: 'ドローン', w: 2.6, h: .4, m: 1, kin: 1, draw: [['rb', 0, 0, 0, 2.5, .3, 1.6, 0, 0, 0, K.tl], ['sph', 0, -.18, .3, .7, .45, .7, 0, 0, 0, K.wht], ['sph', -.14, -.22, .62, .14, .18, .1, 0, 0, 0, K.drk], ['sph', .14, -.22, .62, .14, .18, .1, 0, 0, 0, K.drk]] }
};
const TOOL = ['plank', 'box', 'balloon', 'umbrella', 'prop', 'tire', 'spring', 'rope', 'bottle', 'bike', 'fan', 'rocket'];
const MATS = [{ n: 'もとの材料' }, { n: '氷', c: '#bfeeff', mu: .02, m: 1.2, bu: 1 }, { n: 'ゴム', c: '#ff8f3d', e: .85, m: 1.1, bu: 1.1 }, { n: '鉄', c: '#7d8894', m: 4, bu: .12 }, { n: 'スポンジ', c: '#ffe36b', m: .25, bu: 2.2 }];
const FNS = [{ n: 'なし' }, { n: 'うく' }, { n: 'はねる' }, { n: 'すすむ' }, { n: 'とぶ' }];
const SHAPES = ['もとの形', 'さか道', 'ボール'];
const MIMIC = [{ n: 'なし' }, { n: 'カエル', d: '高くジャンプ' }, { n: '魚', d: '水を泳げる' }, { n: 'ヤモリ', d: 'かべを登れる' }, { n: '鳥', d: '空で3回はばたく' }];

const part = (it, o) => Object.assign({ it, x: 0, y: 0, a: 0, s: 1, th: 1, va: 0, mat: 0, fn: 0 }, o);
const pDim = p => { const d = ITEMS[p.it]; let w = d.w * p.s * (p.half ? .5 : 1), h = d.h * p.s * p.th; if (p.va === 1) h = Math.max(h, w * .42); if (p.va === 2) w = h = Math.min(1.8, Math.sqrt(d.w * d.h) * 1.1) * p.s; return [w, h]; };
const pMass = p => ITEMS[p.it].m * p.s * p.s * Math.sqrt(p.th) * (p.half ? .5 : 1) * (MATS[p.mat].m || 1);
function pShapes(p) {
  const d = ITEMS[p.it], [w, h] = pDim(p); let L;
  if (p.va === 1) L = [{ v: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2]] }];
  else if (p.va === 2) L = [Phys.cir(w / 2)];
  else if (d.cir) L = [Phys.cir(d.cir * p.s)];
  else if (d.arc) { L = []; const r = d.arc * p.s * (p.half ? .5 : 1); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * Math.PI; L.push(Phys.box(r * .56, .14 * p.s, Math.cos(t) * r * .97, (Math.sin(t) * r * .8 - .35 * p.s) * p.th, t - Math.PI / 2)); } }
  else if (p.it === 'bike') L = [Phys.cir(.55 * p.s, -.85 * p.s, -.3 * p.s), Phys.cir(.55 * p.s, .85 * p.s, -.3 * p.s), Phys.box(1.7 * p.s, .5 * p.s, 0, .2 * p.s)];
  else L = [Phys.box(w, h)];
  const c = Math.cos(p.a), s = Math.sin(p.a), R = (x, y) => [p.x + x * c - y * s, p.y + x * s + y * c];
  return L.map(q => { const o = q.r ? (([x, y]) => ({ r: q.r, x, y }))(R(q.x, q.y)) : { v: q.v.map(v => R(v[0], v[1])) }; o.p = p; o.wh = d.whl && (q.r); return o; });
}
// 物体 {x,y,a,parts}：重心を原点にそろえる
function center(o) {
  let m = 0, x = 0, y = 0; for (const p of o.parts) { const k = pMass(p); m += k; x += p.x * k; y += p.y * k; } x /= m; y /= m;
  for (const p of o.parts) { p.x -= x; p.y -= y; } const c = Math.cos(o.a), s = Math.sin(o.a); o.x += x * c - y * s; o.y += x * s + y * c; return o;
}
function toBody(o, wm = 1) {
  const b = { x: o.x, y: o.y, a: o.a, vx: 0, vy: 0, w: 0, parts: o.parts, shapes: [], wheels: 0, src: o }; let m = 0, I = 0;
  for (const p of o.parts) { const k = pMass(p) * wm, [w, h] = pDim(p); m += k; I += k * ((w * w + h * h) / 12 + p.x * p.x + p.y * p.y); b.shapes.push(...pShapes(p)); if (ITEMS[p.it].whl || p.va === 2) b.wheels++; }
  b.m = m; b.im = 1 / m; b.ii = 1 / Math.max(I, .02); if (o.parts.some(p => ITEMS[p.it].kin)) { b.im = b.ii = 0; b.kin = true; b.x0 = b.x; }
  b.label = [...new Set(o.parts.map(p => p.it))]; Phys.upd(b); return b;
}
function drawPart(p, m, t, on) {
  const d = ITEMS[p.it], mt = MATS[p.mat], M = M4.mul(m, M4.make(p.x, p.y, 0, 0, 0, p.a)), [w, h] = pDim(p), s = p.s;
  if (p.va === 1) { G.put('wedge', M4.mul(M, M4.make(0, 0, 0, 0, 0, 0, w, h, 1.7 * s)), mt.c || K.wood); G.put('box', M4.mul(M, M4.make(0, -h / 2 + .05, 0, 0, 0, 0, w, .1, 1.74 * s)), K.wood2); }
  else if (p.va === 2) { G.put('sph', M4.mul(M, M4.make(0, 0, 0, 0, 0, 0, w)), mt.c || d.draw[0][10]); G.put('tor', M4.mul(M, M4.make(0, 0, 0, 1.57, 0, 0, w * 1.02, w, w * 1.02)), K.wht); }
  else {
    const S = M4.mul(M, M4.make(0, 0, 0, 0, 0, 0, s * (p.half ? .5 : 1), s * p.th, s));
    G.list(mt.c ? d.draw.map((q, i) => i < 2 || p.it === 'plank' ? [...q.slice(0, 10), mt.c, q[11], q[12]] : q) : d.draw, S);
    const r = t * (on ? 26 : 1.2);
    if (p.it === 'prop') for (const a of [0, Math.PI]) G.put('rb', M4.mul(S, M4.mul(M4.make(0, .42, 0, 0, r + a, 0), M4.make(.7, 0, 0, .3, 0, 0, 1.3, .07, .3))), K.wht);
    if (p.it === 'fan') for (let i = 0; i < 3; i++) G.put('rb', M4.mul(S, M4.mul(M4.make(.12, .2, 0, r + i * 2.09, 0, 0), M4.make(0, .27, 0, 0, .5, 0, .06, .5, .24))), K.pnk);
    if (p.it === 'drone') for (const [a, b] of [[-1, -.6], [1, -.6], [-1, .6], [1, .6]]) G.put('cyl', M4.mul(S, M4.make(a, .22, b, 0, 0, 0, .8, .04, .8)), '#ffffff', .4, .55);
    if (p.it === 'rocket' && on && p.fuel > 0) for (let i = 0; i < 3; i++) G.put('sph', M4.mul(S, M4.make(Math.sin(t * 40 + i) * .08, -.9 - i * .3, 0, 0, 0, 0, .5 - i * .12)), i ? '#ff8a1f' : '#fff3a0', 1);
  }
  if (p.fn === 1) for (const x of [-1, 1]) G.put('tor', M4.mul(M, M4.make(x * w * .4, 0, 0, 0, 0, 1.57, h + .7, .9, 2 * s)), x > 0 ? K.red : K.wht);
  if (p.fn === 2) for (const x of [-.3, 0, .3]) G.put('tor', M4.mul(M, M4.make(x * w, h / 2 + .06, 0, 0, 0, 0, .4, .8, .4)), K.pnk);
  if (p.fn === 3) { G.put('cyl', M4.mul(M, M4.make(-w / 2 - .15, 0, 0, 0, 0, 1.57, .4, .4, .4)), K.drk); if (on) G.put('sph', M4.mul(M, M4.make(-w / 2 - .5, 0, 0, 0, 0, 0, .3 + .1 * Math.sin(t * 50))), '#ffb52e', 1); }
  if (p.fn === 4) for (const z of [-1, 1]) G.put('rb', M4.mul(M, M4.make(0, h / 2, z * (1 * s + .3), z * -.3 + Math.sin(t * (on ? 14 : 3)) * .35 * z, 0, 0, .8, .08, 1.3)), K.wht);
}
const drawObj = (o, t, on) => { const m = M4.make(o.x, o.y, o.z || 0, 0, 0, o.a); for (const p of o.parts) drawPart(p, m, t, on); };

// 主人公「ピコ」：ゴーグルをつけた小さな発明家
function drawHero(m, t, st = {}) {
  const w = st.walk || 0, sw = Math.sin(t * 13) * .7 * w, air = st.air ? .5 : 0, ar = st.hold ? 2.9 : air ? 2.3 : -sw;
  const bl = (t * .37 % 1) < .035 ? .15 : 1, g = m, P = (geo, x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0, e = 0) => G.put(geo, M4.mul(g, M4.make(x, y, z, rx, ry, rz, sx, sy, sz)), c, e);
  const L = (x, a) => { const h = M4.mul(g, M4.make(x, -.38, 0, a, 0, 0)); G.put('cyl', M4.mul(h, M4.make(0, -.14, 0, 0, 0, 0, .2, .32, .2)), K.nav); G.put('rb', M4.mul(h, M4.make(0, -.34, .07, 0, 0, 0, .25, .17, .38)), K.red); };
  L(-.15, sw + air); L(.15, -sw - air * .6);
  P('cyl', 0, -.16, 0, .56, .5, .46, K.wht); P('dome', 0, .08, 0, .56, .2, .46, K.wht); P('box', 0, -.14, .225, .1, .42, .03, K.tl); P('sph', 0, .1, .22, .2, .12, .1, K.yel);
  const A = (x, a) => { const h = M4.mul(g, M4.make(x, .04, 0, -a, 0, x * .5)); G.put('cyl', M4.mul(h, M4.make(0, -.17, 0, 0, 0, 0, .16, .36, .16)), K.wht); G.put('sph', M4.mul(h, M4.make(0, -.38, 0, 0, 0, 0, .19)), K.yel); };
  A(-.32, st.hold ? 2.9 : air ? 2.3 : sw); A(.32, ar);
  P('sph', 0, .44, 0, .76, .7, .7, K.skin); P('dome', 0, .47, -.03, .84, .72, .78, '#7a3f24'); P('sph', 0, .4, -.14, .8, .62, .6, '#7a3f24');
  for (const [x, y, z, r] of [[-.2, .82, .05, -.5], [0, .88, 0, .1], [.2, .8, .05, .6]]) P('cone', x, y, z, .24, .32, .24, '#7a3f24', 0, 0, -r);
  P('tor', 0, .6, 0, .84, .9, .8, K.drk, .12); for (const x of [-.17, .17]) { P('cyl', x, .63, .33, .3, .12, .3, K.yel, 1.35); P('sph', x, .635, .385, .21, .21, .08, '#8fe9ff', 0, 0, 0, .5); P('sph', x, .4, .325, .11, .17 * bl, .06, '#2b2230'); if (bl === 1) P('sph', x + .025, .435, .357, .04, .05, .02, '#ffffff', 0, 0, 0, 1); P('sph', x * 1.6, .3, .28, .13, .08, .06, '#ff9d8c'); }
  P('sph', 0, .26, .32, st.happy ? .2 : .12, st.happy ? .14 : .05, .06, '#a8332f');
  if (st.mimic === 1) for (const x of [-.24, .24]) { P('sph', x, .95, .1, .28, .28, .28, K.grn); P('sph', x, .97, .22, .13, .15, .08, '#222222'); }
  if (st.mimic === 2) { P('wedge', 0, .0, -.4, .5, .6, .08, '#ff9a3d', 0, 1.57); P('wedge', 0, .95, 0, .5, .4, .08, '#ff9a3d', 0, 1.57); }
  if (st.mimic === 3) { P('cone', 0, -.3, -.5, .22, .8, .22, '#9ccf3c', -2); for (const x of [-.44, .44]) P('sph', x, -.2, .05, .28, .28, .28, '#9ccf3c'); }
  if (st.mimic === 4) for (const x of [-1, 1]) G.put('rb', M4.mul(g, M4.mul(M4.make(x * .25, 0, -.24, 0, x * .3, x * (.3 + Math.sin(t * (st.air ? 18 : 4)) * .45)), M4.make(x * .45, 0, 0, 0, 0, 0, .9, .5, .08))), '#ffffff');
}
// なかよしモンスター
function drawMon(m, t, fr) {
  const P = (geo, x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => G.put(geo, M4.mul(m, M4.make(x, y, z, rx, ry, rz, sx, sy, sz)), c), c = fr ? '#ff9ec4' : '#7b55c7';
  P('sph', 0, 0, 0, 2.3, 2.15 + Math.sin(t * 4) * .08, 2.2, c); for (const x of [-.45, .45]) { P('sph', x, .3, .92, .5, .55, .25, '#ffffff'); P('sph', x * (fr ? 1 : 1.0) - (fr ? 0 : .08), .28, 1.03, .22, .28, .12, '#241b33'); P('cone', x * 1.5, 1.05, 0, .4, .6, .4, K.yel, 0, 0, -x); if (!fr) P('box', x, .66, 1, .55, .1, .1, '#3c2670', 0, 0, x); P('sph', x * 1.4, -1, .3, .7, .4, .8, c); }
  P('sph', 0, -.25, 1.03, fr ? .7 : .5, fr ? .35 : .12, .16, '#54183a'); if (fr) for (const x of [-.8, .8]) P('sph', x, -.02, .82, .35, .2, .14, '#ff5f8f');
}

// 地形: g=地面 w=水 l=溶岩 v=谷 t=せまいトンネル i=空の島　[種類, 幅, 高さ, トンネルのすきま]
const ALL = {}; TOOL.forEach(k => ALL[k] = 3);
const STAGES = [
  { n: 'こわれた橋', m: '川の向こうの旗まで行こう！', lv: 1, th: 'grass', seg: [['g', 7, 0], ['w', 7], ['g', 7, 0]], tools: { plank: 3, balloon: 2, umbrella: 1, box: 2, tire: 1, prop: 1, rope: 1 }, tip: '木の板は川より短いよ。2まいを「合体」させたら…？ 風船を「つかむ」のもいいね。' },
  { n: '高いがけ', m: 'がけの上の旗にさわろう！', lv: 1, th: 'grass', seg: [['g', 10, 0], ['g', 7, 5]], tools: { spring: 2, box: 3, plank: 2, balloon: 2, prop: 1, rope: 1 }, tip: 'ばねは大きくすると、もっと高くはねるよ。' },
  { n: '風の谷', m: '底の見えない谷をこえよう！', lv: 2, th: 'candy', seg: [['g', 7, 0], ['v', 11], ['g', 7, 0]], tools: { bike: 1, prop: 2, umbrella: 1, fan: 2, rope: 2, balloon: 2, plank: 1 }, tip: '自転車とプロペラを合体させると、何ができるかな？' },
  { n: 'もえる溶岩', m: '溶岩にさわらず、向こうへ！', lv: 2, th: 'lava', seg: [['g', 7, 0], ['l', 8], ['g', 7, 0]], tools: { tire: 2, plank: 2, box: 1, rocket: 1, spring: 1, umbrella: 1 }, tip: '材料を「鉄」や「スポンジ」に変えると、浮き方が変わるよ。' },
  { n: '材料は3つだけ', m: 'ペットボトルとロープで川をわたろう！', lv: 4, th: 'grass', seg: [['g', 7, 0], ['w', 8], ['g', 7, 1.2]], tools: { bottle: 2, rope: 1 }, no: ['flip', 'size', 'mimic', 'drone'], tip: 'ペットボトルは、つかんだまま水に入れるよ。' },
  { n: 'ひみつのトンネル', m: 'せまい穴と川、どうやって進む？', lv: 3, th: 'candy', seg: [['g', 6, 0], ['t', 5, 0, 1.15], ['g', 2, 0], ['w', 6], ['g', 6, 0]], tools: { bottle: 1, balloon: 2, plank: 2, rocket: 1, spring: 1, umbrella: 1 }, tip: 'トンネルは、くぐらなくてもいいかもしれないよ。' },
  { n: '空のしま', m: '空にうかぶ島の旗をめざそう！', lv: 3, th: 'sky', seg: [['g', 7, 0], ['v', 5], ['i', 5, 5.2], ['v', 2]], tools: { prop: 1, bike: 1, rope: 2, spring: 2, balloon: 1, fan: 1, plank: 1 }, tip: 'ロープのはしは、地面やかべにくっつくよ。ななめのロープは登れるかな？' },
  { n: '発明王への道', m: '溶岩、がけ、川。ぜんぶこえよう！', lv: 5, th: 'lava', seg: [['g', 6, 0], ['l', 5], ['g', 5, 3.6], ['w', 6], ['g', 6, 0]], tools: ALL, tip: 'とちゅうで乗りものを変えてもいいよ。' }
];
const REV = [
  { n: '天井を歩こう', m: '道具はなし。重力をさかさまにしてみよう！', lv: 1, th: 'space', seg: [['g', 7, 0], ['v', 13], ['g', 7, 0]], tools: {}, no: ['size', 'mimic', 'drone'], tip: '「さかさま」をおすと、天井が地面になるよ。' },
  { n: '敵を味方に', m: 'モンスターが道をふさいでいる！', lv: 3, th: 'space', mon: 0, seg: [['g', 14, 0], ['v', 8], ['g', 6, 0]], low: [-5, 4, 3.1], tools: { balloon: 1, box: 1 }, no: ['mimic'], tip: 'たたかわなくても大丈夫。「なかよし光線」で気持ちを逆転させよう。乗せてくれるかも？' },
  { n: '巨人とアリ', m: '自分の大きさを変えて進もう！', lv: 3, th: 'candy', seg: [['g', 7, 0], ['t', 7, 3.3, 1.15], ['g', 2, 3.3], ['w', 4], ['g', 5, 0]], tools: {}, no: ['flip', 'mimic', 'drone'], tip: '大きい時と小さい時、それぞれ何ができるかな？' },
  { n: 'あなあき天井', m: '天井にも穴が！ どこで逆転する？', lv: 5, th: 'space', seg: [['g', 6, 0], ['v', 8], ['g', 3, 0], ['v', 8], ['g', 6, 0]], ceil: [[-8, 5.5], [9.5, 12], [15, 26]], tools: { umbrella: 1, balloon: 1, fan: 1 }, no: ['size', 'drone'], tip: '落ちながら前に進めるよ。まんなかの島を中つぎにしよう。' }
];
const THEME = {
  grass: { a: '#1fa9e6', b: '#d9f6ff', fog: '#bdeaf8', top: '#74c93f', side: '#c98a4e', dk: '#a96c38', hill: ['#6cc46f', '#4fae8c', '#86cf86'], tree: '#3f9f4d' },
  candy: { a: '#ff8fb4', b: '#fff0d8', fog: '#ffd9dc', top: '#ff9ebd', side: '#fff0d6', dk: '#e8b98a', hill: ['#ff9fbb', '#ffc27a', '#b39ceb'], tree: '#58c9b9' },
  lava: { a: '#5a2a6e', b: '#ff9a4d', fog: '#d9694e', top: '#6d5a7c', side: '#4a3a56', dk: '#35283f', hill: ['#8a3f5c', '#6a3358', '#a34f52'], tree: '#d9534a' },
  sky: { a: '#2b7fe0', b: '#ffeec2', fog: '#cfe6f7', top: '#8bd450', side: '#e6c08a', dk: '#c49a62', hill: ['#9fd0f2', '#86bfe9', '#b7dcf5'], tree: '#ff9f43' },
  space: { a: '#1d1452', b: '#c85fb0', fog: '#7b4aa6', top: '#54d6c4', side: '#4b3a94', dk: '#362a72', hill: ['#5d47b0', '#7a4fb5', '#4a3a94'], tree: '#ffc928' }
};
