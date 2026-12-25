'use strict';
/* 5つの研究のモデル。どれも中学〜高校レベルの式でつくった「かんたんなモデル」で、本物の測定値ではない。 */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x) };

/* ---- 紙飛行機：重力・揚力・抗力の運動方程式を1/200秒ずつ計算 ---- */
const WINGS = { std: { S: .018, AR: 2, c0: .035 }, wide: { S: .027, AR: 3.2, c0: .05 }, slim: { S: .011, AR: 1.2, c0: .024 } };
function simPlane(p, seed = 0) {
  const w = WINGS[p.wing], m = .004 + .0005 * p.clip, moon = p.env === 'moon', g = moon ? 1.62 : 9.8, rho = moon ? 0 : 1.2, wind = p.env === 'head' ? -1.5 : p.env === 'tail' ? 1.5 : 0;
  const nz = seed ? 1 + (hash(seed) - .5) * .05 : 1, v0 = (2 + p.pow * .08) * nz, a = (p.ang + (seed ? (hash(seed + 9) - .5) * 1.6 : 0)) * Math.PI / 180;
  let CL = [1.05, .62, .4, .22, .1][p.clip], stall = CL > .9; if (stall) CL = .55;
  const CD = w.c0 + CL * CL / (Math.PI * .7 * w.AR) + (stall ? .16 : 0);
  let x = 0, y = 1.4, vx = v0 * Math.cos(a), vy = v0 * Math.sin(a), t = 0, top = y, turn = 0, last = a, hi = 0; const path = [[0, y, a]], dt = .005;
  for (let i = 0; i < 16000 && y > 0; i++) {
    const ax = vx - wind, V = Math.hypot(ax, vy) || 1e-6, q = .5 * rho * w.S * V / m, wob = stall ? 1 + .9 * Math.sin(t * 7) : 1;
    vx += dt * (-q * CD * ax - q * CL * wob * vy); vy += dt * (-g - q * CD * vy + q * CL * wob * ax);
    x += dt * vx; y += dt * vy; t += dt; if (y > top) top = y;
    let an = Math.atan2(vy, vx), d = an - last; d -= Math.round(d / 6.28318) * 6.28318; turn += d; last = an; hi = Math.max(hi, turn);
    if (i % 6 === 5) path.push([x, Math.max(0, y), moon ? a - t * .25 : an]);
  }
  return { v: Math.max(0, x), sec: t, top, path, loop: a + hi > 3.6, stall, moon, dt: dt * 6 };
}

