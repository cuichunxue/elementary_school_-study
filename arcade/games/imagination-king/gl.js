// 小さな3D描画エンジン（WebGL2・インスタンス描画・影つき）
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  // 位置・回転(Z*Y*X)・大きさ
  make(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([c * e * sx, c * f * sx, -d * sx, 0, (b * d * e - a * f) * sy, (b * d * f + a * e) * sy, b * c * sy, 0, (a * d * e + b * f) * sz, (a * d * f - b * e) * sz, a * c * sz, 0, x, y, z, 1]);
  }
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm(a) { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
const G = (() => {
  const cv = document.getElementById('c');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true });
  if (!gl) return { ok: false };
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  const IN = 'layout(location=0)in vec3 P;layout(location=1)in vec3 N;layout(location=2)in mat4 I;layout(location=6)in vec4 C;layout(location=7)in float E;';
  const main = prog(IN + 'uniform mat4 VP,LV;out vec3 n,w;out vec4 c,l;out float e;void main(){vec4 q=I*vec4(P,1.);w=q.xyz;mat3 m=mat3(I);vec3 s=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));n=normalize(m*(N/max(s,vec3(1e-6))));c=C;e=E;l=LV*vec4(w+n*.05,1.);gl_Position=VP*q;}',
    `in vec3 n,w;in vec4 c,l;in float e;uniform vec3 S,eye,sky,gnd,fog;uniform sampler2DShadow T;uniform float fz,px,tm,th;out vec4 o;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 m=normalize(n);
    if(e>1.5&&e<2.5){ // 水：波・反射・ゆらぐ光
      vec3 v=normalize(eye-w);if(m.y>.5){vec2 p=w.xz*1.3;float a=ns(p+tm*.7)-ns(p*1.7-tm*.6),b=ns(p.yx+tm*.5)-ns(p.yx*1.6+tm*.8);vec3 q=normalize(vec3(a*.55,1.,b*.55));float F=.12+.88*pow(1.-max(dot(q,v),0.),3.);vec3 k=mix(c.rgb*.8,mix(fog,vec3(1.),.45),F);k+=pow(max(dot(q,normalize(S+v)),0.),90.)*1.4;float fo=smoothstep(.62,.72,ns(w.xz*vec2(1.1,2.6)+vec2(tm*.35,0.)));k=mix(k,vec3(1.),fo*.55);float al=mix(.72,.96,max(F,fo*.8));o=vec4(k*al,al);return;}
      float d=clamp(-.5-w.y,0.,2.4)/2.4,y=-.5-w.y+sin(w.x*2.+tm*2.)*.035;float ca=pow(1.-abs(ns(w.xy*1.6+tm*.45)-ns(w.xy*1.6+9.-tm*.4)),9.)*(1.-d);vec3 k=mix(c.rgb*1.15,c.rgb*vec3(.18,.36,.55),d)+ca*.32+smoothstep(.13,.06,y)*.7;float al=mix(.55,.88,d);o=vec4(k*al,al);return;}
    if(e>2.5&&e<3.5){vec2 p=(m.y>.5?w.xz:w.xy)*.9;float a=ns(p+vec2(tm*.25,tm*.1)+ns(p*2.-tm*.3)*1.2);float cr=smoothstep(.42,.6,a);vec3 k=mix(vec3(1.,.86,.3),vec3(.93,.25,.05),cr);k=mix(k,vec3(.42,.06,.06),smoothstep(.66,.85,a));o=vec4(k*1.1,mix(1.,.25,cr));return;}
    vec3 C=c.rgb;float E=e>1.5?0.:e;
    if(e>3.5&&e<4.5){float g=ns(w.xz*vec2(2.4,3.))*.6+ns(w.xz*9.)*.4;C*=.86+.28*g;C=mix(C,C*vec3(1.12,1.1,.8),ns(w.xz*.5)*.6);}
    if(e>4.5){vec2 p=abs(m.x)>.5?w.zy:w.xy;float g=ns(p*vec2(1.,3.2));C*=.84+.24*g+.1*ns(p*11.);C*=mix(.62,1.,smoothstep(-11.,.5,w.y));C*=.93+.07*step(.5,fract(p.y*.55+ns(vec2(p.x*.6,1.))*.5));}float d=max(dot(m,S),0.);vec3 q=l.xyz/l.w*.5+.5;float a=0.;
    if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.)))){for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture(T,vec3(q.xy+vec2(i,j)*px,q.z-.0015));a/=9.;}else a=1.;a=mix(a,1.,smoothstep(-6.,-9.,w.z));
    d=smoothstep(0.,.9,d)*a;vec3 v=normalize(eye-w);vec3 A=mix(gnd,sky,m.y*.5+.5);float r=pow(1.-max(dot(m,v),0.),3.);
    vec3 h=normalize(S+v);float sp=pow(max(dot(m,h),0.),40.)*.22*a;
    vec3 k=C*(A+vec3(1.,.93,.8)*d*.72)+r*.16*sky+sp;k=mix(k,C*1.08,E);
    k=mix(k,fog,smoothstep(-7.,-fz,w.z)*.7);o=vec4(k*c.a,c.a<1.?c.a:mix(smoothstep(.42,1.,E),1.,th));}`);
  const dep = prog(IN + 'uniform mat4 LV;void main(){gl_Position=LV*I*vec4(P,1.);}', 'void main(){}');
  const skyP = prog('out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;u=p;gl_Position=vec4(p,.9999,1.);}', 'in vec2 u;uniform vec3 a,b;uniform vec2 sun;uniform float asp;out vec4 o;void main(){vec3 k=mix(b,a,smoothstep(-.35,1.,u.y));float d=length((u-sun)*vec2(asp,1.));k+=vec3(1.,.9,.6)*(smoothstep(.15,.135,d)*.5+exp(-d*3.)*.28);o=vec4(k,smoothstep(.17,.1,d)*.6);}');
  const VQ = 'out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  const brt = prog(VQ, 'in vec2 u;uniform sampler2D A;out vec4 o;void main(){vec4 c=texture(A,u);o=vec4(c.rgb*c.a,1.);}'), blr = prog(VQ, 'in vec2 u;uniform sampler2D A;uniform vec2 d;out vec4 o;void main(){vec3 k=texture(A,u).rgb*.227;k+=(texture(A,u+d*1.38).rgb+texture(A,u-d*1.38).rgb)*.316;k+=(texture(A,u+d*3.23).rgb+texture(A,u-d*3.23).rgb)*.0703;o=vec4(k,1.);}');
  const cmp = prog(VQ, `in vec2 u;uniform sampler2D A,B;uniform vec2 sun;uniform float tm,ry;out vec4 o;void main(){vec3 k=texture(A,u).rgb,b=texture(B,u).rgb;vec3 r=vec3(0.);vec2 s=(u-sun)*.055,p=u;for(int i=0;i<14;i++){p-=s;r+=texture(B,p).rgb*(1.-float(i)/14.);}
    k+=b*.42+r*.017*ry;k=mix(k,1.-exp(-k*1.55),.35);k=clamp(k,0.,1.);k=mix(k,k*k*(3.-2.*k),.3);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.08);k*=1.-.26*smoothstep(.45,.95,length(u-.5));o=vec4(k,1.);}`);
  // 形
  const geos = {};
  const add = (name, pos, nor, idx) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = (d, l, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
    vb(pos, 0, 3); vb(nor, 1, 3);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    for (let i = 0; i < 6; i++) { const l = 2 + i; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, i < 5 ? 4 : 1, gl.FLOAT, false, 84, i * 16); gl.vertexAttribDivisor(l, 1); }
    geos[name] = { vao, n: idx.length, inst, a: new Float32Array(21 * 64), k: 0, b: new Float32Array(21 * 64), kb: 0 };
  };
  const lathe = (name, prof, seg) => { // prof: [r,y,nr,ny]
    const p = [], n = [], ix = [];
    prof.forEach(q => { for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push(q[0] * c, q[1], q[0] * s); n.push(q[2] * c, q[3], q[2] * s); } });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    add(name, p, n, ix);
  };
  const boxG = (name, r, k) => { // r: 角の丸み, k: 分割
    const p = [], n = [], ix = [];
    for (let f = 0; f < 6; f++) {
      const ax = f >> 1, s = f & 1 ? 1 : -1, base = p.length / 3, g = [];
      if (k === 1) g.push(-.5, .5); else for (let i = 0; i <= k; i++) { const t = i / k * Math.PI / 4 - Math.PI / 4; g.push(-.5 + r + Math.tan(t) * r); } if (k > 1) for (let i = k; i >= 0; i--) g.push(-g[i]);
      const L = g.length;
      for (const u of g) for (const v of g) {
        const q = [0, 0, 0]; q[ax] = .5 * s; q[(ax + 1) % 3] = u; q[(ax + 2) % 3] = v;
        if (r) { const c = q.map(x => Math.max(-.5 + r, Math.min(.5 - r, x))), d = V.norm(V.sub(q, c)); p.push(c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r); n.push(...d); }
        else { p.push(...q); const m = [0, 0, 0]; m[ax] = s; n.push(...m); }
      }
      for (let i = 0; i < L - 1; i++) for (let j = 0; j < L - 1; j++) { const a = base + i * L + j; s > 0 ? ix.push(a, a + L, a + 1, a + 1, a + L, a + L + 1) : ix.push(a, a + 1, a + L, a + 1, a + L + 1, a + L); }
    }
    add(name, p, n, ix);
  };
  boxG('box', 0, 1); boxG('rb', .12, 3);
  const arc = (a, b, k, f) => Array.from({ length: k + 1 }, (_, i) => f(a + (b - a) * i / k)), PI = Math.PI;
  lathe('sph', arc(PI / 2, -PI / 2, 14, t => [.5 * Math.cos(t), .5 * Math.sin(t), Math.cos(t), Math.sin(t)]), 22);
  lathe('big', arc(PI / 2, -PI / 2, 30, t => [.5 * Math.cos(t), .5 * Math.sin(t), Math.cos(t), Math.sin(t)]), 52);
  lathe('blade', [[0, .5, .9, .4], [.5, -.5, .9, .4]], 4);
  lathe('dome', arc(PI / 2, 0, 8, t => [.5 * Math.cos(t), .5 * Math.sin(t), Math.cos(t), Math.sin(t)]).concat([[.5, 0, 0, -1], [0, 0, 0, -1]]), 22);
  lathe('cyl', [[0, .5, 0, 1], [.5, .5, 0, 1], [.5, .5, 1, 0], [.5, -.5, 1, 0], [.5, -.5, 0, -1], [0, -.5, 0, -1]], 22);
  lathe('cone', [[0, .5, .9, .45], [.5, -.5, .9, .45], [.5, -.5, 0, -1], [0, -.5, 0, -1]], 20);
  lathe('tor', arc(0, PI * 2, 10, t => [.4 + .1 * Math.cos(t), .1 * Math.sin(t), Math.cos(t), Math.sin(t)]).reverse(), 26);
  { const q = [[-.5, -.5], [.5, -.5], [.5, .5]], p = [], n = [], ix = []; const tri = (a, m) => { const b = p.length / 3; a.forEach(v => { p.push(...v); n.push(...m); }); for (let i = 1; i < a.length - 1; i++) ix.push(b, b + i, b + i + 1); };
    tri(q.map(v => [...v, .5]), [0, 0, 1]); tri([q[0], q[2], q[1]].map(v => [...v, -.5]), [0, 0, -1]);
    for (let i = 0; i < 3; i++) { const a = q[i], b = q[(i + 1) % 3], m = V.norm([b[1] - a[1], a[0] - b[0], 0]); tri([[...a, .5], [...a, -.5], [...b, -.5], [...b, .5]], m); } add('wedge', p, n, ix); }
  // 影
  const SS = Math.min(screen.width, screen.height) < 600 ? 1024 : 2048, st = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, st); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SS, SS);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
  // 画面の仕上げ用（なめらかな輪かく → 光のにじみ → 色の調整）
  let RT = null; const tex = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const target = (W, H) => { if (RT && RT.W === W && RT.H === H) return RT; if (RT) { for (const x of [RT.a, RT.b, RT.c]) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } gl.deleteRenderbuffer(RT.rc); gl.deleteRenderbuffer(RT.rd); gl.deleteFramebuffer(RT.ms); } const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = (f, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; }; const w = Math.max(1, W >> 2), h = Math.max(1, H >> 2); RT = { W, H, a: tex(W, H), b: tex(w, h), c: tex(w, h) }; RT.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, RT.ms); RT.rc = rb(gl.RGBA8, gl.COLOR_ATTACHMENT0); RT.rd = rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); return RT; };
  const post = (R, sun) => { gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.a.f); gl.blitFramebuffer(0, 0, R.W, R.H, 0, 0, R.W, R.H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const pass = (p, src, dst, W, H, fn) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, W, H); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(p.u.A, 0); fn && fn(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }, { w, h } = R.b;
    pass(brt, R.a.t, R.b.f, w, h); for (const k of [1, 2.2]) { pass(blr, R.b.t, R.c.f, w, h, u => gl.uniform2f(u.d, k / w, 0)); pass(blr, R.c.t, R.b.f, w, h, u => gl.uniform2f(u.d, 0, k / h)); }
    pass(cmp, R.a.t, null, R.W, R.H, u => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.b.t); gl.uniform1i(u.B, 1); gl.uniform2f(u.sun, sun[0] * .5 + .5, sun[1] * .5 + .5); gl.uniform1f(u.ry, 1); }); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.DEPTH_TEST); };
  const hexC = {}; const hex = h => hexC[h] || (hexC[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const o = {
    ok: true, cv, hex, t: 0, q: 1, w: 1, h: 1,
    cam: { eye: [0, 5, 20], tgt: [0, 0, 0], fov: .7, shift: 0 },
    pal: { a: '#2fb4e8', b: '#d8f5ff', fog: '#bfeafa', sky: [.62, .7, .8], gnd: [.42, .4, .42], sun: [.45, .62] }, fz: 55, R: 17,
    put(g, m, c, e = 0, al = 1) {
      const q = geos[g], tr = al < 1 || e === 2; let a = tr ? q.b : q.a, k = tr ? q.kb : q.k;
      if ((k + 1) * 21 > a.length) { const z = new Float32Array(a.length * 2); z.set(a); a = z; if (tr) q.b = z; else q.a = z; }
      a.set(m, k * 21); const h = typeof c === 'string' ? hex(c) : c; a[k * 21 + 16] = h[0]; a[k * 21 + 17] = h[1]; a[k * 21 + 18] = h[2]; a[k * 21 + 19] = al; a[k * 21 + 20] = e;
      if (tr) q.kb++; else q.k++;
    },
    // 部品リスト: [形, x,y,z, 大きさxyz, 回転xyz, 色, 発光, 透明]
    list(L, m, tint) { for (const p of L) o.put(p[0], M4.mul(m, M4.make(p[1], p[2], p[3], p[7] || 0, p[8] || 0, p[9] || 0, p[4], p[5], p[6])), tint && p[10] === '*' ? tint : p[10] === '*' ? '#ffffff' : p[10], p[11] || 0, p[12] || 1); },
    basis() { const c = o.cam, f = V.norm(V.sub(c.tgt, c.eye)), r = V.norm(V.cross(f, [0, 1, 0])), u = V.cross(r, f); return { f, r, u }; },
    size() { const d = Math.min(devicePixelRatio || 1, 2) * o.q, w = innerWidth, h = innerHeight; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; } o.w = w; o.h = h; },
    render(thumb) {
      const W = cv.width, H = cv.height, c = o.cam, { f, r, u } = o.basis(), t = 1 / Math.tan(c.fov / 2), asp = W / H, n = 1, F = 260;
      const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, c.eye), -V.dot(u, c.eye), V.dot(f, c.eye), 1]);
      const pr = new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, -c.shift, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), VP = M4.mul(pr, view);
      const S = V.norm([.45, .85, .5]), R = o.R, lf = [-S[0], -S[1], -S[2]], lr = V.norm(V.cross(lf, [0, 1, 0])), lu = V.cross(lr, lf), ct = o.shadowAt || c.tgt, D = 60;
      const LV = M4.mul(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / D, 0, 0, 0, 0, 1]), new Float32Array([lr[0], lu[0], -lf[0], 0, lr[1], lu[1], -lf[1], 0, lr[2], lu[2], -lf[2], 0, -V.dot(lr, ct), -V.dot(lu, ct), V.dot(lf, ct), 1]));
      for (const k in geos) { const q = geos[k]; q.up = 0; }
      const draw = tr => { for (const k in geos) { const q = geos[k], m = tr ? q.kb : q.k; if (!m) continue; gl.bindVertexArray(q.vao); if (q.up !== (tr ? 2 : 1)) { gl.bindBuffer(gl.ARRAY_BUFFER, q.inst); gl.bufferData(gl.ARRAY_BUFFER, (tr ? q.b : q.a).subarray(0, m * 21), gl.DYNAMIC_DRAW); q.up = tr ? 2 : 1; } gl.drawElementsInstanced(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0, m); } };
      gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SS, SS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.p); gl.uniformMatrix4fv(dep.u.LV, false, LV); draw(false);
      const Q = thumb ? null : target(W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, Q ? Q.ms : null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const p = o.pal, U = main.u;
      if (!thumb) { gl.useProgram(skyP.p); gl.uniform3fv(skyP.u.a, hex(p.a)); gl.uniform3fv(skyP.u.b, hex(p.b)); gl.uniform2fv(skyP.u.sun, p.sun); gl.uniform1f(skyP.u.asp, asp); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); }
      gl.useProgram(main.p); gl.uniformMatrix4fv(U.VP, false, VP); gl.uniformMatrix4fv(U.LV, false, LV); gl.uniform3fv(U.S, S); gl.uniform3fv(U.eye, c.eye); gl.uniform3fv(U.sky, p.sky); gl.uniform3fv(U.gnd, p.gnd); gl.uniform3fv(U.fog, hex(p.fog)); gl.uniform1f(U.fz, o.fz); gl.uniform1f(U.px, 1 / SS); gl.uniform1f(U.tm, performance.now() / 1000 % 1000); gl.uniform1f(U.th, thumb ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); gl.uniform1i(U.T, 0); draw(false);
      gl.enable(gl.BLEND); if (thumb) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); draw(true); gl.depthMask(true); gl.disable(gl.BLEND); if (Q) post(Q, p.sun);
      for (const k in geos) geos[k].k = geos[k].kb = 0;
    },
    // 画面の点 → 平面 z=0（または y=0）の位置
    pick(px, py, plane = 'z', at = 0) {
      const c = o.cam, { f, r, u } = o.basis(), t = Math.tan(c.fov / 2), x = (px / o.w * 2 - 1) * t * o.w / o.h, y = (1 - py / o.h * 2 - c.shift) * t;
      const d = [0, 1, 2].map(i => f[i] + r[i] * x + u[i] * y), i = plane === 'z' ? 2 : 1, k = (at - c.eye[i]) / d[i]; return c.eye.map((e, j) => e + d[j] * k);
    },
    unitPx() { const c = o.cam; return o.h / (2 * Math.tan(c.fov / 2) * Math.hypot(...V.sub(c.tgt, c.eye))); },
    thumb(fn, dist = 5.2, sz = 176) { const oc = o.cam; cv.width = cv.height = sz; o.cam = { eye: [dist * .5, dist * .4, dist * .85], tgt: [0, 0, 0], fov: .55, shift: 0 }; fn(); o.render(true); const k = document.createElement('canvas'); k.width = k.height = sz; k.getContext('2d').drawImage(cv, 0, 0); o.cam = oc; return k.toDataURL(); }
  };
  return o;
})();
