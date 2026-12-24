import { rnd, shuffle } from './math.js';
export const fmt = m => { m = ((m % 720) + 720) % 720; const h = Math.floor(m / 60) || 12, k = m % 60; return k ? `${h}じ ${k}ふん` : `${h}じ`; };
export function clockQuestion(grade) {
  let ans, q;
  if (grade === 1) { ans = rnd(1, 12) * 60 + rnd(0, 1) * 30; q = `${fmt(ans)}に してね`; }
  else if (grade === 2) { ans = rnd(1, 12) * 60 + rnd(0, 59); q = `${fmt(ans)}に してね`; }
  else {
    const now = rnd(1, 12) * 60 + rnd(0, 11) * 5, d = grade === 3 ? rnd(2, 10) * 5 : rnd(4, 23) * 5;
    const back = Math.random() < .5, span = d >= 60 ? `${Math.floor(d / 60)}じかん${d % 60 ? ` ${d % 60}ふん` : ''}` : `${d}ふん`;
    ans = now + (back ? -d : d); q = `${fmt(now)}の ${span}${back ? 'まえ' : 'あと'}は？`;
  }
  ans = ((ans % 720) + 720) % 720;
  const a = fmt(ans);
  // にがてノートでは「長いはり・短いはり」の説明で答えられる形にする
  const rq = grade <= 2 ? `みじかいはりが ${Math.floor(ans / 60) || 12}${ans % 60 ? 'を すぎたところ' : ''}、ながいはりが ${ans % 60 ? `${ans % 60}ふん` : '12'}の ところ。なんじ？` : q;
  return { subject: '算数', prompt: q, ans, q: rq, a, choices: shuffle([a, fmt(ans + 60), fmt(ans + 5), fmt(ans - 60)]) };
}