/* ---- 橋：平面骨組みの力のつりあい（剛性マトリクス法）。棒ごとに「折れる力」「曲がってつぶれる力」とくらべる ---- */
const MATS = { straw: { n: 'ストロー', E: 1.6e9, s: 28e6, r: 900 }, wood: { n: '木', E: 8e9, s: 42e6, r: 600 }, iron: { n: '鉄', E: 200e9, s: 240e6, r: 7850 } };
function simBridge(p) {
  const N = 4, L = .1, H = p.h / 100, M = MATS[p.mat], D = p.d / 1000, A = Math.PI * D * D / 4, I = Math.PI * D ** 4 / 64, Z = I / (D / 2), nd = [], el = [];
  for (let i = 0; i <= N; i++) nd.push([i * L, 0]); for (let i = 0; i <= N; i++) nd.push([i * L, H]);
  const T = i => N + 1 + i, ad = (a, b, k) => el.push({ a, b, k });
  for (let i = 0; i < N; i++) { ad(i, i + 1, 'bot'); ad(T(i), T(i + 1), 'top') } for (let i = 0; i <= N; i++) ad(i, T(i), 'post');
  [...p.dg].forEach((c, i) => { if (+c & 1) ad(i, T(i + 1), 'diag'); if (+c & 2) ad(T(i), i + 1, 'diag') });
  const n = nd.length * 3, K = Array.from({ length: n }, () => new Float64Array(n + 1)); let W = 0;
  for (const e of el) {
    const [x0, y0] = nd[e.a], [x1, y1] = nd[e.b], l = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / l, s = (y1 - y0) / l, EA = M.E * A / l, EI = M.E * I; W += M.r * A * l;
    const k = [[EA, 0, 0, -EA, 0, 0], [0, 12 * EI / l ** 3, 6 * EI / l ** 2, 0, -12 * EI / l ** 3, 6 * EI / l ** 2], [0, 6 * EI / l ** 2, 4 * EI / l, 0, -6 * EI / l ** 2, 2 * EI / l], [-EA, 0, 0, EA, 0, 0], [0, -12 * EI / l ** 3, -6 * EI / l ** 2, 0, 12 * EI / l ** 3, -6 * EI / l ** 2], [0, 6 * EI / l ** 2, 2 * EI / l, 0, -6 * EI / l ** 2, 4 * EI / l]];
    const R = [[c, s, 0, 0, 0, 0], [-s, c, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, c, s, 0], [0, 0, 0, -s, c, 0], [0, 0, 0, 0, 0, 1]], id = [e.a * 3, e.a * 3 + 1, e.a * 3 + 2, e.b * 3, e.b * 3 + 1, e.b * 3 + 2];
    const kR = k.map(r => R[0].map((_, j) => r.reduce((q, v, i) => q + v * R[i][j], 0)));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let q = 0; for (let m = 0; m < 6; m++) q += R[m][i] * kR[m][j]; K[id[i]][id[j]] += q }
    Object.assign(e, { l, kR, id });
  }
  K[2 * 3 + 1][n] = -1; // まん中の下の点に1N
  for (const f of [0, 1, N * 3 + 1]) { for (let j = 0; j < n; j++) K[f][j] = K[j][f] = 0; K[f][f] = 1; K[f][n] = 0 }
  for (let i = 0; i < n; i++) { let b = i; for (let j = i; j < n; j++) if (Math.abs(K[j][i]) > Math.abs(K[b][i])) b = j;[K[i], K[b]] = [K[b], K[i]]; for (let j = 0; j < n; j++) if (j !== i && K[j][i]) { const f = K[j][i] / K[i][i]; for (let q = i; q <= n; q++) K[j][q] -= f * K[i][q] } }
  const u = K.map((r, i) => r[n] / r[i]); let P = Infinity, br = 0;
  el.forEach((e, i) => { const f = e.kR.map(r => r.reduce((q, v, j) => q + v * u[e.id[j]], 0)); e.N = f[3]; const Mo = Math.max(Math.abs(f[2]), Math.abs(f[5])), st = Math.abs(e.N) / A + Mo / Z, py = M.s / st, pb = e.N < -1e-9 ? 9.87 * M.E * I / (.8 * e.l) ** 2 / -e.N : Infinity, q = Math.min(py, pb); e.lim = q; e.buck = pb < py; e.bend = Mo / Z > Math.abs(e.N) / A; if (q < P) { P = q; br = i } });
  const kg = 2 * P / (p.env === 'moon' ? 1.62 : 9.8), sag = -u[7] * P;
  return { v: kg, g: W * 1000 * 2, ratio: kg * 1000 / (W * 1000 * 2), nd, el: el.map(e => ({ a: e.a, b: e.b, k: e.k, N: e.N / P * P, lim: e.lim })), u: u.map(q => q * P), br, how: el[br].buck ? 'buck' : el[br].bend ? 'bend' : 'pull', bk: el[br].k, sag: sag * 1000, P };
}

/* ---- 氷：入ってくる熱とちゅうの、とけるのに使う熱（1gあたり334J）のつりあい ---- */
const WRAP = { none: [0, 1], foil: [0, .25], paper: [.055, 1], towel: [.12, 1], foam: [.6, .9] };
const IPL = { room: { T: 25 }, sun: { T: 30, s: 1 }, water: { T: 20, w: 1 }, fridge: { T: 5 }, deep: { T: 2, w: 1 } };
function simIce(p) {
  const W = WRAP[p.wrap], q = IPL[p.place], rho = 917, k = { cube: 6, ball: 4.84, plate: 11, crush: 15 }[p.shape], hc0 = q.w ? 300 : p.wind ? 34 : 11, hr = q.w ? 0 : 5 * W[1], R = W[0] * (q.w ? .12 : 1), dT = q.T + (p.salt ? 9 : 0);
  let m = p.g / 1000, t = 0; const m0 = m, c = [[0, 100]], dt = q.w ? 3 : 30, sun = q.s && !q.w ? 260 * (W[1] < .5 ? .12 : 1) / (1 + (hc0 + hr) * R) : 0;
  let k2 = 0; while (m > m0 * .004 && t < 9e5) { const A = k * (m / rho) ** (2 / 3), hc = hc0 * Math.min(4, (m0 / m) ** (1 / 3)), U = 1 / (1 / (hc + hr) + R); m -= (U * dT + sun) * A * dt / 334000; t += dt; if (++k2 % 4 === 0) c.push([t / 60, Math.max(0, m / m0 * 100)]) }
  c.push([t / 60, 0]); const st = Math.ceil(c.length / 80); return { v: t / 60, curve: c.filter((_, i) => i % st === 0 || i === c.length - 1) };
}

