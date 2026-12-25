// ===== 計算（画面を使わない）。ここで決まった数字が、そのまま結果になる =====
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pickR = (r, a) => a[r() * a.length | 0], shuf = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

// --- 1 水もれ：もれる場所ごとに、水が出る条件がちがう ---
const LEAK = { pipe: () => 1, tank: () => 1, window: d => d.rain, roof: d => d.rain, air: d => d.hot };
const leakDay = (cause, d) => LEAK[cause](d) ? 1 : 0;
function leakDays(r, cause) { // 日記。原因のグループがかならず読み取れる組み合わせにする
  const D = [{ rain: 1, hot: 0 }, { rain: 0, hot: 1 }, { rain: 0, hot: 0 }, { rain: 1, hot: 1 }, { rain: 0, hot: 0 }];
  return shuf(r, D).map(d => ({ ...d, wet: leakDay(cause, d) }));
}
// 対策をしたあとの5日間。水の量（はい）を返す
function leakRun(cause, fix, days) {
  let bucket = 0; return days.map(d => { let w = leakDay(cause, d) * 6; if (fix.includes(cause)) w = 0; else if (fix.includes('drain')) w = Math.min(w, 1); if (fix.includes('bucket') && w) { bucket += w; w = bucket > 8 ? Math.min(w, bucket - 8) : 0; } return w; });
}

// --- 2 橋：点と棒の力学（ばねとおもり） ---
class Bridge {
  constructor(n, terr, parts) { // parts:[ax,ay,bx,by,'w'|'r']
    this.n = n; this.P = {}; this.M = []; this.broke = null; this.terr = terr;
    for (let i = 0; i < n; i++) this.add(i, 0, i + 1, 0, 'd'); parts.forEach(p => this.add(...p));
  }
  static fixed(n, terr, x, y) { return (x == 0 || x == n) && (y == 0 || y == -1) || terr == 'tree' && (x == 0 || x == n) && y == 2 || terr == 'rock' && y == -1 && x == n / 2; }
  node(x, y) { const k = x + ',' + y; return this.P[k] || (this.P[k] = { x, y, vx: 0, vy: 0, fx: Bridge.fixed(this.n, this.terr, x, y), X: x, Y: y, f: 0 }); }
  add(ax, ay, bx, by, t) { this.M.push({ a: this.node(ax, ay), b: this.node(bx, by), l: Math.hypot(bx - ax, by - ay), t, s: 0, on: 1 }); }
  // loads: 歩く人の位置x
  step(loads, W = 1, dt = 1 / 60) {
    const K = 1150, sub = 24, h = dt / sub, N = Object.values(this.P); N.forEach(p => { p.f = p.Y == 0 ? .12 : .05; });
    for (const x of loads) if (x >= 0 && x <= this.n) { const i = Math.min(this.n - 1, x | 0), u = x - i, a = this.P[i + ',0'], b = this.P[i + 1 + ',0']; a.f += W * (1 - u); b.f += W * u; }
    for (let k = 0; k < sub; k++) {
      N.forEach(p => { p.ax = -p.vx * 7; p.ay = -p.f * 9 - p.vy * 7; });
      for (const m of this.M) { if (!m.on) continue; const dx = m.b.x - m.a.x, dy = m.b.y - m.a.y, L = Math.hypot(dx, dy) || 1e-6; let F = K * (L - m.l) / m.l; if (m.t == 'r' && F < 0) F = 0; const rv = ((m.b.vx - m.a.vx) * dx + (m.b.vy - m.a.vy) * dy) / L; if (F) F += rv * 5; m.F = F; const ux = dx / L * F, uy = dy / L * F; m.a.ax += ux; m.a.ay += uy; m.b.ax -= ux; m.b.ay -= uy; }
      N.forEach(p => { if (p.fx) return; p.vx += p.ax * h; p.vy += p.ay * h; p.x += p.vx * h; p.y += p.vy * h; });
    }
    for (const m of this.M) if (m.on) { const lim = m.t == 'r' ? 62 : m.F > 0 ? 58 : 48; m.s += (Math.abs(m.F) / lim - m.s) * .25; if (m.s > 1) { m.on = 0; this.broke = this.broke || m; } }
    if (this.sag() > .36) { this.sunk = !this.broke; this.broke = this.broke || this.M[this.n >> 1]; }
  }
  sag() { let s = 0; for (let i = 1; i < this.n; i++) s = Math.max(s, -this.P[i + ',0'].y); return s; }
  max() { return Math.max(0, ...this.M.map(m => m.s)); }
}
const WALK = .85, GAP = .9;
function bridgeRun(n, terr, parts, people, W) { const b = new Bridge(n, terr, parts); let mx = 0, ms = 0; for (let i = 0; i < 40; i++) b.step([]); const T = (n + people * GAP) / WALK; for (let t = 0; t < T && !b.broke; t += 1 / 60) { b.step(Array.from({ length: people }, (_, i) => t * WALK - i * GAP), W); mx = Math.max(mx, b.max()); ms = Math.max(ms, b.sag()); } return { ok: !b.broke, max: mx, sag: ms }; }
const plen = p => Math.hypot(p[2] - p[0], p[3] - p[1]);

