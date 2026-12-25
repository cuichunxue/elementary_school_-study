// 問題づくり・採点・実力の自動調整・苦手の再出題
const MathKing = (() => {
  const R = (a, b) => a + Math.floor(Math.random()*(b-a+1)), pick = a => a[R(0, a.length-1)];
  const gcd = (a, b) => b ? gcd(b, a%b) : Math.abs(a);
  const red = (n, d) => { const g = gcd(n, d) || 1; return [n/g, d/g]; };
  const dec = (n, s) => String(+(n/s).toFixed(4));               // 整数 n を s で割った小数の文字
  const fr = (n, d) => d === 1 ? String(n) : `{${n}/${d}}`;
  const P = (q, a, tip, x = {}) => ({ q, a, tip, f: 'int', ...x });
  // 小数の答え：n/s
  const D = (q, n, s, tip) => { const a = red(n, s); return P(q, a, tip, { f: a[1] === 1 ? 'int' : 'dec' }); };
  const F = (q, n, d, tip) => { const a = red(n, d); return P(q, a, tip, { f: a[1] === 1 ? 'int' : 'frac' }); };
  const hole = (d, full, holes) => Math.random() < .12 + d*.18 ? pick(holes) : full;  // 逆算（□を求める）

  const S = {
    add1: { g: 1, n: 'たし算', par: 5, gen(d) { let a = R(2,9), b = R(2,9); if (d > .4 && a+b <= 10) { a = R(5,9); b = R(11-a,9); }
      const t = a+b > 10 ? `${a}に${10-a}をたして10。のこりの${b-10+a}をたして${a+b}` : `${a}から${b}つ数えると${a+b}`;
      return hole(d, P(`${a}＋${b}`, [a+b,1], t), [P(`□＋${b}＝${a+b}`, [a,1], `${a+b}−${b}＝${a}`)]); } },
    sub1: { g: 1, n: 'ひき算', par: 6, gen(d) { const b = R(2,9), r = R(1,9), a = b+r;
      const t = a > 10 && b > a-10 ? `10−${b}＝${10-b}、それに${a-10}をたして${r}` : `${b}＋${r}＝${a} だから${r}`;
      return hole(d, P(`${a}−${b}`, [r,1], t), [P(`${a}−□＝${r}`, [b,1], `${a}−${r}＝${b}`)]); } },
    three: { g: 1, n: '3つの数', par: 8, gen(d) { const a = R(2,7), b = R(1,6), c = R(1, 4+Math.round(d*4)); if (Math.random() < .5 && a+b > c) return P(`${a}＋${b}−${c}`, [a+b-c,1], `${a}＋${b}＝${a+b}、${a+b}−${c}＝${a+b-c}`);
      return P(`${a}＋${b}＋${c}`, [a+b+c,1], `${a}＋${b}＝${a+b}、${a+b}＋${c}＝${a+b+c}`); } },
    add2: { g: 2, n: '2けたのたし算', par: 9, gen(d) { const a = R(12, 45+Math.round(d*44)), b = R(11, 40+Math.round(d*49)), x = a-a%10+b-b%10, y = a%10+b%10;
      return hole(d, P(`${a}＋${b}`, [a+b,1], `十の位${x}、一の位${y}。あわせて${a+b}`), [P(`□＋${b}＝${a+b}`, [a,1], `${a+b}−${b}＝${a}`)]); } },
    sub2: { g: 2, n: '2けたのひき算', par: 10, gen(d) { const b = R(12, 38+Math.round(d*30)), r = R(8, 98-b), a = b+r, k = b-b%10;
      return P(`${a}−${b}`, [r,1], `まず${a}−${k}＝${a-k}${b%10 ? `、つぎに${b%10}をひいて${r}` : ""}`); } },
    kuku: { g: 2, n: '九九', par: 5, gen(d) { const a = R(d > .5 ? 3 : 2, 9), b = R(2,9);
      return hole(d*.6, P(`${a}×${b}`, [a*b,1], `${a}×${b-1}＝${a*(b-1)}、もう${a}たして${a*b}`), [P(`${a}×□＝${a*b}`, [b,1], `${a}のだんで${a*b}になるのは${b}`)]); } },
    add3: { g: 3, n: '3けたのたし算', par: 13, gen(d) { const a = R(105, 300+Math.round(d*500)), b = R(27, 90+Math.round(d*400)), k = b-b%100, m = b%100;
      return P(`${a}＋${b}`, [a+b,1], k ? `${a}＋${k}＝${a+k}、さらに${m}をたして${a+b}` : `${a}＋${b-b%10}＝${a+b-b%10}、さらに${b%10}で${a+b}`); } },
    sub3: { g: 3, n: '3けたのひき算', par: 15, gen(d) { const b = R(38, 120+Math.round(d*300)), r = R(45, 480), a = b+r, c = Math.ceil(b/100)*100;
      return P(`${a}−${b}`, [r,1], a >= c ? `${c}をひくと${a-c}。ひきすぎた${c-b}をもどして${r}` : `${b}にいくつたすと${a}？ → ${r}`); } },
    div: { g: 3, n: 'わり算', par: 6, gen(d) { const a = R(2,9), b = R(2,9); return hole(d, P(`${a*b}÷${a}`, [b,1], `${a}×${b}＝${a*b} だから${b}`), [P(`□÷${a}＝${b}`, [a*b,1], `${b}×${a}＝${a*b}`)]); } },
    mul21: { g: 3, n: '2けた×1けた', par: 12, gen(d) { const a = R(12, 30+Math.round(d*65)), b = R(2, 5+Math.round(d*4)), t = a-a%10; return P(`${a}×${b}`, [a*b,1], a%10 ? `${t}×${b}＝${t*b}、${a%10}×${b}＝${a%10*b}。あわせて${a*b}` : `${a/10}×${b}を10倍して${a*b}`); } },
    big: { g: 4, n: '大きな数', par: 11, gen(d) { const a = R(2,9), b = R(3,9); if (Math.random() < .5) { const z = pick([10,100]); return P(`${a*10}×${b*z}`, [a*b*10*z,1], `${a}×${b}＝${a*b}、0を${z === 10 ? 2 : 3}こつけて${a*b*10*z}`); }
      const x = R(12,68)*100, y = R(12,68)*100; return P(`${x}＋${y}`, [x+y,1], `100が${x/100}こと${y/100}こで${(x+y)/100}こ → ${x+y}`); } },
    decadd: { g: 4, n: '小数のたし算', par: 10, gen(d) { const s = d > .7 ? 100 : 10, m = s === 100 ? 1 : 1, a = R(12, 30+Math.round(d*60))*m, b = R(11, 30+Math.round(d*60)); return D(`${dec(a,s)}＋${dec(b,s)}`, a+b, s, `${dec(1,s)}が${a}こと${b}こで${a+b}こ → ${dec(a+b,s)}`); } },
    decsub: { g: 4, n: '小数のひき算', par: 11, gen(d) { const b = R(8, 30+Math.round(d*30)), r = R(7, 45), a = b+r; return D(`${dec(a,10)}−${dec(b,10)}`, r, 10, `0.1が${a}−${b}＝${r}こ → ${dec(r,10)}`); } },
    div21: { g: 4, n: '2けたのわり算', par: 13, gen(d) { const b = R(2, 5+Math.round(d*4)), q = R(12, Math.max(13, Math.floor(99/b))), a = b*q, t = q-q%10; return P(`${a}÷${b}`, [q,1], q%10 ? `${b*t}÷${b}＝${t}、のこり${a-b*t}÷${b}＝${q%10}。あわせて${q}` : `${b}×${q}＝${a}`); } },
    decmul: { g: 5, n: '小数のかけ算', par: 13, gen(d) { if (Math.random() < .35) { const k = R(2,12)*4, [n, w, z] = pick([[25,4,1],[75,4,3],[5,2,1]]); return n === 5 ? D(`0.5×${k}`, k*5, 10, `0.5は半分。${k}の半分で${k/2}`) : D(`0.${n}×${k}`, k*n, 100, `0.${n}は4分の${z}。${k}÷4${z > 1 ? '×3' : ''}＝${k*z/4}`); }
      const a = R(3, 20+Math.round(d*25)), b = R(2,9); if (d > .5 && Math.random() < .5) return D(`${dec(a,10)}×0.${b}`, a*b, 100, `${a}×${b}＝${a*b}、100でわって${dec(a*b,100)}`);
      return D(`${dec(a,10)}×${b}`, a*b, 10, `${a}×${b}＝${a*b}、10でわって${dec(a*b,10)}`); } },
    decdiv: { g: 5, n: '小数のわり算', par: 13, gen(d) { const b = R(2,9), q = R(3, 9+Math.round(d*6)), a = b*q; if (Math.random() < .5) return P(`${dec(a,10)}÷0.${b}`, [q,1], `どちらも10倍して${a}÷${b}＝${q}`); return D(`${dec(a,10)}÷${b}`, q, 10, `${a}÷${b}＝${q}、10でわって${dec(q,10)}`); } },
    fracadd: { g: 5, n: '分数のたし算・ひき算', par: 22, gen(d) { const [b, e] = pick(d < .5 ? [[2,4],[3,6],[2,6],[4,8],[5,10],[2,8]] : [[2,3],[3,4],[2,5],[4,6],[3,5]]), a = R(1,b-1), c = R(1,e-1), m = b*e/gcd(b,e), x = a*m/b, y = c*m/e;
      if (x > y && Math.random() < .5) return F(`{${a}/${b}}−{${c}/${e}}`, x-y, m, `分母を${m}にそろえて {${x}/${m}}−{${y}/${m}}`); return F(`{${a}/${b}}＋{${c}/${e}}`, x+y, m, `分母を${m}にそろえて {${x}/${m}}＋{${y}/${m}}`); } },
    fracdec: { g: 5, n: '分数を小数に', par: 10, gen() { const b = pick([2,4,5,10,8]), a = R(1,b-1); return D(`{${a}/${b}} を小数で`, a*1000/b, 1000, `${a}÷${b}＝${dec(a*1000/b,1000)}`); } },
    pct: { g: 6, n: '割合・百分率', par: 14, gen(d) { const p = pick(d < .4 ? [10,20,25,50] : [5,15,20,25,30,40,60,75,80]), n = R(2, 24)*20; const u = p === 25 ? '4でわる' : p === 75 ? '4でわって3倍' : p === 50 ? '半分' : p === 20 ? '5でわる' : `10％は${n/10}`; return D(`${n}の${p}％`, n*p, 100, `${p}％は${u}。${n}×${dec(p,100)}＝${dec(n*p,100)}`); } },
    fracmul: { g: 6, n: '分数のかけ算・わり算', par: 18, gen() { const b = R(2,7), a = R(1,b-1), e = R(2,7), c = R(1,e-1); return Math.random() < .55 ? F(`{${a}/${b}}×{${c}/${e}}`, a*c, b*e, `分子どうし${a*c}、分母どうし${b*e}。約分する`) : F(`{${a}/${b}}÷{${c}/${e}}`, a*e, b*c, `ひっくり返して {${a}/${b}}×{${e}/${c}}`); } },
    fracof: { g: 6, n: '分数倍', par: 12, gen() { const b = pick([3,4,5,6,8]), a = R(1,b-1), k = R(3,12)*(b < 6 ? 5 : 2), n = b*k; return P(`${n}の{${a}/${b}}`, [k*a,1], `${n}÷${b}＝${k}、${k}×${a}＝${k*a}`); } },
    ratio: { g: 6, n: '比', par: 12, gen() { let a = R(2,9), b = R(2,9); if (a === b) b = a === 9 ? 8 : a+1; const g = gcd(a,b); a /= g; b /= g; const k = R(2,9); return P(`${a}：${b}＝${a*k}：□`, [b*k,1], `${a}を${k}倍して${a*k}。${b}も${k}倍で${b*k}`); } },
    speed: { g: 6, n: '速さ', par: 17, gen() { const m = pick([10,15,20,30,40,45]), v = R(2,8)*12*(m%15 ? 1 : 1), u = pick([60,30,90,120,v*5]); const r = u*m/60; return D(`時速${u}kmで${m}分進むと何km`, Math.round(r*100), 100, `1時間は60分。${u}×${m}÷60＝${dec(Math.round(r*100),100)}`); } },
    mul22: { g: 7, n: '2けた×2けた', par: 28, gen(d) { const a = Math.random() < .35 ? pick([99,98,101,51,49]) : R(12, 40+Math.round(d*55)), b = R(12, 40+Math.round(d*55)), c = Math.round(a/10)*10, k = a-c; return P(`${a}×${b}`, [a*b,1], k ? `${c}×${b}＝${c*b}、${Math.abs(k)}×${b}＝${Math.abs(k)*b}を${k > 0 ? 'たす' : 'ひく'}` : `${a/10}×${b}を10倍`); } },
    sq: { g: 7, n: '平方の暗算', par: 18, gen() { if (Math.random() < .5) { const t = R(1,9), n = t*10+5; return P(`${n}×${n}`, [n*n,1], `${t}×${t+1}＝${t*(t+1)}、うしろに25をつけて${n*n}`); } const m = R(2,9)*10, k = R(1,4); return P(`${m-k}×${m+k}`, [m*m-k*k,1], `${m}×${m}−${k}×${k}＝${m*m-k*k}`); } },
    comb: { g: 7, n: '複合計算', par: 26, gen() { const a = R(18,75), b = R(12,60), c = R(3,9); if (Math.random() < .5) return P(`(${a}＋${b})×${c}`, [(a+b)*c,1], `${a}＋${b}＝${a+b}、${a+b}×${c}＝${(a+b)*c}`); const k = R(3,12)*4; return P(`25×${k}＋${a}`, [25*k+a,1], `25×${k}＝100×${k/4}＝${25*k}、${a}をたして${25*k+a}`); } }
  };
  Object.keys(S).forEach(k => S[k].id = k);
  const byG = g => Object.values(S).filter(s => s.g === g);

  const ansStr = p => p.f === 'frac' ? fr(...p.a) : p.a[1] === 1 ? String(p.a[0]) : dec(p.a[0]*1000/p.a[1], 1000);
  const parse = s => { let m; if ((m = s.match(/^(\d+)\/(\d+)$/))) return +m[2] ? [+m[1], +m[2]] : null; if (/^\d*\.?\d+$|^\d+\.?$/.test(s)) { const i = s.indexOf('.'), k = i < 0 ? 0 : s.length-i-1; return [+s.replace('.', ''), 10**k]; } return null; };
  const same = (a, b) => !!a && !!b && a[0]*b[1] === b[0]*a[1];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const html = s => esc(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><b>$1</b><b>$2</b></span>').replace(/□/g, '<span class="sq">？</span>');
  const plain = s => s.replace(/\{(\d+)\/(\d+)\}/g, '$1/$2');
  const full = p => p.q.includes('□') ? p.q.replace('□', ansStr(p)) : `${p.q}${p.q.includes('で') || p.q.includes('km') ? ' → ' : '＝'}${ansStr(p)}`;

  // まちがいやすい数の選択肢
  function choices(p, n) {
    const [a, d] = p.a, out = [p.a], key = x => red(...x).join('/'), seen = new Set([key(p.a)]);
    const add = x => { if (x[0] > 0 && !seen.has(key(x)) && out.length < n) { seen.add(key(x)); out.push(x); } };
    const c = []; const w = p.f === 'frac';
    if (w) c.push([a+1,d],[a,d+1],[a+2,d],[d,a||1],[a,d*2],[Math.max(1,a-1),d]);
    else { const u = p.f === 'dec' ? d : 1; const A = p.f === 'dec' ? a : a; c.push([A+1,u],[A-1,u],[A+10,u],[A-10,u],[A+2,u],[A-2,u]); if (A >= 100) c.push([A+100,u],[A-100,u]); if (A > 11 && A < 100) c.push([(A%10)*10+Math.floor(A/10),u]); }
    c.sort(() => Math.random()-.5).forEach(add); for (let k = 3; out.length < n; k++) add([a+k, d]);
    return out.map(x => ({ t: w ? fr(...red(...x)) : x[1] === 1 ? String(x[0]) : dec(x[0]*1000/x[1], 1000), ok: x === p.a })).sort(() => Math.random()-.5);
  }

  // ---------- 実力と記録 ----------
  let st;  // {rate, skills, wrong, cleared, count}
  const fresh = g => ({ rate: g+.1, skills: {}, wrong: [], cleared: 0, count: 0 });
  const bind = s => { st = s; };
  let last = '';
  const weight = s => { const k = st.skills[s.id]; if (!k || k.n < 3) return 1.4; return .6 + (1-k.ok/k.n)*4 + Math.max(0, Math.min(1.5, k.ms/1000/s.par-.9)); };
  const wpick = l => { let r = Math.random()*l.reduce((a, s) => a+weight(s), 0); for (const s of l) if ((r -= weight(s)) <= 0) return s; return l[l.length-1]; };
  const weakSkills = () => Object.values(S).filter(s => { const k = st.skills[s.id]; return k && k.n >= 3 && (k.ok/k.n < .8 || k.ms/1000 > s.par*1.7); }).sort((a, b) => weight(b)-weight(a));
  const make = (s, d) => { let p, n = 0; do { p = s.gen(d); } while (p.q === last && n++ < 6); last = p.q; p.s = s.id; return p; };
  function next({ auto = true, grade = 1, weak = false } = {}) {
    st.count++;
    const due = st.wrong.find(w => w.due <= st.count && w.day <= today() && (auto || weak || S[w.p.s].g <= grade) && w.p.q !== last);
    if (due) { last = due.p.q; return { ...due.p, re: true }; }
    if (weak) { const l = weakSkills(); if (l.length) return make(wpick(l.slice(0, 4)), .4); }
    const r = auto ? st.rate : Math.max(grade, Math.min(grade+.95, st.rate)), g = Math.max(1, Math.min(7, Math.floor(r))), d = Math.min(1, r-g);
    const q = Math.random(), G = q < .2 && g > 1 ? g-1 : g;
    return make(wpick(byG(G)), G < g ? .8 : d);
  }
  const today = (o = 0) => { const t = new Date(Date.now()-o*864e5); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; };
  function record(p, okk, ms) {
    const s = S[p.s], k = st.skills[p.s] ||= { n: 0, ok: 0, ms: 0 };
    if (k.n >= 60) { k.n *= .5; k.ok *= .5; }                  // 新しい結果を重くみる
    k.n++; if (okk) { k.ok++; k.ms = k.ms ? k.ms*.8+ms*.2 : ms; }
    const i = st.wrong.findIndex(w => w.p.q === p.q); let won = false;
    if (okk) {
      st.rate += ms/1000 < s.par ? .022 : .01;
      if (i >= 0) { const w = st.wrong[i]; w.st++; if (w.st >= 3) { st.wrong.splice(i, 1); st.cleared++; won = true; } else { w.due = st.count+(w.st === 1 ? 8 : 3); if (w.st === 2) w.day = today(-1); } }
    } else {
      st.rate -= .06;
      const { re, ...raw } = p; if (i >= 0) Object.assign(st.wrong[i], { st: 0, due: st.count+4, day: today() }); else { st.wrong.push({ p: raw, st: 0, due: st.count+4, day: today() }); if (st.wrong.length > 40) st.wrong.shift(); }
    }
    st.rate = Math.max(1, Math.min(7.98, st.rate)); return won;
  }
  // 答えから式をえらぶ（逆算）
  function reverse(opt, n) {
    let p; for (let i = 0; i < 12; i++) { p = next({ ...opt }); if (!p.re && /^[\d.]+[＋−×÷][\d.]+$/.test(p.q)) break; p = null; } if (!p) return null;
    const m = p.q.match(/^([\d.]+)([＋−×÷])([\d.]+)$/), v = ansStr(p), ev = (a, o, b) => +(o === '＋' ? +a + +b : o === '−' ? a-b : o === '×' ? a*b : a/b).toFixed(4);
    const u = (m[3].includes('.') ? .1 : 1), un = (m[1].includes('.') ? .1 : 1), set = new Set([p.q]), out = [{ t: p.q, ok: true }];
    for (let i = 0; i < 60 && out.length < n; i++) { const a = +(+m[1]+R(-2,2)*un).toFixed(2), b = +(+m[3]+R(-2,2)*u).toFixed(2), t = `${a}${m[2]}${b}`, r = ev(a, m[2], b); if (a > 0 && b > 0 && r > 0 && r !== +v && !set.has(t) && (m[2] !== '÷' || Number.isInteger(+(r*10).toFixed(6)))) { set.add(t); out.push({ t, ok: false }); } }
    if (out.length < n) return null; return { ...p, rev: true, show: `答えが ${v} になる式は？`, ch: out.sort(() => Math.random()-.5) };
  }
  // フラッシュ暗算
  function flash(L) { const n = Math.min(12, 3+Math.floor(L/3)), hi = L < 3 ? 5 : L < 7 ? 9 : L < 11 ? 29 : L < 16 ? 99 : 399, lo = L < 7 ? 1 : L < 16 ? 10 : 100, ns = []; for (let i = 0; i < n; i++) { let x; do x = R(lo, hi); while (x === ns[i-1]); ns.push(x); } return { ns, sum: ns.reduce((a, b) => a+b, 0), ms: Math.max(480, 1250-L*45) }; }
  return { S, fresh, bind, next, record, reverse, flash, choices, ansStr, parse, same, html, plain, full, esc, weakSkills, today, R, pick };
})();
if (typeof module !== 'undefined') module.exports = MathKing;
