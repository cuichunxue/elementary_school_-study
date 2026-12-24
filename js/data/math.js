// 学年別の計算問題。小数は整数で計算してから文字にし、誤差を出さない。
export const rnd = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1));
export const shuffle = (arr, r = Math.random) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export const frac = (n, d) => { const g = gcd(n, d); return d === g ? `${n / g}` : `${n / g}/${d / g}`; };
const dec = (n, p) => String(+(n / 10 ** p).toFixed(p));

const gens = {
  1: [() => { const a = rnd(1, 9), b = rnd(1, 9); return num(`${a} + ${b}`, a + b); },
      () => { const b = rnd(1, 9), a = b + rnd(0, 9); return num(`${a} − ${b}`, a - b); }],
  2: [() => { const a = rnd(2, 9), b = rnd(1, 9); return num(`${a} × ${b}`, a * b, a); },
      () => { const a = rnd(11, 60), b = rnd(5, 39); return num(`${a} + ${b}`, a + b, 10); },
      () => { const b = rnd(5, 39), a = b + rnd(5, 50); return num(`${a} − ${b}`, a - b, 10); }],
  3: [() => { const a = rnd(2, 9), b = rnd(2, 9); return num(`${a * b} ÷ ${a}`, b); },
      () => { const a = rnd(12, 49), b = rnd(2, 9); return num(`${a} × ${b}`, a * b, 10); },
      () => { const a = rnd(100, 499), b = rnd(100, 399); return num(`${a} + ${b}`, a + b, 10); }],
  4: [() => { const a = rnd(3, 9) * 10, b = rnd(11, 39); return num(`${a} × ${b}`, a * b, 10); },
      () => { const a = rnd(12, 25), b = rnd(3, 9); return num(`${a * b} ÷ ${a}`, b); },
      () => { const a = rnd(11, 59), b = rnd(11, 39); return deci(`${dec(a, 1)} + ${dec(b, 1)}`, a + b, 1); },
      () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(5, 30); return num(`${c} + ${a} × ${b}`, c + a * b, a); }],
  5: [() => { const a = rnd(2, 9), b = rnd(11, 49); return deci(`${dec(b, 1)} × ${a}`, a * b, 1); },
      () => { const p = rnd(1, 9) * 10, n = rnd(2, 12) * 10; return num(`${n}の ${p}%`, n * p / 100); },
      () => { const d = rnd(3, 6), e = d + 1, f = d * e; return fr(`1/${d} + 1/${e}`, d + e, f); },
      () => { const a = rnd(2, 9), b = rnd(2, 9); return num(`${dec(a * b, 1)} ÷ 0.${a}`, b); }],
  6: [() => { const b = rnd(3, 7), a = rnd(1, b - 1), d = rnd(3, 7), c = rnd(1, d - 1); return fr(`${a}/${b} × ${c}/${d}`, a * c, b * d); },
      () => { const b = rnd(3, 7), a = rnd(1, b - 1), d = rnd(3, 7), c = rnd(1, d - 1); return fr(`${a}/${b} ÷ ${c}/${d}`, a * d, b * c); },
      () => { const a = rnd(2, 7), b = rnd(2, 7) + 7, k = rnd(2, 6); return num(`${a}:${b} = ${a * k}:□`, b * k, k); },
      () => { const x = rnd(2, 12), a = rnd(2, 9), b = rnd(1, 20); return num(`${a} × x + ${b} = ${a * x + b}　x は？`, x); }],
};
function finish(q, a, cands) {
  const set = [...new Set(cands)].filter(c => c !== a);
  return { subject: '算数', q, a, choices: shuffle([a, ...shuffle(set).slice(0, 3)]) };
}
function num(q, n, step = 2) {
  return finish(q, `${n}`, [n + 1, n - 1, n + step, n - step, n + 2, n + 3, n + 4].filter(x => x >= 0).map(String));
}
function deci(q, n, p) { return finish(q, dec(n, p), [n + 1, n - 1, n + 10, n - 10, n * 10].filter(x => x > 0).map(x => dec(x, p))); }
function fr(q, n, d) { return finish(q, frac(n, d), [frac(n + 1, d), frac(n, d + 1), frac(d, n), frac(n + 2, d), frac(n, d + 2)]); }

export function mathQuestion(grade) { const g = gens[grade]; return g[rnd(0, g.length - 1)](); }

// ろうそくゲーム用: 答えが n になる式を作る
export function expressionFor(n, grade) {
  const out = [];
  const plus = () => { const a = rnd(1, n - 1); return `${a}+${n - a}`; };
  const minus = max => { const b = rnd(1, max); return `${n + b}−${b}`; };
  if (grade <= 2 && n > 1) out.push(plus());
  if (grade === 1) out.push(minus(6));
  if (grade >= 2 && grade <= 4) for (let a = 2; a <= 9; a++) if (n % a === 0 && n / a <= 9 && n / a > 1) out.push(`${a}×${n / a}`);
  if (grade === 3 || grade === 4) { const a = rnd(2, 9); out.push(`${n * a}÷${a}`); }
  if (grade === 4) { const a = rnd(2, 5), b = rnd(2, 4); if (n > a * b) out.push(`${n - a * b}+${a}×${b}`); }
  if (grade === 5) { out.push(`${n * 2}×0.5`, `${dec(n * 2, 1)}÷0.2`, `${n * 10}の10%`, `${n * 4}の25%`, `${dec(n, 1)}×10`); }
  if (grade === 6) {
    out.push(`${n * 2}×1/2`, `${n * 3}×1/3`, `${n * 4}×1/4`);
    if (n % 2 === 0) out.push(`${n / 2}÷1/2`, `${n / 2 * 3}×2/3`);
    if (n % 3 === 0) out.push(`${n / 3}÷1/3`, `${n / 3 * 4}×3/4`);
  }
  return out[rnd(0, out.length - 1)];
}
const RANGE = { 1: [4, 15], 2: [6, 36], 3: [4, 24], 4: [6, 36], 5: [2, 20], 6: [2, 20] };
export function cake(grade, size = 8) {
  const [lo, hi] = RANGE[grade], target = rnd(lo, hi), want = rnd(2, 4), seen = new Set(), list = [];
  let guard = 0;
  while (list.length < size && guard++ < 500) {
    const ok = list.length < want && guard < 60; // 式の種類が少ない数は、見つかった分だけで正解にする
    let n = target;
    if (!ok) { n = target + rnd(1, 4) * (Math.random() < .5 ? -1 : 1); if (n < 2) continue; }
    const text = expressionFor(n, grade);
    if (seen.has(text)) continue;
    seen.add(text); list.push({ text, value: n });
  }
  return { target, candles: shuffle(list) };
}
