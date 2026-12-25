// ===== 人・動物・道具 =====
const box = (x, y, z, w, h, d, c, o) => G.put('box', x, y + h / 2, z, w, h, d, c, o);   // yは底の高さ
const cyl = (x, y, z, r, h, c, o) => G.put('cyl', x, y + h / 2, z, r, h, r, c, o);
const sph = (x, y, z, r, c, o) => G.put('sph', x, y, z, r, r, r, c, o);
const glow = { m: 5, ns: 1 };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), seg = (k, a, b) => ease(clamp((k - a) / (b - a)));
const path = (P, k) => { const L = []; let s = 0; for (let i = 1; i < P.length; i++) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(s); } let d = clamp(k) * s; for (let i = 0; i < L.length; i++) { const a = i ? L[i - 1] : 0; if (d <= L[i] || i == L.length - 1) { const u = (d - a) / ((L[i] - a) || 1), p = P[i], q = P[i + 1]; return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), Math.atan2(q[0] - p[0], q[1] - p[1])]; } } };

const MOOD = { v: 0, t: 0 }; // 1:よろこぶ -1:しょんぼり
// 人　L:{h 身長, hair, st 髪型, top, bot, hat, skin, acc}
function person(x, z, ry, L, t = 0, walk = 0, y0 = 0) {
  const joy = MOOD.v > 0 && !walk, sad = MOOD.v < 0 && !walk, bk = Math.sin(t * 1.7 + x * 5) > .985 ? .12 : 1; if (joy) y0 += Math.abs(Math.sin(t * 6 + x * 3)) * .2;
  const s = (L.h || 1.35) / 1.5, sk = L.skin || '#f6c9a0', sw = Math.sin(t * 9) * .55 * walk, bob = Math.abs(Math.sin(t * 9)) * .04 * walk + Math.sin(t * 2 + x) * .006;
  G.grp(x, y0, z, ry, 0, s, () => {
    for (const k of [-1, 1]) { const a = sw * k; G.beam([k * .11, .5, 0], [k * .11, .1, Math.sin(a) * .42], .085, L.bot || '#35507a'); G.put('sph', k * .11, .07, Math.sin(a) * .42 + .05, .1, .08, .16, L.shoe || '#e9e4da'); }
    G.grp(0, bob, 0, 0, 0, 1, () => {
      G.put('sph', 0, .7, 0, .25, .32, .2, L.top || '#ff6b5e'); if (L.skirt) G.put('cone', 0, .55, 0, .29, .3, .25, L.bot);
      if (L.coat) { G.put('sph', 0, .72, -.03, .262, .33, .2, L.coat); G.put('cone', 0, .72, 0, .33, .42, .27, L.coat); G.put('box', 0, .92, .02, .34, .1, .3, L.coat); }
      if (L.apron) G.put('sph', 0, .66, .035, .232, .3, .195, '#ffffff');
      for (const k of [-1, 1]) { const a = -sw * k, hx = k * .31, hy = .52, hz = Math.sin(a) * .3 + .04; if (joy || L.up && k > 0) { const w = joy ? Math.sin(t * 12) * .06 : Math.sin(t * 5) * .03; G.beam([k * .2, .86, 0], [k * .4 + w, 1.2, .1], .06, L.coat || L.top || '#ff6b5e'); sph(k * .41 + w, 1.24, .11, .075, sk); } else { G.beam([k * .2, .86, 0], [hx, hy, hz], .06, L.coat || L.top || '#ff6b5e'); sph(hx, hy - .03, hz, .075, sk); } }
      G.put('sph', 0, 1.2, 0, .3, .29, .28, sk);
      for (const k of [-1, 1]) { G.put('sph', k * .105, 1.2, .262, .034, .05 * bk, .02, '#241a2c', { gl: .9 }); if (bk == 1) sph(k * .105 + .012, 1.22, .279, .011, '#ffffff', glow); G.put('box', k * .105, 1.285, .262, .07, .014, .02, L.hair || '#3a2720', { rz: sad ? k * .35 : -k * .1, ns: 1 }); G.put('sph', k * .175, 1.11, .225, .045, .028, .02, '#f59a88'); sph(k * .295, 1.18, 0, .055, sk); }
      if (L.glass) for (const k of [-1, 1]) G.put('ring', k * .105, 1.2, .285, .075, .075, .05, '#33303c');
      G.put('sph', 0, 1.085, .262, joy ? .06 : sad ? .03 : .045, joy ? .045 : .016, .02, joy ? '#8c2f2f' : '#b5453c');
      const h = L.hair || '#3a2720';
      if (L.st !== 'bald') { G.put('sph', 0, L.hat ? 1.24 : 1.27, -.045, .325, .285, .3, h, { gl: .12 }); if (!L.hat) { G.put('sph', -.1, 1.41, .15, .16, .08, .13, h, { gl: .12 }); G.put('sph', .12, 1.4, .15, .14, .08, .13, h, { gl: .12 }); } } else G.put('sph', 0, 1.2, -.08, .31, .2, .25, h, { gl: .12 });
      if (L.st === 'long') G.put('sph', 0, 1.05, -.16, .27, .36, .15, h, { gl: .12 });
      if (L.st === 'tail') for (const k of [-1, 1]) G.put('sph', k * .34, 1.12, -.08, .1, .2, .1, h, { gl: .12 });
      if (L.st === 'bun') sph(0, 1.58, -.1, .13, h, { gl: .12 });
      if (L.beard) G.put('sph', 0, 1.05, .15, .17, .1, .14, '#e8e4de');
      if (L.hat === 'cap') { G.put('sph', 0, 1.37, -.01, .33, .2, .32, L.hc); G.put('cyl', 0, 1.36, .24, .22, .035, .2, L.hc); }
      if (L.hat === 'chef') { cyl(0, 1.42, 0, .23, .2, '#ffffff'); G.put('sph', 0, 1.68, 0, .29, .15, .29, '#ffffff'); }
      if (L.hat === 'helm') { G.put('sph', 0, 1.36, 0, .35, .22, .35, L.hc); G.put('cyl', 0, 1.35, .05, .37, .04, .4, L.hc); }
      if (L.hat === 'det') { const c = '#8b4a2f'; G.put('sph', 0, 1.38, 0, .34, .22, .33, c); G.put('cyl', 0, 1.36, .22, .24, .04, .22, c); G.put('cyl', 0, 1.36, -.24, .22, .04, .2, c); sph(0, 1.6, 0, .05, '#ff5a4e'); G.put('cyl', 0, 1.42, 0, .345, .06, .335, '#5b2c1c'); }
    });
  });
}
const HERO = { h: 1.4, hair: '#3a2720', top: '#ffd21f', bot: '#1f4fd0', hat: 'cap', hc: '#1f4fd0', shoe: '#ffffff' };
function lens(x, y, z, s, ry = 0) { G.grp(x, y, z, ry, 0, s, () => { G.put('ring', 0, 0, 0, .3, .3, .35, '#d99a2b', { m: 4 }); G.put('cyl', 0, 0, 0, .27, .02, .27, '#bdeef5', { rx: 1.57, a: .35 }); G.beam([.2, -.24, 0], [.5, -.6, 0], .05, '#5b2c1c'); }); }
function cat(x, y, z, ry, s, t, walk = 0, c = '#ffffff') {
  G.grp(x, y, z, ry, 0, s, () => {
    G.put('sph', 0, .3, 0, .17, .17, .3, c); for (const a of [-1, 1]) for (const b of [-1, 1]) { const w = Math.sin(t * 11 + (a * b > 0 ? 0 : 3.1)) * .1 * walk; G.beam([a * .1, .25, b * .18], [a * .1, .04, b * .18 + w], .05, c); }
    sph(0, .5, .3, .19, c); for (const k of [-1, 1]) { G.put('cone', k * .11, .7, .28, .07, .14, .05, c); G.put('sph', k * .075, .53, .475, .03, .04, .02, '#2f7a5a', { gl: 1 }); } sph(0, .47, .49, .025, '#f08a8a');
    G.beam([0, .36, -.28], [Math.sin(t * 3) * .12, .62, -.42], .04, c); sph(Math.sin(t * 3) * .12, .64, -.42, .05, c);
  });
}
const paw = (x, z, a, s = 1, c = '#8a5a3c') => { const C = Math.cos(a), S = Math.sin(a); const p = (dx, dz, r) => G.put('cyl', x + (dx * C + dz * S) * s, .012, z + (-dx * S + dz * C) * s, r * s, .012, r * s, c, { ns: 1 }); p(0, -.03, .075); p(-.09, .06, .035); p(-.032, .1, .035); p(.032, .1, .035); p(.09, .06, .035); };
const shoe = (x, z, a, len = .24, c = '#6b5145', al = 1) => { const S = Math.sin(a), C = Math.cos(a); G.put('box', x + S * len * .15, .012, z + C * len * .15, len * .4, .014, len * .6, c, { ry: a, ns: 1, a: al }); G.put('box', x - S * len * .32, .012, z - C * len * .32, len * .32, .014, len * .3, c, { ry: a, ns: 1, a: al }); };
const board = (x, z, ry, c, fn) => G.grp(x, 0, z, ry, 0, 1, () => { box(-.55, 0, 0, .07, 1.5, .07, '#7a5236', { m: 1 }); box(.55, 0, 0, .07, 1.5, .07, '#7a5236', { m: 1 }); box(0, .7, .03, 1.3, .85, .06, c); fn && fn(); });
const lines = (x, y, z, w, n, c = '#7d7488') => { for (let i = 0; i < n; i++) G.put('box', x - (i % 3 == 2 ? w * .15 : 0), y - i * .1, z, w * (i % 3 == 2 ? .7 : 1), .035, .012, c, { ns: 1 }); };
const clock = (x, y, z, r, h, m, c = '#ff5a4e') => { G.put('cyl', x, y, z, r, .08, r, c, { rx: 1.5708 }); G.put('cyl', x, y, z + .02, r * .86, .08, r * .86, '#fffdf6', { rx: 1.5708, ns: 1 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; G.put('box', x + Math.sin(a) * r * .72, y + Math.cos(a) * r * .72, z + .07, .03 * r, .1 * r, .01, '#33283f', { rz: -a, ns: 1 }); } const hd = (a, l, w, k) => G.beam([x, y, z + .08], [x + Math.sin(a) * l, y + Math.cos(a) * l, z + .08], w, k, { ns: 1 }); hd((h % 12 + m / 60) * Math.PI / 6, r * .42, .035 * r, '#33283f'); hd(m * Math.PI / 30, r * .64, .025 * r, '#33283f'); };
const tree = (x, z, s = 1, c = '#4ba34f') => { G.beam([x, 0, z], [x, 1.5 * s, z], .16 * s, '#7a5236', { m: 1 }); sph(x, 2.2 * s, z, .95 * s, c, { m: 6, gl: 0 }); sph(x + .55 * s, 1.85 * s, z + .2, .65 * s, G.mix(c, '#ffffff', .12), { m: 6, gl: 0 }); sph(x - .5 * s, 1.9 * s, z - .15, .7 * s, G.mix(c, '#113311', .12), { m: 6, gl: 0 }); };
const table = (x, z, w, d, h, c) => { box(x, h - .08, z, w, .08, d, c, { m: 1 }); for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a * (w / 2 - .08), 0, z + b * (d / 2 - .08), .08, h - .08, .08, G.mix(c, '#000000', .25)); };
const crate = (x, y, z, s, c = '#c98d4b') => { box(x, y, z, s, s, s, c, { m: 1 }); };
const house = (x, z, w, h, d, c, r, ry = 0, sh) => G.grp(x, 0, z, ry, 0, 1, () => { box(0, 0, 0, w, h, d, c); G.put('wedge', w * .27, h + .45, 0, w * .56, .9, d * 1.1, r); G.put('wedge', -w * .27, h + .45, 0, w * .56, .9, d * 1.1, r, { ry: Math.PI }); box(0, 0, d / 2 + .02, .8, 1.6, .06, '#6b3f2a', { m: 1 }); for (const k of [-1, 1]) box(k * w * .32, 1, d / 2 + .02, .75, .8, .05, '#bfe9f2', { gl: .9 }); if (sh) for (let i = 0; i < 6; i++) box(-w * .42 + i * w * .168, 1.95, d / 2 + .35, w * .168, .1, .7, i % 2 ? '#fffaf0' : sh); });

