import { h, timers } from '../ui.js';
import { play } from '../audio.js';
import { mathQuestion } from '../data/math.js';
import { starsFor } from '../store.js';

const TIME = 60, H = 520, INK = '#2b1d14';
export default {
  id: 'catch', title: 'たまごキャッチ', subject: '算数', icon: '🥚', color: '#ffc928',
  lead: 'こたえの たまごを うけとめろ！',
  how: ['かごを うごかして、こたえの かいてある たまごの 下へ。', 'パソコンは ← → キー。↓ で はやく おとせるよ。', 'つづけて せいかいすると てんすうアップ！'],
  mount(root, ctx) {
    const tm = timers();
    const time = h('b'), score = h('b', {}, '0'), combo = h('b', {}, '0'), q = h('div', { class: 'question', 'aria-live': 'polite' });
    const cv = h('canvas', { class: 'field', tabindex: 0, 'aria-label': 'かごを左右に うごかす ゲーム画面' });
    const drop = h('button', { class: 'btn', type: 'button', onclick: () => { fast = true; } }, '↓ はやく おとす');
    root.append(h('div', { class: 'hud' }, h('span', {}, 'のこり', time), h('span', {}, 'スコア', score), h('span', {}, 'れんぞく', combo)), q, cv, drop);
    const g = cv.getContext('2d');
    let W = 400, lanes = 3, item, y = 0, basket = 1, bx = 200, left = TIME, pts = 0, run = 0, ok = 0, total = 0;
    let gold = false, fast = false, hold = 0, message = null, last = 0, raf, over = false;
    const fall = 4.2 + ctx.grade * .3;

    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      W = H * r.width / r.height; cv.width = r.width * d; cv.height = r.height * d;
      g.setTransform(cv.height / H, 0, 0, cv.height / H, 0, 0);
    }
    const laneX = i => W * (i + .5) / lanes;
    function next(keep) {
      if (!keep) { item = mathQuestion(ctx.grade); gold = total > 0 && total % 5 === 4; }
      lanes = item.choices.length; basket = Math.min(basket, lanes - 1);
      y = 0; fast = false; message = null;
      q.textContent = item.q + (gold ? '　★ゴールド' : '');
    }
    function land() {
      const pick = item.choices[basket], good = pick === item.a;
      total++; ctx.answer(good, item);
      if (good) {
        ok++; run++; const got = 100 * (gold ? 3 : 1) * Math.min(1 + Math.floor(run / 3), 5); pts += got;
        message = { good, text: `+${got}` }; play('ok', run);
      } else { run = 0; message = { good, text: `こたえは ${item.a}` }; play('ng'); }
      score.textContent = pts; combo.textContent = run; hold = good ? .6 : 1.7;
    }
    function egg(x, yy, text, color) {
      const s = Math.min(W / lanes * .42, 40);
      g.beginPath(); g.moveTo(x, yy - s * 1.2);
      g.bezierCurveTo(x + s * .8, yy - s * 1.2, x + s * 1.05, yy + s * .9, x, yy + s * .95);
      g.bezierCurveTo(x - s * 1.05, yy + s * .9, x - s * .8, yy - s * 1.2, x, yy - s * 1.2);
      g.fillStyle = color; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      let f = 26; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
      do { g.font = `800 ${f--}px "M PLUS Rounded 1c", sans-serif`; } while (g.measureText(text).width > s * 1.5 && f > 11);
      g.fillText(text, x, yy + s * .08);
    }
    function draw() {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#bfe6f2'; g.fillRect(0, 0, W, 110);
      g.fillStyle = '#7cc24a'; g.fillRect(0, 110, W, H);
      g.fillStyle = '#6db23d'; for (let i = 0; i < lanes; i += 2) g.fillRect(W * i / lanes, 110, W / lanes, H);
      g.fillStyle = '#b3342b'; g.fillRect(0, 88, W, 22); g.fillStyle = INK; g.fillRect(0, 108, W, 4);
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '46px serif'; g.fillStyle = INK;
      for (let i = 0; i < lanes; i++) g.fillText('🐔', laneX(i), 88);
      const ey = 145 + y * (H - 215);
      if (!message) item.choices.forEach((c, i) => egg(laneX(i), ey, c, gold ? '#ffc928' : '#fffdf7'));
      const bw = Math.min(W / lanes * .8, 104), by = H - 62;
      if (message) egg(laneX(basket), by - 8, item.choices[basket], message.good ? '#ffc928' : '#d9d2c4');
      g.beginPath(); g.moveTo(bx - bw / 2, by); g.lineTo(bx + bw / 2, by); g.lineTo(bx + bw * .36, by + 44); g.lineTo(bx - bw * .36, by + 44); g.closePath();
      g.fillStyle = '#c98a45'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(bx - bw * .44, by + 15); g.lineTo(bx + bw * .44, by + 15); g.moveTo(bx - bw * .4, by + 30); g.lineTo(bx + bw * .4, by + 30); g.stroke();
      if (message) {
        g.font = '38px "Dela Gothic One", sans-serif'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#fffdf7'; g.textBaseline = 'middle';
        g.strokeText(message.text, W / 2, 270); g.fillStyle = message.good ? '#b3342b' : INK; g.fillText(message.text, W / 2, 270);
      }
    }
    function frame(t) {
      const dt = Math.min((t - last) / 1000 || 0, .1); last = t;
      bx += (laneX(basket) - bx) * Math.min(1, dt * 16);
      if (message) { hold -= dt; if (hold <= 0) { if (left <= 0) return end(); next(!message.good); } } // まちがえた問題は もう一度
      else { left -= dt; y += dt / (fast ? .45 : fall); if (y >= 1) land(); else if (left <= 0) return end(); }
      time.textContent = Math.max(0, Math.ceil(left));
      draw(); raf = requestAnimationFrame(frame);
    }
    function end() { if (over) return; over = true; ctx.finish({ score: pts, correct: ok, total, stars: starsFor(ok, total, 10) }); }
    const point = e => { if (message) return; const r = cv.getBoundingClientRect(); basket = Math.max(0, Math.min(lanes - 1, Math.floor((e.clientX - r.left) / r.width * lanes))); };
    const key = e => {
      if (message) return;
      if (e.key === 'ArrowLeft') basket = Math.max(0, basket - 1);
      else if (e.key === 'ArrowRight') basket = Math.min(lanes - 1, basket + 1);
      else if (e.key === 'ArrowDown') fast = true; else return;
      e.preventDefault();
    };
    cv.addEventListener('pointerdown', point); cv.addEventListener('pointermove', point); addEventListener('keydown', key); addEventListener('resize', size);
    size(); next(); bx = laneX(basket); raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); tm.stop(); removeEventListener('keydown', key); removeEventListener('resize', size); };
  },
};
