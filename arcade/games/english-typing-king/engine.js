// 小さな自作3Dエンジン（WebGL2）: トゥーン陰影・影・輪郭線・粒子・世界の曲がり
const E=(()=>{
let gl,cv,P={},cube,quadVAO,instBuf,shTex,shFB,SH=2048,post=null,hdr=false,rad=0,slowT=0,grass=null,GN=0,gk=1,bloom=1,dpr=1,W=1,H=1;
const cam={p:[0,3,8],t:[0,1,0],f:38,roll:0},vp=new Float32Array(16),lvp=new Float32Array(16);
const env={top:[.2,.55,.95],hor:[.75,.92,1],ga:[.45,.78,.3],gb:[.38,.7,.27],fog:[.75,.92,1],fd:[18,70],sun:[1,.95,.82],amb:[.62,.68,.82],star:0,cloud:1,ground:1,bend:[0,0],L:norm([.5,.9,.45])};
const pl={p:[0,0,0],c:[0,0,0],k:0};
let root=null,kb=0,shake=0,quality=1;
function norm(a){const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function mul(o,a,b){for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)T[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w}o.set(T);return o}
const T=new Float32Array(16),A=new Float32Array(16),B=new Float32Array(16);
function look(o,e,t,roll){const z=norm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=norm(cross([Math.sin(roll||0),Math.cos(roll||0),0],z)),y=cross(z,x);
 o.set([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1])}
function trs(o,p,r,s){const[cx,cy,cz]=r.map(Math.cos),[sx,sy,sz]=r.map(Math.sin);// Y*X*Z
 const a=cy*cz+sy*sx*sz,b=cx*sz,c=-sy*cz+cy*sx*sz,d=-cy*sz+sy*sx*cz,e=cx*cz,f=sy*sz+cy*sx*cz,g=sy*cx,h=-sx,i=cy*cx;
 o.set([a*s[0],b*s[0],c*s[0],0,d*s[1],e*s[1],f*s[1],0,g*s[2],h*s[2],i*s[2],0,p[0],p[1],p[2],1])}
const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aE;
uniform mat4 uM,uVP,uLVP;uniform vec3 uCam;uniform vec2 uBend;uniform float uOut;
out vec3 vN,vC,vW;out float vE;out vec4 vS;
void main(){vec4 w=uM*vec4(aP,1.);vN=normalize(mat3(uM)*aN);vC=aC;vE=aE;vS=uLVP*w;
if(uOut>0.)w.xyz+=vN*uOut*min(length(w.xyz-uCam),30.);
float d=max(0.,uCam.z-w.z);w.x+=d*d*uBend.x;w.y-=d*d*uBend.y;vW=w.xyz;gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vN,vC,vW;in float vE;in vec4 vS;out vec4 o;
uniform vec3 uCam,uL,uSun,uAmb,uFog,uTint,uGa,uGb,uPlP,uPlC,uTop;uniform vec4 uPath;uniform vec2 uFd;uniform float uFlash,uOut,uGround,uEm,uT;uniform sampler2DShadow uSh;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW),b=vC*uTint;
float fogk=smoothstep(uFd.x,uFd.y,length(uCam-vW));
if(uOut>0.){o=vec4(mix(b*vec3(.2,.16,.3),uFog,fogk),1);return;}
if(uGround>2.5){vec2 p=vW.xz*.55;float a=n(p+vec2(uT*.12,uT*.22)),q=n(p*2.3+a*2.-uT*.15),k=abs(a+q-1.);vec3 c=mix(vec3(2.6,1.3,.25),vec3(1.5,.28,.04),smoothstep(0.,.18,k));c=mix(c,vec3(.2,.07,.08),smoothstep(.22,.42,k));o=vec4(mix(c,uFog,fogk*.6),1);return;}
if(uGround>1.5){vec2 p=vW.xz;float t=uT*.7;vec2 e=vec2(.12,0);
#define WV(q) (n(q*.7+vec2(t,t*.6))+.5*n(q*1.9-vec2(t*1.1,-t)))
float w0=WV(p);vec3 wn=normalize(vec3(w0-WV(p+e.xy),.16,w0-WV(p+e.yx)));float fr=pow(1.-max(dot(wn,V),0.),3.);vec3 c=mix(vec3(.02,.42,.72),vec3(.12,.78,.86),smoothstep(-28.,-13.,p.y)*.8+w0*.18);c=mix(c,mix(uFog,uTop,.45),fr*.7);c+=uSun*1.6*pow(max(dot(wn,normalize(V+normalize(vec3(-.45,.42,-.85)))),0.),90.);
float sw=p.y+13.2+sin(p.x*.5+uT*.9)*.45+n(p*1.3)*.7;c=mix(c,vec3(1.05),smoothstep(-.75,-.35,sw)+.7*smoothstep(.09,.0,abs(sw+1.9+.4*sin(uT*.7))));o=vec4(mix(c,uFog,fogk),1);return;}
if(uGround>.5&&vE<-.5){float a=n(vW.xz*.55)+.5*n(vW.xz*1.7);b=mix(uGa,uGb,smoothstep(.5,.85,a));float f=n(vW.xz*9.);b*=.93+.12*f;
if(uPath.w>0.){float pd=min(abs(vW.x-sin(vW.z*.35)*.7)-1.25,length(vW.xz-vec2(0,-.4))-2.7)+n(vW.xz*2.2)*.8-.4;vec3 pc=uPath.rgb*(.88+.2*n(vW.xz*3.1))*(1.-.22*smoothstep(.78,.86,n(vW.xz*5.3)));b=mix(b,pc,(1.-smoothstep(-.08,.22,pd))*uPath.w);b*=1.-.16*(1.-smoothstep(0.,.16,abs(pd-.05)))*uPath.w;}}
else b*=mix(.68,1.,smoothstep(-.1,.75,vW.y));
vec3 s=vS.xyz/vS.w*.5+.5;float sh=1.;float nl=dot(N,uL);
if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){float bi=.0022+.004*(1.-max(nl,0.));sh=0.;for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)-.5;sh+=texture(uSh,vec3(s.xy+q*.0011,s.z-bi));}sh*=.25;}
float lit=smoothstep(-.04,.1,nl)*sh,hi=smoothstep(.55,.68,nl)*sh;
vec3 am=mix(uAmb*.82,uAmb*1.12,N.y*.5+.5);
vec3 c=b*(am+uSun*(.44*lit+.13*hi));
vec3 HV=normalize(V+uL);c+=uSun*.16*smoothstep(.95,.985,dot(N,HV))*lit*(1.-uGround);
c+=b*uSun*.35*smoothstep(.62,.8,1.-max(dot(N,V),0.))*(.35+.65*lit)*(1.-uGround);
vec3 q=uPlP-vW;float pd=length(q);c+=(b*.7+.15)*uPlC*max(0.,.55+.45*dot(N,q/pd))/(1.+pd*pd*.35);
float e=max(vE,0.)+uEm;c=mix(c,b*(1.55+.2*sin(uT*3.)),clamp(e,0.,1.));
c=mix(c,vec3(1.25),uFlash);o=vec4(mix(c,uFog,fogk*(1.-.5*clamp(e,0.,1.))),1);}`;
const SKV=`#version 300 es
layout(location=0)in vec2 aP;out vec2 v;void main(){v=aP;gl_Position=vec4(aP,.99999,1);}`;
const SKF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform mat4 uI;uniform vec3 uTop,uHor,uL,uSun;uniform float uStar,uCloud,uT;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.)*.08;}
void main(){vec4 a=uI*vec4(v,-1,1),b=uI*vec4(v,1,1);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);
float y=d.y;vec3 c=mix(uHor,uTop,smoothstep(-.02,.55,y));
float s=max(dot(d,normalize(vec3(-.45,.32,-.85))),0.);c+=uSun*(.55*smoothstep(.9965,.998,s)+.28*pow(s,24.));
if(uCloud>0.&&y>.01){vec2 p=d.xz/(y+.14)*1.1+uT*.012;float f=fb(p),g=fb(p+vec2(.12,-.1));float m=smoothstep(.5,.58,f)*smoothstep(.01,.12,y)*uCloud;c=mix(c,mix(uHor*.86,vec3(1.),smoothstep(-.03,.07,f-g+.03)),m);}
if(uStar>0.){vec2 p=vec2(atan(d.x,-d.z)*24.,d.y*30.);vec2 i=floor(p);float r=h(i);vec2 f=fract(p)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;c+=uStar*step(.72,r)*smoothstep(.09,.0,length(f))*(.6+.4*sin(uT*2.+r*90.));c+=uStar*vec3(.35,.12,.5)*pow(fb(d.xy*3.+2.),3.)*1.6;}
o=vec4(c,1);}`;
const BV=`#version 300 es
layout(location=0)in vec2 aP;layout(location=1)in vec4 aA;layout(location=2)in vec4 aC;layout(location=3)in vec3 aB;
uniform mat4 uVP,uV;uniform vec3 uCam;uniform vec2 uBend;out vec2 vU;out vec4 vC;out float vA;
void main(){float c=cos(aB.y),s=sin(aB.y);vec2 q=vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*aA.w*.5;vec3 R=vec3(uV[0][0],uV[1][0],uV[2][0]),U=vec3(uV[0][1],uV[1][1],uV[2][1]);
vec3 w=aA.xyz+R*q.x+U*q.y;float d=max(0.,uCam.z-w.z);w.x+=d*d*uBend.x;w.y-=d*d*uBend.y;gl_Position=uVP*vec4(w,1);
float k=aB.x;vU=(vec2(mod(k,8.),floor(k/8.))+vec2(aP.x*.48+.5,.5-aP.y*.48))/8.;vC=aC;vA=aB.z;}`;
const BF=`#version 300 es
precision highp float;in vec2 vU;in vec4 vC;in float vA;out vec4 o;uniform sampler2D uA;
void main(){vec4 t=texture(uA,vU);float a=t.a*vC.a;o=vec4(t.rgb*vC.rgb*a,a*(1.-vA));}`;
const DV=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uM,uLVP;void main(){gl_Position=uLVP*uM*vec4(aP,1);}`,DF=`#version 300 es
precision mediump float;void main(){}`;
const GV=`#version 300 es
layout(location=0)in vec2 aP;layout(location=1)in vec4 aI;uniform mat4 uVP,uLVP;uniform float uT;uniform vec3 uCam;uniform vec4 uPush;out float vT,vR;out vec3 vW;out vec4 vS;
void main(){float t=aP.y,r=aI.w*6.283;vec3 w=vec3(aI.x,0,aI.y);float gu=sin(uT*1.7+w.x*.55+w.z*.4)*.6+sin(uT*3.1+w.x*1.3)*.25;vec2 q=vec2(cos(r),sin(r));w.xz+=q*aP.x*(1.-t*.9);
vec2 d=w.xz-uPush.xz;float k=uPush.w*exp(-dot(d,d)*.25);vec2 b=vec2(gu*.13+.06,gu*.04)+normalize(d+.001)*k;w.xz+=b*t*t*(aI.z*3.2)+q.yx*t*t*.05;w.y=t*aI.z*(1.-.35*dot(b,b));vT=t;vR=aI.w;vW=w;vS=uLVP*vec4(w,1);gl_Position=uVP*vec4(w,1);}`;
const GF=`#version 300 es
precision highp float;precision highp sampler2DShadow;in float vT,vR;in vec3 vW;in vec4 vS;out vec4 o;uniform vec3 uGa,uGb,uTip,uSun,uAmb,uFog,uCam,uPlP,uPlC;uniform vec2 uFd;uniform sampler2DShadow uSh;
void main(){vec3 b=mix(uGb*.72,mix(uGa,uTip,.35+.5*fract(vR*7.)),vT);vec3 s=vS.xyz/vS.w*.5+.5;float sh=1.;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)sh=texture(uSh,vec3(s.xy,s.z-.002));
vec3 c=b*(uAmb*1.02+uSun*(.5*sh+.22*vT*sh));vec3 q=uPlP-vW;c+=(b+.1)*uPlC*.8/(1.+dot(q,q)*.35);o=vec4(mix(c,uFog,smoothstep(uFd.x,uFd.y,length(uCam-vW))),1);}`;
const QV=`#version 300 es
layout(location=0)in vec2 aP;out vec2 v;void main(){v=aP*.5+.5;gl_Position=vec4(aP,0,1);}`;
const BRF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uP;uniform float uTh;
void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture(uA,v+(vec2(i&1,i>>1)-.5)*uP*2.).rgb,vec3(4));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(uTh,uTh+.45,l),1);}`;
const BLF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uP;
void main(){vec3 c=texture(uA,v).rgb*.227;c+=(texture(uA,v+uP*1.385).rgb+texture(uA,v-uP*1.385).rgb)*.316;c+=(texture(uA,v+uP*3.23).rgb+texture(uA,v-uP*3.23).rgb)*.0703;o=vec4(c,1);}`;
const CPF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA,uB,uC;uniform vec4 uSunP;uniform float uRad,uBl,uY;uniform vec3 uTint;
void main(){vec2 m=vec2(.5,.5+uY*.5),d=v-m;vec3 c;if(uRad>.002){c=vec3(0);for(int i=0;i<9;i++){c+=texture(uA,v-d*uRad*float(i)/9.).rgb;}c/=9.;}else c=texture(uA,v).rgb;
if(uBl>0.){c+=texture(uB,v).rgb*.55*uBl+texture(uC,v).rgb*.6*uBl;if(uSunP.z>0.){vec2 e=(uSunP.xy-v)/11.;vec3 r=vec3(0);float k=1.;for(int i=0;i<11;i++){r+=texture(uB,v+e*float(i)).rgb*k;k*=.9;}c+=r*uTint*.045*uSunP.z*uBl;}}
c=mix(c,.78+.24*(1.-exp(-(c-.78)/.3)),step(.78,c));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.16);
d=(v-m)*vec2(1.,1./(1.-uY*.7));c*=1.-.24*smoothstep(.4,1.,length(d));o=vec4(c,1);}`;
function tx(w,h,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,b,w,h}}
function targets(){if(!gl)return;if(post){for(const k of['s','a','a2','c','c2']){gl.deleteTexture(post[k].t);gl.deleteFramebuffer(post[k].b)}gl.deleteFramebuffer(post.ms);post.rb.forEach(r=>gl.deleteRenderbuffer(r))}
 const w=cv.width,h=cv.height,f=hdr?gl.RGBA16F:gl.RGBA8,q=Math.max(1,w>>2),r=Math.max(1,h>>2),q2=Math.max(1,w>>3),r2=Math.max(1,h>>3);
 post={s:tx(w,h,f),a:tx(q,r,f),a2:tx(q,r,f),c:tx(q2,r2,f),c2:tx(q2,r2,f),ms:gl.createFramebuffer(),rb:[gl.createRenderbuffer(),gl.createRenderbuffer()]};
 gl.bindFramebuffer(gl.FRAMEBUFFER,post.ms);const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));[[f,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([m,a],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,post.rb[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,m,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,post.rb[i])});
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!ok&&hdr){hdr=false;targets()}}
function quad(p,src,dst,px,py,th){gl.bindFramebuffer(gl.FRAMEBUFFER,dst.b);gl.viewport(0,0,dst.w,dst.h);gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform1i(p.u.uA,0);gl.uniform2f(p.u.uP,px,py);if(th!=null)gl.uniform1f(p.u.uTh,th);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function setGrass(a,tip){GN=a?a.length/4:0;if(!GN)return;if(!grass){grass={v:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(grass.v);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.035,0,.035,0,-.03,.45,.03,.45,0,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,grass.b);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(1,1);gl.bindVertexArray(null)}
 grass.tip=col(tip);gl.bindBuffer(gl.ARRAY_BUFFER,grass.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
const push={p:[0,0,0],k:0};
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
// 粒子の絵（文字もここに入る）
const CELL={glow:0,star:1,ring:2,smoke:3,bolt:4,heart:5,leaf:6,snow:7,coin:8,flame:9,spark:10};
function atlas(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');
 const at=(k,f)=>{x.save();x.translate((k%8)*128+64,(k>>3)*128+64);x.fillStyle=x.strokeStyle='#fff';f();x.restore()};
 const rad=(r,a)=>{const g=x.createRadialGradient(0,0,0,0,0,r);a.forEach(([p,o])=>g.addColorStop(p,`rgba(255,255,255,${o})`));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()};
 at(0,()=>rad(60,[[0,1],[.18,.8],[.5,.22],[1,0]]));
 at(1,()=>{rad(56,[[0,.7],[1,0]]);x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const r=i&1?20:46,a=i*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()});
 at(2,()=>{x.lineWidth=9;x.shadowBlur=14;x.shadowColor='#fff';x.beginPath();x.arc(0,0,46,0,7);x.stroke()});
 at(3,()=>{for(const[a,b,r]of[[0,0,34],[-20,8,24],[20,8,26],[4,-18,24]]){x.save();x.translate(a,b);rad(r,[[0,.9],[.7,.75],[1,0]]);x.restore()}});
 at(4,()=>{x.shadowBlur=12;x.shadowColor='#fff';x.beginPath();[[10,-54],[-22,6],[-2,6],[-12,54],[24,-10],[4,-10]].forEach(p=>x.lineTo(...p));x.fill()});
 at(5,()=>{x.beginPath();x.moveTo(0,42);x.bezierCurveTo(-70,-8,-30,-56,0,-22);x.bezierCurveTo(30,-56,70,-8,0,42);x.fill()});
 at(6,()=>{x.beginPath();x.moveTo(0,-48);x.quadraticCurveTo(40,0,0,48);x.quadraticCurveTo(-40,0,0,-48);x.fill()});
 at(7,()=>{x.lineWidth=8;x.lineCap='round';for(let i=0;i<3;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(-42,0);x.lineTo(42,0);x.stroke()}});
 at(8,()=>{x.beginPath();x.arc(0,0,44,0,7);x.fill();x.fillStyle='rgba(120,60,0,.55)';x.font='900 58px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('K',0,4)});
 at(9,()=>{x.save();x.scale(.75,1);rad(58,[[0,1],[.4,.8],[1,0]]);x.restore()});
 at(10,()=>{for(let i=0;i<2;i++){x.beginPath();x.moveTo(0,-56);x.quadraticCurveTo(4,-4,56,0);x.quadraticCurveTo(4,4,0,56);x.quadraticCurveTo(-4,4,-56,0);x.quadraticCurveTo(-4,-4,0,-56);x.fill()}});
 for(let i=0;i<26;i++)at(16+i,()=>{x.font='800 104px Fredoka,Lexend,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.lineJoin='round';x.strokeStyle='rgba(40,20,70,1)';const s=String.fromCharCode(97+i);x.strokeText(s,0,0);x.fillText(s,0,0)});
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
let atTex;
function init(c){cv=c;gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.TEST});if(!gl)return false;
 P.main=prog(VS,FS);P.sky=prog(SKV,SKF);P.bb=prog(BV,BF);P.sh=prog(DV,DF);P.gr=prog(GV,GF);P.br=prog(QV,BRF);P.bl=prog(QV,BLF);P.cp=prog(QV,CPF);hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));atTex=atlas();
 quadVAO=gl.createVertexArray();gl.bindVertexArray(quadVAO);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 instBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);gl.bufferData(gl.ARRAY_BUFFER,MAXP*44,gl.DYNAMIC_DRAW);[[1,4,0],[2,4,16],[3,3,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o);gl.vertexAttribDivisor(l,1)});
 shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SH,SH,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 shFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 size();addEventListener('resize',size);return true}
function size(){if(!cv)return;W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2)*quality;const w=Math.max(1,W*dpr|0),h=Math.max(1,H*dpr|0);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;targets()}else if(!post)targets()}
// ---- 形
const v3=(...a)=>a;
function grid(nu,nv,f){const p=[],n=[],i=[];for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){const[a,b]=f(u/nu,v/nv);p.push(...a);n.push(...b)}for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=v*(nu+1)+u,b=a+nu+1;i.push(a,a+1,b,b,a+1,b+1)}return{p,n,i}}
const SPH=grid(20,12,(u,v)=>{const a=-u*6.28318,b=v*3.14159,q=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];return[q,q]});
const SPS=grid(10,7,(u,v)=>{const a=-u*6.28318,b=v*3.14159,q=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];return[q,q]});
function rot(q,r){const m=RM;trs(m,[0,0,0],r,[1,1,1]);return[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]]}
const RM=new Float32Array(16),HEX={};
const col=c=>Array.isArray(c)?c:HEX[c]||(HEX[c]=[1,3,5].map(i=>parseInt((c.length==4?'#'+[...c.slice(1)].map(x=>x+x).join(''):c).slice(i,i+2),16)/255));
class Bld{constructor(){this.v=[];this.i=[]}
 add(g,c,p,s,r,e){c=col(c);p=p||[0,0,0];r=r||[0,0,0];if(typeof s=='number')s=[s,s,s];trs(RM,p,r,[1,1,1]);const m=RM.slice(),o=this.v.length/10;
  for(let k=0;k<g.p.length;k+=3){const x=g.p[k]*s[0],y=g.p[k+1]*s[1],z=g.p[k+2]*s[2];let a=g.n[k]/s[0],b=g.n[k+1]/s[1],d=g.n[k+2]/s[2];const l=Math.hypot(a,b,d)||1;a/=l;b/=l;d/=l;
   this.v.push(m[0]*x+m[4]*y+m[8]*z+p[0],m[1]*x+m[5]*y+m[9]*z+p[1],m[2]*x+m[6]*y+m[10]*z+p[2],m[0]*a+m[4]*b+m[8]*d,m[1]*a+m[5]*b+m[9]*d,m[2]*a+m[6]*b+m[10]*d,c[0],c[1],c[2],e||0)}
  const V=this.v,at=k=>k*10;
  for(let t=0;t<g.i.length;t+=3){const A=o+g.i[t],B=o+g.i[t+1],D=o+g.i[t+2],a=at(A),q=at(B),d=at(D),u=[0,1,2].map(j=>V[q+j]-V[a+j]),w=[0,1,2].map(j=>V[d+j]-V[a+j]),n=cross(u,w);
   const k=[0,1,2].reduce((S,j)=>S+n[j]*(V[a+3+j]+V[q+3+j]+V[d+3+j]),0);if(k>=0)this.i.push(A,B,D);else this.i.push(A,D,B)}return this}
 ball(c,p,s,r,e){return this.add(SPH,c,p,s,r,e)}
 bal(c,p,s,r,e){return this.add(SPS,c,p,s,r,e)}
 box(c,p,h,r,e,rad){const R=Math.min(rad??.12,...h.map(x=>x*.98)),g={p:[],n:[],i:[]};
  for(let f=0;f<6;f++){const ax=f>>1,sg=f&1?1:-1,b=(ax+1)%3,d=(ax+2)%3,o=g.p.length/3,G=k=>[[-1,0],[-1,.4],[-1,1],[1,1],[1,.4],[1,0]][k];
   for(let a=0;a<6;a++)for(let q=0;q<6;q++){const P=[0,0,0];P[ax]=sg*h[ax];const A=G(a),B=G(q);P[b]=A[0]*(h[b]-R+R*(1-A[1]));P[d]=B[0]*(h[d]-R+R*(1-B[1]));
    const I=P.map((x,i)=>Math.max(-(h[i]-R),Math.min(h[i]-R,x))),N=norm(P.map((x,i)=>x-I[i]));g.p.push(...I.map((x,i)=>x+N[i]*R));g.n.push(...N)}
   for(let a=0;a<5;a++)for(let q=0;q<5;q++){const k=o+a*6+q;sg>0?g.i.push(k,k+6,k+1,k+1,k+6,k+7):g.i.push(k,k+1,k+6,k+6,k+1,k+7)}}
  return this.add(g,c,p,1,r,e)}
 // 輪郭 pr=[[半径,高さ]...] 下から上
 lathe(c,pr,p,s,r,e,n){const N=pr.length-1;const g=grid(n||16,N,(u,v)=>{const k=Math.round(v*N),a=u*6.28318,q=pr[N-k],A=pr[Math.min(N,N-k+1)],B=pr[Math.max(0,N-k-1)];const dr=A[0]-B[0],dy=A[1]-B[1],l=Math.hypot(dr,dy)||1;return[[Math.sin(a)*q[0],q[1],Math.cos(a)*q[0]],[Math.sin(a)*dy/l,-dr/l,Math.cos(a)*dy/l]]});return this.add(g,c,p,s||1,r,e)}
 cone(c,p,R,h,r,e,n){return this.lathe(c,[[0,0],[R*.92,0],[R,h*.05],[R*.52,h*.5],[R*.1,h*.94],[0,h]],p,1,r,e,n||12)}
 cyl(c,p,R,h,r,e,R2,n){const q=R2??R,b=Math.min(R,q,h)*.18;return this.lathe(c,[[0,0],[R-b,0],[R,b],[q,h-b],[q-b,h],[0,h]],p,1,r,e,n||14)}
 tor(c,p,R,t,r,e,n){return this.add(grid(n||20,8,(u,v)=>{const a=-u*6.28318,b=v*6.28318;return[[Math.cos(a)*(R+t*Math.cos(b)),t*Math.sin(b),Math.sin(a)*(R+t*Math.cos(b))],[-Math.cos(a)*-Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)]]}),c,p,1,r,e)}
 disc(c,y,R,e){const g=grid(48,8,(u,v)=>{const a=-u*6.28318,q=v*v*R;return[[Math.cos(a)*q,0,Math.sin(a)*q],[0,1,0]]});return this.add(g,c,[0,y,0],1,null,e)}
 mesh(){const m={vao:gl.createVertexArray(),n:this.i.length,b:[]};gl.bindVertexArray(m.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,3,24],[3,1,36]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o)});
  const i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(this.i),gl.STATIC_DRAW);m.b=[b,i];gl.bindVertexArray(null);return m}}
