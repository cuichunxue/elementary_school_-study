// 効果音とオリジナルBGM（その場で合成）
const A = (() => {
  let c, out, bus, on = true, music = true, song = null, step = 0, at = 0, timer, rate = 1;
  const f = n => 440*2**((n-69)/12);
  function start() { if (c) { if (c.state === 'suspended') c.resume().catch(() => {}); return; } try { c = new (window.AudioContext||window.webkitAudioContext)(); out = c.createDynamicsCompressor(); out.connect(c.destination); bus = c.createGain(); bus.gain.value = .3; bus.connect(out); try { const n = c.sampleRate*1.1|0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); for (let i = 0; i < n; i++) d[i] = (Math.random()*2-1)*(1-i/n)**3; } const v = c.createConvolver(), g = c.createGain(); v.buffer = b; g.gain.value = .22; out.connect(v); v.connect(g).connect(c.destination); } catch (e) {} timer = setInterval(tick, 60); at = c.currentTime+.1; } catch (e) { c = null; } }
  function note(fr, t, d, type, v, to, dst) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t+d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t+.008); g.gain.exponentialRampToValueAtTime(.0001, t+d); o.connect(g).connect(dst||out); o.start(t); o.stop(t+d+.03); }
  let nb; function noise(t, d, v, fq, dst) { if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random()*2-1; } const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = fq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t+d); s.connect(b).connect(g).connect(dst||out); s.start(t, Math.random()*.5, d+.02); }
  // 和音の根音・旋律（8分音符、0は休み）
  const SONGS = {
    home: { bpm: 112, ch: [60,57,65,67], mel: '4 0 7 0 9 7 4 0 0 2 4 0 0 0 -3 0 5 0 9 0 12 9 5 0 7 0 11 7 14 0 0 0', base: 60 },
    battle: { bpm: 152, ch: [57,53,60,55], mel: '9 0 9 12 0 11 9 0 5 0 5 9 0 7 5 0 7 0 7 12 0 16 12 0 11 0 7 11 14 0 11 0', base: 60, dr: 1 },
    boss: { bpm: 164, ch: [50,50,46,45], mel: '2 0 2 5 0 2 8 7 2 0 2 5 0 9 8 5 10 0 9 8 0 5 2 0 9 0 13 9 0 16 13 0', base: 62, dr: 2 },
    end: { bpm: 120, ch: [60,65,67,60], mel: '4 7 12 0 16 0 14 12 9 0 12 9 5 0 9 12 14 0 11 7 14 0 17 16 12 0 7 4 12 0 0 0', base: 60, dr: 1 },
    race: { bpm: 168, ch: [62,58,60,57], mel: '2 5 9 0 14 0 9 0 2 5 10 0 14 0 10 0 0 4 7 0 12 0 7 0 1 4 9 0 13 0 16 0', base: 60, dr: 1 },
    ninja: { bpm: 126, ch: [57,57,53,52], mel: '9 0 11 12 0 16 0 17 16 0 12 11 9 0 0 0 5 0 9 11 0 12 0 9 4 0 5 4 11 0 0 0', base: 60, dr: 1 },
    cave: { bpm: 96, ch: [57,60,53,52], mel: '9 0 0 16 0 0 12 0 7 0 0 14 0 0 12 0 5 0 0 12 0 0 9 0 8 0 0 11 0 0 16 0', base: 60 },
    zen: { bpm: 72, ch: [60,60,57,57], mel: '12 0 0 0 7 0 0 0 14 0 0 0 0 0 0 0 9 0 0 0 16 0 0 0 0 0 0 0 0 0 0 0', base: 60 }
  };
  for (const k in SONGS) SONGS[k].m = SONGS[k].mel.split(' ').map(Number);
  function tick() { if (!c || c.state !== 'running') return; if (!song || !music || document.hidden) { at = c.currentTime+.1; return; } const s = SONGS[song], d = 30/s.bpm/rate; if (at < c.currentTime-.3) at = c.currentTime+.05;
    while (at < c.currentTime+.18) { const i = step%32, b = Math.floor(i/8), r = s.ch[b], m = s.m[i]; if (m) note(f(s.base+m), at, d*1.7, 'square', .1, 0, bus); if (i%2 === 0) note(f(r-12-(i%8 === 4 ? 5 : 0)), at, d*1.5, 'triangle', .34, 0, bus); if (i%4 === 2) for (const q of [0,7]) note(f(r+q), at, d*1.2, 'sine', .1, 0, bus); if (s.dr) { if (i%4 === 0) note(130, at, .13, 'sine', .55, 45, bus); if (i%4 === 2) noise(at, .09, .28, 1900, bus); noise(at, .03, .1, 8000, bus); if (s.dr > 1) note(f(r-24+(i%2 ? 12 : 0)), at, d*.9, 'sawtooth', .16, 0, bus); } step++; at += d; } }
  const seq = (a, d, type, v) => a.forEach((n, i) => note(f(n), c.currentTime+i*d, d*1.8, type, v));
  const FX = {
    key: () => note(880, c.currentTime, .05, 'sine', .12), del: () => note(420, c.currentTime, .06, 'sine', .12),
    ok: k => seq([72+k, 79+k], .06, 'triangle', .3), no: () => { note(230, c.currentTime, .28, 'triangle', .3, 130); },
    hit: () => { noise(c.currentTime, .16, .6, 900); note(190, c.currentTime, .16, 'square', .16, 60); }, big: () => { noise(c.currentTime, .6, .8, 420); note(120, c.currentTime, .5, 'sawtooth', .3, 36); seq([72,76,79,84], .05, 'square', .1); },
    roar: () => { note(95, c.currentTime, 1, 'sawtooth', .34, 42); note(142, c.currentTime+.05, .9, 'square', .12, 50); noise(c.currentTime, 1, .7, 260); }, coin: () => seq([88,93], .05, 'sine', .1),
    hurt: () => { note(300, c.currentTime, .25, 'sawtooth', .16, 90); }, jump: () => note(320, c.currentTime, .2, 'square', .09, 760), nitro: () => { noise(c.currentTime, .9, .5, 700); note(110, c.currentTime, .8, 'sawtooth', .16, 520); },
    open: () => seq([60,64,67,72,76,79,84], .07, 'triangle', .22), win: () => seq([67,72,76,79,76,79,84], .11, 'square', .13), up: () => seq([72,76,79,84,88,91], .08, 'triangle', .24), lose: () => seq([67,65,64,60], .2, 'triangle', .2), flash: () => note(1200, c.currentTime, .06, 'sine', .16), go: () => note(988, c.currentTime, .45, 'square', .12), cd: () => note(494, c.currentTime, .14, 'square', .1), item: () => seq([76,83], .06, 'sine', .22)
  };
  return { fast: v => { rate = v; }, start, play: (n, k = 0) => { if (on && c && c.state === 'running') try { FX[n](k); } catch (e) {} }, song: n => { if (n !== song) { song = n; step = 0; } }, set: (s, m) => { on = s; music = m; },
    say: t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = 1.25; speechSynthesis.speak(u); return true; } catch (e) { return false; } } };
})();