// --- 3 給食：4つの係を順にまわる列 ---
class Lunch {
  constructor(o) { // o:{times[4], srv[4], n, seed}
    this.o = o; const r = rng(o.seed); this.t = 0; this.done = 0; this.K = Array.from({ length: o.n }, (_, i) => ({ i, k: 0, st: 'q', left: 0, v: o.times.map(x => x * (.85 + r() * .3)), wait: 0, slot: 0 })); this.busy = [0, 0, 0, 0];
  }
  step(dt) {
    this.t += dt; const o = this.o;
    for (let k = 3; k >= 0; k--) {
      const at = this.K.filter(c => c.k == k);
      for (const c of at) if (c.st == 's') { c.left -= dt; if (c.left <= 0) c.st = 'b'; }
      for (const c of at) if (c.st == 'b') { if (k == 3) { c.k = 4; c.st = 'x'; c.end = this.t; this.done++; } else if (this.K.filter(q => q.k == k + 1 && q.st == 'q').length < 3) { c.k = k + 1; c.st = 'q'; } }
      const use = new Set(at.filter(c => c.k == k && c.st != 'q').map(c => c.slot)); this.busy[k] += Math.min(1, use.size / o.srv[k]) * dt;
      for (const c of at) if (c.st == 'q' && c.k == k) { let s = 0; while (use.has(s)) s++; if (s >= o.srv[k]) break; use.add(s); c.slot = s; c.st = 's'; c.left = c.v[k]; }
    }
    this.K.forEach(c => { if (c.st == 'q' || c.st == 'b') c.wait += dt; });
  }
}
const lunchRun = o => { const L = new Lunch(o); while (L.done < o.n && L.t < 2000) L.step(.2); return { t: Math.round(L.t), busy: L.busy.map(b => b / L.t) }; };
function lunchSet(base, p) { // p:{h:[助っ人4], prep:係番号|-1, dual:0|1, rush:0|1}
  const times = base.times.map((x, i) => x * (p.prep === i ? .6 : 1) * (p.rush ? (i == base.spill ? 1.35 : .85) : 1)); return { ...base, times, srv: p.h.map(x => 1 + x) };
}
function lunchBest(base, H, cre = 0) { let b = 1e9, w = 0; for (let a = 0; a <= H; a++) for (let c = 0; a + c <= H; c++) for (let d = 0; a + c + d <= H; d++) { const h = [a, c, d, H - a - c - d]; for (let pr = 0; pr < 4; pr++) { b = Math.min(b, lunchRun(lunchSet(base, { h, prep: pr })).t); } } return b; }

// --- 4 工場：1つ（または組み合わせ）の条件で不良品がふえる ---
const FK = ['mach', 'mat', 'temp', 'way'];
const facP = (c, s) => c.every(([k, v]) => s[k] == v) ? .62 : .05;
const facRun = (r, cause, s, n) => Array.from({ length: n }, () => r() < facP(cause, s));

// --- 5 信号と車 ---
const ROAD = [ // 名前、進む向き、交差点の番号（通る順）
  { n: '北の大通り', h: 1, at: s => [s - 22, -7, 1.571], x: [0, 1] }, { n: '南の大通り', h: 1, at: s => [22 - s, 7, -1.571], x: [3, 2] },
  { n: '西の通り', h: 0, at: s => [-7, 22 - s, 3.142], x: [2, 0] }, { n: '東の通り', h: 0, at: s => [7, s - 22, 0], x: [1, 3] }];
