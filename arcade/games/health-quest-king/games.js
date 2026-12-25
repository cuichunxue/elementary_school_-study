/* The ten mini games. Each maker returns a scene: {cam, env, update(dt), draw(), down/move/up/tap(p), swipe(dir)}.
   p = {x, y (px), nx, ny (0-1), dx, dy, ray}. fin(score 0-100, note) ends the game. */
'use strict';
const PTS = []; /* sparkles */
function spark(p, c, n = 10, sp = 3) { for (let i = 0; i < n; i++) PTS.push({ p: [...p], v: [rnd(-sp, sp), rnd(1, sp * 1.6), rnd(-sp, sp)], c, l: rnd(.4, .9), s: rnd(.06, .16) }); if (PTS.length > 160) PTS.splice(0, PTS.length - 160); }
const PUF = []; function puff(p, s) { PUF.push({ p, s, l: .5, v: [rnd(-.5, .5), rnd(.3, .9), rnd(1, 3)] }); if (PUF.length > 60) PUF.shift(); }
function drawPts(dt) { for (let i = PUF.length - 1; i >= 0; i--) { const q = PUF[i]; q.l -= dt; if (q.l <= 0) { PUF.splice(i, 1); continue; } q.p = V.add(q.p, V.mul(q.v, dt)); const s = q.s * (1.7 - q.l * 1.6); m('sph', ...q.p, s, s, s, '#fff8ea', .3, q.l * 1.1); } for (let i = PTS.length - 1; i >= 0; i--) { const q = PTS[i]; q.l -= dt; if (q.l <= 0) { PTS.splice(i, 1); continue; } q.v[1] -= 9 * dt; q.p = V.add(q.p, V.mul(q.v, dt)); const s = q.s * Math.min(1, q.l * 3); m('sph', ...q.p, s, s, s, q.c, .7); } }
const rayY = (r, y) => { const t = (y - r.o[1]) / r.d[1]; return V.add(r.o, V.mul(r.d, t)); }, rayZ = (r, z) => { const t = (z - r.o[2]) / r.d[2]; return V.add(r.o, V.mul(r.d, t)); };
const rayDist = (r, p) => { const q = V.sub(p, r.o), t = Math.max(0, V.dot(q, r.d)); return V.len(V.sub(q, V.mul(r.d, t))); };

/* ---------- shared three-lane runner ---------- */
function mkRun(o) {
  const b = band(), R = { d: 0, lane: 0, x: 0, y: 0, vy: 0, sl: 0, stun: 0, inv: 0, sp: o.sp, obs: [], pick: [], w: WORLD[o.w], stop: false, cheer: 0, hits: 0, got: 0, shake: 0, tired: 0 };
  if (o.obs !== false) for (let d = 24; d < o.len - 8; d += (12.5 - b * 1.2) * (o.gap || 1)) {
    if (o.skip && o.skip.some(s => Math.abs(s - d) < 7)) continue;
    const k = Math.random(), free = Math.floor(rnd(3)) - 1;
    if (k < .55) { const two = Math.random() < .3 + b * .2; const L = shuffle([-1, 0, 1].filter(l => l !== free)); L.slice(0, two ? 2 : 1).forEach(l => R.obs.push({ d, l, k: 'wall' })); for (let i = 0; i < 3; i++) R.pick.push({ d: d - 1.5 + i * 1.5, l: free, y: .8 }); }
    else if (k < .8) { for (const l of [-1, 0, 1]) R.obs.push({ d, l, k: 'low' }); for (let i = 0; i < 3; i++) R.pick.push({ d: d - 1.4 + i * 1.4, l: free, y: i === 1 ? 2 : 1.4 }); }
    else { for (const l of [-1, 0, 1]) R.obs.push({ d, l, k: 'high' }); R.pick.push({ d: d + 2, l: free, y: .8 }); }
  }
  R.swipe = s => {
    if (R.stop) return; if (s === 'l') R.lane = Math.max(-1, R.lane - 1); if (s === 'r') R.lane = Math.min(1, R.lane + 1);
    if (s === 'u' && R.y < .05) { R.vy = 7.6; R.sl = 0; SND.jump(); } if (s === 'd') { R.sl = .72; if (R.y > .1) R.vy = -9; SND.t(500, .15, 'sine', .1, 0, .5); }
  };
  R.tap = p => R.swipe(p.nx < .36 ? 'l' : p.nx > .64 ? 'r' : p.ny < .75 ? 'u' : 'd');
  R.update = dt => {
    R.x += (R.lane * 2.2 - R.x) * Math.min(1, dt * 13); R.vy -= 19 * dt; const wy = R.y; R.y = Math.max(0, R.y + R.vy * dt); if (wy > 0 && !R.y) { R.sq = 1; for (let i = 0; i < 8; i++) puff([R.x + rnd(-.4, .4), .08, rnd(-.2, .3)], .16); } R.sq = Math.max(0, (R.sq || 0) - dt * 5); if (!R.stop && !R.y && (R.ft = (R.ft || 0) + dt) > .11) { R.ft = 0; puff([R.x + rnd(-.2, .2), .06, .3], R.sl > 0 ? .17 : .1); } if (!R.y) R.vy = Math.max(R.vy, 0); R.sl = Math.max(0, R.sl - dt); R.inv = Math.max(0, R.inv - dt); R.stun = Math.max(0, R.stun - dt); R.shake = Math.max(0, R.shake - dt * 3); R.cheer = Math.max(0, R.cheer - dt);
    const v = R.stop ? 0 : R.stun > 0 ? R.sp * .35 : R.sp, p = R.d; R.v = v; R.d += v * dt;
    for (const q of R.pick) if (!q.g && q.d <= R.d + .4 && q.d > p - .6 && Math.abs(q.l * 2.2 - R.x) < 1 && Math.abs(q.y - (R.y + .8)) < 1.1) { q.g = 1; R.got++; SND.coin(); spark([R.x, q.y, 0], '#ffd95c', 5, 2); o.onGet && o.onGet(); }
    for (const q of R.obs) if (!q.h && q.d <= R.d + .35 && q.d > p - .35 && Math.abs(q.l * 2.2 - R.x) < 1.15) { const ok = q.k === 'low' ? R.y > .55 : q.k === 'high' ? R.sl > 0 : false; if (!ok && R.inv <= 0) { q.h = 1; R.hits++; R.stun = .7; R.inv = 1.4; R.shake = 1; SND.hit(); spark([R.x, 1, -.5], '#ffffff', 10); o.onHit && o.onHit(); } }
  };
  R.draw = () => {
    drawTrack(R.w, R.d); const oc = R.w.ob;
    for (const q of R.pick) { const z = R.d - q.d; if (!q.g && z < 6 && z > -60) at(q.l * 2.2, q.y + Math.sin(T0 * 4 + q.d) * .08, z, () => PROP.star(), { s: .5, ry: T0 * 3 }); }
    for (const q of R.obs) { const z = R.d - q.d; if (z > 7 || z < -66) continue; const x = q.l * 2.2; if (q.k === 'wall') { if (R.w.lanes) { m('box', x, .7, z, 1.7, 1.4, .7, '#2f9be8', 0, 1, .7); m('box', x, .95, z + .33, 1.4, .3, .1, '#ffffff'); } else at(x, 0, z, OBST[o.w], { s: 1.05 }); } else if (q.k === 'low') { const [a, b] = LOWC[o.w]; for (const s of [-1, 1]) m('cyl', x + s * .95, .32, z, .07, .64, .07, a); if (o.w === 1) mr('cyl', x, .5, z, 0, 0, Math.PI / 2, .24, 2.2, .24, a); else for (let i = 0; i < 4; i++) m('box', x - .84 + i * .56, .6, z, .56, .24, .14, i % 2 ? b : a, 0, 1, .4); } else { const [a, b] = LOWC[o.w]; m('cyl', x + 1.08, 1.3, z, .08, 2.6, .08, b); m('cyl', x - 1.08, 1.3, z, .08, 2.6, .08, b); m('box', x, 1.85, z, 2.15, .95, .16, '#ffc02e', 0, 1, .5); mr('cone', x, 1.75 + Math.sin(T0 * 6) * .05, z + .1, Math.PI, 0, 0, .25, .42, .08, '#34477a'); } }
    const bl = R.inv > 0 && Math.floor(R.inv * 12) % 2; if (!bl || R.stop) at(R.x, R.y, 0, () => hero({ t: T0 * (R.sp / 9), run: R.stop ? 0 : 1, air: R.y > .1 ? 1 : 0, slide: R.sl > 0 ? 1 : 0, cheer: R.cheer > 0 ? 1 : 0, tired: R.tired, sip: R.sip, hold: R.sip ? () => at(0, -.1, .1, FOODM.milk, { s: .3 }) : null }), { sy: 1 - (R.sq || 0) * .22 + (R.y > .1 ? .06 : 0), sx: 1 + (R.sq || 0) * .16, sz: 1 + (R.sq || 0) * .16, ry: R.stop && R.cheer > 0 ? 0 : Math.PI, rz: (R.lane * 2.2 - R.x) * -.12 });
  };
  R.cam = () => (E.fx.blur = R.stop || R.stun > 0 ? 0 : clamp((R.sp - 8) * .09, .12, .5), { eye: [R.x * .55 + Math.sin(T0 * 50) * R.shake * .12, 3.9, 7], at: [R.x * .7, 1.7, -6], fov: 52, w: 46 }); R.env = envOf(R.w, { bend: .0022, sh: 13, shAt: [0, 0, -7] });
  return R;
}

