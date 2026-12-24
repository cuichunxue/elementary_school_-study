import test from 'node:test';
import assert from 'node:assert/strict';
import { mathQuestion, cake } from '../js/data/math.js';
import { KANJI } from '../js/data/kanji.js';
import { QUIZ } from '../js/data/quiz.js';
import { WORDS } from '../js/data/words.js';
import { clockQuestion } from '../js/data/clock.js';

const val = s => { const [n, d = 1] = String(s).split('/').map(Number); return n / d; };
// 出題側とは別に、表示された式そのものを計算して答えを確かめる
function evaluate(q) {
  let m;
  if ((m = q.match(/^([\d.]+)の ?(\d+)%$/))) return m[1] * m[2] / 100;
  if ((m = q.match(/^(\d+):(\d+) = (\d+):□$/))) return m[2] * m[3] / m[1];
  if ((m = q.match(/^(\d+) × x \+ (\d+) = (\d+)/))) return (m[3] - m[2]) / m[1];
  const js = q.replace(/(\d+)\/(\d+)/g, '($1/$2)').replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-');
  assert.match(js, /^[\d.+\-*/() ]+$/); return Function(`return ${js}`)();
}
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);
const valid = (it, n) => { assert.equal(it.choices.length, n, it.q); assert.equal(new Set(it.choices).size, n, it.q); assert.ok(it.choices.includes(it.a), it.q); };

for (let g = 1; g <= 6; g++) test(`${g}年生の問題`, () => {
  for (let i = 0; i < 3000; i++) {
    const it = mathQuestion(g); valid(it, 4); near(evaluate(it.q), val(it.a), it.q);
    assert.equal(new Set(it.choices.map(c => val(c).toFixed(9))).size, 4, `同じ値の選択肢: ${it.q} ${it.choices}`);
    const c = cake(g); assert.equal(c.candles.length, 8, `target ${c.target}`);
    assert.ok(c.candles.filter(x => x.value === c.target).length >= 2);
    c.candles.forEach(x => near(evaluate(x.text), x.value, x.text));
    valid(clockQuestion(g), 4);
  }
  assert.equal(KANJI[g].length, 18);
  assert.equal(new Set(KANJI[g].map(k => k.read)).size, 18);
  KANJI[g].forEach(k => { assert.match(k.read, /^[ぁ-ん]+$/); assert.ok(k.read.endsWith(k.word.slice(1))); });
  assert.ok(QUIZ[g].length >= 8); QUIZ[g].forEach(q => { valid(q, 4); assert.ok(q.ex); });
  WORDS[g].forEach(w => { assert.match(w.en, /^[a-z]+$/); assert.ok(w.emoji && w.ja); });
});