const XS = [15, 29], XP = [[-7, -7], [7, -7], [-7, 7], [7, 7]];
class Traffic {
  constructor(o) { this.o = o; this.r = rng(o.seed); this.t = 0; this.L = ROAD.map(() => []); this.out = [0, 0, 0, 0]; this.nx = [0, .6, 1.1, .3]; this.wait = 0; this.cars = 0; this.done = 0; this.id = 0; this.hist = [0, 0, 0, 0]; }
  sig(i) { const o = this.o, C = o.cyc || 16, off = 0, u = ((this.t - off) % C + C) % C, g = o.g[i] * C; return u < g - 1.1 ? 1 : u < g ? 2 : u < C - 1.1 ? 0 : 3; } // 1:よこ青 0:たて青 2,3:黄
  step(dt) {
    this.t += dt; const o = this.o;
    ROAD.forEach((R, ri) => {
      const Q = this.L[ri]; this.nx[ri] -= dt; if (this.nx[ri] <= 0) { this.out[ri]++; this.cars++; this.nx[ri] += (1 / o.rate[ri]) * (.7 + this.r() * .6); }
      const last = Q[Q.length - 1]; if (this.out[ri] && (!last || last.s > 2.6)) { this.out[ri]--; Q.push({ s: 0, v: 3, id: this.id++, c: this.r() * 7 | 0, w: 0 }); }
      this.wait += this.out[ri] * dt; let q = this.out[ri];
      for (let i = 0; i < Q.length; i++) {
        const c = Q[i], f = Q[i - 1]; let lim = f ? f.s - 2.3 : 999;
        XS.forEach((x, k) => { const st = x - 2.2; if (c.s <= st + .15) { const g = this.sig(R.x[k]), go = g == (R.h ? 1 : 0); if (!go || f && f.s - 2.3 < x + 1.9 && f.v < 1.5) lim = Math.min(lim, st); } });
        let vm = 5.2; const tk = o.truck; if (tk && tk[0] == ri && c.s > tk[1] - 2.4 && c.s < tk[1] + 1.2) vm = 1.0;
        const gap = lim - c.s, vt = Math.min(vm, Math.max(0, gap * 1.6)); c.v += Math.max(-14 * dt, Math.min(4.5 * dt, vt - c.v)); if (gap < .02) c.v = 0; c.s += c.v * dt; if (c.v < .6) { this.wait += dt; q++; }
      }
      this.hist[ri] += q * dt; while (Q.length && Q[0].s > 44) { Q.shift(); this.done++; }
    });
  }
  avg() { return this.cars ? this.wait / this.cars : 0; }
}
const carRun = (o, T = 120) => { const s = new Traffic(o); while (s.t < T) s.step(1 / 15); return { w: s.avg(), hist: s.hist.map(x => x / T) }; };

// --- 6 火星基地：電気 → 水・酸素・温度 のつながり ---
const MJ = ['panel', 'water', 'oxy', 'heat'];
function marsRun(b, plan, days = 8) { // plan:{a:[酸素,水,だんぼう]の電気の割合(合計10), q:修理の順}
  const hp = { ...b.hp }; let O = b.s0[0], W = b.s0[1], T = b.s0[2]; const log = [{ d: 0, O, W, T, E: 0, hp: { ...hp } }];
  for (let d = 1; d <= days; d++) {
    const E = 12.6 * hp.panel * (b.storm.includes(d) ? .45 : 1), u = plan.a.map(x => x / 10 * E); const mo = W > 0 ? u[0] * hp.oxy * 3.1 : 0;
    O = Math.min(100, O + mo - 11); W = Math.min(100, W + u[1] * hp.water * 3.1 - 9 - mo * .12); T = Math.min(100, T + u[2] * hp.heat * 3.1 - 10); const j = plan.q[d - 1]; if (j) hp[j] = 1;
    log.push({ d, O: Math.max(0, O), W: Math.max(0, W), T: Math.max(0, T), E, j, st: b.storm.includes(d), hp: { ...hp } }); if (O <= 0 || W <= 0 || T <= 0) return { ok: false, day: d, last: d - 1 + Math.min(...[[log[d - 1].O, O], [log[d - 1].W, W], [log[d - 1].T, T]].map(([p, q]) => q > 0 ? 1 : p / (p - q || 1))), why: O <= 0 ? '酸素' : W <= 0 ? '水' : '温度', log, min: 0 };
  }
  return { ok: true, last: days, day: days, log, min: Math.min(...log.map(l => Math.min(l.O, l.W, l.T))) };
}
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

// --- 自由発明：感じる × 考える × 動く を24時間ぶん計算 ---
const sense = { wet: '水センサー', light: '光センサー', sound: '音センサー', weight: '重さセンサー', heat: '温度センサー', clock: '時計（朝7時）' };
const think = { as: 'そのまま', not: 'はんたい', keep: '3時間つづける' };
const act_ = { bell: 'ベル', lamp: 'ライト', pump: '水ポンプ', lid: 'ふた', fan: 'せんぷうき', heater: 'ヒーター' };
const hrs = f => Array.from({ length: 24 }, (_, h) => f(h) ? 1 : 0);
function invRun(p, s, k, a) {
  const x = p.sig[s] || hrs(() => 0); let y = k == 'as' ? x : k == 'not' ? x.map(v => 1 - v) : x.map((v, h) => x[h] || x[h - 1] || x[h - 2] ? 1 : 0);
  let hit = 0, miss = 0, bad = 0; const good = p.act.includes(a); y.forEach((v, h) => { if (p.need[h]) v ? hit++ : miss++; else if (v && !(p.ok && p.ok[h])) bad++; });
  const n = hit + miss, sc = good ? Math.max(0, hit / n - bad / 24 * 1.6) : 0; return { y, hit, miss, bad, good, sc: Math.round(sc * 100) };
}
if (typeof module != 'undefined') module.exports = { rng, shuf, pickR, leakDays, leakRun, Bridge, bridgeRun, plen, lunchRun, lunchSet, lunchBest, facRun, carRun, marsRun, perms, MJ, invRun };
