/* HEALTH QUEST KING - small WebGL2 engine. Immediate mode: scenes call m()/mr() every frame. */
'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- matrices (column major) ---------- */
const M4 = {
  mul(a, b, o = new Float32Array(16)) {
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(f, as, n, r) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (r + n) / (n - r); o[11] = -1; o[14] = 2 * r * n / (n - r); return o; },
  ortho(s, n, r) { const o = new Float32Array(16); o[0] = o[5] = 1 / s; o[10] = 2 / (n - r); o[14] = (r + n) / (n - r); o[15] = 1; return o; },
  look(e, t) {
    const z = V.norm(V.sub(e, t)), x = V.norm(V.cross(Math.abs(z[1]) > .999 ? [0, 0, -1] : [0, 1, 0], z)), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  }
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, len: a => Math.hypot(...a)
};

/* ---------- meshes ---------- */
function grid(nu, nv, f) {
  const p = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  return { p, ix };
}
function join(...gs) { const o = { p: [], ix: [] }; for (const g of gs) { const b = o.p.length / 6; o.p = o.p.concat(g.p); o.ix = o.ix.concat(g.ix.map(i => i + b)); } return o; }
const MESH = {
  sph: grid(22, 14, (u, v) => { const a = -u * TAU, b = v * Math.PI, x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a); return [x, y, z, x, y, z]; }),
  dome: grid(22, 8, (u, v) => { const a = -u * TAU, b = v * Math.PI / 2, x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a); return [x, y, z, x, y, z]; }),
  cap: grid(14, 14, (u, v) => { const a = -u * TAU, b = v * Math.PI, x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a); return [x * .5, y * .5 + (v < .5 ? .5 : -.5), z * .5, x, y, z]; }),
  tor: tor(.3), ring: tor(.09),
  cyl: rev([[0, .5, 0, 1], [.94, .5, 0, 1], [.98, .485, .7, .7], [1, .44, 1, 0], [1, -.44, 1, 0], [.98, -.485, .7, -.7], [.94, -.5, 0, -1], [0, -.5, 0, -1]]),
  cone: rev([[0, .5, .3, 1], [.05, .48, .7, .6], [.97, -.44, .9, .4], [1, -.48, .8, -.5], [.93, -.5, 0, -1], [0, -.5, 0, -1]]),
  tear: rev([[0, .5, .1, 1], [.55, .42, .6, .8], [.92, .2, .95, .3], [1, .02, 1, -.05], [.86, -.18, .95, -.3], [.55, -.34, .9, -.45], [.2, -.47, .9, -.4], [0, -.5, .5, -1]]),
  blade: grid(5, 3, (u, v) => { const a = -u * TAU, r = 1 - v; return [Math.cos(a) * r, v - .5, Math.sin(a) * r, Math.cos(a) * .6, .8, Math.sin(a) * .6]; }),
  arc: grid(16, 8, (u, v) => { const a = Math.PI * (1.14 + u * .72), b = v * TAU, r = .15 * Math.sin(Math.PI * (.12 + u * .76)), x = Math.cos(b) * Math.cos(a), y = Math.cos(b) * Math.sin(a), z = Math.sin(b); return [Math.cos(a) + r * x, Math.sin(a) + r * y, r * z, x, y, z]; }),
  bowl: rev([[0, -.5, 0, -1], [.5, -.5, .3, -1], [.8, -.15, .8, -.6], [1, .5, 1, -.2], [.92, .5, -.4, 1], [.72, -.1, -.8, .6], [0, -.36, 0, 1]]),
  box: rbox(.12), cube: rbox(.02)
};
function rev(pr) { return grid(24, pr.length - 1, (u, v) => { const q = pr[Math.round(v * (pr.length - 1))], a = -u * TAU, l = Math.hypot(q[2], q[3]); return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a), q[2] * Math.cos(a) / l, q[3] / l, q[2] * Math.sin(a) / l]; }); }
function tor(r) { return grid(30, 10, (u, v) => { const a = u * TAU, b = v * TAU, x = Math.cos(b) * Math.cos(a), y = Math.cos(b) * Math.sin(a), z = Math.sin(b); return [Math.cos(a) + r * x, Math.sin(a) + r * y, r * z, x, y, z]; }); }
function rbox(r) {
  const n = 6, F = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]], st = [-.5, -.5 + r * .4, -.5 + r, 0, .5 - r, .5 - r * .4, .5];
  return join(...F.map(([a, b, c, s]) => grid(n, n, (u, v) => {
    const q = [0, 0, 0]; q[a] = st[Math.round(u * n)] * -s; q[b] = st[Math.round(v * n)]; q[c] = .5 * s;
    const k = q.map(x => clamp(x, -.5 + r, .5 - r)), d = V.norm(V.sub(q, k)); return [...k.map((x, i) => x + d[i] * r), ...d];
  })));
}