// 部屋の床・壁（カメラが外にあるときは手前の壁を消す）
function room(wall, floor, o = {}) {
  const [x0, x1, z0, z1] = o.b || [-6, 6, -5, 5], H = o.H || 3.4, e = G.eye || [0, 2, 3], base = o.base || '#ffffff';
  box(0, -.3, 0, x1 - x0 + .4, .3, z1 - z0 + .4, floor, { m: o.fm ?? 1, gl: .25 });
  const w = (x, z, ww, d, on) => { if (!on) return; box(x, 0, z, ww, H, d, wall, { ns: 1, gl: .05 }); box(x + (ww < 1 ? (x < 0 ? .06 : -.06) : 0), 0, z + (d < 1 ? (z < 0 ? .06 : -.06) : 0), ww, .2, d, base, { ns: 1 }); };
  w(0, z0 - .1, x1 - x0 + .4, .2, e[2] > z0); w(0, z1 + .1, x1 - x0 + .4, .2, e[2] < z1); w(x0 - .1, 0, .2, z1 - z0, e[0] > x0); w(x1 + .1, 0, .2, z1 - z0, e[0] < x1);
}
const win = (x, y, z, w, h, side) => { if (side) { box(x, y, z, .1, h, w, '#fffaf0', { ns: 1 }); box(x + (x < 0 ? .03 : -.03), y + .08, z, .1, h - .16, w - .16, '#a9e2f5', { m: 5, ns: 1 }); box(x + (x < 0 ? .06 : -.06), y, z, .1, h, .06, '#fffaf0', { ns: 1 }); } else { box(x, y, z, w, h, .1, '#fffaf0', { ns: 1 }); box(x, y + .08, z + .03, w - .16, h - .16, .1, '#a9e2f5', { m: 5, ns: 1 }); box(x, y, z + .06, .06, h, .1, '#fffaf0', { ns: 1 }); } };