const MAKE = {
  /* ===== 1 lunch ===== */
  lunch(fin, o = {}) {
    let tray = [], rd = 0, sum = 0, mood = 0, moodT = 0, lock = false; const n = o.daily ? 1 : 3, ords = o.daily ? [{ q: '今日は何を食べようかな？好きな物を選んで、自分の給食を作ろう！', c: [] }] : [ORDER[0], ...shuffle(ORDER.slice(1)).slice(0, 2)], kids = shuffle([0, 1, 2, 3]).map((h, i) => ({ skin: i % 3, hair: h, hairC: (h * 2 + i) % 6, shirt: (h + i * 2 + 1) % 6 }));
    const POS = [[-1.15, .55], [1.15, .55], [0, -.35], [-1.35, -.6], [1.35, -.6], [0, .85]];
    const ui = () => {
      const s = ords[rd]; H.panel(`<p class="say">${R(s.q)}</p><div class="foods">${Object.keys(FOOD).map(k => `<button data-f="${k}" class="${tray.includes(k) ? 'on' : ''}"><img src="${icon(k, FOODM[k])}" alt=""><span>${R(FOOD[k][0])}</span></button>`).join('')}</div><div class="row"><span class="note">${R(tray.length + '／6品')}</span><button id="done" class="big" ${tray.length ? '' : 'disabled'}>${R('できあがり！')}</button></div>`, 'lunch');
      H.el.panel.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f, i = tray.indexOf(f); if (i >= 0) tray.splice(i, 1); else if (tray.length < 6) { tray.push(f); SND.tap(); spark([POS[tray.length - 1][0], 1.6, POS[tray.length - 1][1]], '#ffffff', 6, 1.5); } else H.say('おぼんは6品でいっぱい！'); keepScroll(ui); });
      document.getElementById('done').onclick = check;
    };
    const keepScroll = f => { const e = H.el.panel.querySelector('.foods'), t = e ? e.scrollTop : 0; f(); const q = H.el.panel.querySelector('.foods'); if (q) q.scrollTop = t; };
    const check = () => {
      if (lock) return; const s = ords[rd];
      if (o.daily) { H.panel(''); const gs = [...new Set(tray.map(f => FOOD[f][1]))]; mood = 1; SND.good(); lock = true; return setTimeout(() => fin(0, '', { groups: gs, tray }), 900); }
      const r = s.c.map(([t, f]) => [t, f(tray)]), ok = r.filter(x => x[1]).length / r.length; sum += ok; mood = ok === 1 ? 1 : ok > .5 ? .5 : 0; ok === 1 ? SND.good() : SND.t(440, .2); if (ok === 1) spark([0, 3, -2], '#ffd95c', 30, 4);
      H.panel(`<p class="say">${R(ok === 1 ? 'ぴったり！ありがとう！' : 'ありがとう！次はここも足してみてね。')}</p><ul class="chk">${r.map(([t, y]) => `<li class="${y ? 'ok' : ''}">${R(t)}</li>`).join('')}</ul>${s.k ? `<p class="tip">${R(s.k)}</p>` : ''}<div class="row"><button id="nx" class="big">${R(rd + 1 < n ? '次の注文へ' : '結果を見る')}</button></div>`, 'lunch');
      document.getElementById('nx').onclick = () => { rd++; if (rd < n) { tray = []; mood = 0; H.top({ m: `注文 ${rd + 1}／${n}` }); ui(); } else { H.panel(''); fin(Math.round(sum / n * 100), 'いろいろな種類を組み合わせると、栄養のかたよりを防ぎやすいよ。'); } };
    };
    setTimeout(() => { H.top({ m: o.daily ? '今日の給食' : `注文 1／${n}` }); ui(); }, 0);
    return {
      cam: () => ({ eye: [0, 5.4, 6.6], at: [0, .3 - 3.1, -.4], fov: 60, w: 42 }), env: { top: '#ffd36a', bot: '#fff1cc', fog: '#fff1cc', gnd: '#e8b06a', fr: [30, 60], hz: .3 }, update(dt) { },
      draw() {
        m('box', 0, -.3, .3, 9, .6, 4.6, '#e0a15c'); m('cube', 0, -2, -12, 60, .2, 30, '#ffe2a6'); for (let i = 0; i < 5; i++) m('box', -8 + i * 4, 3.4, -8, 3, 3.2, .2, i % 2 ? '#7cc6f5' : '#a8dcff', .3);
        m('box', 0, .08, .15, 4.3, .16, 2.9, '#ff7a5c'); m('box', 0, .14, .15, 4, .12, 2.6, '#ffb29c');
        tray.forEach((f, i) => at(POS[i][0], .46, POS[i][1], FOODM[f], { s: .5 })); if (!tray.length) at(0, .5, .1, () => { m('bowl', 0, -.42, 0, 1.15, .22, 1.15, '#ffffff', 0, 1, .5); }, { s: .8 });
        at(0, -.5, -2.5, () => hero({ look: o.daily ? null : kids[rd % 4], wear: o.daily ? null : {}, t: T0, cheer: mood === 1 ? 1 : 0 }), { s: 1.5 });
      }
    };
  },
  /* ===== 2 obstacle race ===== */
  race(fin) {
    const len = 190 + band() * 40, R0 = mkRun({ w: 6, len, sp: 10 + band() * 1.6, onHit: () => H.say(pick(['だいじょうぶ、立て直そう！', 'もう一度リズムにのろう！'])) }), rv = [{ x: -4.9, s: .8, c: 1 }, { x: 4.9, s: .87, c: 2 }].map((r, i) => ({ ...r, d: 0, look: { skin: i, hair: i + 1, hairC: i + 1, shirt: i + 2 } })); let t = 0, end = 0; R0.stop = true; let cd = 3.2;
    return {
      R: R0, cam: R0.cam, env: R0.env, swipe: R0.swipe, tap: R0.tap,
      update(dt) {
        if (cd > 0) { const a = Math.ceil(cd); cd -= dt; const b = Math.ceil(cd); if (b !== a) { if (b > 0) { H.pop(String(b), .5, .35, 1); SND.t(520, .12); } else { H.pop('スタート！', .5, .35, 1); SND.t(1040, .3); R0.stop = false; } } R0.update(dt); return; }
        t += dt; R0.update(dt); for (const r of rv) r.d += r.s * (10 + band() * 1.6) * (1 + Math.sin(t * .8 + r.c) * .12) * dt; const pos = 1 + rv.filter(r => r.d > R0.d).length;
        H.top({ m: `${pos}位`, bar: [R0.d / len, '#ff5a45', 'ゴールまで'], r: `星${R0.got}` });
        if (R0.d >= len && !end) { end = 1; R0.stop = true; R0.cheer = 3; SND.win(); spark([0, 3, -2], '#ff5a45', 40, 5); setTimeout(() => fin(clamp(Math.round(62 + (pos === 1 ? 12 : pos === 2 ? 5 : 0) + R0.got / R0.pick.length * 40 - R0.hits * 8), 10, 100), `${pos}位でゴール！つまずいた回数は${R0.hits}回。走る・とぶ・よける動きで、体全体を使ったよ。`), 1800); }
      },
      draw() { R0.draw(); for (const r of rv) { const z = R0.d - r.d; if (z > -50 && z < 8) at(r.x, 0, z, () => hero({ look: r.look, wear: { band: 0, hat: 'band' }, t: T0, run: 1 }), { ry: Math.PI }); } const g = R0.d - len; if (g > -70) { for (const s of [-1, 1]) m('cyl', s * 3.9, 2.2, g, .14, 4.4, .14, '#ffffff'); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) m('cube', -3.6 + i * .65, 4 + j * .5, g, .65, .5, .12, (i + j) % 2 ? '#ffffff' : '#2a2f55'); } }
    };
  },
  /* ===== 3 sports ===== */
  sport(fin) {
    let ph = 0, t = 0, sc = [0, 0, 0], shots = 0, ball = null, kx = 0, wait = 0, keepT = 0, th = 1.2, rot = 0, y = 0, vy = 0, ok = 0, pause = 1.4, dist = 0, v = 0, last = '', lt = 0, sw = 0, tm = 0, goT = 0; const b = band(), P = () => 1.45 - rot * .035 - b * .12, kl = { skin: 1, hair: 0, hairC: 0, shirt: 1 };
    const title = () => { H.btns([]); if (ph === 0) { H.top({ m: 'サッカー', r: `${shots}／4本` }); H.say('ゴールのねらう場所をタップ！'); } if (ph === 1) { H.top({ m: '縄跳び', r: '0／12回' }); H.say('縄が足元に来るときにタップ！'); } if (ph === 2) { H.top({ m: '水泳 25m' }); H.say('左・右を交ごに、一定のリズムで！'); H.btns([{ t: '左手', f: () => stroke('l') }, { t: '右手', f: () => stroke('r') }]); } };
    const stroke = s => { if (ph !== 2 || dist >= 25) return; const gap = t - lt; if (s === last) { H.pop('反対の手！', .5, .4); v *= .8; } else if (gap < .22) { v += .25; H.pop('あわてないで', .5, .4); } else { v += gap < .85 ? 1.15 : .8; if (gap < .85) sw++; SND.t(300, .15, 'sine', .15, 0, 1.8); } last = s; lt = t; };
    setTimeout(title, 0); const next = () => { ph++; wait = 0; pause = 1.4; t = 0; if (ph < 3) { SND.good(); title(); } else { H.btns([]); fin(Math.round((sc[0] + sc[1] + sc[2]) / 3), `サッカー${sc[0]}点、縄跳び${sc[1]}点、水泳${sc[2]}点。ちがう運動をすると、いろいろな筋肉を使えるよ。`); } };
    const jump = () => { if (y <= 0) { vy = 4.6; y = .01; SND.jump(); } };
    return {
      cam: () => ph === 0 ? { eye: [0, 3, 6.4], at: [0, 1.6, -8], fov: 46, w: 46 } : ph === 1 ? { eye: [3.2, 2.4, 6.4], at: [0, 1.05, 0], fov: 40, w: 36 } : { eye: [3.4, 4, 4.6], at: [0, 0, -2.4], fov: 50, w: 46 },
      th: () => pause > 0 ? 0 : th, env: envOf(WORLD[6], { sh: 12 }),
      tap(p) { if (ph === 0 && !ball && !wait && shots < 4) { const q = rayZ(p.ray, -11); if (q[1] > -.5 && q[1] < 5.5 && Math.abs(q[0]) < 6) { ball = { t: 0, x: clamp(q[0], -5, 5), y: clamp(q[1], .3, 4) }; SND.hit(); } else H.say('ゴールの中をタップしてね'); } if (ph === 1) jump(); if (ph === 2) stroke(p.nx < .5 ? 'l' : 'r'); }, swipe(s) { if (ph === 1 && s === 'u') jump(); if (ph === 2 && (s === 'l' || s === 'r')) stroke(s); },
      update(dt) {
        t += dt; if (wait > 0) { wait -= dt; if (wait <= 0) { wait = 0; if (ph === 0 && shots < 4) { ball = null; } else next(); } }
        if (ph === 0) { const amp = 2.6; if (!ball) kx = Math.sin(t * (1.5 + shots * .25 + b * .3)) * amp; else if (!ball.end) { kx += clamp(ball.x - kx, -1, 1) * dt * (1.6 + b * .5); ball.t += dt * 1.7; if (ball.t >= 1) { ball.end = 1; shots++; const out = Math.abs(ball.x) > 3.7 || ball.y > 2.75, sv = Math.abs(ball.x - kx) < 1 && ball.y < 2.3; if (out) { H.pop('おしい！外れた', .5, .3); SND.bad(); } else if (sv) { H.pop('キーパーが止めた！', .5, .3); SND.bad(); sc[0] += 8; } else { H.pop('ゴール！', .5, .3, 1); SND.good(); sc[0] += 25; spark([ball.x, ball.y, -11], '#ffd95c', 20, 4); } H.top({ m: 'サッカー', r: `${shots}／4本` }); wait = 1.1; } } }
        if (ph === 1) { vy -= 15 * dt; y = Math.max(0, y + vy * dt); if (pause > 0) { pause -= dt; if (pause <= 0) th = Math.PI * .9; } else if (rot < 12) { const p0 = th; th += TAU / P() * dt; if (Math.floor(p0 / TAU) !== Math.floor(th / TAU)) { rot++; if (y > .1) { ok++; SND.t(700 + ok * 30, .07); H.pop(String(ok), .5, .3); } else { pause = .9; SND.hit(); H.pop('ひっかかった！', .5, .3); } H.top({ m: '縄跳び', r: `${rot}／12回` }); if (rot >= 12) { sc[1] = Math.round(ok / 12 * 100); wait = 1; } } } }
        if (ph === 2 && !wait) { v = Math.max(.25, v - v * dt * .75); if (dist < 25) { tm += dt; dist += v * dt; H.top({ m: '水泳 25m', bar: [dist / 25, '#2f9be8', '進んだきょり'], r: tm.toFixed(1) + '秒' }); if (dist >= 25) { sc[2] = clamp(Math.round(128 - tm * 2.6), 25, 100); SND.good(); H.pop('ゴール！', .5, .3, 1); wait = 1.3; } } }
      },
      draw() {
        if (ph === 0) {
          drawTrack({ ...WORLD[6], road: '#59b867', ob: '#59b867', lanes: 0 }, 0); for (const s of [-1, 1]) m('cyl', s * 3.8, 1.4, -11, .1, 2.8, .1, '#ffffff', .2); mr('cyl', 0, 2.8, -11, 0, 0, Math.PI / 2, .1, 7.7, .1, '#ffffff', .2); for (let i = 0; i < 13; i++) m('cube', -3.6 + i * .6, 1.4, -12.3, .035, 2.8, .035, '#ffffff', .3, .5); for (let i = 0; i < 5; i++) m('cube', 0, .3 + i * .6, -12.3, 7.5, .035, .035, '#ffffff', .3, .5);
          at(kx, 0, -10.6, () => hero({ look: kl, wear: { hat: 'cap' }, t, cheer: ball && ball.t > .5 ? 1 : 0 }), { s: 1.15, rz: ball ? clamp(kx - ball.x, -1, 1) * .5 * ball.t : 0 }); at(-.75, 0, 1.6, () => hero({ t, run: ball && ball.t < .3 ? 1 : 0 }), { ry: Math.PI + .2 });
          const q = ball ? Math.min(1, ball.t) : 0; at(ball ? ball.x * q : 0, .3 + (ball ? (ball.y - .3) * q + Math.sin(q * Math.PI) * .8 : 0), .8 - 11.8 * q, GICO.sport, { s: .36, rx: -q * 14 });
        } else if (ph === 1) {
          drawTrack({ ...WORLD[6], road: '#59b867', ob: '#59b867', lanes: 0 }, 0); at(0, y, 0, () => hero({ t, air: 0, run: 0 }), {}); for (let i = 0; i < 26; i++) { const u = i / 25, a = Math.sin(u * Math.PI), x = -.62 + u * 1.24, r = 1.22 * Math.pow(a, .55), xx = x * (1 + a * .25); m('sph', xx, .98 + y * .4 - Math.cos(th) * r, Math.sin(th) * r + .1, .05, .05, .05, '#ff5a45', .2); } const q = (th % TAU) / TAU; if (pause <= 0) mr('ring', 0, .03, 0, Math.PI / 2, 0, 0, 1 + (1 - q) * 1.4, 1 + (1 - q) * 1.4, .4, q > .74 && q < .97 ? '#ffc02e' : '#ffffff', .8, .85);
        } else {
          m('cube', 0, -.62, -14, 60, .5, 70, '#2fb0e8', .15, 1, 1); for (let i = 0; i < 4; i++) for (let j = 0; j < 26; j++) m('sph', -3 + i * 2, -.32, 5 - j * 1.3 + (dist * 1.4 % 1.3), .15, .1, .2, j % 2 ? '#ff5a45' : '#ffffff'); m('box', 0, -.1, -(25 - dist) * 1.4 - 1.5, 9, .8, 1.2, '#ffffff');
          at(0, -.12 + Math.sin(t * 3) * .04, 0, () => at(0, 0, 0, () => { hero({ t: t * .6, run: .55 }); }, { ry: Math.PI }), { rx: -Math.PI / 2 + .1 }); if (t - lt < .3) spark([last === 'l' ? -.6 : .6, 0, -1.2], '#dff6ff', 2, 2);
        }
      }
    };
  },
  /* ===== 4 tooth brushing ===== */
  teeth(fin) {
    let view = 0, vq = 0, t = 48 - band() * 4, end = false, br = null, bz = 0, warn = 0; const TT = [], PA = [];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { const a = (i - 4.5) * .3, x = Math.sin(a) * 2.35, z = Math.cos(a) * 2.35 - .6, w = Math.abs(i - 4.5) > 3 ? .42 : .34; TT.push({ x, z, a, w, up: j, y: j ? .98 : -.98 }); }
    TT.forEach((q, i) => { const n = [Math.sin(q.a), 0, Math.cos(q.a)], s = q.up ? 1 : -1; if (hash(i + 3) > .22) PA.push({ v: 0, p: [q.x + n[0] * q.w * .85, q.y + s * (hash(i) > .4 ? .34 : -.1), q.z + n[2] * q.w * .85], hp: 1, near: hash(i) > .4 }); if (!q.up && Math.abs(q.a) > .7) PA.push({ v: 1, p: [q.x, q.y + .47, q.z], hp: 1 }); if (!q.up && hash(i + 40) > .35) PA.push({ v: 2, p: [q.x - n[0] * q.w * .85, q.y - .08, q.z - n[2] * q.w * .85], hp: 1 }); });
    const names = ['前から', '上から', 'うらから'], left = v => PA.filter(p => p.v === v && p.hp > 0).length, bt = () => H.btns(names.map((n, i) => ({ t: n, on: view === i, sub: left(i) ? 'のこり' + left(i) : 'きれい', f: () => { view = i; bt(); } })));
    const stop = () => { if (end) return; end = true; H.btns([]); br = null; const l = PA.filter(p => p.hp > 0).length, sc = Math.round((1 - l / PA.length) * 100); if (sc > 90) SND.win(); setTimeout(() => fin(sc, l ? `のこった歯垢は${l}か所。歯と歯ぐきのさかい目、おく歯のみぞ、歯のうらがみがき残しやすいよ。` : 'ぜんぶの歯がぴかぴか！小さくこきざみに動かすのがコツだね。'), 1300); };
    setTimeout(bt, 0); const CA = [{ e: [0, .1, 8.4], a: [0, 0, 0] }, { e: [0, 6.6, 3.2], a: [0, -.8, .55] }, { e: [0, 3.6, -4.6], a: [0, -.9, 1.3] }], ce = [0, .1, 8.4], ca = [0, 0, 0];
    const rub = p => { if (end) return; const L = Math.hypot(p.dx, p.dy), fast = L > 46; let hit = null, bd = 9; for (const q of PA) if (q.v === view) { const d = rayDist(p.ray, q.p); if (d < bd) { bd = d; hit = q; } } bz = hit ? V.len(V.sub(hit.p, p.ray.o)) - .2 : 7; br = V.add(p.ray.o, V.mul(p.ray.d, bz)); if (L) { SND.scrub(); if (fast && warn <= 0) { H.say('力を入れすぎず、小さく動かそう'); warn = 3; } for (const q of PA) if (q.hp > 0 && q.v === view && rayDist(p.ray, q.p) < .42) { q.hp -= Math.min(L, 16) / 105 * (fast ? .35 : 1); if (q.hp <= 0) { spark(q.p, '#ffffff', 9, 2); SND.t(1200, .1, 'sine', .14); bt(); if (!PA.some(x => x.hp > 0)) stop(); } } } };
    return {
      cam: () => ({ eye: ce, at: ca, fov: 42, w: 42 }), PA, view: v => { view = v; }, env: { top: '#7cc6f5', bot: '#d9f1ff', fog: '#d9f1ff', fr: [40, 90], gnd: '#ff9a9a', sun: [.2, .7, .9], sh: 6 }, down: rub, move: rub, up() { br = null; },
      update(dt) { warn -= dt; if (!end) { t -= dt; H.top({ m: 'のこり' + Math.ceil(t) + '秒', bar: [1 - PA.filter(p => p.hp > 0).length / PA.length, '#2f9be8', 'きれい'] }); if (t <= 0) stop(); } const c = CA[end ? 0 : view]; for (let i = 0; i < 3; i++) { ce[i] += (c.e[i] - ce[i]) * Math.min(1, dt * 6); ca[i] += (c.a[i] - ca[i]) * Math.min(1, dt * 6); } },
      draw() {
        const top = view === 0 || end; if (top) { m('sph', 0, 0, -.9, 3.4, 2.7, 1.6, '#a83246'); mr('tor', 0, 0, 1.1, 0, 0, 0, 3.25, 2.35, 1.6, '#ff8f94'); } else m('cyl', 0, -2.6, .3, 4.6, 1.2, 4, '#ff9aa0');
        m('sph', 0, -1.35, .3, 1.35, .42, 1.5, '#ff7f8c', 0, 1, .7);
        for (const q of TT) { if (q.up && !top) continue; const s = q.up ? 1 : -1; at(q.x, q.y, q.z, () => { m('box', 0, 0, 0, q.w * 1.95, 1, q.w * 1.7, '#ffffff', end ? .1 : 0, 1, 1); if (q.w > .4 && !q.up) for (const x of [-.18, .18]) for (const z of [-.15, .15]) m('sph', x, .46, z, .19, .12, .17, '#ffffff', 0, 1, 1); m('sph', 0, s * .62, 0, q.w * 1.12, .36, q.w * 1.12, '#ff8f94', 0, 1, .5); }, { ry: q.a }); }
        PA.forEach((q, i) => { if (q.hp <= 0 || (q.v !== view && !end) || (end && q.v)) return; const s = .13 + q.hp * .15; m('sph', ...q.p, s, s * (q.v === 1 ? .5 : .9), s * .6, '#f2c94c', .05); m('sph', q.p[0] + .1, q.p[1] + .07, q.p[2] + .02, s * .6, s * .5, s * .5, '#d9a93a'); if (i % 4 === 0) at(q.p[0], q.p[1] + .05, q.p[2] + (q.v === 2 ? -.12 : .12), () => FOE.bug('#7a4fa0', T0 + i), { s: .5, ry: q.v === 2 ? Math.PI : 0, rx: q.v === 1 ? -.7 : 0 }); });
        if (br) at(...br, () => { m('box', 0, 0, 0, .7, .15, .26, '#2f9be8', 0, 1, .8); for (let i = 0; i < 6; i++) m('box', -.27 + i * .11, view === 1 ? -.14 : 0, view === 1 ? 0 : view === 2 ? .15 : -.15, .09, view === 1 ? .2 : .2, .2, i % 2 ? '#ffffff' : '#a8dcff'); mr('cap', .95, -.12, .1, 0, 0, Math.PI / 2 - .2, .16, .75, .16, '#2f9be8', 0, 1, .8); for (let i = 0; i < 4; i++) m('sph', Math.sin(T0 * 20 + i * 2) * .3, .1 + i * .05, .1, .09, .09, .09, '#ffffff', .4, .85); }, { rz: Math.sin(T0 * 40) * .05 });
      }
    };
  },
  /* ===== 5 immune battle ===== */
  immune(fin) {
    let t = 0, x = 0, z = 1, tx = 0, tz = 1, got = 0, miss = 0, slow = 0, spawned = 0, wave = -1, wt = 1.2, grow = 0, end = 0; const EN = [], cells = [3, 3, 3, 3, 3], red = Array.from({ length: 7 }, (_, i) => ({ x: rnd(-4, 4), z: rnd(-9, 3), v: rnd(.7, 1.2), px: 0 })), known = {}, cnt = {}, b = band();
    const W = [{ k: 'virus', c: '#9b5de5', n: 9 + b * 2, s: '知らないウイルスがやってきた！つかまえて特ちょうを覚えよう。' }, { k: 'germ', c: '#6fbf3a', n: 8 + b * 2, s: '次は細きん。ウイルスとは形も大きさもちがうよ。' }, { k: 'virus', c: '#9b5de5', n: 14 + b * 3, s: 'さっきのウイルスだ！体が覚えているから、抗体がすぐ使える！' }];
    const bt = () => { const w = W[wave]; if (!w) return; H.btns([{ t: '抗体を出す', sub: known[w.k] ? (slow > 0 ? 'はたらき中' : '動きを止める') : `あと${Math.max(0, 5 - (cnt[w.k] || 0))}こで完成`, dis: !known[w.k] || slow > 0, f: () => { slow = 6; SND.good(); H.pop('抗体がくっついた！', .5, .35, 1); bt(); } }]); };
    const nextW = () => { wave++; spawned = 0; wt = 2; if (wave < W.length) { slow = 0; H.say(W[wave].s, 4200); bt(); } else if (!end) { end = 1; H.btns([]); const s = cells.reduce((a, c) => a + c, 0); SND.win(); setTimeout(() => fin(clamp(Math.round(s / 15 * 70 + got / (got + miss || 1) * 30), 5, 100), `つかまえた数は${got}こ。2回目のウイルスには、抗体がすぐに出せたね。これが「免疫の記憶」だよ。`), 1200); } };
    const aim = p => { const q = rayY(p.ray, 0); tx = clamp(q[0], -4, 4); tz = clamp(q[2] - .5, -7.5, 4); };
    return {
      cam: () => ({ eye: [0, 14.5, 9], at: [0, 0, -.9], fov: 44, w: 38 }), EN, env: { top: '#d9364e', bot: '#ff8f8f', fog: '#ff8f8f', fr: [40, 90], gnd: '#ff8a8a', amb: '#ffe0e0', sh: 12 }, down: aim, move: aim,
      update(dt) {
        t += dt; if (wave < 0) return nextW(); x += clamp(tx - x, -1, 1) * dt * 8.5; z += clamp(tz - z, -1, 1) * dt * 8.5; grow = Math.max(0, grow - dt * 2); if (slow > 0) { slow -= dt; if (slow <= 0) bt(); }
        const w = W[wave]; if (w) { wt -= dt; if (wt <= 0 && spawned < w.n) { spawned++; wt = (wave === 2 ? .75 : 1.25) - b * .1; EN.push({ k: w.k, c: w.c, x: rnd(-3.8, 3.8), z: -10, s: rnd(1.3, 2) + b * .25 + (w.k === 'virus' ? .3 : 0), f: rnd(9) }); } if (spawned >= w.n && !EN.length) nextW(); }
        for (const r of red) { r.z += r.v * dt * 1.5; r.x += r.px * dt; r.px *= .94; if (r.z > 7) { r.z = -11; r.x = rnd(-4, 4); r.px = 0; } const d = Math.hypot(r.x - x, r.z - z); if (d < 1.15) { r.px = (r.x - x) * 4; x += (x - r.x) * dt * 3; } }
        for (let i = EN.length - 1; i >= 0; i--) { const e = EN[i]; e.z += e.s * (slow > 0 ? .25 : 1) * dt; e.x = clamp(e.x + Math.sin(t * 2 + e.f) * dt * (slow > 0 ? .2 : 1.1), -4.2, 4.2); if (Math.hypot(e.x - x, e.z - z) < 1.12) { EN.splice(i, 1); got++; grow = 1; cnt[e.k] = (cnt[e.k] || 0) + 1; SND.t(300, .14, 'sine', .22, 0, 2.2); spark([e.x, .5, e.z], e.c, 8); if (cnt[e.k] === 5 && !known[e.k]) { known[e.k] = 1; H.pop('抗体が完成！', .5, .35, 1); SND.good(); } bt(); } else if (e.z > 5) { EN.splice(i, 1); miss++; const c = clamp(Math.round((e.x + 3.6) / 1.8), 0, 4); if (cells[c] > 0) cells[c]--; SND.bad(); spark([-3.6 + c * 1.8, .6, 5.4], '#ffffff', 8); } }
        H.top({ m: `第${Math.min(3, wave + 1)}波`, bar: [cells.reduce((a, c) => a + c, 0) / 15, '#ff5a45', '体の細ぼう'], r: `${got}こ` });
      },
      draw() {
        m('cube', 0, -1.2, -1, 9.6, 1, 26, '#f56b78'); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) m('sph', s * 5.3, -.2, -13 + i * 2 + (t * 1.5 % 2), 1.1, .9, 1.25, i % 2 ? '#e24a5c' : '#ea5a6a');
        for (const r of red) at(r.x, .1, r.z, FOE.red, { ry: r.x, rx: Math.sin(t + r.v * 9) * .4, s: 1.05 }); for (const e of EN) at(e.x, .35, e.z, () => { e.k === 'virus' ? FOE.virus(e.c, t) : FOE.germ(e.c, t); if (slow > 0) for (let i = 0; i < 5; i++) { const a = i * 1.26 + t; mr('cap', Math.cos(a) * .72, .35, Math.sin(a) * .6, 0, 0, a, .1, .2, .1, '#ffe14a', .7); } }, { s: 1.12, rx: -.6 });
        cells.forEach((c, i) => at(-3.6 + i * 1.8, 0, 5.4, () => { m('sph', 0, .1, 0, .78, .6, .7, c > 1 ? '#ffd3a8' : c ? '#e8b0a0' : '#b8909a'); at(0, .3, 0, () => { eyes(.2, .45, .2, .09); m('sph', 0, -.02, .56, .1, c > 1 ? .06 : .03, .04, '#a83246'); }, { rx: -.7 }); }));
        at(x, .4, z, () => { const g = 1 + grow * .22; m('sph', 0, 0, 0, .92 * g, .78, .92 / g + grow * .2, '#ffffff', .1, .93, .8); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; m('sph', Math.cos(a) * .78, -.1, Math.sin(a) * .78, .32, .3, .32, '#f4f6ff', .1); } m('sph', -.2, .25, -.2, .3, .3, .3, '#c9b4ff'); m('sph', .22, .22, -.1, .26, .26, .26, '#b59cf5'); at(0, .3, .1, () => eyes(.18, .62, .24, .13), { rx: -.6 }); }, {});
      }
    };
  },
  /* ===== 6 hand washing ===== */
  hands(fin) {
    let side = 0, r = 0, t = 34 - band() * 3, end = 0, light = 0, lamps = 2, rin = 0; const FO = [], SPT = [], add = (n, x, y, z, f) => SPT.push({ n, p: [x, y, z], f, hp: 1 });
    FING.forEach(([x, y, l, a], i) => { const X = x + Math.sin(-a) * l * 1.2, Y = y + l * 1.15; add('指先', X, Y, .15, 0); add('指先', X, Y, -.15, 1); if (i < 3) { add('指の間', (x + FING[i + 1][0]) / 2, .78, .16, 0); add('指の間', (x + FING[i + 1][0]) / 2, .78, -.16, 1); } }); add('親指', 1.08, .3, .22, 0); add('親指', .72, -.1, .22, 0); add('親指', 1.02, .25, -.12, 1); add('手のひら', -.25, .2, .3, 0); add('手のひら', .25, -.3, .3, 0); add('手の甲', -.2, .2, -.22, 1); add('手の甲', .25, -.25, -.22, 1); add('手首', 0, -1.1, .28, 0); add('手首', 0, -1.1, -.28, 1);
    const wpos = p => { const c = Math.cos(r), s = Math.sin(r); return [(p[0] * c + p[2] * s) * 1.3, p[1] * 1.3, (-p[0] * s + p[2] * c) * 1.3]; }, bt = () => H.btns([{ t: '手をひっくり返す', sub: side ? '今は手の甲' : '今は手のひら', f: () => { side ^= 1; SND.tap(); bt(); } }, { t: 'ライト', sub: `あと${lamps}回`, dis: !lamps || light > 0, f: () => { lamps--; light = 2.4; SND.t(180, .3, 'sine', .2, 0, 3); bt(); } }, { t: 'すすぐ', f: stop }]);
    const stop = () => { if (end) return; end = 1; H.btns([]); FO.length = 0; H.say('水でよくすすいで…洗い残しをチェック！'); light = 99; const L = SPT.filter(s => s.hp > 0), sc = Math.round((1 - L.length / SPT.length) * 100), z = [...new Set(L.map(s => s.n))]; setTimeout(() => { side = 1; }, 1700); setTimeout(() => fin(sc, z.length ? `洗い残したのは「${z.join('」「')}」。ここは本当の手洗いでも残りやすいよ。` : '洗い残しゼロ！最後にせいけつなタオルでふこう。'), 3400); };
    const rub = p => { if (end) return; const L = Math.hypot(p.dx, p.dy); if (!L) return; SND.scrub(); for (const s of SPT) if (s.hp > 0 && s.f === side) { const w = wpos(s.p); if (rayDist(p.ray, w) < .3) { s.hp -= Math.min(L, 24) / 115; } } const q = rayZ(p.ray, .42); if (Math.abs(q[0]) < 1.9 && q[1] > -2 && q[1] < 2.2 && Math.random() < .55) { const sx = side ? -1 : 1; FO.push([q[0] / 1.3 * sx, q[1] / 1.3, .27 * sx, rnd(.07, .15), side]); if (FO.length > 130) FO.shift(); } };
    setTimeout(() => { bt(); H.say('石けんをつけたよ。指でこすって洗おう！'); }, 0);
    return {
      cam: () => ({ eye: [0, .5, 8.6], at: [0, -.25, 0], fov: 36, w: 34 }), SPT, wpos, flip: () => { side ^= 1; }, get env() { return light > 0 ? { top: '#1a1048', bot: '#3a2488', fog: '#3a2488', sunI: .25, amb: '#8a7af0', ambI: .55, gndI: .2, glow: 0, sh: 6 } : { top: '#58c8f5', bot: '#d8f5ff', fog: '#d8f5ff', gnd: '#ffe0c8', sun: [.4, .7, .8], sh: 6 }; }, down: rub, move: rub,
      update(dt) { r += (side * Math.PI - r) * Math.min(1, dt * 8); if (light > 0 && !end) light -= dt; if (!end) { t -= dt; H.top({ m: 'のこり' + Math.ceil(t) + '秒' }); if (light <= 0 && light > -9) { light = -10; bt(); } if (t <= 0) stop(); } },
      draw() {
        const dk = light > 0; m('cube', 0, -.5, -4, 30, 16, .3, dk ? '#2a1c66' : '#bfeaff'); if (!dk) for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) m('box', -6 + i * 2, -5 + j * 2, -3.8, 1.9, 1.9, .1, (i + j) % 2 ? '#e4f8ff' : '#cdeffd'); m('bowl', 0, -4, 0, 4.6, 2.2, 2.6, '#ffffff', 0, 1, 1); mr('cap', 0, 3.4, -1.4, .9, 0, 0, .5, .9, .5, '#c9d2e6', 0, 1, 1);
        if (end && light > 0) for (let i = 0; i < 26; i++) { const q = (T0 * 1.6 + i / 26) % 1; m('sph', Math.sin(i * 7) * .5, 3 - q * 6, .7, .07, .2, .07, '#8fe0ff', .5, .8); }
        at(0, 0, 0, () => { handModel(SKIN[S.look.skin], true); for (const f of FO) m('sph', f[0], f[1], f[2], f[3], f[3], f[3] * .8, '#ffffff', .25, .92, .9); if (dk) for (const s of SPT) if (s.hp > 0) { const k = .1 + s.hp * .07; m('sph', ...s.p, k, k, k, '#7dff5a', 1); m('sph', ...s.p, k * 2, k * 2, k * 2, '#7dff5a', 1, .22); } }, { ry: r, s: 1.3 });
      }
    };
  },
  /* ===== 7 sleep ===== */
  sleep(fin, o = {}) {
    const hw = [30, 45, 60][band()], AC = { hw: ['宿題', hw, 1], dinner: ['夕ごはん', 45, 1], bath: ['おふろ', 30, 1], prep: ['準備', 15, 1], game: ['ゲーム・動画', 60, 0], read: ['読書', 20, 0], help: ['お手伝い', 15, 0], talk: ['家族と話す', 20, 0] };
    let seq = [], bed = 21.5, st = 0, clock = 17.5, res = null, cur = 0; const T = h => Math.floor(h) + '時' + (Math.round(h % 1 * 60) ? Math.round(h % 1 * 60) + '分' : ''), used = () => 17.5 + seq.reduce((a, k) => a + AC[k][1], 0) / 60;
    const ui = () => {
      const must = Object.keys(AC).filter(k => AC[k][2] && !seq.includes(k)), u = used(), sl = 24 - bed + 6.5, ok = !must.length && u <= bed; H.panel(`<p class="say">${R('夕方5時半。やることを順番にタップしてならべよう。朝は6時半に起きるよ。')}</p><div class="tl">${seq.map(k => `<button data-r="${k}" class="${k}" style="flex:${AC[k][1]}">${R(AC[k][0])}</button>`).join('') || `<span class="note">${R('ここにならぶよ')}</span>`}</div><div class="acts">${Object.keys(AC).filter(k => !seq.includes(k)).map(k => `<button data-a="${k}"><b>${R(AC[k][0])}</b><small>${R(AC[k][1] + '分' + (AC[k][2] ? '・かならず' : ''))}</small></button>`).join('')}</div><div class="row bed"><button id="b1" aria-label="早くする">−</button><span>${R('ねる時こく')} <b>${R(T(bed))}</b><small>${R(`ねむる時間 ${sl % 1 ? Math.floor(sl) + '時間半' : sl + '時間'}`)}</small></span><button id="b2" aria-label="おそくする">＋</button></div><div class="row"><span class="note">${R(must.length ? `あと「${AC[must[0]][0]}」がいるよ` : u > bed ? `${T(u)}までかかるよ` : `${T(u)}に終わるよ`)}</span><button id="go" class="big" ${ok ? '' : 'disabled'}>${R('おやすみ！')}</button></div>`, 'sleep');
      const q = s => H.el.panel.querySelectorAll(s); q('[data-a]').forEach(e => e.onclick = () => { seq.push(e.dataset.a); SND.tap(); ui(); }); q('[data-r]').forEach(e => e.onclick = () => { seq = seq.filter(k => k !== e.dataset.r); SND.tap(); ui(); }); document.getElementById('b1').onclick = () => { bed = Math.max(20, bed - .5); SND.tap(); ui(); }; document.getElementById('b2').onclick = () => { bed = Math.min(23.5, bed + .5); SND.tap(); ui(); }; document.getElementById('go').onclick = go;
    };
    const go = () => {
      const at0 = {}, ed = {}; let c = 17.5; for (const k of seq) { at0[k] = c; c += AC[k][1] / 60; ed[k] = c; } const h = 24 - bed + 6.5, bg = bed - ed.bath, sg = seq.includes('game') ? bed - ed.game : 9, dg = bed - ed.dinner;
      const L = [[h >= 9, h >= 9 ? 'ねむる時間は、目安の9〜12時間に入った' : 'ねむる時間が9時間より短い', h >= 9 ? 40 : h >= 8.5 ? 24 : 10], [sg >= 1, sg >= 9 ? '画面を見ないで、夜をゆったり過ごした' : sg >= 1 ? 'ゲームは、ねる1時間以上前に終わった' : '画面を見てすぐだと、目がさえやすい', sg >= 1 ? 25 : 8], [bg >= .75 && bg <= 2.25, bg < .75 ? 'おふろの直後は、体がまだ熱い' : bg > 2.25 ? 'おふろからねるまでが、少し長い' : 'おふろのあと、体温が下がるころにふとんへ', bg >= .75 && bg <= 2.25 ? 20 : 11], [dg >= 1.5, dg >= 1.5 ? '夕ごはんは、ねるまでに消化が進む時間' : '食べてすぐは、おなかが働いている', dg >= 1.5 ? 15 : 7]];
      res = { sc: L.reduce((a, l) => a + l[2], 0), L, h, noscreen: sg >= 1, joy: seq.includes('game') || seq.includes('talk') }; H.panel(''); st = 1; clock = 17.5; SND.mood = 1;
    };
    setTimeout(ui, 0); const act = () => { let c = 17.5; for (const k of seq) { c += AC[k][1] / 60; if (clock < c) return k; } return clock < bed ? 'free' : 'bed'; };
    return {
      cam: () => ({ eye: [4.4, 4.2, 7.4], at: [0, 1.0 - (st ? 0 : 2.4), 0], fov: 42, w: 44 }), get env() { const n = st === 0 ? .1 : clamp((clock - 17.5) / 3.5, 0, 1), am = st === 2 || clock > 29, bd = !am && act() === 'bed'; return { top: am ? '#4ab8f0' : n > .6 ? '#141a4d' : '#e0705a', bot: am ? '#fff0c9' : n > .6 ? '#4a4596' : '#ffc98a', fog: '#4a4596', fr: [40, 90], glow: am ? .35 : .05, sunC: am ? '#fff1d6' : bd ? '#7d86e8' : '#ffd9a0', sunI: am ? 1 : bd ? .4 : .85, amb: bd ? '#6a70c8' : '#e8dcff', ambI: .55, gnd: '#b08a78', sh: 8, sun: [.6, .8, .7] }; },
      update(dt) { if (st === 1) { const a = act(); cur = a; clock += dt * (a === 'bed' ? 3.4 : 1.15); H.top({ m: T(clock % 24) }); if (clock >= 30.5) { st = 2; SND.mood = 0; SND.win(); H.panel(`<p class="say">${R(res.sc >= 85 ? '朝だ！すっきり目がさめた！' : res.sc >= 60 ? '朝だ！もう少しねていたいな。' : '朝だ…。まだまだねむい…。')}</p><ul class="chk">${res.L.map(l => `<li class="${l[0] ? 'ok' : ''}">${R(l[1])}</li>`).join('')}</ul><div class="row"><button id="nx" class="big">${R('つぎへ')}</button></div>`, 'sleep'); document.getElementById('nx').onclick = () => { H.panel(''); fin(res.sc, '体に合う睡眠時間は人によってちがう。朝の気分も合図にしよう。', { sleepH: res.h, noscreen: res.noscreen, joyUp: res.joy }); }; } } },
      draw() {
        const a = st === 1 ? act() : st === 2 ? 'up' : 'idle', dark = a === 'bed' && clock < 29; m('box', 0, -.15, 0, 8, .3, 6, '#d9a066'); m('box', 0, 2.1, -3, 8, 4.4, .3, dark ? '#5a62a8' : '#ffe6c4'); m('box', -4, 2.1, 0, .3, 4.4, 6, dark ? '#515a9e' : '#ffd9ae');
        m('box', .6, 2.6, -2.82, 1.9, 1.7, .1, '#ffffff'); m('box', .6, 2.6, -2.78, 1.7, 1.5, .1, st === 1 && clock > 20 && clock < 29 ? '#1c2360' : clock > 29 ? '#8fd3f5' : '#ff9f6a', .8); if (clock > 20 && clock < 29) m('sph', 1, 2.9, -2.72, .22, .22, .05, '#ffe9a0', 1);
        m('box', -2.2, .35, -1.2, 2, .7, 3.2, '#c9793f'); m('box', -2.2, .75, -1.2, 1.85, .35, 3.05, '#ffffff'); m('box', -2.2, .98, -2.3, 1.3, .28, .7, '#a8dcff'); m('box', -2.2, .98, -.5, 1.95, .36, 1.9, '#5b8def'); m('cyl', 0, .02, .9, 1.7, .06, 1.5, '#ff9aa0');
        m('box', 2.7, .9, -1.9, 1.9, .14, 1.2, '#b5743c'); for (const x of [1.9, 3.5]) m('box', x, .42, -1.9, .12, .85, 1, '#b5743c'); m('cyl', 3.3, 1.15, -2.1, .06, .5, .06, '#34477a'); m('cone', 3.3, 1.5, -2.1, .3, .35, .3, '#ffc02e', dark ? 0 : .7);
        if (a === 'bed') { at(-2.2, 1.12, -.5, () => at(0, 0, 0, () => hero({ t: T0, sleep: 1 }), { ry: 0 }), { rx: Math.PI / 2 * -1, s: 1 }); m('box', -2.2, 1.2, -.4, 1.98, .62, 2.1, '#5b8def'); for (let i = 0; i < 3; i++) { const q = (T0 * .4 + i / 3) % 1; m('sph', -1.6 + q, 1.9 + q * 1.4, -1.8, .1 + q * .1, .1 + q * .1, .1, '#dfe6ff', .8, 1 - q * .9); } }
        else at(a === 'hw' || a === 'prep' || a === 'game' ? 1.7 : 0, 0, a === 'hw' || a === 'prep' ? -.7 : .8, () => hero({ t: T0, cheer: a === 'up' && res.sc >= 85 ? 1 : 0, tired: a === 'up' && res.sc < 60 ? 1 : 0, wear: a === 'idle' ? null : {} }), { ry: a === 'hw' || a === 'prep' ? 2.4 : .4 });
        if (a === 'dinner') { m('cyl', 0, .5, 2, .9, .1, .8, '#e0a15c'); m('cyl', 0, .25, 2, .1, .5, .1, '#b5743c'); at(-.35, .72, 2, FOODM.rice, { s: .26 }); at(.3, .66, 2.1, FOODM.fish, { s: .3 }); } if (a === 'bath') { m('bowl', 0, .5, 1, 1.3, 1, 1.1, '#ffffff', 0, 1, .9); m('cyl', 0, .85, 1, 1.15, .2, .95, '#7fdcff', .2, .9, 1); for (let i = 0; i < 5; i++) { const q = (T0 * .5 + i / 5) % 1; m('sph', Math.sin(i * 3) * .7, 1 + q * 1.8, 1.1, .16, .16, .16, '#ffffff', .6, .6 * (1 - q)); } } if (a === 'game') { m('box', 1.7, 1.05, 1.7, .8, .5, .06, '#2a2f55'); m('box', 1.7, 1.05, 1.66, .72, .42, .06, '#8fe8ff', 1); } if (a === 'read' || a === 'talk') { mr('box', 0, 1, 1.45, -.5, .4, 0, .8, .06, .5, '#ff5a45'); mr('box', 0, 1.04, 1.45, -.5, .4, 0, .7, .06, .44, '#ffffff'); } if (a === 'help') m('cyl', .7, .3, 1.2, .3, .6, .3, '#3bb273');
      }
    };
  },
  /* ===== 8 water ===== */
  water(fin) {
    const len = 46, R0 = mkRun({ w: 2, len: 9999, sp: 8.5, obs: false }), b = band(); let t = 0, w = 72, s = 10, heat = 25, zone = 0, rest = 0, asked = 0, bonus = 0, end = 0, phs = [['晴れ', 3.6, 3], ['強い日ざし', 5.6, 6], ['くもり', 2.4, 1], ['上り坂', 6.4, 5], ['強い日ざし', 5.8, 7]];
    const bt = () => H.btns([{ t: '一口のむ', f: () => { if (end) return; w = Math.min(100, w + 8); s += 24; R0.sip = 1; clearTimeout(R0.q); R0.q = setTimeout(() => R0.sip = 0, 350); SND.t(380, .1, 'sine', .2, 0, 1.6); if (s > 85) { H.pop('おなかがタプタプ', .5, .4); R0.stun = 1.2; } } }, { t: '木かげで休む', dis: rest > 0, f: () => { rest = 2.6; SND.tap(); bt(); } }]);
    setTimeout(() => { bt(); H.say('少しずつ、こまめに飲もう！'); }, 0);
    return {
      R: R0, cam: () => ({ eye: [2.6, 2.6, 6.2], at: [0, 1.4, -2], fov: 48, w: 44 }), env: R0.env, info: () => ({ w, heat, s }),
      update(dt) {
        if (end || H.asking) return; t += dt; const p = phs[Math.min(4, Math.floor(t / len * 5))]; if (rest > 0) { rest -= dt; heat -= dt * 17; R0.stop = true; if (rest <= 0) { R0.stop = false; bt(); } } else { w -= dt * (p[1] + b * .5); heat += dt * p[2] * (w < 40 ? 1.5 : .85); }
        heat = clamp(heat, 0, 100); w = clamp(w, 0, 100); s = Math.max(0, s - dt * 13); if (w >= 45 && w <= 90 && heat < 75) zone += dt; R0.tired = w < 40 || heat > 72 ? 1 : 0; R0.update(dt);
        H.top({ m: p[0], bars: [[w / 100, w < 45 ? '#ff5a45' : w > 90 ? '#f0a500' : '#3bb273', '体の水分'], [heat / 100, heat > 72 ? '#ff5a45' : '#f0a500', '体の熱さ']], r: 'のこり' + Math.ceil(len - t) + '秒' });
        if (heat > 72 && Math.floor(t * 2) % 8 === 0 && Math.floor((t - dt) * 2) % 8 !== 0) H.say('体が熱い！木かげで冷やそう');
        if (t > 22 && !asked) { asked = 1; H.ask('いっしょに走る友だちが「頭がいたくて、ふらふらする」と言っている。どうする？', [['すずしい所へ行き、大人をよぶ', () => { bonus = 1; heat -= 15; return 'その通り！体を冷やし、飲めるなら水分も。返事がおかしいときは119番だよ。'; }], ['ゴールまでがんばろうと言う', () => { heat += 15; return '熱中症のサインかもしれない。すぐ止まって、すずしい所で大人をよぼう。'; }]]); }
        if (t >= len) { end = 1; H.btns([]); R0.stop = true; R0.cheer = 3; SND.win(); setTimeout(() => fin(Math.round(zone / len * 85 + bonus * 15), 'のどがかわく前から、少しずつ飲もう。たくさんあせをかいたら塩分も。暑さがきびしい日は、運動を中止することも大切。'), 1500); }
      },
      draw() { R0.draw(); if (rest > 0) at(-1.9, 0, -.6, () => PROP.palm(1.7)); if (R0.tired) for (let i = 0; i < 3; i++) { const q = (T0 * 1.4 + i / 3) % 1; m('sph', R0.x + (i - 1) * .4, 2.1 + Math.sin(q * 3) * .4 - q * .5, .3, .06, .09, .06, '#7fdcff', .5); } if (Math.floor(t / len * 5) % 3 === 1) m('sph', 9, 15, -45, 3.2, 3.2, 3.2, '#fff0a0', 1); }
    };
  },
  /* ===== 9 body voyage ===== */
  body(fin) {
    const LEG = [{ n: '口', c: '#ff9aa0', d: 'spike', q: 'おにぎりが入ってきた！胃液でとかす場所はどこ？', a: '胃', x: '肺', i: '胃は食べ物をためて、胃液とまぜ、どろどろにするよ。' }, { n: '胃', c: '#f0a060', d: 'acid', q: 'どろどろになった！栄養をきゅうしゅうする場所は？', a: '小腸', x: 'ぼうこう', i: '小腸には細かいじゅう毛があって、栄養を取りこむよ。' }, { n: '小腸', c: '#ffb08a', d: 'villi', q: '栄養が血の中へ！全身へ血を送るポンプはどこ？', a: '心臓', x: 'じん臓', i: '心臓は休まず動いて、体じゅうに血液を送るよ。' }, { n: '心臓', c: '#e2465a', d: 'beat', q: '酸素が足りない！酸素を受け取れる場所は？', a: '肺', x: '大腸', i: '肺の小さなふくろで、酸素と二酸化炭素を交かんするよ。' }, { n: '肺', c: '#ffa8c0', d: 'air', q: '酸素をつんだ！体の司令塔へ届けよう。どこ？', a: '脳', x: '胃', i: '脳は体の中でも、たくさんの酸素とエネルギーを使うよ。' }, { n: '脳', c: '#c9a0e8', d: 'spark', end: 1 }];
    let leg = 0, d = 0, x = 0, y = 0, tx = 0, ty = 0, hit = 0, got = 0, right = 0, tot = 0, inv = 0, end = 0, detour = 0, sideOK = 1, IT = []; const L = 46 - band() * 2, sp = 10.5 + band() * 1.3, cen = q => [Math.sin(q * .09) * 2.2, Math.cos(q * .07) * 1.4];
    const load = () => { d = 0; sideOK = Math.random() < .5 ? -1 : 1; IT = []; for (let q = 12; q < L - 8; q += 3.4) { const bad = Math.random() < .42; IT.push({ d: q, x: rnd(-1.5, 1.5), y: rnd(-1.4, 1.4), b: bad }); if (!bad) tot++; } H.say(`${LEG[leg].n}の中を進むよ！光るつぶを集めよう`); }; setTimeout(load, 0);
    const aim = p => { tx = clamp((p.nx - .5) * 5.2, -1.75, 1.75); ty = clamp((.55 - p.ny) * 6, -1.6, 1.6); };
    return {
      info: () => ({ d, x, y, IT, L, sideOK, leg, sp }), cam: () => ({ eye: [x * .5, y * .5 + .5, 5.4], at: [x * .55, y * .5, -6], fov: 58, w: 50 }), get env() { const c = LEG[Math.min(leg, 5)].c; return { top: c, bot: c, fog: c, fr: [14, 44], gnd: c, amb: '#ffffff', ambI: .7, sun: [.2, .6, 1], sunI: .7, glow: 0, sh: 9 }; }, down: aim, move: aim, swipe() { },
      key(k) { if (k === 'l') tx = clamp(tx - .9, -1.75, 1.75); if (k === 'r') tx = clamp(tx + .9, -1.75, 1.75); if (k === 'u') ty = clamp(ty + .8, -1.6, 1.6); if (k === 'd') ty = clamp(ty - .8, -1.6, 1.6); },
      update(dt) {
        if (end || H.asking) return; x += (tx - x) * Math.min(1, dt * 7); y += (ty - y) * Math.min(1, dt * 7); inv = Math.max(0, inv - dt); const p = d, l = LEG[leg]; d += sp * (inv > .6 ? .5 : 1) * dt; if (!l.n) return;
        for (const q of IT) if (!q.g && q.d <= d && q.d > p - .2) { const D = Math.hypot(q.x - x, q.y - y); if (D < .8) { q.g = 1; if (q.b) { if (!inv) { hit++; inv = 1.2; SND.hit(); spark([x, y, 0], '#ffffff', 10); H.pop('ごつん！', .5, .4); } } else { got++; SND.coin(); spark([x, y, 0], '#ffe14a', 7); } } }
        if (!l.end && p < L - 24 && d >= L - 24) { H.say(l.q, 4200); SND.t(700, .2); }
        H.top({ m: l.n + 'の中', bar: [(leg + d / L) / 6, '#ff5a45', '体内の旅'], r: `つぶ${got}` }); H.tags = !l.end && d > L - 24 ? [[l.a, sideOK], [l.x, -sideOK]].map(([t, s]) => ({ t, p: [s * 1.45, 1.75, d - L] })) : null;
        if (d >= L) { if (l.end) { end = 1; H.tags = null; SND.win(); return setTimeout(() => fin(clamp(Math.round(right * 13 + got / tot * 40 - hit * 3), 5, 100), `口 → 胃 → 小腸 → 心臓 → 肺 → 脳。栄養と酸素が、体じゅうへ運ばれる道だよ。正しい入り口を選べたのは${right}／5回。`), 700); } const ok = Math.sign(x || .01) === sideOK; H.tags = null; if (ok) { right++; SND.good(); H.pop('正しい道！', .5, .35, 1); } else { SND.bad(); H.pop(`${l.x}に寄り道。${l.a}へもどろう`, .5, .35); } leg++; load(); H.say(l.i, 3600); }
      },
      draw() {
        const l = LEG[Math.min(leg, 5)], c0 = cen(d), pulse = l.d === 'beat' ? 1 + Math.pow(Math.max(0, Math.sin(T0 * 6)), 4) * .07 : 1 + Math.sin(T0 * 2) * .015, st = 1.25; for (let i = -3; i < 34; i++) { const q = Math.floor(d / st) * st + i * st, z = d - q, c = cen(q), k = Math.round(q / st); mr('tor', c[0] - c0[0], c[1] - c0[1], z, 0, 0, k, 3.5 * pulse, 3.5 * pulse, 3.6, k % 2 ? l.c : shade(l.c)); if (k % 2 === 0 && z < 2) { const a = hash(k) * TAU, X = c[0] - c0[0] + Math.cos(a) * 2.5, Y = c[1] - c0[1] + Math.sin(a) * 2.5; if (l.d === 'villi') for (let j = 0; j < 5; j++) mr('cap', c[0] - c0[0] + Math.cos(a + j * 1.25) * 2.5, c[1] - c0[1] + Math.sin(a + j * 1.25) * 2.5, z, 0, 0, a + j * 1.25 + Math.PI / 2, .35, .5, .35, '#ffd3b8'); else if (l.d === 'acid') m('sph', X * .8, Y * .8 + Math.sin(T0 * 3 + k) * .2, z, .25, .25, .25, '#e9ff8a', .5, .7); else if (l.d === 'air') for (let j = 0; j < 3; j++) m('sph', X + j * .3, Y, z + j * .3, .5, .5, .5, '#ffd6e2'); else if (l.d === 'spark') { m('sph', X, Y, z, .4, .4, .4, '#ffffff', Math.sin(T0 * 6 + k) > .4 ? 1 : .2); mr('cap', X * .85, Y * .85, z, 0, 0, a, .1, .6, .1, '#e6d0ff', .3); } else if (l.d === 'spike') m('box', X, Y, z, .7, .8, .5, '#ffffff', 0, 1, 1); else at(X * .8, Y * .8, z, FOE.red, { rx: T0 + k, s: .7 }); } }
        for (const q of IT) { const z = d - q.d; if (q.g || z > 3 || z < -34) continue; q.b ? at(q.x, q.y, z, () => { m('sph', 0, 0, 0, .5, .45, .5, '#8a5a6a'); eyes(.05, .4, .17, .09, .4); }) : m('sph', q.x, q.y, z, .24, .24, .24, leg === 4 ? '#8fe8ff' : '#ffe14a', .9); }
        if (!l.end && d > L - 34) for (const s of [-1, 1]) { mr('tor', s * 1.45, 0, d - L, 0, 0, 0, 1.15, 1.15, .7, s > 0 ? '#2f9be8' : '#ffc02e', .4); m('cyl', 0, 0, d - L, .12, 5, .12, '#ffffff', .3); } if (l.end && d > L - 34) at(0, 0, d - L, () => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) m('sph', s * (.5 + (i % 2) * .4), (i >> 1) * .55 - .5, (i % 3) * .3, .62, .55, .6, i % 2 ? '#ffb3d1' : '#ff9cc2', .2); });
        if (inv > 0 && Math.floor(inv * 12) % 2) return; at(x, y, 0, () => { mr('cap', 0, 0, 0, Math.PI / 2, 0, 0, 1, .62, .85, '#ffc02e', 0, 1, .9); m('sph', 0, .3, -.1, .42, .36, .5, '#bfeeff', .2, .55, 1); at(0, -.02, -.05, () => head(S.look, T0, { slp: 0, tired: 0, W: {} }), { s: .5, ry: Math.PI }); for (const s of [-1, 1]) m('box', s * .55, -.05, .4, .4, .08, .45, '#ff5a45'); mr('cyl', 0, 0, 1.08, Math.PI / 2, 0, 0, .1, .2, .1, '#34477a'); mr('box', 0, 0, 1.15, 0, 0, T0 * 18, .75, .14, .05, '#ff5a45'); }, { rz: (tx - x) * -.3, rx: (ty - y) * .2 });
      }
    };
  },
  /* ===== 10 focus ===== */
  focus(fin) {
    let ph = 0, t = 0, rd = 0, seq = [], si = 0, show = 0, lit = -1, lt = 0, wait = 1.2, sc = [0, 0, 0], tg = [], ng = 0, gt = 0, bad = 0, q = null, qn = 0, okN = 0, judT = 0; const b = band(), N = b ? 6 : 4, PC = ['#ff5a45', '#2f9be8', '#ffc02e', '#3bb273', '#f27fb2', '#7d5bd0'], pad = i => N === 4 ? [(i % 2) * 2.4 - 1.2, 0, Math.floor(i / 2) * 2.4 - 1.6] : [(i % 3) * 2 - 2, 0, Math.floor(i / 3) * 2.3 - 1.5];
    const newSeq = () => { seq = Array.from({ length: 3 + rd + (b > 1 ? 1 : 0) }, () => Math.floor(rnd(N))); show = 0; si = -1; wait = .9; H.top({ m: `記憶 ${rd + 1}／3` }); H.say('光る順番を覚えよう'); }, newQ = () => { const kind = Math.floor(rnd(b ? 3 : 2)); let A = Math.floor(rnd(2, 6 + b)), B; do B = Math.floor(rnd(2, 6 + b)); while (B === A); const sA = rnd() < .5; q = { k: kind, n: [A, B], s: sA ? [.62, .36] : [.36, .62], t: ['数が多いほうは？', '大きいほうは？', '数が少ないほうは？'][kind] }; q.a = kind === 0 ? (A > B ? 0 : 1) : kind === 1 ? (sA ? 0 : 1) : (A < B ? 0 : 1); judT = 0; H.say(q.t, 9000); H.top({ m: `判断 ${qn + 1}／8`, r: q.t }); };
    const next = () => { ph++; wait = 1.5; if (ph === 1) { SND.good(); t = 0; H.say('星だけをすばやくタップ！ウイルスはさわらない'); } else if (ph === 2) { SND.good(); H.say('ルールをよく見て、左か右をタップ！'); setTimeout(newQ, 1400); } else fin(Math.round((sc[0] + sc[1] + sc[2]) / 3), `記憶${sc[0]}点、反射${sc[1]}点、判断${sc[2]}点。つかれたら休むと、集中力ももどりやすいよ。`); };
    setTimeout(newSeq, 0);
    return {
      cam: () => ph === 0 ? { eye: [0, 7.6, 6.6], at: [0, 0, -.3], fov: 40, w: 38 } : ph === 1 ? { eye: [0, 8.4, 7.2], at: [0, 0, 0], fov: 40, w: 40 } : { eye: [0, 3, 9], at: [0, 1, 0], fov: 40, w: 44 }, env: { top: '#2f9be8', bot: '#c9ecff', fog: '#c9ecff', gnd: '#ffd9b0', fr: [40, 90], sh: 8, hz: .3 },
      tap(p) {
        if (ph === 0 && si >= 0 && wait <= 0) { let bi = -1, bd = 1.05; for (let i = 0; i < N; i++) { const d = rayDist(p.ray, V.add(pad(i), [0, .3, 0])); if (d < bd) { bd = d; bi = i; } } if (bi < 0) return; lit = bi; lt = .25; SND.t(392 * Math.pow(2, bi * 2 / 12), .2); if (bi === seq[si]) { si++; if (si >= seq.length) { sc[0] += [30, 33, 37][rd]; SND.good(); H.pop('せいかい！', .5, .3, 1); rd++; si = -1; show = -1; wait = 1.1; } } else { SND.bad(); H.pop('おしい！', .5, .3); sc[0] += Math.round(si / seq.length * 25); rd++; si = -1; show = -1; wait = 1.1; } }
        if (ph === 1) { let bi = -1, bd = .95; tg.forEach((g, i) => { const d = rayDist(p.ray, [g.x, .7, g.z]); if (d < bd && !g.g) { bd = d; bi = i; } }); if (bi >= 0) { const g = tg[bi]; g.g = 1; if (g.b) { bad++; SND.bad(); H.pop('それはウイルス！', p.nx, p.ny); } else { gt++; SND.coin(); spark([g.x, .8, g.z], '#ffe14a', 10); } } }
        if (ph === 2 && q && !q.d) { const s = p.nx < .5 ? 0 : 1; q.d = 1; qn++; if (s === q.a) { okN++; SND.good(); H.pop('せいかい！', p.nx, .35, 1); sc[2] += judT < 2.5 ? 12.5 : 9; } else { SND.bad(); H.pop('ルールを見てみよう', .5, .35); } setTimeout(() => { if (qn >= 8) { sc[2] = Math.round(sc[2]); q = null; next(); } else newQ(); }, 650); }
      },
      swipe(s) { if (ph === 2 && (s === 'l' || s === 'r')) this.tap({ nx: s === 'l' ? .2 : .8, ny: .5 }); },
      update(dt) {
        t += dt; lt -= dt; if (lt <= 0) lit = -1; judT += dt; if (wait > 0) { wait -= dt; if (wait > 0) return; if (ph === 0 && show === -1) { if (rd < 3) newSeq(); else next(); return; } }
        if (ph === 0 && si < 0 && show >= 0) { if (lt < -.18) { if (show < seq.length) { lit = seq[show++]; lt = .55 - b * .08; SND.t(392 * Math.pow(2, lit * 2 / 12), .3); } else { si = 0; H.say('同じ順番でタップ！'); } } }
        if (ph === 1) { for (const g of tg) g.t += dt; tg = tg.filter(g => g.t < g.l && !(g.g && g.t > g.l)); if (ng < 24 && Math.random() < dt * (1.7 + b * .4) && tg.filter(g => !g.g).length < 3) { const s = Math.floor(rnd(9)), X = (s % 3) * 2 - 2, Z = Math.floor(s / 3) * 2 - 2; if (!tg.some(g => g.x === X && g.z === Z)) { const bd = Math.random() < .3; tg.push({ x: X, z: Z, t: 0, l: 1.5 - b * .2, b: bd }); ng++; if (!bd) this.nb = (this.nb || 0) + 1; } } H.top({ m: '反射', r: `${gt}こ`, bar: [ng / 24, '#ffc02e', '進みぐあい'] }); if (ng >= 24 && !tg.length) { sc[1] = clamp(Math.round(gt / this.nb * 100 - bad * 8), 0, 100); next(); } }
      },
      draw() {
        m('cube', 0, -.6, 0, 40, .6, 40, '#ffe2a6'); if (ph === 0) { m('box', 0, -.3, -.4, 7, .4, 6, '#ffffff'); for (let i = 0; i < N; i++) { const p = pad(i), on = lit === i; m('cyl', p[0], -.02, p[2], .95, .2, .95, '#dfe5f0'); m('dome', p[0], on ? .0 : .06, p[2], .84, on ? .42 : .55, .84, PC[i], on ? 1 : .05, 1, .9); if (on) m('sph', ...p, 1.5, .9, 1.5, PC[i], 1, .25); } at(0, -.2, -4.6, () => hero({ t: T0 }), { s: 1.3 }); }
        else if (ph === 1) { m('box', 0, -.3, 0, 7, .4, 7, '#7fcb72'); for (let i = 0; i < 9; i++) m('cyl', (i % 3) * 2 - 2, -.06, Math.floor(i / 3) * 2 - 2, .75, .1, .75, '#8a5a38'); for (const g of tg) { if (g.g) continue; const u = Math.sin(Math.min(1, g.t / g.l) * Math.PI), h = Math.min(1, u * 2.2); at(g.x, h * 1.0 - .4, g.z, () => g.b ? FOE.virus('#9b5de5', T0) : PROP.star(), { s: g.b ? 1.05 * h : 1.15 * h + .01, rx: -.5 }); } }
        else { m('box', -2.1, -.2, 0, 3.6, .3, 3, '#ffffff'); m('box', 2.1, -.2, 0, 3.6, .3, 3, '#ffffff'); if (q) for (const s of [0, 1]) for (let i = 0; i < q.n[s]; i++) { const r = Math.floor(i / 3), c = i % 3, z = q.s[s]; at(-2.1 + s * 4.2 + (c - 1) * 1.05, z * .72 + r * 1.12, 0, FOODM.apple, { s: z * .86 }); } }
      }
    };
  }
};