const SHD = {}, shade = c => SHD[c] || (SHD[c] = '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * .86).toString(16).padStart(2, '0')).join(''));
const COL = {};
const col = h => COL[h] || (COL[h] = [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)));

/* gloss 0-1 is a plain toy surface. Whole numbers above pick a material: 2 water, 3 ground, 4 path, 5 skin, 6 hair */
const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 a0;layout(location=3)in vec4 a1;layout(location=4)in vec4 a2;layout(location=5)in vec4 a3;layout(location=6)in vec4 c;layout(location=7)in vec2 q;
uniform mat4 uVP,uL;uniform float uBend,uT;
out vec3 vn,vw,vo;out vec4 vc,vs;out vec2 vq;
void main(){mat4 M=mat4(a0,a1,a2,a3);vec4 w=M*vec4(p,1.);if(q.y>6.5){float k=p.y+.5;w.x+=k*k*.16*sin(uT*2.1+a3.x*1.7+a3.z*.9);w.z+=k*k*.07*sin(uT*1.6+a3.x);}
vo=w.xyz;vs=uL*w;vn=mat3(M)*(n/vec3(dot(a0.xyz,a0.xyz),dot(a1.xyz,a1.xyz),dot(a2.xyz,a2.xyz)));
float dz=max(0.,-w.z);w.y-=dz*dz*uBend;vw=w.xyz;vc=c;vq=q;gl_Position=uVP*w;}`;
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn2(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 tm(vec3 r){r=r/(1.+max(r-.72,0.)*.62);return pow(max(r,0.),vec3(1./2.2));}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vn,vw,vo;in vec4 vc,vs;in vec2 vq;out vec4 o;
uniform vec3 uEye,uSun,uSunC,uAmb,uGnd,uFog,uSky;uniform vec2 uFr;uniform sampler2DShadow uS;uniform float uSh,uT,uScr,uLin;uniform vec4 uIsl;
${NOISE}
void main(){vec3 n=normalize(vn),v=normalize(uEye-vw);if(dot(n,v)<0.&&vq.x<.99)n=-n;float mt=vq.y>1.5?floor(vq.y+.02):0.,gl=mt>0.?.1:vq.y;vec3 c=vc.rgb;vec2 g=vec2(vo.x,vo.z-uScr);
if(mt==2.){vec2 a=vo.xz;vec2 d=vec2(0);d+=vec2(.8,.5)*cos(dot(a,vec2(.8,.5))*1.3+uT*1.1);d+=vec2(-.5,.9)*cos(dot(a,vec2(-.5,.9))*2.1+uT*1.5);d+=vec2(.3,-1.)*cos(dot(a,vec2(.3,-1.))*3.7+uT*2.2)*.7;d+=(vec2(vn2(a*2.4+uT*.5),vn2(a*2.4-uT*.4+9.))-.5)*1.6;float far=clamp(1.-length(uEye-vw)/70.,.12,1.);n=normalize(vec3(-d.x*.11*far,1.,-d.y*.11*far));
if(uIsl.z>0.){float r=length((a-uIsl.xy)/uIsl.zw)-1.;c=mix(c*1.35+vec3(.02,.22,.2),c,smoothstep(0.,.55,r));float w=sin(r*46.-uT*1.4+vn2(a*.9)*5.);float fo=smoothstep(.62,.95,w)*smoothstep(.22,.0,r)+smoothstep(.035,.0,r+.012*sin(uT+a.x));c=mix(c,vec3(1.),clamp(fo,0.,1.)*.85);}}
else if(mt==3.&&n.y>.5){float a=fbm(g*.42),b=vn2(g*3.1),f=vn2(g*vec2(17.,11.));c*=mix(.74,1.2,a)*mix(.93,1.07,b)*mix(.92,1.08,f);c=mix(c,c*vec3(1.16,1.1,.7),smoothstep(.5,.8,fbm(g*.17+3.)));}
else if(mt==4.&&n.y>.5){float a=fbm(g*.7),f=vn2(g*22.);c*=mix(.86,1.1,a)*mix(.94,1.06,f);c*=1.-.16*smoothstep(2.6,3.7,abs(vo.x))*step(.001,uFr.x);}
float l=dot(n,uSun);float s=1.;
if(uSh>0.){vec3 q=vs.xyz*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(uS,vec3(q.xy+vec2(i,j)*uSh*1.25,q.z-.0027));s/=9.;vec2 e=smoothstep(.42,.5,abs(q.xy-.5));s=mix(s,1.,max(e.x,e.y));}}
float d=smoothstep(-.12,.8,l)*s;vec3 a=mix(uGnd,uAmb,n.y*.5+.5);float nv=max(dot(n,v),0.),f=pow(1.-nv,3.);
if(mt==5.){d=smoothstep(-.35,.8,l)*mix(.25,1.,s);a=mix(uAmb,uGnd*.5+uAmb*.5,.35);vec3 sss=c*vec3(1.15,.62,.5)*smoothstep(-.35,.15,l)*(1.-smoothstep(.1,.6,l))*.35;c+=sss*.6;}
vec3 r=c*(a+uSunC*d);r+=f*uAmb*(.14+.3*c)*(mt==3.||mt==4.?.3:1.);vec3 h=normalize(uSun+v);
r+=pow(max(dot(n,h),0.),48.)*gl*s*uSunC*1.1;if(gl>.6){vec3 rf=reflect(-v,n);r+=mix(uGnd,uSky*1.3,smoothstep(-.1,.5,rf.y))*(.05+.45*f)*gl*.6;}
if(mt==6.){float t=sqrt(max(0.,1.-pow(dot(normalize(vec3(0,1,0)-n*n.y),h),2.)));r+=pow(max(dot(n,normalize(uSun*.7+v+vec3(0,.5,0))),0.),26.)*(.16+c*1.6)*(.35+.65*s);}
if(mt==2.){vec3 rf=reflect(-v,n);float fr=.06+.75*pow(1.-max(dot(n,v),0.),4.);r=c*(a*.75+uSunC*.5*mix(.6,1.,s));r=mix(r,mix(uFog,uSky,smoothstep(0.,.45,rf.y)),fr*.8);r+=pow(max(dot(n,h),0.),240.)*uSunC*2.6+smoothstep(.9965,1.,dot(n,normalize(vec3(.12,.95,.3)+v*.4)))*.5;}
r=mix(r,c*(uLin>.5?1.2+vc.a*.75:1.25)+f*.12,vc.a);
float z=length(uEye-vw),fg=smoothstep(uFr.x,uFr.y,z);r=mix(r,uFog,fg*(1.-vc.a*.6));
o=vec4(uLin>.5?min(r,vec3(12.)):tm(r),vq.x);}`;
const DS = `#version 300 es
precision highp float;void main(){}`;
const SV = `#version 300 es
out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
const SF = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec3 uT,uB,uX,uY,uZ,uSp,uSc;uniform vec2 uK;uniform float uTi,uCl,uSt,uLin;
${NOISE}
void main(){vec2 q=(u*2.-1.)*uK;vec3 d=normalize(uX*q.x+uY*q.y-uZ);float y=d.y;vec3 c=mix(uB,uT,pow(smoothstep(-.03,.62,y),.72));
c+=uB*exp(-max(y,0.)*9.)*.12;vec3 sp=normalize(uSp);float sd=max(dot(d,sp),0.);c+=uSc*(pow(sd,900.)*9.+pow(sd,60.)*.35+pow(sd,7.)*.16);
if(uCl>0.&&y>.015){vec2 p=d.xz/(y+.13);float n=fbm(p*.75+vec2(uTi*.012,0.)),m=fbm(p*.75+vec2(uTi*.012,0.)+vec2(.10,.16));float k=smoothstep(.47,.72,n);vec3 w=mix(uB*.95+.12,vec3(1.18,1.14,1.08),clamp(.55+(n-m)*3.4,0.,1.));c=mix(c,w,k*uCl*smoothstep(.02,.16,y));}
if(uSt>0.&&y>0.){vec2 p=d.xz/(y+.35)*42.;vec2 i=floor(p);float h=h2(i);vec2 f=fract(p)-.5;c+=uSt*step(.93,h)*smoothstep(.22,.0,length(f+(h2(i+3.)-.5)*.5))*(1.2+sin(uTi*2.+h*90.))*vec3(1.,.95,.8);float mw=fbm(d.xz/(y+.35)*2.2);c+=uSt*pow(mw,3.)*vec3(.5,.35,.9)*.5;}
o=vec4(uLin>.5?c:tm(c),1.);}`;
/* post: small blurs, ambient occlusion, then the final mix */
const PB = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uM;
void main(){if(uM<.5){vec3 s=vec3(0);for(int i=0;i<4;i++)s+=min(texture(uA,u+(vec2(i&1,i>>1)-.5)*uD).rgb,vec3(9.));o=vec4(s*.25,1.);}
else if(uM<1.5){vec3 s=vec3(0);for(int i=0;i<4;i++)s+=min(texture(uA,u+(vec2(i&1,i>>1)-.5)*uD).rgb,vec3(9.));s*=.25;float l=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(1.25,2.4,l),1.);}
else{vec3 s=texture(uA,u).rgb*.227;s+=(texture(uA,u+uD*1.385).rgb+texture(uA,u-uD*1.385).rgb)*.316;s+=(texture(uA,u+uD*3.231).rgb+texture(uA,u-uD*3.231).rgb)*.0702;o=vec4(s,1.);}}`;
const AO = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform highp sampler2D uZ;uniform vec2 uK,uP;
float ld(vec2 q){float z=texture(uZ,q).r*2.-1.;return 2.*.1*220./(220.1-z*219.9);}
vec2 sn(vec2 q){return(floor(q/uP)+.5)*uP;}
void main(){vec2 u0=sn(u+uP*.01);float z=ld(u0);if(z>60.){o=vec4(1.);return;}vec2 k=uK;vec3 p=vec3((u0*2.-1.)*k*z,-z);
vec2 e=uP;float zr=ld(u0+vec2(e.x,0)),zl=ld(u0-vec2(e.x,0)),zu=ld(u0+vec2(0,e.y)),zd=ld(u0-vec2(0,e.y));
vec3 dx=abs(zr-z)<abs(z-zl)?vec3(((u0+vec2(e.x,0))*2.-1.)*k*zr,-zr)-p:p-vec3(((u0-vec2(e.x,0))*2.-1.)*k*zl,-zl);vec3 dy=abs(zu-z)<abs(z-zd)?vec3(((u0+vec2(0,e.y))*2.-1.)*k*zu,-zu)-p:p-vec3(((u0-vec2(0,e.y))*2.-1.)*k*zd,-zd);vec3 n=normalize(cross(dx,dy));
float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;float R=.62;
for(int i=0;i<10;i++){float r=(float(i)+.5)/10.,t=a+float(i)*2.4;vec2 q=sn(u0+vec2(cos(t),sin(t))*r*R/(z*k)*.5);float sz=ld(q);vec3 w=vec3((q*2.-1.)*k*sz,-sz)-p;float l=length(w);s+=max(0.,dot(n,w)/(l+.001)-.12)*smoothstep(R*1.6,R*.3,l);}
o=vec4(vec3(clamp(1.-s*.24,0.,1.)),1.);}`;
const PF = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uA,uH,uB1,uB2,uO;uniform highp sampler2D uZ;uniform vec2 uP;uniform vec4 uDf;uniform vec4 uFx;uniform float uAo;
${NOISE}
float ld(vec2 q){float z=texture(uZ,q).r*2.-1.;return 44./(220.1-z*219.9);}
void main(){vec3 c=texture(uA,u).rgb;float z=ld(u);
if(uFx.x>0.){vec2 d=(u-.5)*uFx.x;float e=smoothstep(.22,.7,length((u-.5)*vec2(1.,.8))),j=h2(gl_FragCoord.xy);for(int i=0;i<6;i++)c+=texture(uA,u-d*(float(i)+j)*.016*e).rgb;c/=7.;}
if(uAo>.5){float a=0.;for(int i=0;i<4;i++)a+=texture(uO,u+(vec2(i&1,i>>1)-.5)*uP*4.).r;a*=.25;c*=mix(vec3(1.),mix(vec3(.30,.20,.38),vec3(1.),a),1.-smoothstep(24.,50.,z));}
if(uDf.z>0.&&z<150.){float k=clamp((abs(z-uDf.x)-uDf.y)/uDf.w,0.,1.)*uDf.z;c=mix(c,texture(uH,u).rgb,k);}
c+=texture(uB1,u).rgb*.34+texture(uB2,u).rgb*.36;c*=.93;c+=uFx.y;
c=tm(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.13);c=mix(c,c*c*(3.-2.*c),.16);vec2 q=(u-.5)*vec2(.9,1.);c*=1.-dot(q,q)*.34*uFx.z;c+=(h2(gl_FragCoord.xy)-.5)/200.;o=vec4(c,1.);}`;

function makeEngine(cv, icon) {
  const gl = cv.getContext('webgl2', { antialias: !!icon, alpha: !!icon, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  const hdr = !icon && !!gl.getExtension('EXT_color_buffer_float') && (gl.getExtension('OES_texture_float_linear'), true);
  const main = prog(VS, FS), dep = prog(VS, DS), sky = prog(SV, SF), F = 22, B = {}, blur = hdr && prog(SV, PB), aop = hdr && prog(SV, AO), fin = hdr && prog(SV, PF);
  for (const k in MESH) {
    const g = MESH[k], vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), nb = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.p), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.ix), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, nb);
    for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, i < 5 ? 4 : 2, gl.FLOAT, false, F * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
    B[k] = { vao, nb, n: g.ix.length, d: new Float32Array(F * 64), c: 0 };
  }
  gl.bindVertexArray(null);
  const SZ = icon ? 256 : 2048, st = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SZ, SZ, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  /* HDR targets, rebuilt when the canvas size changes. If the device refuses them the page draws straight to the canvas. */
  let RT = null, post = hdr, RW = 0, RH = 0;
  const tex = (w, h, i, f, t, fl) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, fl); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return x; };
  const target = (w, h, z) => { w = Math.max(1, w | 0); h = Math.max(1, h | 0); const t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let d = null; if (z) { d = tex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); } return { t, f, d, w, h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE }; };
  const alloc = () => {
    if (RT) { for (const k in RT) { const r = RT[k]; r.t && gl.deleteTexture(r.t); r.d && gl.deleteTexture(r.d); (r.rb || []).forEach(x => gl.deleteRenderbuffer(x)); gl.deleteFramebuffer(r.f); } }
    const w = RW = cv.width, h = RH = cv.height, sm = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES), n = Math.min(4, (sm && sm[0]) || 0), f = gl.createFramebuffer(), rb = [gl.createRenderbuffer(), gl.createRenderbuffer()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([i, a], j) => { gl.bindRenderbuffer(gl.RENDERBUFFER, rb[j]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, i, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, rb[j]); });
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; RT = { ms: { f, rb }, r: target(w, h, 1), h1: target(w / 2, h / 2), h2: target(w / 2, h / 2), a: target(w / 4, h / 4), b: target(w / 4, h / 4), c: target(w / 8, h / 8), d: target(w / 8, h / 8), o: target(w / 2, h / 2) };
    if (!ok || !RT.r.ok || !RT.a.ok) post = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); while (gl.getError()) { }
  };
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  const pass = (src, dst, m, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); bind(0, src.t); gl.uniform1i(blur.u.uA, 0); gl.uniform2f(blur.u.uD, x, y); gl.uniform1f(blur.u.uM, m); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const soft = (a, b) => { pass(a, b, 2, 1 / a.w, 0); pass(b, a, 2, 0, 1 / a.h); };
  let tr = [];
  const E = {
    gl, cv, W: 1, H: 1, vp: null, eye: [0, 0, 0], q: 2, fx: { blur: 0, flash: 0 },
    put(k, M, c, e, a, g) {
      if (a < 1) { const d = new Float32Array(F); d.set(M); d[16] = c[0]; d[17] = c[1]; d[18] = c[2]; d[19] = e; d[20] = a; d[21] = g; tr.push([k, d]); return; }
      const b = B[k]; let o = b.c * F; if (o + F > b.d.length) { const q = new Float32Array(b.d.length * 2); q.set(b.d); b.d = q; }
      const d = b.d; d.set(M, o); d[o + 16] = c[0]; d[o + 17] = c[1]; d[o + 18] = c[2]; d[o + 19] = e; d[o + 20] = 1; d[o + 21] = g; b.c++;
    },
    setCam(cam) {
      const as = E.W / E.H, w = (cam.w || 40) * Math.PI / 180, f = Math.max((cam.fov || 45) * Math.PI / 180, 2 * Math.atan(Math.tan(w / 2) / as));
      E.eye = cam.eye; E.f = f; E.view = M4.look(cam.eye, cam.at); E.vp = M4.mul(M4.persp(f, as, .1, 220), E.view);
    },
    proj(p) { const m = E.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, .5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5, w]; },
    ray(nx, ny) { const t = Math.tan(E.f / 2), v = E.view, x = (nx * 2 - 1) * t * E.W / E.H, y = (1 - ny * 2) * t; return { o: E.eye, d: V.norm([v[0] * x + v[1] * y - v[2], v[4] * x + v[5] * y - v[6], v[8] * x + v[9] * y - v[10]]) }; },
    end(cam, env) {
      E.setCam(cam); if (post && (RW !== cv.width || RH !== cv.height)) alloc(); const lin = post ? 1 : 0, time = T0 % 600;
      const sun = V.norm(env.sun || [.45, .85, .5]), sz = env.sh || 14, ct0 = env.shAt || cam.at, q = sz * 2 / SZ, ct = icon ? ct0 : ct0.map(x => Math.round(x / q) * q);
      const L = M4.mul(M4.ortho(sz, 1, 90), M4.look(V.add(ct, V.mul(sun, 45)), ct));
      for (const k in B) { const b = B[k]; if (b.c) { gl.bindBuffer(gl.ARRAY_BUFFER, b.nb); gl.bufferData(gl.ARRAY_BUFFER, b.d.subarray(0, b.c * F), gl.DYNAMIC_DRAW); } }
      const go = () => { for (const k in B) { const b = B[k]; if (b.c) { gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0, b.c); } } };
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); bind(0, null);
      if (!icon) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.p);
        gl.uniformMatrix4fv(dep.u.uVP, false, L); gl.uniform1f(dep.u.uBend, 0); gl.uniform1f(dep.u.uT, time); go();
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, post ? RT.ms.f : null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, icon ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const SK = col(env.top || '#bfe4ff'), tn = Math.tan(E.f / 2);
      if (!icon) {
        const v = E.view, u = sky.u; gl.disable(gl.DEPTH_TEST); gl.useProgram(sky.p); gl.uniform3fv(u.uT, col(env.top)); gl.uniform3fv(u.uB, col(env.bot)); gl.uniform3f(u.uX, v[0], v[4], v[8]); gl.uniform3f(u.uY, v[1], v[5], v[9]); gl.uniform3f(u.uZ, v[2], v[6], v[10]); gl.uniform2f(u.uK, tn * E.W / E.H, tn);
        gl.uniform3fv(u.uSp, env.sunP || [.42, .5, -1]); gl.uniform3fv(u.uSc, V.mul(col(env.sunC || '#fff1d6'), env.disc || 0)); gl.uniform1f(u.uTi, time); gl.uniform1f(u.uCl, env.cl || 0); gl.uniform1f(u.uSt, env.st || 0); gl.uniform1f(u.uLin, lin);
        gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      }
      const u = main.u; gl.useProgram(main.p); gl.uniformMatrix4fv(u.uVP, false, E.vp); gl.uniformMatrix4fv(u.uL, false, L); gl.uniform1f(u.uBend, env.bend || 0); gl.uniform1f(u.uT, time); gl.uniform1f(u.uScr, env.scr || 0); gl.uniform1f(u.uLin, lin); gl.uniform4fv(u.uIsl, env.isl || [0, 0, 0, 0]);
      gl.uniform3fv(u.uEye, E.eye); gl.uniform3fv(u.uSun, sun); gl.uniform3fv(u.uSunC, V.mul(col(env.sunC || '#fff1d6'), (env.sunI || .95) * (lin ? 1.06 : 1))); gl.uniform3fv(u.uAmb, V.mul(col(env.amb || '#d6eaff'), env.ambI || .62)); gl.uniform3fv(u.uGnd, V.mul(col(env.gnd || '#e8c9a8'), env.gndI || .4)); gl.uniform3fv(u.uSky, SK);
      gl.uniform3fv(u.uFog, col(env.fog || env.bot || '#ffffff')); gl.uniform2f(u.uFr, ...(env.fr || [40, 110])); gl.uniform1f(u.uSh, icon ? 0 : 1 / SZ);
      bind(0, st); gl.uniform1i(u.uS, 0); go();
      if (tr.length) {
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        for (let i = 0; i < tr.length;) { const k = tr[i][0]; let j = i; while (j < tr.length && tr[j][0] === k) j++; const d = new Float32Array((j - i) * F); for (let q = i; q < j; q++) d.set(tr[q][1], (q - i) * F); const b = B[k]; gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.nb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.drawElementsInstanced(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0, j - i); i = j; }
        gl.depthMask(true); gl.disable(gl.BLEND);
      }
      for (const k in B) B[k].c = 0; tr = [];
      if (post) {
        const w = cv.width, h = cv.height, R = RT; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.r.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); const ao = E.q > 1 && env.ao !== 0;
        if (ao) { gl.useProgram(aop.p); gl.bindFramebuffer(gl.FRAMEBUFFER, R.o.f); gl.viewport(0, 0, R.o.w, R.o.h); bind(0, R.r.d); gl.uniform1i(aop.u.uZ, 0); gl.uniform2f(aop.u.uK, tn * E.W / E.H, tn); gl.uniform2f(aop.u.uP, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        gl.useProgram(blur.p); pass(R.r, R.h1, 0, 1 / w, 1 / h); pass(R.h1, R.a, 1, 1 / R.h1.w, 1 / R.h1.h); soft(R.a, R.b); pass(R.a, R.c, 0, 1 / R.a.w, 1 / R.a.h); soft(R.c, R.d); soft(R.c, R.d); const df = E.q > 0 && env.dof; if (df) { soft(R.h1, R.h2); soft(R.h1, R.h2); }
        const f = fin.u; gl.useProgram(fin.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); [['uA', R.r.t], ['uH', R.h1.t], ['uB1', R.a.t], ['uB2', R.c.t], ['uO', R.o.t], ['uZ', R.r.d]].forEach(([k, t], i) => { bind(i, t); gl.uniform1i(f[k], i); });
        gl.uniform2f(f.uP, 1 / w, 1 / h); gl.uniform4fv(f.uDf, df || [0, 0, 0, 1]); gl.uniform4f(f.uFx, E.fx.blur, E.fx.flash, 1, 0); gl.uniform1f(f.uAo, ao ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      }
    }
  };
  return E;
}

/* ---------- matrix stack and drawing helpers ---------- */
let E = null; const STK = [new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])]; let SP = 0; const TM = new Float32Array(16), TL = new Float32Array(16);
function loc(o, x, y, z, rx, ry, rz, sx, sy, sz) {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  o[0] = (c * e + d * b * f) * sx; o[1] = a * f * sx; o[2] = (-d * e + c * b * f) * sx; o[3] = 0;
  o[4] = (-c * f + d * b * e) * sy; o[5] = a * e * sy; o[6] = (d * f + c * b * e) * sy; o[7] = 0;
  o[8] = d * a * sz; o[9] = -b * sz; o[10] = c * a * sz; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
}
/* mesh, position, size, colour, glow, alpha, gloss */
const SKS = new Set(), HRS = new Set();
function m(k, x, y, z, sx, sy, sz, c, e = 0, a = 1, g = SKS.has(c) ? 5 : HRS.has(c) ? 6 : .12) { E.put(k, M4.mul(STK[SP], loc(TL, x, y, z, 0, 0, 0, sx, sy, sz), TM), col(c), e, a, g); }
function mr(k, x, y, z, rx, ry, rz, sx, sy, sz, c, e = 0, a = 1, g = SKS.has(c) ? 5 : HRS.has(c) ? 6 : .12) { E.put(k, M4.mul(STK[SP], loc(TL, x, y, z, rx, ry, rz, sx, sy, sz), TM), col(c), e, a, g); }
/* run fn inside a moved / turned / scaled space */
function at(x, y, z, fn, o = {}) { const s = o.s === undefined ? 1 : o.s; if (!STK[SP + 1]) STK[SP + 1] = new Float32Array(16); M4.mul(STK[SP], loc(TL, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1)), STK[SP + 1]); SP++; try { fn(); } finally { SP--; } }

/* icons: render a model once in a second small context, keep it as a data URL */
let IE = null; const ICO = {};
function icon(name, fn) {
  if (ICO[name]) return ICO[name];
  if (!IE) { const c = document.createElement('canvas'); c.width = c.height = 176; IE = makeEngine(c, true); if (!IE) return ''; IE.W = IE.H = 176; }
  const o = E, sp = SP; E = IE; SP = 0;
  try { fn(); E.end({ eye: [1.5, 2.1, 4.6], at: [0, .02, 0], fov: 27, w: 27 }, { sun: [.4, .8, .7], ambI: .75 }); ICO[name] = E.cv.toDataURL(); } finally { E = o; SP = sp; }
  return ICO[name];
}

/* ---------- sound ---------- */
const SND = {
  on: true, ac: null,
  boot() { if (!this.ac) try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.g = this.ac.createGain(); this.g.gain.value = .5; this.g.connect(this.ac.destination); this.next = 0; } catch (e) { } if (this.ac && this.ac.state === 'suspended') this.ac.resume(); },
  t(f, d = .12, ty = 'triangle', v = .2, w = 0, sl = 0) { if (!this.on || !this.ac) return; const a = this.ac, t = a.currentTime + w, o = a.createOscillator(), g = a.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * sl), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + d + .02); },
  tap() { this.t(660, .07, 'sine', .16); }, coin() { this.t(988, .07, 'square', .06); this.t(1319, .16, 'square', .06, .06); },
  good() { [523, 659, 784].forEach((f, i) => this.t(f, .16, 'triangle', .2, i * .06)); }, bad() { this.t(220, .25, 'sawtooth', .08, 0, .6); },
  jump() { this.t(330, .18, 'sine', .2, 0, 2); }, hit() { this.t(130, .18, 'square', .14, 0, .5); }, scrub() { this.t(rnd(1500, 2300), .03, 'sine', .035); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.t(f, .26, 'triangle', .2, i * .11)); },
  /* music: four moods built from chords, bass, melody and drums, scheduled a little ahead */
  mood: 0, noise(d, v, w, f) { const a = this.ac; if (!this.nb) { this.nb = a.createBuffer(1, a.sampleRate * .3, a.sampleRate); const q = this.nb.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const t = a.currentTime + w, s = a.createBufferSource(), g = a.createGain(), h = a.createBiquadFilter(); s.buffer = this.nb; h.type = 'highpass'; h.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(h); h.connect(g); g.connect(this.g); s.start(t); s.stop(t + d); },
  note(n, d, ty, v, w, wet) { if (!this.on || !this.ac) return; const a = this.ac, t = a.currentTime + w, o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); if (!this.rv) { const L = a.sampleRate * 1.6 | 0, b = a.createBuffer(2, L, a.sampleRate); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } this.rv = a.createConvolver(); this.rv.buffer = b; const rg = a.createGain(); rg.gain.value = .3; this.rv.connect(rg); rg.connect(this.g); } const hz = 440 * Math.pow(2, (n - 69) / 12); o.type = o2.type = ty; o.frequency.value = hz; o2.frequency.value = hz; o2.detune.value = 9; f.type = 'lowpass'; f.frequency.setValueAtTime(Math.min(9000, hz * 7), t); f.frequency.exponentialRampToValueAtTime(Math.max(300, hz * 2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(f); o2.connect(f); f.connect(g); g.connect(this.g); if (wet) g.connect(this.rv); o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02); },
  music() {
    if (!this.on || !this.ac || this.mus === false) return; const a = this.ac; if (this.next < a.currentTime || this.pm !== this.mood) { this.next = Math.max(this.next, a.currentTime + .05); if (this.next > a.currentTime + .4) this.next = a.currentTime + .05; this.step = 0; this.pm = this.mood; }
    const S = SONG[this.mood] || SONG[0], sp = 60 / S.bpm / 2;
    while (this.next < a.currentTime + .25) {
      const s = this.step++, bar = Math.floor(s / 8), i = s % 8, ch = S.ch[bar % S.ch.length], w = this.next - a.currentTime, me = S.me[bar % S.me.length][i];
      if (i === 0 || (S.drv && i % 2 === 0)) this.note(ch[0] - 24, sp * (S.drv ? 1.4 : 3.4), 'triangle', S.drv ? .13 : .12, w);
      if (S.pad && i === 0) ch.forEach(n => this.note(n, sp * 7.6, 'sawtooth', .011, w, 1)); if (!S.pad && (i === 2 || i === 6 || (S.drv && i === 5))) ch.forEach(n => this.note(n, sp * .9, 'triangle', .03, w, 1));
      if (S.arp) this.note(ch[[0, 1, 2, 1][i % 4]] + 12, sp * 2, 'sine', .035, w, 1); if (me) this.note(me, sp * 1.7, S.wv, S.mv, w, 1);
      if (S.dr) { if (i % 4 === 0) this.t(120, .13, 'sine', .3, w, .35); if (i % 4 === 2) this.noise(.12, .07, w, 1800); this.noise(.035, i % 2 ? .016 : .028, w, 7000); if (S.drv && i === 7) this.noise(.08, .04, w, 2500); } this.next += sp * (S.sw ? (i % 2 ? .86 : 1.14) : 1);
    }
  }
};
/* moods: 0 town, 1 night, 2 action, 3 boss. ch = chords, me = melody (MIDI notes, 0 is a rest) */
const SONG = [
  { bpm: 112, dr: 1, sw: 1, wv: 'triangle', mv: .075, ch: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [64, 67, 71], [53, 57, 60], [55, 59, 62]], me: [[76, 0, 79, 76, 72, 0, 74, 0], [76, 0, 0, 72, 69, 0, 0, 0], [77, 0, 76, 74, 72, 0, 69, 0], [74, 0, 71, 0, 67, 0, 0, 0], [76, 0, 79, 84, 83, 0, 79, 0], [76, 0, 0, 79, 76, 0, 74, 0], [72, 74, 76, 0, 77, 0, 81, 0], [79, 0, 0, 74, 72, 0, 0, 0]] },
  { bpm: 66, pad: 1, arp: 1, wv: 'sine', mv: .07, ch: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], me: [[76, 0, 0, 0, 74, 0, 72, 0], [69, 0, 0, 0, 0, 0, 72, 0], [79, 0, 0, 0, 76, 0, 0, 0], [74, 0, 0, 0, 0, 0, 0, 0]] },
  { bpm: 142, dr: 1, drv: 1, wv: 'square', mv: .026, ch: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]], me: [[78, 0, 78, 76, 74, 0, 81, 0], [78, 0, 74, 0, 71, 0, 74, 76], [79, 0, 78, 0, 74, 0, 71, 0], [76, 0, 73, 0, 76, 78, 80, 81]] },
  { bpm: 154, dr: 1, drv: 1, pad: 1, wv: 'square', mv: .028, ch: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [52, 56, 59]], me: [[69, 0, 69, 72, 0, 71, 69, 0], [76, 0, 74, 72, 71, 0, 69, 0], [77, 0, 76, 0, 72, 0, 69, 0], [68, 0, 71, 0, 76, 0, 74, 71]] }
];