const cloud = (x, y, z, s, t) => { x = ((x + t * .25 + 60) % 120) - 60; for (const [a, b, r] of [[0, 0, 1], [.9, -.15, .7], [-.95, -.2, .75], [.3, .35, .7]]) G.put('sph', x + a * s, y + b * s, z, r * s, r * s * .7, r * s * .7, '#ffffff', { ns: 1, gl: 0 }); };
// 校庭：部屋のまわりの地面と木
function yard(t, c = '#86cc6d', X = 6, Z = 5) {
  box(0, -.62, 0, 90, .3, 90, c, { m: 2 }); box(0, -.33, Z + 3.1, 1.7, .04, 6, '#e6d3a8', { m: 2 });
  for (const [x, z, s] of [[-X - 2.6, -5.4, 1.2], [-X - 2, 1.5, .9], [X + 2.4, -4.6, 1.1], [X + 2.8, 3, 1], [-4, -7.6, 1.3], [3.5, -8, 1.2]]) G.grp(0, -.35, 0, 0, 0, 1, () => tree(x, z, s, s > 1.1 ? '#4ba34f' : '#64b957'));
  for (let i = 0; i < 9; i++) { const x = -5.4 + i * 1.35; if (Math.abs(x) < 1.1) continue; sph(x, -.12, Z + 1, .36, i % 2 ? '#5fb457' : '#4ba34f', { m: 6, gl: 0 }); sph(x + .14, .13, Z + 1.2, .07, ['#ff7fa0', '#ffd21f', '#ffffff'][i % 3]); sph(x - .15, .08, Z + 1.24, .06, ['#ffffff', '#ff7fa0', '#ffd21f'][i % 3]); }
  for (let i = 0; i < 2; i++) { const a = t * .7 + i * 3, x = Math.sin(a) * 3 + (i ? 3 : -3), z = Z + 2.2 + Math.cos(a * 1.3) * .8, y = .7 + Math.sin(a * 2) * .3, f = Math.sin(t * 16 + i) * .9; for (const k of [-1, 1]) G.put('box', x + k * .08, y, z, .16, .01, .14, i ? '#ff9d2e' : '#ffffff', { rz: k * f, ns: 1 }); }
}
const DAY = { t: '#3aa7ea', b: '#d8f1f7', stars: 0, sun: [.4, .8, .5], sc: [1, .94, .82], amb: 1, fog: 45 };
const IN = { ...DAY, fog: 100, amb: 1.16, sun: [.28, .85, .5] };
const EVE = { t: '#5a4aa0', b: '#ffb48a', stars: 0, sun: [.6, .45, .55], sc: [1, .72, .5], amb: .95, fog: 45 };
const NIGHT = { t: '#141a4a', b: '#3d4a8c', stars: 1, sun: [-.4, .75, .5], sc: [.55, .65, 1], amb: .75, fog: 40 };

