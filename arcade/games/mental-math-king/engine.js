// 小さな WebGL2 トゥーンエンジン。形をその場で描く方式（毎フレーム積み直し、形ごとにまとめて描画）
const E = (() => {
  let gl, cv, W = 1, H = 1, dpr = 1, ok = false;
  const meshes = {}, cache = new Map();
  const STRIDE = 24;

  // ---------- 行列 ----------
  const ident = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  };
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
  const look = (e, t) => {
    const f = norm(sub(e, t)), s = norm(cross([0,1,0], f)), u = cross(f, s);
    return { m: new Float32Array([s[0],u[0],f[0],0, s[1],u[1],f[1],0, s[2],u[2],f[2],0, -dot(s,e),-dot(u,e),-dot(f,e),1]), s, u, f };
  };

  let M = ident(); const stack = [];
  const push = () => stack.push(M.slice());
  const pop = () => { M = stack.pop(); };
  const tr = (x, y, z) => { for (let r = 0; r < 3; r++) M[12+r] += M[r]*x + M[4+r]*y + M[8+r]*z; };
  const rot = (i, j) => a => {
    if (!a) return; const c = Math.cos(a), s = Math.sin(a);
    for (let r = 0; r < 3; r++) { const p = M[i*4+r], q = M[j*4+r]; M[i*4+r] = p*c + q*s; M[j*4+r] = q*c - p*s; }
  };
  const rx = rot(1, 2), ry = rot(2, 0), rz = rot(0, 1);
  const sc = k => { for (let i = 0; i < 12; i++) M[i] *= k; };

  // ---------- 形 ----------
  function build(name, pos, nor, idx) {
    // 面の向きを法線にそろえる
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i], idx[i+1], idx[i+2]], P = k => [pos[k*3], pos[k*3+1], pos[k*3+2]];
      const n = cross(sub(P(b), P(a)), sub(P(c), P(a)));
      const m = [0,1,2].map(q => nor[a*3+q] + nor[b*3+q] + nor[c*3+q]);
      if (dot(n, m) < 0) { idx[i+1] = c; idx[i+2] = b; }
    }
    const v = new Float32Array(pos.length*2);
    for (let i = 0; i < pos.length/3; i++) for (let q = 0; q < 3; q++) { v[i*6+q] = pos[i*3+q]; v[i*6+3+q] = nor[i*3+q]; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const mk = () => ({ data: new Float32Array(STRIDE*64), n: 0 });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (let k = 0; k < 6; k++) { gl.enableVertexAttribArray(2+k); gl.vertexAttribPointer(2+k, 4, gl.FLOAT, false, STRIDE*4, k*16); gl.vertexAttribDivisor(2+k, 1); }
    gl.bindVertexArray(null);
    meshes[name] = { vao, ib, count: idx.length, solid: mk(), clear: mk() };
  }
  function lathe(name, prof, seg) {
    const p = [], n = [], ix = [];
    prof.forEach(([r, y, nr, ny]) => { const l = Math.hypot(nr, ny) || 1;
      for (let i = 0; i <= seg; i++) { const a = i/seg*Math.PI*2, c = Math.cos(a), s = Math.sin(a); p.push(r*c, y, r*s); n.push(nr/l*c, ny/l, nr/l*s); } });
    for (let j = 0; j < prof.length-1; j++) for (let i = 0; i < seg; i++) { const a = j*(seg+1)+i, b = a+seg+1; ix.push(a, b, a+1, a+1, b, b+1); }
    build(name, p, n, ix);
  }
  function rbox(name, r) {
    const g = [-.5, -.5+r*.45, -.5+r, .5-r, .5-r*.45, .5], p = [], n = [], ix = [], k = g.length, h = .5-r;
    for (let ax = 0; ax < 3; ax++) for (const sg of [-.5, .5]) {
      const base = p.length/3;
      for (const u of g) for (const v of g) {
        const q = []; q[ax] = sg; q[(ax+1)%3] = u; q[(ax+2)%3] = v;
        const c = q.map(x => Math.max(-h, Math.min(h, x))), m = norm(sub(q, c));
        p.push(c[0]+m[0]*r, c[1]+m[1]*r, c[2]+m[2]*r); n.push(...m);
      }
      for (let i = 0; i < k-1; i++) for (let j = 0; j < k-1; j++) { const a = base+i*k+j; ix.push(a, a+1, a+k, a+1, a+k+1, a+k); }
    }
    build(name, p, n, ix);
  }
  function torus(name, r, seg, sd) {
    const p = [], n = [], ix = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= sd; j++) {
      const a = i/seg*Math.PI*2, b = j/sd*Math.PI*2, q = .5-r+r*Math.cos(b);
      p.push(q*Math.cos(a), r*Math.sin(b), q*Math.sin(a)); n.push(Math.cos(b)*Math.cos(a), Math.sin(b), Math.cos(b)*Math.sin(a));
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < sd; j++) { const a = i*(sd+1)+j, b = a+sd+1; ix.push(a, b, a+1, a+1, b, b+1); }
    build(name, p, n, ix);
  }

  // ---------- シェーダー ----------
  const HEAD = `#version 300 es
precision highp float;precision highp int;`;
  const VIN = `layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in mat4 aM;layout(location=6)in vec4 aC;layout(location=7)in vec4 aX;
uniform mat4 uVP;uniform vec3 uBend;
vec3 bend(vec3 w){float d=max(0.,uBend.z-w.z);w.x+=uBend.x*d*d;w.y+=uBend.y*d*d;return w;}
vec3 nrm(){vec3 s=vec3(dot(aM[0].xyz,aM[0].xyz),dot(aM[1].xyz,aM[1].xyz),dot(aM[2].xyz,aM[2].xyz));return normalize(mat3(aM)*(aN/max(s,vec3(1e-6))));}`;
  const src = {
    main: [HEAD+VIN+`uniform mat4 uSM;out vec3 vW,vN,vR;out vec4 vC,vX,vS;void main(){vec4 w=aM*vec4(aP,1.);vR=w.xyz;vS=uSM*w;w.xyz=bend(w.xyz);vW=w.xyz;vN=nrm();vC=aC;vX=aX;gl_Position=uVP*w;}`,
    HEAD+`precision highp sampler2DShadow;in vec3 vW,vN,vR;in vec4 vC,vX,vS;out vec4 o;
uniform sampler2DShadow uSh;uniform vec3 uL,uEye,uSun,uAmb,uGnd,uFog;uniform vec2 uFogR;uniform float uScroll,uT;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);vec3 c=vC.rgb;float nl=dot(N,uL);
vec3 s=vS.xyz/vS.w*.5+.5;float sh=1.;if(all(greaterThan(s,vec3(0.)))&&all(lessThan(s,vec3(1.)))){float b=.0016+.003*(1.-max(nl,0.));s.z-=b;float t=1./1024.;
sh=(texture(uSh,s+vec3(t,t,0))+texture(uSh,s+vec3(-t,t,0))+texture(uSh,s+vec3(t,-t,0))+texture(uSh,s+vec3(-t,-t,0)))*.25;}
int P=int(vX.z+.5);vec2 g=vec2(vR.x,vR.z-uScroll);
if(P==1){float n=ns(g*.35)*.6+ns(g*1.3)*.4;c*=.9+.2*smoothstep(.42,.5,n);float k=ns(g*vec2(9.,5.));c*=1.+.13*step(.78,k);}
else if(P==2){vec2 q=g*.8;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float e=smoothstep(.44,.48,max(f.x,f.y));c*=mix(.94+.12*h2(floor(q)),.72,e);}
else if(P==3){float n=ns(g*vec2(.5,.5)+vec2(uT*.12,0))+.5*ns(g*1.4-vec2(uT*.2,uT*.1));float v=smoothstep(.72,.78,n);c=mix(c,c*1.8+vec3(.25,.18,.05),v);}
else if(P==4){c*=.93+.1*ns(g*6.);}
float lit=smoothstep(-.02,.1,nl)*sh,hi=smoothstep(.5,.62,nl)*sh;c=mix(c,c*c*1.25+vec3(.01,.0,.03),(1.-lit)*.4);
vec3 col=c*(mix(uGnd,uAmb,N.y*.5+.5)+uSun*(lit*.62+hi*.16));
float rim=pow(1.-max(dot(N,V),0.),3.)*(.35+.65*max(N.y,0.));col+=(uAmb*.35+uSun*.2)*rim*step(P==0?0.:9.,0.);
if(vX.y>0.){float sp=pow(max(dot(N,normalize(uL+V)),0.),24.+vX.y*60.);col+=smoothstep(.45,.6,sp)*vX.y*.75*(.3+.7*sh);}
col*=.95;vec3 k=max(col-.66,0.);col=min(col,.66)+k/(1.+k*2.4);col=mix(col,c*1.12,clamp(vC.a,0.,1.));
float d=length(uEye-vW);float f=smoothstep(uFogR.x,uFogR.y,d);col=mix(col,uFog,f*.92);
o=vec4(col,vX.w);}`],
    line: [HEAD+VIN+`uniform vec2 uRes;uniform float uW;out float vF;void main(){vec4 w=aM*vec4(aP,1.);w.xyz=bend(w.xyz);vec4 p=uVP*w;vec4 q=uVP*vec4(w.xyz+nrm()*.01,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*uRes;float l=length(d);if(l>0.)d/=l;
float k=uW*clamp(9./p.w,.22,1.25)*aX.x;p.xy+=d*k*2./uRes*p.w;vF=p.w;if(aX.x<=0.)p=vec4(2.,2.,2.,1.);gl_Position=p;}`,
    HEAD+`in float vF;out vec4 o;uniform vec3 uFog,uInk;uniform vec2 uFogR;void main(){o=vec4(mix(uInk,uFog,smoothstep(uFogR.x,uFogR.y,vF)*.95),1.);}`],
    shad: [HEAD+VIN+`void main(){gl_Position=uVP*(aM*vec4(aP,1.));}`, HEAD+`void main(){}`],
    sky: [HEAD+`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,1.,1.);}`,
    HEAD+`in vec2 v;out vec4 o;uniform vec3 uS,uU,uF,uTop,uMid,uLow,uL,uCl;uniform vec4 uPr;uniform float uT,uCloud,uStar;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=(v-uPr.zw)/uPr.xy;vec3 d=normalize(uS*q.x+uU*q.y-uF);float y=d.y;
vec3 c=mix(uLow,uMid,smoothstep(-.02,.22,y));c=mix(c,uTop,smoothstep(.15,.75,y));
float s=max(dot(d,uL),0.);c+=vec3(1.,.9,.65)*(pow(s,14.)*.22);c=mix(c,vec3(1.,.98,.86),smoothstep(.9965,.9972,s));
if(uStar>0.&&y>-.1){vec2 g=vec2(atan(d.x,-d.z)*26.,y*34.);vec2 i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 w=(vec2(h2(i+3.),h2(i+7.))-.5)*.6;float z=smoothstep(.09*r+.02,.0,length(f-w))*step(.72,r);c+=z*uStar*(.6+.4*sin(uT*2.+r*40.));}
if(uCloud>0.&&y>0.02){vec2 p=d.xz/(y+.16)*1.1+uT*.012;float n=ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;float k=smoothstep(.54,.6,n)*smoothstep(.02,.16,y)*uCloud;float b=smoothstep(.6,.72,n);c=mix(c,mix(uCl*.9,uCl,b),k*.9);}
o=vec4(c,1.);}`],
    part: [HEAD+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;layout(location=3)in vec2 aR;uniform mat4 uVP;uniform vec3 uS,uU,uBend;out vec2 v;out vec4 c;flat out float k;
void main(){float s=sin(aR.x),q=cos(aR.x);vec2 p=vec2(aQ.x*q-aQ.y*s,aQ.x*s+aQ.y*q)*aP.w;vec3 w=aP.xyz;float d=max(0.,uBend.z-w.z);w.x+=uBend.x*d*d;w.y+=uBend.y*d*d;w+=uS*p.x+uU*p.y;v=aQ*2.;c=aC;k=aR.y;gl_Position=uVP*vec4(w,1.);}`,
    HEAD+`in vec2 v;in vec4 c;flat in float k;out vec4 o;void main(){float r=length(v),a;
if(k<.5)a=pow(max(1.-r,0.),1.7);else if(k<1.5){vec2 q=abs(v);a=smoothstep(.0,.25,.22-q.x*q.y*3.-r*.16)*step(r,1.);}
else if(k<2.5)a=smoothstep(.16,.0,abs(r-.8));else if(k<3.5)a=1.;else a=smoothstep(1.,.86,r);
float add=(k>2.5)?1.:0.;o=vec4(c.rgb*c.a*a,c.a*a*add);}`]
  };
  const FS = HEAD+`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`;
  src.blur = [FS, HEAD+`in vec2 v;out vec4 o;uniform sampler2D uT0;uniform vec2 uD;uniform float uTh;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)*.12);vec3 s=texture(uT0,v+uD*float(i)).rgb;if(uTh>0.){float l=max(s.r,max(s.g,s.b)),m=min(s.r,min(s.g,s.b));s*=smoothstep(uTh,1.,l)*(.35+.65*smoothstep(.9,1.,m*.5+l*.5)+.5*(l-m));}c+=s*k;w+=k;}o=vec4(c/w,1.);}`];
  src.ao = [FS, HEAD+`in vec2 v;out vec4 o;uniform sampler2D uT0;uniform vec2 uP;
