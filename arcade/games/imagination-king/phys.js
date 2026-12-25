// 2D剛体物理（多角形・円・合体した物体・水・ピン止め）
const Phys = {
  box: (w, h, x = 0, y = 0, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return { v: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(p => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]) }; },
  cir: (r, x = 0, y = 0) => ({ r, x, y }),
  upd(b) {
    const c = Math.cos(b.a), s = Math.sin(b.a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const h of b.shapes) {
      if (h.r) { h.wx = b.x + h.x * c - h.y * s; h.wy = b.y + h.x * s + h.y * c; x0 = Math.min(x0, h.wx - h.r); x1 = Math.max(x1, h.wx + h.r); y0 = Math.min(y0, h.wy - h.r); y1 = Math.max(y1, h.wy + h.r); }
      else {
        const n = h.v.length; if (!h.w) { h.w = h.v.map(() => [0, 0]); h.n = h.v.map(() => [0, 0]); }
        for (let i = 0; i < n; i++) { const p = h.v[i], w = h.w[i]; w[0] = b.x + p[0] * c - p[1] * s; w[1] = b.y + p[0] * s + p[1] * c; if (w[0] < x0) x0 = w[0]; if (w[0] > x1) x1 = w[0]; if (w[1] < y0) y0 = w[1]; if (w[1] > y1) y1 = w[1]; }
        for (let i = 0; i < n; i++) { const p = h.w[i], q = h.w[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; h.n[i][0] = dy / l; h.n[i][1] = -dx / l; }
      }
    }
    b.bb = [x0, y0, x1, y1];
  },
  sep(a, b) { let best = -1e9, k = 0; for (let i = 0; i < a.n.length; i++) { const n = a.n[i], p = a.w[i]; let m = 1e9; for (const q of b.w) m = Math.min(m, (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1]); if (m > best) { best = m; k = i; } } return [best, k]; },
  // a→b の向きの法線と接触点
  hit(a, b) {
    if (a.r && b.r) { const dx = b.wx - a.wx, dy = b.wy - a.wy, d = Math.hypot(dx, dy) || 1e-6, p = a.r + b.r - d; return p > 0 ? { nx: dx / d, ny: dy / d, p: [[a.wx + dx / d * a.r, a.wy + dy / d * a.r, p]] } : null; }
    if (a.r) { const c = Phys.hit(b, a); if (c) { c.nx = -c.nx; c.ny = -c.ny; } return c; }
    if (b.r) {
      let best = -1e9, k = 0; const n = a.w.length;
      for (let i = 0; i < n; i++) { const s = (b.wx - a.w[i][0]) * a.n[i][0] + (b.wy - a.w[i][1]) * a.n[i][1]; if (s > best) { best = s; k = i; } }
      if (best > b.r) return null;
      const p = a.w[k], q = a.w[(k + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], t = ((b.wx - p[0]) * ex + (b.wy - p[1]) * ey) / (ex * ex + ey * ey);
      if (best < 1e-4 || (t >= 0 && t <= 1)) return { nx: a.n[k][0], ny: a.n[k][1], p: [[b.wx - a.n[k][0] * b.r, b.wy - a.n[k][1] * b.r, b.r - best]] };
      const c = t < 0 ? p : q, dx = b.wx - c[0], dy = b.wy - c[1], d = Math.hypot(dx, dy); return d < b.r ? { nx: dx / d, ny: dy / d, p: [[c[0], c[1], b.r - d]] } : null;
    }
    const [sa, ia] = Phys.sep(a, b); if (sa > 0) return null; const [sb, ib] = Phys.sep(b, a); if (sb > 0) return null;
    let R = a, I = b, k = ia, fl = false; if (sb > sa + .002) { R = b; I = a; k = ib; fl = true; }
    const n = R.n[k]; let mi = 0, m = 1e9; I.n.forEach((q, i) => { const d = q[0] * n[0] + q[1] * n[1]; if (d < m) { m = d; mi = i; } });
    let p1 = I.w[mi], p2 = I.w[(mi + 1) % I.w.length]; const r1 = R.w[k], r2 = R.w[(k + 1) % R.w.length], tx = -n[1], ty = n[0];
    const clip = (P, Q, ox, oy, nx, ny) => { const d1 = (P[0] - ox) * nx + (P[1] - oy) * ny, d2 = (Q[0] - ox) * nx + (Q[1] - oy) * ny; if (d1 < 0 && d2 < 0) return null; if (d1 >= 0 && d2 >= 0) return [P, Q]; const t = d1 / (d1 - d2), M = [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; return d1 < 0 ? [M, Q] : [P, M]; };
    let g = clip(p1, p2, r1[0], r1[1], tx, ty); if (!g) return null; g = clip(g[0], g[1], r2[0], r2[1], -tx, -ty); if (!g) return null;
    const pts = []; for (const q of g) { const d = (q[0] - r1[0]) * n[0] + (q[1] - r1[1]) * n[1]; if (d <= 0) pts.push([q[0], q[1], -d]); }
    return pts.length ? { nx: fl ? -n[0] : n[0], ny: fl ? -n[1] : n[1], p: pts } : null;
  },
  over(a, b) { if (a.bb[0] > b.bb[2] || b.bb[0] > a.bb[2] || a.bb[1] > b.bb[3] || b.bb[1] > a.bb[3]) return null; for (const s of a.shapes) for (const t of b.shapes) { const h = Phys.hit(s, t); if (h) return h; } return null; },
  force(b, fx, fy, x, y, dt) { if (!b.im) return; b.vx += fx * b.im * dt; b.vy += fy * b.im * dt; b.w += ((x - b.x) * fy - (y - b.y) * fx) * b.ii * dt; },
  // W: {st:[], dy:[], pins:[], onHit(a,b,sa,sb,h), pre(c)}
  step(W, dt) {
    const cs = [], D = W.dy;
    for (const b of D) Phys.upd(b);
    const pair = (a, b) => {
      if (!a.im && !b.im && !a.kin) return; if (a.bb[0] > b.bb[2] || b.bb[0] > a.bb[2] || a.bb[1] > b.bb[3] || b.bb[1] > a.bb[3]) return;
      for (const s of a.shapes) for (const t of b.shapes) {
        const h = Phys.hit(s, t); if (!h) continue; const o = W.onHit(a, b, s, t, h); if (o === false) continue;
        for (const q of h.p) {
          const c = { a, b, nx: h.nx, ny: h.ny, ax: q[0] - a.x, ay: q[1] - a.y, bx: q[0] - b.x, by: q[1] - b.y, jn: 0, jt: 0, mu: o ? o.mu : 0.5, vt: o ? o.vt || 0 : 0 };
          const ra = c.ax * c.ny - c.ay * c.nx, rb = c.bx * c.ny - c.by * c.nx, ta = c.ax * c.nx + c.ay * c.ny, tb = c.bx * c.nx + c.by * c.ny;
          c.mn = 1 / (a.im + b.im + ra * ra * a.ii + rb * rb * b.ii); c.mt = 1 / (a.im + b.im + ta * ta * a.ii + tb * tb * b.ii);
          const vn = (b.vx - b.w * c.by - a.vx + a.w * c.ay) * c.nx + (b.vy + b.w * c.bx - a.vy - a.w * c.ax) * c.ny;
          c.t = Math.max(Math.min(3.5, .18 / dt * Math.max(0, q[2] - .012)), vn < -1.2 ? -(o ? o.e : 0) * vn : 0); cs.push(c);
        }
      }
    };
    for (let i = 0; i < D.length; i++) { for (const s of W.st) pair(s, D[i]); for (let j = i + 1; j < D.length; j++) pair(D[i], D[j]); }
    for (let it = 0; it < 10; it++) {
      for (const p of W.pins) {
        const b = p.b, c = Math.cos(b.a), s = Math.sin(b.a), rx = p.lx * c - p.ly * s, ry = p.lx * s + p.ly * c, ex = b.x + rx - p.x, ey = b.y + ry - p.y;
        const k11 = b.im + ry * ry * b.ii, k22 = b.im + rx * rx * b.ii, k12 = -rx * ry * b.ii, det = k11 * k22 - k12 * k12 || 1, dx = -(b.vx - b.w * ry + ex * .2 / dt), dy = -(b.vy + b.w * rx + ey * .2 / dt);
        const jx = (k22 * dx - k12 * dy) / det, jy = (k11 * dy - k12 * dx) / det; b.vx += jx * b.im; b.vy += jy * b.im; b.w += (rx * jy - ry * jx) * b.ii;
      }
      for (const c of cs) {
        const { a, b, nx, ny } = c, tx = -ny, ty = nx;
        const vt = (b.vx - b.w * c.by - a.vx + a.w * c.ay) * tx + (b.vy + b.w * c.bx - a.vy - a.w * c.ax) * ty, mx = c.mu * c.jn;
        const nt = Math.max(-mx, Math.min(mx, c.jt - (vt - c.vt * tx) * c.mt)), j = nt - c.jt; c.jt = nt; Phys.imp(c, tx * j, ty * j);
        const vn = (b.vx - b.w * c.by - a.vx + a.w * c.ay) * nx + (b.vy + b.w * c.bx - a.vy - a.w * c.ax) * ny, nn = Math.max(0, c.jn - (vn - c.t) * c.mn), k = nn - c.jn; c.jn = nn; Phys.imp(c, nx * k, ny * k);
      }
    }
    for (const b of D) { const v = Math.hypot(b.vx, b.vy); if (v > 24) { b.vx *= 24 / v; b.vy *= 24 / v; } b.w = Math.max(-14, Math.min(14, b.w)); b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
  },
  imp(c, x, y) { const { a, b } = c; a.vx -= x * a.im; a.vy -= y * a.im; a.w -= (c.ax * y - c.ay * x) * a.ii; b.vx += x * b.im; b.vy += y * b.im; b.w += (c.bx * y - c.by * x) * b.ii; }
};
