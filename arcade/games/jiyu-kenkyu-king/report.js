'use strict';
/* データの見方（そろえた実験だけを取り出す・形を読む）、グラフ、A4レポート、PDF */
const vdef = (L, k) => L.vars.find(v => v.k === k), vtxt = (v, x) => v.o ? (v.o.find(o => o[0] === x) || [0, '自分で組んだ形'])[1] : `${x}${v.u}`;
const vals = (v, tr) => v.panel ? [...v.o.map(o => o[0]), ...new Set(tr.map(t => t.p[v.k]).filter(x => !v.o.some(o => o[0] === x)))] : v.o.map(o => o[0]);
/* 調べる条件いがいが全部同じ実験のうち、種類が一番多い組 */
function series(L, vk, tr) {
  const g = {}; for (const t of tr) { const k = JSON.stringify(L.vars.filter(v => v.k !== vk).map(v => t.p[v.k])); (g[k] = g[k] || []).push(t) }
  let best = [], n = 0; for (const k in g) { const c = new Set(g[k].map(t => t.p[vk])).size; if (c >= n) { n = c; best = g[k] } } return { tr: best, n };
}
const means = (v, s, mk) => { const m = new Map(); for (const t of s) { const x = t.p[v.k]; (m.get(x) || m.set(x, []).get(x)).push(t.m[mk]) } const a = [...m].map(([x, y]) => [x, y.reduce((p, q) => p + q, 0) / y.length, y.length]); return v.o ? a : a.sort((p, q) => p[0] - q[0]) };
function shape(v, pts, low) {
  if (low) { const q = pts.map(p => p[1]), t = Math.max(...q) + Math.min(...q); pts = pts.map(p => [p[0], t - p[1]]) }
  const y = pts.map(p => p[1]), hi = Math.max(...y), lo = Math.min(...y), a = y.indexOf(hi), b = y.indexOf(lo), n = y.length - 1; if (v.o) return hi && (hi - lo) / hi < .05 ? 'none' : pts[a][0];
  if (!hi || (hi - lo) / hi < .06) return 'none'; if (b > 0 && b < n && y[0] > lo * 1.12 + .01 && y[n] > lo * 1.12 + .01 && (a === 0 || a === n)) return 'dip'; if (a > 0 && a < n && y[0] < hi * .97 && y[n] < hi * .97) return 'mid'; return y[n] > y[0] ? 'up' : 'down';
}
const hyText = (L, v, h) => v.o ? h === 'none' ? `${v.n}は関係ない` : `「${vtxt(v, h)}」が一番${L.goal}` : { up: `${v.up}ほど${L.goal}`, down: `${v.dn}ほど${L.goal}`, mid: `ちょうどいい「${v.n}」がある`, dip: `とくに苦手な「${v.n}」がある`, none: `「${v.n}」を変えても変わらない` }[h];
const need = v => v.o ? Math.min(3, v.o.length) : 3;