// ---- 節
function node(mesh,p,o){return Object.assign({mesh,p:p||[0,0,0],r:[0,0,0],s:[1,1,1],kids:[],vis:true,tint:[1,1,1],flash:0,em:0,out:1,sh:1,g:0,an:null,m:new Float32Array(16)},o||{})}
const make=(f,p,o)=>{const b=new Bld();f(b);const n=node(b.mesh(),p,o);if(b.eye){const e=node(b.eye.mesh(),[0,b.eyeY,0]);e.bk=1+Math.random()*3;n.kids.push(e)}return n};
function add(a,...k){a.kids.push(...k);return a}
function free(n){if(!n)return;if(n.mesh&&!n.mesh.keep){n.mesh.b.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(n.mesh.vao)}n.kids.forEach(free)}
let list=[];
const ax={x:0,y:1,z:2};
function walk(n,pm,t,fl,em,tint){if(!n.vis)return;let p=n.p,r=n.r,s=n.s;
 if(n.an)for(const a of n.an){const v=a.a*Math.sin(t*a.w+(a.f||0)),i=ax[a.k[1]];if(a.k[0]=='r'){if(r===n.r)r=[...r];r[i]+=v}else if(a.k[0]=='p'){if(p===n.p)p=[...p];p[i]+=v}else{if(s===n.s)s=[...s];s[i]*=1+v}}
 if(n.bk){const q=(t+n.bk)%(2.6+n.bk*.5);if(q<.13||fl>.2){s=[s[0],.12,s[2]]}}
 trs(n.m,p,r,s);if(pm)mul(n.m,pm,n.m);const f=Math.max(fl,n.flash),e=Math.max(em,n.em),ti=n.tint===WH?tint:[tint[0]*n.tint[0],tint[1]*n.tint[1],tint[2]*n.tint[2]];
 if(n.mesh)list.push([n,f,e,ti]);for(const k of n.kids)walk(k,n.m,t,f,e,ti)}