/* ---- インゲンマメ30日：1日ずつ、光・水・温度・肥料のききぐあいで育てる ---- */
function simPlant(p) {
  const tf = clamp(1 - ((p.temp - 25) / (p.temp > 25 ? 13 : 16)) ** 2), wf = p.water <= 45 ? clamp((p.water - 2) / 38) : clamp(1 - (p.water - 60) / 55, 0, 1), germ = tf > .06 && p.water >= 8 && p.water <= 105;
  const gd = germ ? Math.round(4 + (1 - tf) * 9 + (p.water < 20 ? 2 : 0)) : 99, lf = p.light / (p.light + 5) * 1.35, ff = [.62, 1, .3][p.fert], days = []; let w = .32, h = 0, hp = 1, leaf = 0, die = 0;
  for (let d = 0; d <= 30; d++) {
    if (d >= gd && !die) { const a = d - gd, res = Math.max(0, 1 - a / 13), f = a < 5 ? .8 : ff, gr = lf * tf * wf * f; w += .19 * w * gr * (1 - w / 9) - .012 * w; const lw = 1 + 2.4 * clamp(1 - p.light / 7), sup = Math.max(gr, res * .75 * tf);
      h += sup * 1.55 * lw * (1 - h / 62) * (a < 2 ? .6 : 1); const goal = clamp(Math.min(p.light / 5, wf * 1.5, f * 1.7, tf * 2)); hp += (Math.min(1, goal + res * .5) - hp) * .14; leaf = Math.max(leaf, Math.min(24, Math.floor(2 + (w - .32) * 4.2 + a * .12 * clamp(p.light / 4)))); if (hp < .22 && a > 9) die = d }
    days.push({ d, h, w: d < gd ? 0 : w, hp, leaf: d < gd ? 0 : leaf, up: d >= gd });
  }
  const e = days[30]; return { v: germ ? e.w : 0, h: e.h, leaf: e.leaf, days, gd, germ, die, hp: e.hp, tf, wf };
}