const PAL = { ink: '#1b2a52', sub: '#4d5b80', grid: '#dcecf8', line: '#1c62c9', dot: '#d92a42', dim: '#9fb0cc', bg: '#ffffff' };
function chart(c, X, Y, W, H, L, vk, tr, mi, P = PAL, fs = 13) {
  const v = vdef(L, vk), M = L.m[mi], S = series(L, vk, tr), pts = means(v, S.tr, M.k), all = tr.map(t => t.m[M.k]), sc = M.f === hm ? Math.max(...all) > 180 ? 60 : 1 : 1, un = M.f === hm ? sc > 1 ? '時間' : '分' : M.u; let mx = Math.max(...all, .001) / sc * 1.12; const mag = 10 ** Math.floor(Math.log10(mx / 4)), st = [1, 2, 2.5, 5, 10].map(q => q * mag).find(q => mx / q <= 5); mx = Math.ceil(mx / st) * st;
  const l = fs * 3.4, b = fs * 3.3, t = fs * 1.9, w = W - l - fs * .8, h = H - b - t, fy = y => Y + t + h * (1 - y / sc / mx), F = (s, x, y, al = 'center', col = P.sub, z = fs) => { c.font = `${z}px "BIZ UDPGothic",sans-serif`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y) };
  c.lineWidth = 1; for (let g = 0; g <= mx + 1e-9; g += st) { c.strokeStyle = P.grid; c.beginPath(); c.moveTo(X + l, fy(g * sc)); c.lineTo(X + l + w, fy(g * sc)); c.stroke(); F(+g.toFixed(4) + '', X + l - 6, fy(g * sc) + fs * .35, 'right') } F(`${M.n}${un ? `（${un}）` : ''}`, X, Y + fs, 'left', P.ink);
  const lab = (x, y, s) => F(s, x, y, 'center', P.ink);
  if (v.o) { const xs = vals(v, S.tr), bw = w / xs.length; xs.forEach((x, i) => { const p = pts.find(q => q[0] === x), cx = X + l + bw * (i + .5); F(vtxt(v, x).split(' ')[0], cx, Y + H - fs * 1.7, 'center', P.ink, Math.min(fs, bw / 4.4)); if (p) { c.fillStyle = P.line; c.fillRect(cx - bw * .3, fy(p[1]), bw * .6, Y + t + h - fy(p[1])); lab(cx, fy(p[1]) - 5, (p[1] / sc).toFixed(p[1] / sc >= 100 ? 0 : 1)) } else F('まだ', cx, Y + t + h - 6) }) }
  else { const fx = x => X + l + fs * .5 + (w - fs) * (x - v.min) / (v.max - v.min), n = 5; for (let i = 0; i < n; i++) { const x = v.min + (v.max - v.min) * i / (n - 1); F(+x.toFixed(1) + '', fx(x), Y + H - fs * 1.7) }
    for (const q of tr) if (!S.tr.includes(q)) { c.strokeStyle = P.dim; c.lineWidth = fs * .11; c.beginPath(); c.arc(fx(q.p[vk]), fy(q.m[M.k]), fs * .28, 0, 7); c.stroke() }
    c.strokeStyle = P.line; c.lineWidth = fs * .2; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](fx(p[0]), fy(p[1]))); c.stroke(); const im = pts.reduce((a, p, i) => p[1] > pts[a][1] ? i : a, 0); pts.forEach((p, i) => { c.fillStyle = P.dot; c.beginPath(); c.arc(fx(p[0]), fy(p[1]), fs * .38, 0, 7); c.fill(); if (i === im) lab(Math.min(X + l + w - fs * 2, Math.max(X + l + fs * 2, fx(p[0]))), fy(p[1]) - fs * .7, (p[1] / sc).toFixed(1)) }) }
  F(`${v.n}${v.u ? `（${v.u}）` : ''}`, X + l + w / 2, Y + H - fs * .3, 'center', P.ink);
}