float z(vec2 p){float d=texture(uT0,p).r;return 104./(260.2-(d*2.-1.)*259.8);}
void main(){float c=z(v);if(c>70.){o=vec4(1.);return;}float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*3.14,s=0.;
for(int i=0;i<6;i++){float t=a+float(i)*.5236,r=(float(i)+1.)/6.;vec2 d=vec2(cos(t),sin(t))*min(uP*.55/c,vec2(.09))*r;float p=c-z(v+d),q=c-z(v-d);p=p>.6?0.:p;q=q>.6?0.:q;s+=clamp((p+q-.012*c*.2)*2.6,0.,1.)*step(-.9,p)*step(-.9,q);}
o=vec4(vec3(1.-min(s/6.*1.5,1.)*(1.-smoothstep(35.,70.,c))),1.);}`];
  src.post = [FS, HEAD+`in vec2 v;out vec4 o;uniform sampler2D uT0,uT1,uT2,uT3,uT4;uniform vec2 uC;uniform vec3 uSn,uDf;uniform float uB,uSp,uFv,uT;
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
void main(){vec2 d=v-uC;vec3 c=texture(uT0,v).rgb;if(uSp>0.){float r=smoothstep(.08,.6,length(d));for(int i=1;i<6;i++)c+=texture(uT0,v-d*float(i)*.016*uSp*r).rgb;c/=6.;}
if(uDf.z>0.){float a=texture(uT2,v).r;c*=mix(vec3(.6,.54,.7),vec3(1.),a);float dz=texture(uT4,v).r;dz=104./(260.2-(dz*2.-1.)*259.8);c=mix(c,texture(uT3,v).rgb,smoothstep(uDf.x*1.5,uDf.x*4.5,dz)*uDf.y);}
vec3 b=texture(uT1,v).rgb;c+=b*uB;if(uSn.z>0.){vec3 g=vec3(0.);vec2 st=(uSn.xy-v)/14.;for(int i=0;i<14;i++)g+=texture(uT1,clamp(v+st*float(i),0.,1.)).rgb*(1.-float(i)/18.);c+=g/14.*uSn.z*vec3(1.,.86,.62);}float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);
float e=length(d*vec2(1.,.9));c*=1.-.26*smoothstep(.42,1.,e);
if(uFv>0.){vec2 q=abs(v-.5)*2.;float g=pow(max(q.x,q.y),5.);c=mix(c,c*.6+hue(atan(d.y,d.x)*.159*2.+uT*.35)*.75,g*uFv*.75);}o=vec4(c,1.);}`];
  const post = { bloom: .42, spd: 0, fev: 0, hq: true, focus: 7, dof: .6 }; let dT, smF = [], smT = [], sunV = [0,0,0], msF, reF, msC, msD, tex = [], bF = [], pw = 0, ph = 0;
  const mkT = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR],[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  const mkF = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
  function targets() { const w = cv.width, h = cv.height; if (pw === w && ph === h) return; pw = w; ph = h; [msF, reF, ...bF].forEach(f => f && gl.deleteFramebuffer(f)); [...tex, ...smT, dT].forEach(t => t && gl.deleteTexture(t)); smF.forEach(f => gl.deleteFramebuffer(f)); [msC, msD].forEach(r => r && gl.deleteRenderbuffer(r));
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = (f, a) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); return r; };
    msF = mkF(); msC = rb(gl.RGBA8, gl.COLOR_ATTACHMENT0); msD = rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); const a = Math.max(1, w>>2), b = Math.max(1, h>>2); tex = [mkT(w, h), mkT(a, b), mkT(a, b)]; reF = mkF(tex[0]);
    dT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST],[gl.TEXTURE_MAG_FILTER, gl.NEAREST],[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dT, 0);
    smT = [mkT(w>>1||1, h>>1||1), mkT(w>>1||1, h>>1||1), mkT(a, b), mkT(a, b)]; smF = smT.map(t => mkF(t)); bF = [mkF(tex[1]), mkF(tex[2])]; }
  function finish(t) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, reF); gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT|(post.hq ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(pVao); gl.activeTexture(gl.TEXTURE0); const a = pw>>2, b = ph>>2; let u = use('blur'); gl.uniform1i(u.uT0, 0); gl.viewport(0, 0, a, b);
    [[0, 0, 1.4/a, 0, .9],[1, 1, 0, 1.4/b, 0],[0, 2, 3/a, 0, 0],[1, 1, 0, 3/b, 0]].forEach(([f, s, x, y, th]) => { gl.bindFramebuffer(gl.FRAMEBUFFER, bF[f]); gl.bindTexture(gl.TEXTURE_2D, tex[s]); gl.uniform2f(u.uD, x, y); gl.uniform1f(u.uTh, th); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    if (post.hq) { const w2 = pw>>1, h2 = ph>>1, bl = (f, t, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, smF[f]); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform2f(u.uD, x, y); gl.uniform1f(u.uTh, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      bl(2, tex[0], 1.1/a, 0); bl(3, smT[2], 0, 1.1/b); gl.viewport(0, 0, w2, h2); u = use('ao'); gl.uniform1i(u.uT0, 0); gl.uniform2f(u.uP, pr[0]*.5, pr[1]*.5); gl.bindFramebuffer(gl.FRAMEBUFFER, smF[0]); gl.bindTexture(gl.TEXTURE_2D, dT); gl.drawArrays(gl.TRIANGLES, 0, 3); u = use('blur'); gl.uniform1i(u.uT0, 0); bl(1, smT[0], .9/w2, 0); bl(0, smT[1], 0, .9/h2); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); u = use('post'); [smT[0], smT[3], dT].forEach((t, i) => { gl.activeTexture(gl.TEXTURE2+i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u['uT'+(i+2)], i+2); }); gl.activeTexture(gl.TEXTURE0); gl.uniform3f(u.uDf, post.focus, post.dof, post.hq ? 1 : 0); gl.uniform3fv(u.uSn, sunV); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[2]); gl.uniform1i(u.uT0, 0); gl.uniform1i(u.uT1, 1); gl.uniform2f(u.uC, ndc[0]*.5+.5, ndc[1]*.5+.5); gl.uniform1f(u.uB, post.bloom); gl.uniform1f(u.uSp, post.spd); gl.uniform1f(u.uFv, post.fev); gl.uniform1f(u.uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, null); for (let i = 2; i < 5; i++) { gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D, null); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  const prog = {};
  function compile(n, [v, f]) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(n + ': ' + gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(n + ': ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    prog[n] = { p, u };
  }

  let sTex, sFbo, pVao, pBuf; const PMAX = 900, pData = new Float32Array(PMAX*10);
  function init(canvas) {
    cv = canvas; pw = ph = 0; msF = reF = msC = msD = null; tex = []; bF = []; smT = []; smF = []; dT = null; gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    try {
      for (const k in src) compile(k, src[k]);
      rbox('box', .06); rbox('rb', .22);
      const sp = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI/2 + i/14*Math.PI; sp.push([.5*Math.cos(a), .5*Math.sin(a), Math.cos(a), Math.sin(a)]); } lathe('sph', sp, 22);
      const dm = [[0,0,0,-1],[.49,0,0,-1]]; for (let i = 0; i <= 7; i++) { const a = i/7*Math.PI/2; dm.push([.5*Math.cos(a), .5*Math.sin(a), Math.cos(a), Math.sin(a)]); } lathe('dome', dm, 22);
      const cy = [[0,-.5,0,-1],[.45,-.5,0,-1],[.5,-.45,1,0],[.5,.45,1,0],[.45,.5,0,1],[0,.5,0,1]]; lathe('cyl', cy, 20); lathe('hex', cy, 6);
      lathe('blade', [[.5,-.5,.7,.3],[0,.5,.7,.3]], 3); lathe('cone', [[0,-.5,0,-1],[.46,-.5,0,-1],[.5,-.46,.9,.4],[.05,.46,.9,.4],[0,.5,0,1]], 18);
      lathe('gem', [[0,-.5,0,-1],[.3,.08,.9,-.4],[.3,.16,.9,.4],[0,.5,.2,1]], 6);
      torus('tor', .1, 26, 10); torus('ring', .03, 40, 8);
      sTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sTex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR],[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      sFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sTex, 0);
      gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      pVao = gl.createVertexArray(); gl.bindVertexArray(pVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      pBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferData(gl.ARRAY_BUFFER, pData.byteLength, gl.DYNAMIC_DRAW);
      [[1,4,0],[2,4,16],[3,2,32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null); ok = true;
    } catch (e) { console.error(e); ok = false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; });
    cv.addEventListener('webglcontextrestored', () => { cache.clear(); init(cv); });
    return ok;
  }

  // ---------- 描く命令 ----------
  const rgb = h => { let c = cache.get(h); if (!c) cache.set(h, c = [(h>>16&255)/255, (h>>8&255)/255, (h&255)/255]); return c; };
  const NO = {};
  const shape = name => (x, y, z, sx, sy, sz, col, o = NO) => {
    if (!ok) return;
    const b = o.a !== undefined && o.a < 1 ? meshes[name].clear : meshes[name].solid;
    if ((b.n+1)*STRIDE > b.data.length) { const n = new Float32Array(b.data.length*2); n.set(b.data); b.data = n; }
    const d = b.data, i = b.n++*STRIDE, c = rgb(col), f = flash;
    for (let r = 0; r < 3; r++) { d[i+r] = M[r]*sx; d[i+4+r] = M[4+r]*sy; d[i+8+r] = M[8+r]*sz; d[i+12+r] = M[r]*x + M[4+r]*y + M[8+r]*z + M[12+r]; }
    d[i+3] = d[i+7] = d[i+11] = 0; d[i+15] = 1;
    d[i+16] = c[0]+(1-c[0])*f; d[i+17] = c[1]+(1-c[1])*f; d[i+18] = c[2]+(1-c[2])*f; d[i+19] = Math.max(o.e||0, f);
    d[i+20] = o.o === undefined ? 1 : o.o; d[i+21] = o.g||0; d[i+22] = o.p||0; d[i+23] = o.a === undefined ? 1 : o.a;
  };
  let flash = 0; const setFlash = v => { flash = Math.max(0, Math.min(1, v)); };

  // ---------- 粒 ----------
  const parts = [];
  const spawn = p => { if (parts.length < PMAX) parts.push(Object.assign({ x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,s:.3,s2:0,l:1,t:0,c:0xffffff,k:0,r:0,vr:0,a:1,drag:0 }, p)); };
  const burst = (x, y, z, n, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random()*6.283, b = Math.random()*2-1, q = Math.sqrt(1-b*b), v = (o.v||4)*(.4+Math.random()*.6); const cs = o.cs || [o.c||0xffffff];
    spawn({ x, y, z, ...o, vx: Math.cos(a)*q*v+(o.vx||0), vy: b*v+(o.up||0), vz: Math.sin(a)*q*v+(o.vz||0), c: cs[i%cs.length], l: (o.l||.7)*(.6+Math.random()*.6), s: (o.s||.3)*(.6+Math.random()*.7), r: Math.random()*6, vr: (Math.random()-.5)*8 }); } };
  const stepParts = dt => { for (let i = parts.length-1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t >= p.l) { parts[i] = parts[parts.length-1]; parts.pop(); continue; }
    const q = Math.exp(-p.drag*dt); p.vx *= q; p.vy = p.vy*q - p.g*dt; p.vz *= q; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; p.r += p.vr*dt; } };

  // ---------- カメラと描画 ----------
  const cam = { e: [0,3,8], t: [0,1,0], fov: .8, minA: .9, rect: null, shake: 0 };
  const env = { top: 0x2f8df0, mid: 0x7cc9ff, low: 0xd9f3ff, cl: 0xffffff, cloud: 1, star: 0, sun: [.5,.8,.45], sunC: 0xfff0d0, amb: 0x9cb4e0, gnd: 0x6a7a90, fog: 0xc8e8fb, f0: 30, f1: 95, bend: [0,0,0], focus: [0,0,0], area: 11, ink: 0x1a1740, scroll: 0 };
  let VP = ident(), V = null, pr = [1,1,0,0], ndc = [0,0];
  const resize = q => { dpr = Math.min(window.devicePixelRatio||1, 2)*q; W = cv.clientWidth||1; H = cv.clientHeight||1; const w = Math.round(W*dpr), h = Math.round(H*dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  function setCam() {
    const r = cam.rect || { x: 0, y: 0, w: W, h: H }, k = cam.shake, j = () => (Math.random()-.5)*k;
    const px = Math.min(r.h, r.w/cam.minA)/2/Math.tan(cam.fov/2), sx = 2*px/W, sy = 2*px/H;
    ndc = [(r.x+r.w/2)/W*2-1, 1-(r.y+r.h/2)/H*2];
    V = look([cam.e[0]+j(), cam.e[1]+j(), cam.e[2]+j()], cam.t);
    const n = .2, f = 260, P = new Float32Array([sx,0,0,0, 0,sy,0,0, -ndc[0],-ndc[1],-(f+n)/(f-n),-1, 0,0,-2*f*n/(f-n),0]);
    VP = mul(P, V.m); pr = [sx, sy, ndc[0], ndc[1]];
  }
  const project = (x, y, z) => { const d = Math.max(0, env.bend[2]-z); x += env.bend[0]*d*d; y += env.bend[1]*d*d;
    const w = VP[3]*x+VP[7]*y+VP[11]*z+VP[15]; return { x: ((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5)*W, y: (.5-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5)*H, w }; };
  const use = n => { gl.useProgram(prog[n].p); return prog[n].u; };
  const drawAll = key => { for (const k in meshes) { const m = meshes[k], b = m[key]; if (!b.n) continue; gl.bindVertexArray(m.vao);
    if (b.up !== frame) { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferData(gl.ARRAY_BUFFER, b.data.subarray(0, b.n*STRIDE), gl.DYNAMIC_DRAW); }
    gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0, b.n); } };
  let frame = 0;
  function begin() { M = ident(); stack.length = 0; flash = 0; for (const k in meshes) meshes[k].solid.n = meshes[k].clear.n = 0; }
  function render(t) {
    if (!ok) return; frame++; setCam();
    const L = norm(env.sun), v3 = (l, c) => gl.uniform3fv(l, rgb(c));
    { const q = -dot(V.f, L), x = (dot(V.s, L)/q*pr[0]+pr[2])*.5+.5, y = (dot(V.u, L)/q*pr[1]+pr[3])*.5+.5; sunV = q > .15 && post.hq ? [x, y, Math.max(0, 1-Math.max(0, Math.hypot(x-.5, y-.5)-.6)*1.6)*1.1] : [0, 0, 0]; }
    // 影
    const F = env.focus, a = env.area, lv = look([F[0]+L[0]*40, F[1]+L[1]*40, F[2]+L[2]*40], F).m;
    const SM = mul(new Float32Array([1/a,0,0,0, 0,1/a,0,0, 0,0,-2/80,0, 0,0,-1,1]), lv);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sFbo); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.cullFace(gl.BACK);
    let u = use('shad'); gl.uniformMatrix4fv(u.uVP, false, SM); drawAll('solid');
    // 本描画
    targets(); gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT);
    const main = key => { u = use('main'); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uSM, false, SM); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sTex); gl.uniform1i(u.uSh, 0);
      gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uEye, cam.e); gl.uniform3fv(u.uBend, env.bend); v3(u.uSun, env.sunC); v3(u.uAmb, env.amb); v3(u.uGnd, env.gnd); v3(u.uFog, env.fog); gl.uniform2f(u.uFogR, env.f0, env.f1); gl.uniform1f(u.uScroll, env.scroll); gl.uniform1f(u.uT, t); drawAll(key); };
    main('solid');
    gl.cullFace(gl.FRONT); u = use('line'); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uBend, env.bend); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform1f(u.uW, 2.1*dpr); v3(u.uFog, env.fog); v3(u.uInk, env.ink); gl.uniform2f(u.uFogR, env.f0, env.f1); drawAll('solid'); gl.cullFace(gl.BACK);
    // 空
    gl.depthFunc(gl.LEQUAL); u = use('sky'); gl.uniform3fv(u.uS, V.s); gl.uniform3fv(u.uU, V.u); gl.uniform3fv(u.uF, V.f); v3(u.uTop, env.top); v3(u.uMid, env.mid); v3(u.uLow, env.low); v3(u.uCl, env.cl); gl.uniform3fv(u.uL, L); gl.uniform4fv(u.uPr, pr); gl.uniform1f(u.uT, t); gl.uniform1f(u.uCloud, env.cloud); gl.uniform1f(u.uStar, env.star);
    gl.bindVertexArray(pVao); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // すきとおる物
    gl.enable(gl.BLEND); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); main('clear');
    // 粒
    if (parts.length) {
      parts.forEach((p, i) => { const k = p.t/p.l, c = rgb(p.c), o = i*10; pData[o]=p.x; pData[o+1]=p.y; pData[o+2]=p.z; pData[o+3]=p.s+(p.s2-p.s)*k; pData[o+4]=c[0]; pData[o+5]=c[1]; pData[o+6]=c[2]; pData[o+7]=p.a*Math.min(1,(1-k)*2); pData[o+8]=p.r; pData[o+9]=p.k; });
      gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('part'); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uS, V.s); gl.uniform3fv(u.uU, V.u); gl.uniform3fv(u.uBend, env.bend);
      gl.bindVertexArray(pVao); gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pData.subarray(0, parts.length*10)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, parts.length);
    }
    gl.depthMask(true); finish(t); gl.bindVertexArray(null);
  }
  return { init, resize, begin, render, push, pop, tr, rx, ry, rz, sc, cam, env, project, spawn, burst, stepParts, parts, setFlash, post, get ok() { return ok; },
    box: shape('box'), rb: shape('rb'), sph: shape('sph'), dome: shape('dome'), cyl: shape('cyl'), hex: shape('hex'), cone: shape('cone'), gem: shape('gem'), tor: shape('tor'), ring: shape('ring'), blade: shape('blade') };
})();