const WH=[1,1,1];
// ---- 粒子
const MAXP=1400,ps=[],inst=new Float32Array(MAXP*11);let imm=[];
function part(o){if(ps.length<MAXP-200)ps.push(Object.assign({v:[0,0,0],g:0,l:.6,t:0,s0:.4,s1:0,c:[1,1,1],a:1,k:0,r:0,w:0,add:1,dr:0},o))}
function burst(p,n,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),q=(o.sp||3)*(.4+.6*Math.random());part({...o,p:[...p],v:[Math.sin(b)*Math.cos(a)*q,Math.cos(b)*q+(o.up||0),Math.sin(b)*Math.sin(a)*q],l:(o.l||.7)*(.6+.6*Math.random()),r:Math.random()*6,w:(o.w||0)*(Math.random()-.5),c:o.cs?col(o.cs[i%o.cs.length]):o.c||WH})}}
const spr=(p,s,c,k,a=1,ad=1,r=0)=>imm.push([p,s,c,k,a,ad,r]);
function inv(o,m){// 一般逆行列
 const a=m,b=[];const s0=a[0]*a[5]-a[1]*a[4],s1=a[0]*a[6]-a[2]*a[4],s2=a[0]*a[7]-a[3]*a[4],s3=a[1]*a[6]-a[2]*a[5],s4=a[1]*a[7]-a[3]*a[5],s5=a[2]*a[7]-a[3]*a[6],c5=a[10]*a[15]-a[11]*a[14],c4=a[9]*a[15]-a[11]*a[13],c3=a[9]*a[14]-a[10]*a[13],c2=a[8]*a[15]-a[11]*a[12],c1=a[8]*a[14]-a[10]*a[12],c0=a[8]*a[13]-a[9]*a[12],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
 o.set([(a[5]*c5-a[6]*c4+a[7]*c3)*d,(-a[1]*c5+a[2]*c4-a[3]*c3)*d,(a[13]*s5-a[14]*s4+a[15]*s3)*d,(-a[9]*s5+a[10]*s4-a[11]*s3)*d,(-a[4]*c5+a[6]*c2-a[7]*c1)*d,(a[0]*c5-a[2]*c2+a[3]*c1)*d,(-a[12]*s5+a[14]*s2-a[15]*s1)*d,(a[8]*s5-a[10]*s2+a[11]*s1)*d,(a[4]*c4-a[5]*c2+a[7]*c0)*d,(-a[0]*c4+a[1]*c2-a[3]*c0)*d,(a[12]*s4-a[13]*s2+a[15]*s0)*d,(-a[8]*s4+a[9]*s2-a[11]*s0)*d,(-a[4]*c3+a[5]*c1-a[6]*c0)*d,(a[0]*c3-a[1]*c1+a[2]*c0)*d,(-a[12]*s3+a[13]*s1-a[14]*s0)*d,(a[8]*s3-a[9]*s1+a[10]*s0)*d]);return o}