/* ---- 地震：1階ずつを「おもり＋ばね」にした多質点モデルを1/500秒ずつ計算 ---- */
const FR = { col: { t: .16, z: .025, lim: .034 }, brace: { t: .085, z: .03, lim: .015 }, damp: { t: .13, z: .16, lim: .034 }, iso: { t: .1, z: .03, lim: .02 } };
/* いちばんゆっくりしたゆれ方の周期（べき乗法） */
const period = (m, k) => { const n = m.length; let x = Array(n).fill(1), l = 1; for (let q = 0; q < 40; q++) { const y = []; let s = 0, d = 0; const V = Array(n); for (let j = n - 1; j >= 0; j--) V[j] = s += m[j] * x[j]; for (let j = 0; j < n; j++) y[j] = d += V[j] / k[j]; l = y[n - 1] / x[n - 1]; x = y.map(v => v / y[n - 1]) } return 6.2832 * Math.sqrt(l) };
function simQuake(p) {
  const f = FR[p.fr], n = p.fl, iso = p.fr === 'iso' ? 1 : 0, N = n + iso, m = Array(N).fill(1); m[N - 1] += p.top * .5;
  /* n階の1次周期 ≒ t*n になるばね */
  const w1 = 6.2832 / (f.t * n), kk = (w1 / (2 * Math.sin(Math.PI / (2 * (2 * n + 1))))) ** 2, k = Array(N).fill(kk), cc = 2 * f.z / w1, c = k.map(q => q * cc);
  if (iso) { const M = m.reduce((a, b) => a + b, 0), w = 6.2832 / 3.4; k[0] = M * w * w; c[0] = 2 * .18 * w * M }
  const x = new Float64Array(N), v = new Float64Array(N), dt = .002, TT = 18, fr = [], w = 6.2832 / p.per; let fail = -1, lev = 10, mx = 0, tf = TT;
  for (let i = 0; i * dt <= TT; i++) {
    const t = i * dt, L = t / TT * 10, a0 = Math.min(w * .2, 1), ag = L * a0 * Math.sin(w * t);
    const F = new Float64Array(N); for (let j = 0; j < N; j++) { const d = x[j] - (j ? x[j - 1] : 0), dv = v[j] - (j ? v[j - 1] : 0), q = k[j] * d + c[j] * dv; F[j] -= q; if (j) F[j - 1] += q }
    for (let j = 0; j < N; j++) { v[j] += dt * (F[j] / m[j] - ag); x[j] += dt * v[j] }
    if (i % 12 === 0) { fr.push([-L * a0 * Math.sin(w * t) / w / w, ...x]); mx = Math.max(mx, Math.abs(x[N - 1])) }
    for (let j = 0; j < N; j++) { const d = Math.abs(x[j] - (j ? x[j - 1] : 0)); if (d > (iso && j === 0 ? .55 : f.lim)) { fail = j; break } }
    if (fail >= 0) { lev = L; tf = t; break }
  }
  return { v: lev, sway: mx * 100, frames: fr, fail, tf, TT, T1: period(m, k), iso, n };
}
/* ---- 卵落とし：空気抵抗つきの落下 → 止まるまでのきょりからショック（重力の何倍か）を出す ---- */
const EGW = { none: [.0015, 0], bub: [.022, .01], sponge: [.048, .03], pop: [.085, .05] }, EGG = { con: .0005, grass: .009, pool: .25 }, EGP = { no: 0, small: .07, big: .28 };
function simEgg(p) {
  const [s0, mw] = EGW[p.wrap], m = .06 + mw + (p.para === 'no' ? 0 : .015), dt = .01, path = [p.h]; let y = p.h, v = 0, t = 0, op = 0;
  while (y > 0) { if (p.h - y > 1.2) op = Math.min(1, op + dt / .35); const k = .6 * (.5 * (.0016 + mw * .15) + 1.3 * EGP[p.para] * op) / m; v += dt * (9.8 - k * v * v); y -= v * dt; t += dt; if (Math.round(t / dt) % 2 === 0) path.push(Math.max(0, y)) }
  path.push(0); const g = v * v / 9.8 / (s0 + EGG[p.gr]), ok = g < 60; return { v: g, vi: v, ok, safe: ok ? p.h : 0, t, path, dt: .02 };
}
/* ---- 水ロケット：空気におされて水がふき出す力を計算 ---- */
function simRocket(p) {
  const V = 1.5e-3, A = 3.4e-4, w = p.water / 100, a = p.ang * Math.PI / 180, dt = .001, cd = p.fin ? .0034 : .03, path = [[0, .4, a]]; let mw = 1.5 * w, Va = V * (1 - w), P = (1 + p.air) * 1e5, x = 0, y = .4, vx = 0, vy = 0, t = 0, tb = 0, top = 0, vm = 0; const V0 = Va, P0 = P;
  for (let i = 0; i < 60000 && y > 0; i++) {
    let F = 0; const m = .12 + mw; if (mw > 0) { P = P0 * (V0 / Va) ** 1.4; const d = P - 1e5; if (d > 0) { const ve = Math.sqrt(2 * d / 1000); F = 2 * A * d; mw = Math.max(0, mw - 1000 * A * ve * dt); Va += A * ve * dt; tb = t } } else if (P > 1.02e5) { F = 1.3 * A * (P - 1e5); P -= P * dt / .02; tb = t }
    const sp = Math.hypot(vx, vy), rail = Math.hypot(x, y - .4) < .8, c = rail || sp < .1 ? Math.cos(a) : vx / sp, s = rail || sp < .1 ? Math.sin(a) : vy / sp, D = .6 * cd * sp; let ax = (F * c - D * vx) / m, ay = (F * s - D * vy) / m - 9.8; if (rail && F > 0 && ax * c + ay * s <= 0) ax = ay = 0; vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt; if (y > top) top = y; vm = Math.max(vm, sp); if (t > 1.2 && x < .05 && F && sp < .1) break; if (i % 25 === 24) path.push([x, Math.max(0, y), p.fin ? Math.atan2(vy, vx) : a + t * 9]);
  }
  return { v: Math.max(0, x), top, sec: t, tb, path, dt: .025, left: mw, vm: vm * 3.6 };
}
/* ---- 泡の火山：重そう＋酢 → 二酸化炭素。少ない方で反応の量が決まる ---- */
const VSZ = { cup: 1, bucket: 30, pool: 3000 };
function simVolcano(p) {
  const a = p.soda / 84, b = p.vin * .7 / 1000, n = Math.min(a, b), L = n * 24, keep = [.05, .32, .5, .56][p.soap], h = L * keep * 1000 / 55 * [.72, 1, 1.18][p.warm] * Math.cbrt(VSZ[p.size]); return { v: h, gas: L * VSZ[p.size], a, b, n, spare: a > b * 1.3 ? 'soda' : b > a * 1.3 ? 'vin' : '', rate: [.7, 1, 1.4][p.warm] };
}
if (typeof module !== 'undefined') module.exports = { simPlane, simBridge, simIce, simPlant, simQuake, simEgg, simRocket, simVolcano };