const wrapT = (c, s, w) => { const o = []; for (const par of String(s).split('\n')) { let l = ''; for (const ch of par) { if (c.measureText(l + ch).width > w && !'。、）」！？'.includes(ch)) { o.push(l); l = ch } else l += ch } o.push(l) } return o };
/* d={L,st(研究の記録),name,date} → A4キャンバスの配列 */
function reportPages(d) {
  const { L, st } = d, v = vdef(L, st.vk), S = series(L, st.vk, st.tr), pts = means(v, S.tr, L.m[0].k), W = 1240, H = 1754, pages = []; let c, y;
  const T = (s, x, y0, z, col = PAL.ink, f = '"BIZ UDPGothic"', al = 'left', b = '') => { c.font = `${b} ${z}px ${f},sans-serif`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y0) };
  const page = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e4f0fa'; c.lineWidth = 1; for (let i = 0; i <= H; i += 31) { c.beginPath(); c.moveTo(0, i + .5); c.lineTo(W, i + .5); c.stroke(); if (i <= W) { c.beginPath(); c.moveTo(i + .5, 0); c.lineTo(i + .5, H); c.stroke() } } pages.push(cv); y = 70 };
  const head = (s, tag, tc) => { c.fillStyle = L.color; c.fillRect(70, y, 14, 40); T(s, 98, y + 32, 34, PAL.ink, '"Yusei Magic"'); if (tag) { c.font = '24px "BIZ UDPGothic",sans-serif'; const w = c.measureText(tag).width; c.fillStyle = tc; c.fillRect(W - 70 - w - 28, y + 2, w + 28, 38); T(tag, W - 84, y + 30, 24, '#fff', '"BIZ UDPGothic"', 'right') } y += 54 };
  const para = (s, mxl = 99, z = 26) => { c.font = `${z}px "BIZ UDPGothic",sans-serif`; const ls = wrapT(c, s, W - 170); const n = ls.slice(0, mxl); if (ls.length > mxl) n[mxl - 1] = n[mxl - 1].slice(0, -1) + '…'; for (const l of n) { T(l, 98, y + z, z); y += z * 1.55 } y += 18 };
  page(); c.fillStyle = L.color; c.fillRect(0, 0, W, 190); c.font = '54px "Yusei Magic",sans-serif'; let z = 54; while (c.measureText(L.q).width > W - 140) c.font = `${--z}px "Yusei Magic",sans-serif`; T(L.q, 70, 98, z, '#fff', '"Yusei Magic"'); T('自由研究レポート', 70, 156, 28, '#fff'); T(`${d.date}　${d.name || '名前　　　　　　　　'}`, W - 70, 156, 28, '#fff', '"BIZ UDPGothic"', 'right'); y = 226;
  head('研究の目的'); para(`「${v.n}」を変えると、「${L.m[0].n}」がどう変わるかを調べる。`, 2); head('仮説（予想）'); para(hyText(L, v, st.hy) + 'と思う。', 2);
  head('実験方法', 'ゲームの中の仮想実験', PAL.line); const same = S.tr[0].p; para(`変えた条件：${v.n}\nそろえた条件：${L.vars.filter(q => q !== v).map(q => `${q.n}＝${vtxt(q, same[q.k])}`).join('、')}`, 5);
  head('結果'); const y0 = y, rows = pts.slice(0, 11), rh = 40; T(v.n, 98, y + 26, 22, PAL.sub); T(L.m[0].n, 520, y + 26, 22, PAL.sub, '"BIZ UDPGothic"', 'right'); y += 38; for (const p of rows) { c.fillStyle = '#b9d3e6'; c.fillRect(98, y, 422, 2); T(vtxt(v, p[0]), 98, y + 29, 24); T(L.m[0].f(p[1]) + (p[2] > 1 ? `（${p[2]}回平均）` : ''), 520, y + 29, p[2] > 1 ? 21 : 24, PAL.ink, '"BIZ UDPGothic"', 'right', 'bold'); y += rh } if (pts.length > 11) { T(`ほか${pts.length - 11}件`, 98, y + 26, 20, PAL.sub); y += rh }
  c.fillStyle = '#fff'; c.fillRect(556, y0, W - 626, 390); chart(c, 566, y0 + 6, W - 646, 378, L, st.vk, S.tr, 0, PAL, 21); y = Math.max(y, y0 + 400) + 22;
  head('考察（わかったこと）'); para(`${{ yes: '結果は予想どおりだった。', no: '結果は予想とちがった。', un: 'まだはっきり分からなかった。' }[st.jd] || ''}${st.cm ? '\n' + st.cm : ''}`, 7);
  if (y > H - 250) page(); head('今後の課題'); para(st.nx || '（次に調べたいことを書こう）', 4);
  const rr = (st.real || []).filter(r => r.c || r.v); if (rr.length || st.rn) { if (y > H - 200 - rr.length * 40) page(); head('家でやった実験', '本当の実験', '#1c7a37'); T('条件', 98, y + 24, 22, PAL.sub); T('はかった結果', 640, y + 24, 22, PAL.sub); y += 36; for (const r of rr) { c.fillStyle = '#b9d3e6'; c.fillRect(98, y, W - 168, 2); T(r.c.slice(0, 20), 98, y + 30, 25); T(r.v.slice(0, 20), 640, y + 30, 25, PAL.ink, '"BIZ UDPGothic"', 'left', 'bold'); y += 42 } y += 14; if (st.rn) para(st.rn, 8) }
  pages.forEach((p, i) => { c = p.getContext('2d'); T('ゲームの数値は、かんたんな式で計算したものです。本物の測定値ではありません。', 70, H - 36, 20, PAL.sub); T(`${i + 1} / ${pages.length}`, W - 70, H - 36, 20, PAL.sub, '"BIZ UDPGothic"', 'right') }); return pages;
}
/* キャンバス→PDF（1ページ＝1まいのJPEG） */
function toPDF(pages) {
  const en = new TextEncoder(), parts = [], off = []; let len = 0; const put = b => { if (typeof b === 'string') b = en.encode(b); parts.push(b); len += b.length }, obj = (n, f) => { off[n] = len; put(`${n} 0 obj\n`); f(); put('\nendobj\n') };
  put('%' + 'PDF-1.4\n'); const n = pages.length; obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => put(`<</Type/Pages/Count ${n}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  pages.forEach((cv, i) => { const j = Uint8Array.from(atob(cv.toDataURL('image/jpeg', .88).split(',')[1]), ch => ch.charCodeAt(0)), a = 3 + i * 3, cmd = 'q 595 0 0 842 0 0 cm /I Do Q'; obj(a, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`)); obj(a + 1, () => { put(`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); put(j); put('\nendstream') }); obj(a + 2, () => put(`<</Length ${cmd.length}>>\nstream\n${cmd}\nendstream`)) });
  const x = len, N = 3 + n * 3; put(`xref\n0 ${N}\n0000000000 65535 f \n`); for (let i = 1; i < N; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n'); put(`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
}