const VI=new Float32Array(16),IV=new Float32Array(16);
function draw(t,dt){if(!root)return;shake=Math.max(0,shake-dt*1.6);pl.k=Math.max(0,pl.k-dt*2.5);
 const vh=Math.max(.3,(H-kb)/H),asp=W/(H*vh);let f=Math.tan(cam.f*Math.PI/360);if(asp<1.05)f*=Math.min(1.75,1.05/asp);
 const sx=shake*.25*Math.sin(t*61),sy=shake*.25*Math.sin(t*47),e=[cam.p[0]+sx,cam.p[1]+sy,cam.p[2]],near=.1,far=160,F=1/(f/vh);
 look(VI,e,[cam.t[0]+sx,cam.t[1]+sy,cam.t[2]],cam.roll);A.fill(0);A[0]=F*H/W;A[5]=F;A[9]=-(1-vh);A[10]=(far+near)/(near-far);A[11]=-1;A[14]=2*far*near/(near-far);mul(vp,A,VI);inv(IV,vp);
 // 影
 const c=cam.sc||cam.t,L=env.L,R=cam.sr||9;look(B,[c[0]+L[0]*30,c[1]+L[1]*30,c[2]+L[2]*30],c,0);A.fill(0);A[0]=A[5]=1/R;A[10]=-2/60;A[14]=-1;A[15]=1;mul(lvp,A,B);
 list=[];walk(root,null,t,0,0,WH);
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.sh.p);gl.uniformMatrix4fv(P.sh.u.uLVP,false,lvp);
 for(const[n]of list)if(n.sh&&!n.g){gl.uniformMatrix4fv(P.sh.u.uM,false,n.m);gl.bindVertexArray(n.mesh.vao);gl.drawElements(gl.TRIANGLES,n.mesh.n,gl.UNSIGNED_INT,0)}
 const cut=Math.max(0,Math.floor((E.full?0:kb-24)*cv.height/H));gl.bindFramebuffer(gl.FRAMEBUFFER,post.ms);gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,cut,cv.width,cv.height-cut);gl.clear(gl.DEPTH_BUFFER_BIT);
 let u=P.sky.u;gl.useProgram(P.sky.p);gl.disable(gl.DEPTH_TEST);gl.uniformMatrix4fv(u.uI,false,IV);gl.uniform3fv(u.uTop,env.top);gl.uniform3fv(u.uHor,env.hor);gl.uniform3fv(u.uSun,env.sun);gl.uniform1f(u.uStar,env.star);gl.uniform1f(u.uCloud,env.cloud);gl.uniform1f(u.uT,t);gl.bindVertexArray(quadVAO);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST);
 u=P.main.u;gl.useProgram(P.main.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.uniform1i(u.uSh,0);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLVP,false,lvp);
 gl.uniform3fv(u.uCam,e);gl.uniform3fv(u.uL,L);gl.uniform3fv(u.uSun,env.sun);gl.uniform3fv(u.uAmb,env.amb);gl.uniform3fv(u.uFog,env.fog);gl.uniform3fv(u.uGa,env.ga);gl.uniform3fv(u.uGb,env.gb);gl.uniform3fv(u.uTop,env.top);gl.uniform4fv(u.uPath,env.path||[0,0,0,0]);gl.uniform2fv(u.uFd,env.fd);gl.uniform2fv(u.uBend,env.bend);gl.uniform1f(u.uT,t);gl.uniform3fv(u.uPlP,pl.p);gl.uniform3fv(u.uPlC,pl.c.map(x=>x*pl.k));
 gl.uniform1f(u.uOut,0);for(const[n,fl,em,ti]of list){gl.uniformMatrix4fv(u.uM,false,n.m);gl.uniform3fv(u.uTint,ti);gl.uniform1f(u.uFlash,fl);gl.uniform1f(u.uEm,em);gl.uniform1f(u.uGround,n.g);gl.bindVertexArray(n.mesh.vao);gl.drawElements(gl.TRIANGLES,n.mesh.n,gl.UNSIGNED_INT,0)}
 gl.cullFace(gl.FRONT);gl.uniform1f(u.uOut,.0028);for(const[n,,,ti]of list)if(n.out&&!n.g){gl.uniformMatrix4fv(u.uM,false,n.m);gl.uniform3fv(u.uTint,ti);gl.bindVertexArray(n.mesh.vao);gl.drawElements(gl.TRIANGLES,n.mesh.n,gl.UNSIGNED_INT,0)}gl.cullFace(gl.BACK);
 if(GN){const g=P.gr.u;gl.useProgram(P.gr.p);gl.disable(gl.CULL_FACE);gl.uniform1i(g.uSh,0);gl.uniformMatrix4fv(g.uVP,false,vp);gl.uniformMatrix4fv(g.uLVP,false,lvp);gl.uniform1f(g.uT,t);push.k=Math.max(0,push.k-dt*1.8);gl.uniform4f(g.uPush,push.p[0],0,push.p[2],push.k);for(const[k,v]of[['uGa',env.ga],['uGb',env.gb],['uTip',grass.tip],['uSun',env.sun],['uAmb',env.amb],['uFog',env.fog],['uCam',e],['uPlP',pl.p],['uPlC',pl.c.map(x=>x*pl.k)]])gl.uniform3fv(g[k],v);gl.uniform2fv(g.uFd,env.fd);gl.bindVertexArray(grass.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,5,GN*gk|0)}
 // 粒子
 let k=0;const put=(p,s,c,a,cell,r,ad)=>{if(k>=MAXP)return;inst.set([p[0],p[1],p[2],s,c[0],c[1],c[2],a,cell,r,ad],k*11);k++};
 for(let i=ps.length-1;i>=0;i--){const q=ps[i];q.t+=dt;if(q.t>=q.l){ps[i]=ps[ps.length-1];ps.pop();continue}const z=q.t/q.l,d=1-q.dr*dt;for(let j=0;j<3;j++){q.v[j]*=d;q.p[j]+=q.v[j]*dt}q.v[1]-=q.g*dt;q.r+=q.w*dt;put(q.p,q.s0+(q.s1-q.s0)*z,q.c,q.a*Math.min(1,(1-z)*2.5)*Math.min(1,z*12+.2),q.k,q.r,q.add)}
 for(const[p,s,c,cell,a,ad,r]of imm)put(p,s,c,a,cell,r,ad);imm=[];
 if(k){u=P.bb.u;gl.useProgram(P.bb.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,atTex);gl.uniform1i(u.uA,0);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uV,false,VI);gl.uniform3fv(u.uCam,e);gl.uniform2fv(u.uBend,env.bend);
  gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst,0,k*11);gl.bindVertexArray(quadVAO);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,k);gl.depthMask(true)}
 // 仕上げ: 光のにじみ・日ざし・色合わせ
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,post.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,post.s.b);gl.blitFramebuffer(0,0,cv.width,cv.height,0,0,cv.width,cv.height,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(quadVAO);
 const O=post;if(bloom){quad(P.br,O.s.t,O.a,1/cv.width,1/cv.height,hdr?1.28:.95);quad(P.bl,O.a.t,O.a2,1/O.a.w,0);quad(P.bl,O.a2.t,O.a,0,1/O.a.h);quad(P.bl,O.a.t,O.c2,1.6/O.c.w,0);quad(P.bl,O.c2.t,O.c,0,1.6/O.c.h);quad(P.bl,O.c.t,O.c2,2.6/O.c.w,0);quad(P.bl,O.c2.t,O.c,0,2.6/O.c.h)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,cut,cv.width,cv.height-cut);u=P.cp.u;gl.useProgram(P.cp.p);[O.s,O.a,O.c].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i([u.uA,u.uB,u.uC][i],i)});gl.activeTexture(gl.TEXTURE0);
 const S3=project([e[0]-45,e[1]+32,e[2]-85]);gl.uniform4f(u.uSunP,S3.x/W,1-S3.y/H,S3.w>0&&env.star<.5&&env.cloud>0?1:0,0);gl.uniform3fv(u.uTint,env.sun);rad=Math.max(0,rad-dt*.55);gl.uniform1f(u.uRad,rad);gl.uniform1f(u.uBl,bloom);gl.uniform1f(u.uY,1-vh);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.SCISSOR_TEST);
 gl.bindVertexArray(null)}
function project(p){const d=Math.max(0,cam.p[2]-p[2]),x=p[0]+d*d*env.bend[0],y=p[1]-d*d*env.bend[1],z=p[2],w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];return{x:((vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w*.5+.5)*W,y:(.5-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w*.5)*H,w}}
const wpos=(n,q=[0,0,0])=>[0,1,2].map(i=>n.m[i]*q[0]+n.m[4+i]*q[1]+n.m[8+i]*q[2]+n.m[12+i]);
return{init,draw,size,cam,env,pl,node,make,add,free,part,burst,spr,project,wpos,CELL,col,norm,Bld,ps,
 setGrass,push,blur(k){rad=Math.max(rad,k)},set lite(v){bloom=v?0:1;gk=v?.35:1},set root(r){if(root&&root!==r)free(root);root=r;ps.length=0},get root(){return root},set kb(v){kb=v},get kb(){return kb},hit(s){shake=Math.min(1.4,shake+s)},light(p,c,k=1){pl.p=p;pl.c=col(c);pl.k=k},
 set quality(q){quality=q;size()},get quality(){return quality},get W(){return W},get H(){return H}}})();
