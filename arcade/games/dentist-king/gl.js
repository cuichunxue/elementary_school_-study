// 小さな WebGL2 3Dエンジン（外部ライブラリなし）
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const M={
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 trs(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
  return new Float32Array([c*e*sx,(a*f+b*d*e)*sx,(b*f-a*d*e)*sx,0,-c*f*sy,(a*e-b*d*f)*sy,(b*e+a*d*f)*sy,0,d*sz,-b*c*sz,a*c*sz,0,x,y,z,1])},
 basis(p,X,Y,Z,s){return new Float32Array([X[0]*s[0],X[1]*s[0],X[2]*s[0],0,Y[0]*s[1],Y[1]*s[1],Y[2]*s[1],0,Z[0]*s[2],Z[1]*s[2],Z[2]*s[2],0,p[0],p[1],p[2],1])},
 // Y軸を dir に向ける
 aim(p,dir,s,spin=0){const Y=V.norm(dir);let X=V.norm(V.cross(Y,Math.abs(Y[2])>.95?[1,0,0]:[0,0,1])),Z=V.cross(X,Y);if(spin){const c=Math.cos(spin),q=Math.sin(spin),X2=V.add(V.mul(X,c),V.mul(Z,q));Z=V.sub(V.mul(Z,c),V.mul(X,q));X=X2}return M.basis(p,X,Y,Z,s)},
 persp(f,a,n,r,cy=0){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,-cy,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},
 ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
 look(e,t,u=[0,1,0]){const z=V.norm(V.sub(e,t)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
 inv(m){const o=new Float32Array(16),[a,b,c,d,e,f,g,h,i,j,k,l,n,p,q,r]=m,A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*p-j*n,H=i*q-k*n,I=i*r-l*n,J=j*q-k*p,K=j*r-l*p,L=k*r-l*q,t=1/(A*L-B*K+C*J+D*I-E*H+F*G);
  o[0]=(f*L-g*K+h*J)*t;o[1]=(c*K-b*L-d*J)*t;o[2]=(p*F-q*E+r*D)*t;o[3]=(k*E-j*F-l*D)*t;o[4]=(g*I-e*L-h*H)*t;o[5]=(a*L-c*I+d*H)*t;o[6]=(q*C-n*F-r*B)*t;o[7]=(i*F-k*C+l*B)*t;o[8]=(e*K-f*I+h*G)*t;o[9]=(b*I-a*K-d*G)*t;o[10]=(n*E-p*C+r*A)*t;o[11]=(j*C-i*E-l*A)*t;o[12]=(f*H-e*J-g*G)*t;o[13]=(a*J-b*H+c*G)*t;o[14]=(p*B-n*D-q*A)*t;o[15]=(i*D-j*B+k*A)*t;return o},
 pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
 dir(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]},
 proj(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15],q=M.pt(m,p);return[q[0]/w,q[1]/w,q[2]/w,w]}
};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const hex=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};
function n3(x,y,z){const h=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)},X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z);
 return lerp(lerp(lerp(h(X,Y,Z),h(X+1,Y,Z),u),lerp(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),lerp(lerp(h(X,Y,Z+1),h(X+1,Y,Z+1),u),lerp(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)}

/* ---------- 歯の形：方向ベクトル→表面の点 ---------- */
const TS=48; // 歯1本の汚れマップの解像度
const SHAPE={
 // 前歯：角の丸い四角。先へ少し広がり、うすくなる
 i(d){const p=sup(d,2.9),t=(p[1]+1)/2;return[p[0]*(.86+.16*smooth(0,.75,t)),p[1],p[2]*(1-.5*t*t)+.1*t*(1-t)]},
 // 犬歯：先がゆるく山形
 c(d){const p=sup(d,2.7),t=(p[1]+1)/2,k=.9+.12*smooth(0,.5,t)-.2*smooth(.55,1,t);return[p[0]*k,p[1]*(1.04-.16*Math.pow(Math.abs(p[0]),1.6)*smooth(.5,1,t)),p[2]*(1-.45*t*t)+.1*t*(1-t)]},
 // 奥歯：四角く太い。かむ面に4つの山と十字のみぞ
 m(d){const p=sup(d,3.3),t=(p[1]+1)/2,b=Math.exp(-7*((Math.abs(p[0])-.52)**2+(Math.abs(p[2])-.46)**2));return[p[0]*(.86+.15*smooth(0,.6,t)),p[1]*.93+smooth(.62,1,t)*(.26*b-.1),p[2]*(.9+.12*Math.sin(t*3.1))]},
 // 小臼歯：山が2つ
 p(d){const p=sup(d,2.9),t=(p[1]+1)/2,b=Math.exp(-3*p[0]*p[0]-7*(Math.abs(p[2])-.5)**2);return[p[0]*(.86+.15*smooth(0,.6,t)),p[1]*.95+smooth(.6,1,t)*(.24*b-.08),p[2]*(.92+.1*Math.sin(t*3.1))]},
 k(d){const p=sup(d,2.15),t=(p[1]+1)/2,k=1-.84*Math.pow(t,1.15);return[p[0]*k,p[1],p[2]*k-.32*t*t]},
 b(d){const p=sup(d,2.5),t=(p[1]+1)/2;return[p[0]*(1-.35*t*t),p[1]+.12*Math.cos(p[0]*6.5)*smooth(.4,1,t),p[2]*(1-.7*t)]},
 // ならんだ きれいな歯：角の丸い四角
 q(d){const p=sup(d,3.4),t=(p[1]+1)/2;return[p[0]*(.9+.1*smooth(0,.55,t)),p[1],p[2]]},
 o(d){return[d[0],d[1],d[2]]}
};
// 彫刻した歯（teeth.js）を形として登録。R付きは左右反転
const GEO=Object.keys(TEETH);
for(const k of GEO){const b=atob(TEETH[k]),n=TEETH_N,a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=(b.charCodeAt(i*2)+b.charCodeAt(i*2+1)*256)/65535*2.2;
 const r=d=>{const l=Math.abs(d[0])+Math.abs(d[1])+Math.abs(d[2]);let x=d[0]/l,y=d[1]/l;if(d[2]<0){const X=x;x=(1-Math.abs(y))*(X<0?-1:1);y=(1-Math.abs(X))*(y<0?-1:1)}x=(x*.5+.5)*(n-1);y=(y*.5+.5)*(n-1);const i=Math.min(n-2,x|0),j=Math.min(n-2,y|0),u=x-i,v=y-j,o=j*n+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+n]*(1-u)+a[o+n+1]*u)*v};
 SHAPE[k]=d=>{const q=r(d);return[d[0]*q,d[1]*q,d[2]*q]};SHAPE[k+'R']=d=>{const q=r([-d[0],d[1],d[2]]);return[d[0]*q,d[1]*q,d[2]*q]};SHAPE[k].r=r}
function sup(d,e){const r=Math.pow(Math.abs(d[0])**e+Math.abs(d[1])**e+Math.abs(d[2])**e,-1/e);return[d[0]*r,d[1]*r,d[2]*r]}
function octDir(u,v){let x=u*2-1,y=v*2-1,z=1-Math.abs(x)-Math.abs(y);if(z<0){const X=x;x=(1-Math.abs(y))*(X<0?-1:1);y=(1-Math.abs(X))*(y<0?-1:1)}return V.norm([x,y,z])}
const SURF={};// 汚れマップの各点の3D位置と向き
function surf(k){if(SURF[k])return SURF[k];const n=TS*TS,p=new Float32Array(n*3),q=new Float32Array(n*3);for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const d=octDir(i/(TS-1),j/(TS-1)),a=SHAPE[k](d),o=(j*TS+i)*3;p.set(a,o);q.set(shapeN(SHAPE[k],d),o)}return SURF[k]={p,n:q}}
function shapeN(f,d){const u=V.norm(V.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=V.cross(d,u),e=.02,a=V.sub(f(V.norm(V.add(d,V.mul(u,e)))),f(V.norm(V.sub(d,V.mul(u,e))))),b=V.sub(f(V.norm(V.add(d,V.mul(v,e)))),f(V.norm(V.sub(d,V.mul(v,e)))));let n=V.norm(V.cross(a,b));return V.dot(n,d)<0?V.mul(n,-1):n}

const G={W:1,H:1,dpr:1,list:[],spr:[],time:0,mesh:{},
 init(cv){
  this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g)return false;
  this.main=this.prog(VS,FS);this.shad=this.prog(VSH,FSH);this.sp=this.prog(VSP,FSP);this.bg=this.prog(VBG,FBG);
  this.quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  this.sbuf=g.createBuffer();this.svao=g.createVertexArray();g.bindVertexArray(this.svao);g.bindBuffer(g.ARRAY_BUFFER,this.quad);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ARRAY_BUFFER,this.sbuf);for(const[l,n,o]of[[1,4,0],[2,4,16],[3,2,32]]){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,40,o);g.vertexAttribDivisor(l,1)}
  this.bvao=g.createVertexArray();g.bindVertexArray(this.bvao);g.bindBuffer(g.ARRAY_BUFFER,this.quad);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  this.SM=1024;this.stex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.stex);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,this.SM,this.SM);
  for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
  this.sfb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.sfb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.stex,0);g.drawBuffers([g.NONE]);g.bindFramebuffer(g.FRAMEBUFFER,null);
  this.mtex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.mtex);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,TS*8,TS*4);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
  for(const k in SHAPE)this.mesh[k]=SHAPE[k].r||k.endsWith('R')?this.octa(SHAPE[k],51):this.ball(SHAPE[k],k=='o'?28:36,k=='o'?18:28);
  this.normalAtlas();
  this.mesh.tongue=this.ball(d=>{const u=Math.max(0,d[1]);return[d[0]*(1-.12*Math.max(0,d[2])),d[1]*(1-.3*Math.exp(-((d[0]*5)**2))*u),d[2]]},32,20);
  this.mesh.rock=this.ball(d=>V.mul(d,.72+.5*n3(d[0]*2+9,d[1]*2+4,d[2]*2+7)),12,8);
  this.mesh.cone=this.ball(d=>{const t=(d[1]+1)/2;return[d[0]*(1-t*.55),d[1]*1.15,d[2]*(1-t*.55)]},16,14);
  this.mesh.box=this.ball(d=>sup(d,9),20,16);
  this.mesh.cyl=this.lathe([[0,-1],[.9,-1],[1,-.93],[1,.93],[.9,1],[0,1]],18);
  this.mesh.pin=this.lathe([[0,-1],[1,-1],[1,-.98],[.05,1],[0,1]],18);
  this.mesh.tor=this.torus(1,.13,32,8);
  this.mesh.tun=this.tube(t=>[0,0,14-t*110],()=>1,90,40,true);
  g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);return true},
 prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n'+s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}return{p,u}},
 make(pos,nor,aux,idx,dyn){const g=this.g,m={vao:g.createVertexArray(),n:idx.length,pos,aux,idx,b:[]};g.bindVertexArray(m.vao);[pos,nor,aux].forEach((a,i)=>{const b=g.createBuffer();m.b.push(b);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a,dyn?g.DYNAMIC_DRAW:g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,0,0)});const e=g.createBuffer();m.b.push(e);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW);g.bindVertexArray(null);return m},
 free(m){if(!m)return;m.b.forEach(b=>this.g.deleteBuffer(b));this.g.deleteVertexArray(m.vao)},
 ball(f,lo,la){const p=[],n=[],a=[],x=[];for(let j=0;j<=la;j++)for(let i=0;i<=lo;i++){const t=j/la*Math.PI,s=i/lo*Math.PI*2,d=[Math.sin(t)*Math.sin(s),-Math.cos(t),Math.sin(t)*Math.cos(s)];p.push(...f(d));n.push(...shapeN(f,V.norm(j==0||j==la?[d[0]+1e-4,d[1],d[2]]:d)));a.push(...d)}
  for(let j=0;j<la;j++)for(let i=0;i<lo;i++){const q=j*(lo+1)+i,r=q+lo+1;if(j)x.push(q,q+1,r+1);if(j<la-1)x.push(q,r+1,r)}return this.make(new Float32Array(p),new Float32Array(n),new Float32Array(a),new Uint16Array(x))},
 // 極のない均一な網目（歯用）
 octa(f,n){const p=[],q=[],a=[],x=[],h=(n-1)/2;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d=octDir(i/(n-1),j/(n-1));p.push(...f(d));q.push(...shapeN(f,d));a.push(...d)}
  const tri=(i,j,k)=>{const P=t=>[a[t*3],a[t*3+1],a[t*3+2]],A=P(i),N=V.cross(V.sub(P(j),A),V.sub(P(k),A));if(V.len(N)<1e-7)return;V.dot(N,V.add(A,V.add(P(j),P(k))))>0?x.push(i,j,k):x.push(i,k,j)};
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const o=j*n+i;if((i<h)==(j<h)){tri(o,o+1,o+n);tri(o+1,o+n+1,o+n)}else{tri(o,o+1,o+n+1);tri(o,o+n+1,o+n)}}return this.make(new Float32Array(p),new Float32Array(q),new Float32Array(a),new Uint16Array(x))},
 lathe(pr,s){const p=[],n=[],a=[],x=[];for(let j=0;j<pr.length;j++){const A=pr[Math.max(0,j-1)],B=pr[Math.min(pr.length-1,j+1)],nx=B[1]-A[1],ny=A[0]-B[0],l=Math.hypot(nx,ny)||1;for(let i=0;i<=s;i++){const t=i/s*6.28318,S=Math.sin(t),C=Math.cos(t);p.push(pr[j][0]*S,pr[j][1],pr[j][0]*C);n.push(nx/l*S,ny/l,nx/l*C);a.push(S,pr[j][1],C)}}
  for(let j=0;j<pr.length-1;j++)for(let i=0;i<s;i++){const q=j*(s+1)+i,r=q+s+1;x.push(q,q+1,r+1,q,r+1,r)}return this.make(new Float32Array(p),new Float32Array(n),new Float32Array(a),new Uint16Array(x))},
 torus(R,r,s,k){const p=[],n=[],a=[],x=[];for(let i=0;i<=s;i++)for(let j=0;j<=k;j++){const u=i/s*6.28318,v=j/k*6.28318,c=Math.cos(v),q=Math.sin(v);p.push((R+r*c)*Math.cos(u),(R+r*c)*Math.sin(u),r*q);n.push(c*Math.cos(u),c*Math.sin(u),q);a.push(0,0,1)}
  for(let i=0;i<s;i++)for(let j=0;j<k;j++){const q=i*(k+1)+j,r=q+k+1;x.push(q,r,r+1,q,r+1,q+1)}return this.make(new Float32Array(p),new Float32Array(n),new Float32Array(a),new Uint16Array(x))},
 // 曲線にそった管（歯ぐき・トンネル）
 tube(path,rad,s,k,inside,off){const p=[],n=[],a=[],x=[];for(let i=0;i<=s;i++){const t=i/s,c=path(t),d=V.norm(V.sub(path(Math.min(1,t+.01)),path(Math.max(0,t-.01)))),X=V.norm(V.cross(Math.abs(d[2])>.95?[0,1,0]:[0,0,1],d)),Y=V.cross(d,X),r=rad(t);for(let j=0;j<=k;j++){const v=j/k*6.28318,q=V.add(V.mul(X,Math.cos(v)),V.mul(Y,Math.sin(v)));{const w=V.add(c,V.mul(q,r));if(off)w[1]+=off(t,q);p.push(...w)}n.push(...V.mul(q,inside?-1:1));a.push(v,t,0)}}
  for(let i=0;i<s;i++)for(let j=0;j<k;j++){const q=i*(k+1)+j,r=q+k+1;inside?x.push(q,r,r+1,q,r+1,q+1):x.push(q,r+1,r,q,q+1,r+1)}return this.make(new Float32Array(p),new Float32Array(n),new Float32Array(a),new Uint16Array(x))},
 // 歯の細かな凹凸（法線と、みぞの影）をテクスチャに焼く
 normalAtlas(){const g=this.g,n=TEETH_N,W=n*4,H=n*2,px=new Uint8Array(W*H*4);GEO.forEach((k,q)=>{const f=SHAPE[k],ox=(q%4)*n,oy=(q>>2)*n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d=octDir(i/(n-1),j/(n-1)),N=shapeN(f,d),u=V.norm(V.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=V.cross(d,u),e=.07,r=f.r(d);let s=0;for(const[a,b]of[[e,0],[-e,0],[0,e],[0,-e]])s+=f.r(V.norm(V.add(d,V.add(V.mul(u,a),V.mul(v,b)))));const o=((oy+j)*W+ox+i)*4;px[o]=(N[0]*.5+.5)*255;px[o+1]=(N[1]*.5+.5)*255;px[o+2]=(N[2]*.5+.5)*255;px[o+3]=255*clamp(1-(s/4-r)*16)}});
  this.ntex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.ntex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,W,H,0,g.RGBA,g.UNSIGNED_BYTE,px);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b)},
 setTile(i,data){const g=this.g;g.bindTexture(g.TEXTURE_2D,this.mtex);g.texSubImage2D(g.TEXTURE_2D,0,(i%8)*TS,(i>>3)*TS,TS,TS,g.RGBA,g.UNSIGNED_BYTE,data)},
 size(){const w=innerWidth,h=innerHeight,W=Math.round(w*this.dpr),H=Math.round(h*this.dpr);this.w=w;this.h=h;if(this.cv.width!=W||this.cv.height!=H){this.cv.width=W;this.cv.height=H}this.W=W;this.H=H},
 // m:行列 col:色 mat:材質 P,Q:材質パラメータ sh:影を落とす
 d(mesh,m,col,mat=0,P=Z4,Q=Z4,sh=true){this.list.push([typeof mesh=='string'?this.mesh[mesh]:mesh,m,col,mat,P,Q,sh])},
 s(p,size,c,a=1,type=0,add=1,rot=0){this.spr.push(p[0],p[1],p[2],size,c[0],c[1],c[2],a,type+add*10,rot)},
 cam(eye,at,fov,cy=0){this.eye=eye;this.P=M.persp(fov,this.W/this.H,.3,160,cy);this.Vw=M.look(eye,at);this.VP=M.mul(this.P,this.Vw);this.iVP=M.inv(this.VP)},
 ray(px,py){const x=px/this.w*2-1,y=1-py/this.h*2,m=this.iVP,f=z=>{const q=M.proj(m,[x,y,z]);return[q[0],q[1],q[2]]},a=f(-1),b=f(1);return[a,V.norm(V.sub(b,a))]},
 scr(p){const q=M.proj(this.VP,p);return[(q[0]+1)/2*this.w,(1-q[1])/2*this.h,q[3]]},
 render(e){const g=this.g;let U;
  const LV=M.look(V.add(e.lc,V.mul(e.L,16)),e.lc),LP=M.mul(M.ortho(e.lr,e.lr,1,34),LV);
  g.bindFramebuffer(g.FRAMEBUFFER,this.sfb);g.viewport(0,0,this.SM,this.SM);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(this.shad.p);U=this.shad.u;g.uniformMatrix4fv(U.uVP,false,LP);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(2,3);
  if(e.shadow!==false)for(const d of this.list)if(d[6]){g.uniformMatrix4fv(U.uM,false,d[1]);g.bindVertexArray(d[0].vao);g.drawElements(g.TRIANGLES,d[0].n,g.UNSIGNED_SHORT,0)}
  g.disable(g.POLYGON_OFFSET_FILL);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.W,this.H);g.clear(g.DEPTH_BUFFER_BIT);
  g.disable(g.DEPTH_TEST);g.useProgram(this.bg.p);U=this.bg.u;g.uniform3fv(U.uA,e.bg[0]);g.uniform3fv(U.uB,e.bg[1]);g.uniform3f(U.uR,this.W/this.H,this.time,e.dim||0);g.bindVertexArray(this.bvao);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.enable(g.DEPTH_TEST);
  g.useProgram(this.main.p);U=this.main.u;g.uniformMatrix4fv(U.uVP,false,this.VP);g.uniformMatrix4fv(U.uSVP,false,LP);g.uniform3fv(U.uEye,this.eye);g.uniform3fv(U.uL,e.L);g.uniform1f(U.uT,this.time);g.uniform4fv(U.uHole,e.hole||[1,1,0,0]);g.uniform4fv(U.uSpot,e.spot||[0,0,0,-1]);g.uniform1f(U.uDim,e.dim||0);g.uniform2fv(U.uBend,e.bend||[0,0]);g.uniform4fv(U.uFog,e.fog||[0,0,0,0]);g.uniform1f(U.uShOn,e.shadow===false?0:1);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.stex);g.uniform1i(U.uS,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.mtex);g.uniform1i(U.uK,1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.ntex);g.uniform1i(U.uNM,2);
  for(const[ms,m,c,mat,P,Q]of this.list){
   const a=m,x=[a[0],a[1],a[2]],y=[a[4],a[5],a[6]],z=[a[8],a[9],a[10]],xl=V.dot(x,x),yl=V.dot(y,y),zl=V.dot(z,z);
   NM.set([x[0]/xl,x[1]/xl,x[2]/xl,y[0]/yl,y[1]/yl,y[2]/yl,z[0]/zl,z[1]/zl,z[2]/zl]);
   g.uniformMatrix4fv(U.uM,false,m);g.uniformMatrix3fv(U.uN,false,NM);g.uniform3fv(U.uC,c);g.uniform1i(U.uMat,mat);g.uniform4fv(U.uP,P);g.uniform4fv(U.uQ,Q);if(mat==7)g.cullFace(g.FRONT);g.bindVertexArray(ms.vao);g.drawElements(g.TRIANGLES,ms.n,g.UNSIGNED_SHORT,0);if(mat==7)g.cullFace(g.BACK)}
  if(this.spr.length){g.useProgram(this.sp.p);U=this.sp.u;g.uniformMatrix4fv(U.uV,false,this.Vw);g.uniformMatrix4fv(U.uPr,false,this.P);g.uniform2fv(U.uBend,e.bend||[0,0]);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.disable(g.CULL_FACE);g.bindVertexArray(this.svao);g.bindBuffer(g.ARRAY_BUFFER,this.sbuf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(this.spr),g.DYNAMIC_DRAW);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.spr.length/10);g.depthMask(true);g.disable(g.BLEND);g.enable(g.CULL_FACE)}
  g.activeTexture(g.TEXTURE0);this.list.length=0;this.spr.length=0}
};
const Z4=[0,0,0,0],NM=new Float32Array(9);
const VS=`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 c;uniform mat4 uVP,uM,uSVP;uniform mat3 uN;uniform vec2 uBend;uniform int uMat;uniform vec4 uP;uniform float uT;
out vec3 w,n,l,x;out vec4 s;
void main(){vec3 q=a;x=c;l=a;if(uMat==6){float A=c.x,Z=a.z-uP.y;float r=5.6+.5*sin(A*3.+Z*.21)+.35*sin(A*5.-Z*.37)+.22*sin(A*9.+Z*.9);q.xy*=r;l=vec3(A,Z,r);}
vec4 p=uM*vec4(q,1.);w=p.xyz;n=uN*b;s=uSVP*p;p.xy+=uBend*p.z*p.z*.001;gl_Position=uVP*p;}`;
const FS=`in vec3 w,n,l,x;in vec4 s;out vec4 o;uniform vec3 uEye,uL,uC;uniform int uMat;uniform vec4 uP,uQ,uHole,uSpot,uFog;uniform float uT,uDim,uShOn;uniform sampler2DShadow uS;uniform sampler2D uK,uNM;uniform mat3 uN;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 oct(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);if(d.z<0.)d.xy=(1.-abs(d.yx))*vec2(d.x<0.?-1.:1.,d.y<0.?-1.:1.);return d.xy*.5+.5;}
float cell(vec2 p,out float e){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int k=-1;k<2;k++){vec2 g=vec2(k,y),q=g+.5+.35*sin(6.28*vec2(h3(vec3(i+g,1.)),h3(vec3(i+g,7.))))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}e=sqrt(b)-sqrt(a);return sqrt(a);}
vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.5,.22,.22),vec3(.75,.93,1.),smoothstep(.2,.8,y));float k=smoothstep(.82,.9,dot(r,normalize(vec3(.35,.6,.72))));k+=.7*smoothstep(.95,.97,dot(r,normalize(vec3(-.55,.35,.75))));return c+k*2.2;}
float hole(vec2 p){p.y-=uHole.w+uHole.z*p.x*p.x;p/=uHole.xy;p=abs(p);return pow(pow(p.x,2.5)+pow(p.y,2.5),.4);}
void main(){vec3 N=normalize(n),E=normalize(uEye-w),c=uC,em=vec3(0);float gl=.25,rf=0.,wr=.25,ao=1.;int m=uMat;
if(m==5){o=vec4(pow(c*uP.x,vec3(.4545)),1.);if(uFog.w>0.)o.rgb=mix(o.rgb,uFog.rgb,1.-exp(-max(0.,-w.z)*uFog.w));return;}
if(m==7)N=-N;
if(m==0){if(uP.w>.5&&w.z<-.9&&hole(w.xy)<1.03)discard;gl=uP.x;em=c*uP.y;rf=uP.z;}
float sd=length(w.xy-uSpot.xy),inS=uSpot.w>0.?1.-smoothstep(uSpot.w*.86,uSpot.w,sd):0.;
if(m==1){vec3 d=normalize(x);float cr=1.;if(abs(uP.w)>.5){float gi=abs(uP.w)-1.,mi=sign(uP.w);vec3 dd=d*vec3(mi,1.,1.);vec4 nm=texture(uNM,(vec2(mod(gi,4.),floor(gi/4.+.01))+(.5+oct(dd)*127.)/128.)/vec2(4,2));vec3 nn=nm.xyz*2.-1.;nn.x*=mi;N=normalize(uN*nn);cr=nm.a;}vec2 q=(uQ.xy+(.5+oct(d)*47.)/48.)/vec2(8,4);vec4 k=texture(uK,q);float f=ns(d*9.+uQ.x*7.),f2=ns(d*24.+uQ.y*5.);
 float t=clamp(l.y*.5+.5,0.,1.);c=mix(vec3(.9,.76,.53),vec3(.95,.89,.77),smoothstep(.15,.62,t));c=mix(c,mix(vec3(.96,.9,.79),vec3(.985,.965,.915),smoothstep(.15,.6,t)),uQ.z);float fr0=step(abs(uP.w),6.5)*step(.5,abs(uP.w));c=mix(c,vec3(.8,.85,.9),smoothstep(.8,1.,t)*.42*fr0);c=mix(c,vec3(.97,.88,.72),smoothstep(.45,.1,t)*.45);c*=1.+(ns(vec3(uQ.x*3.7,uQ.y*5.1,1.))-.5)*vec3(.03,.06,.12);c*=.97+.06*ns(vec3(d.x*7.,d.y*1.5,d.z*7.));N=normalize(N+.07*(vec3(ns(d*vec3(9.,3.,9.)),ns(d*5.+4.),ns(d*7.+9.))-.5));c*=uC;c*=mix(vec3(.74,.6,.5),vec3(1.),mix(1.,cr,smoothstep(-.05,.3,l.y)));c*=mix(vec3(.9,.77,.7),vec3(1.),smoothstep(-.42,-.12,l.y));c*=mix(vec3(1.),vec3(.82,.72,.64),smoothstep(.75,1.,abs(l.x))*.5);
 gl=.9;rf=.07+.1*uQ.z;wr=.6;ao=mix(.72,1.,smoothstep(-2.4,-.3,w.z))*mix(.86,1.,smoothstep(-.3,.25,l.y));c*=vec3(.815,.8,.78);em+=c*.04;
 float pl=smoothstep(.32,.55,k.r+(f-.5)*.42+(f2-.5)*.14);vec3 pc=mix(vec3(.93,.7,.2),vec3(.74,.5,.1),f2*.7+f*.3);c=mix(c,pc,pl*.93);gl=mix(gl,.18,pl);rf*=1.-pl;
 float cv=smoothstep(.34,.6,k.g+(f-.5)*.35);c=mix(c,mix(vec3(.2,.075,.03),vec3(.035,.012,.008),smoothstep(.72,1.1,k.g+(f2-.5)*.5)),cv);float eg=smoothstep(.12,.4,k.g+(f-.5)*.3)*(1.-cv);c=mix(c,vec3(.42,.2,.06),eg*.85);
 float ho=smoothstep(.35,.55,k.b);c=mix(c,mix(vec3(.75,.42,.16),vec3(.3,.12,.05),smoothstep(.5,1.,k.b)),ho);rf*=1.-max(cv,ho);
 float fo=smoothstep(.3,.6,k.a+(f2-.5)*.5);c=mix(c,vec3(1.),fo);gl=mix(gl,.9,fo);N=normalize(N+fo*(vec3(f2,f,ns(d*30.))-.5)*.8);

 em+=uQ.w*vec3(.5,.6,.7);
 float bz=fract(uP.y);if(uP.y>0.&&uP.y<1.){float b=exp(-pow((l.x+l.y*.5-(bz*4.-2.))*4.,2.));em+=b*1.4;}
 if(uP.x>0.&&inS>0.){float nv=dot(N,E);vec3 q3=mix(vec3(.55,.85,1.),vec3(.9,.95,1.),nv);q3=mix(q3,vec3(1.,.74,.25),smoothstep(.62,.7,nv)*step(l.y,.72));q3=mix(q3,vec3(1.,.2,.33),smoothstep(.9,.93,nv+.06*(1.-t))*smoothstep(.55,.45,l.y));float dy=smoothstep(.4,.75,k.r);q3=mix(q3,vec3(1.,.5,.1),dy*(.35+.25*sin(uT*6.)));float bad=smoothstep(.2,.5,k.g);q3=mix(q3,vec3(.25,0.,.35)+vec3(.9,.05,.5)*(.5+.5*sin(uT*9.)),bad);o=vec4(pow(q3,vec3(.6))*(.75+.25*nv),1.);return;}
}else if(m==2||m==7){if(m==2&&hole(w.xy)>1.06)discard;float f=ns(w*3.);N=normalize(N+.04*(vec3(ns(w*3.),ns(w*3.+9.),f)-.5)+.03*(vec3(ns(w*26.),ns(w*26.+5.),ns(w*26.+9.))-.5));gl=.6;c*=.95+.1*f;if(m==2)c=mix(c,c*vec3(.86,.66,.7),smoothstep(1.9,2.75,abs(w.y)));ao=mix(1.,smoothstep(-8.5,-.6,w.z),uP.y);wr=.4;}
else if(m==3){if(hole(l.xy*uP.yz+vec2(0.,uP.w))<1.&&l.z>-.2)discard;vec3 q=l;if(uP.x>.5&&uP.x<1.5){float e;float k=cell(vec2(atan(l.x,l.z)*7.,l.y*8.),e);c=mix(c*.6,c,smoothstep(.02,.16,e));N=normalize(N+.12*(k-.4));gl=.45;c=mix(c,uQ.rgb,smoothstep(.1,-.55,l.y));}
 else if(uP.x>1.5&&uP.x<2.5){float f=ns(vec3(l.x*30.,l.y*5.,l.z*30.));c*=.85+.3*f;c=mix(c,uQ.rgb,smoothstep(.15,-.3,l.y)*smoothstep(.75,.2,abs(l.x)));gl=.08;}
 else if(uP.x>2.5){float e;float k=cell(l.xy*4.+3.,e);c=mix(uQ.rgb,c,smoothstep(.2,.3,k));gl=.55;}
 else{float b=exp(-6.*dot(vec2(abs(l.x)-.68,l.y-.1),vec2(abs(l.x)-.68,l.y-.1))*4.);c=mix(c,vec3(1.,.33,.3),b*.42);gl=.16;}wr=.45;}
else if(m==4){vec3 d=normalize(l);float a=atan(d.y,d.x);if(d.y>1.-uP.z*2.&&d.z>-.3||d.y<-1.+uP.w*2.&&d.z>-.3){c=uC;gl=.2;float ed=min(abs(d.y-(1.-uP.z*2.)),abs(d.y-(-1.+uP.w*2.)));c*=mix(.13,1.,smoothstep(.03,.1,ed));}
 else{c=vec3(.97);vec3 g=normalize(vec3(uP.x,uP.y,1.));float r=acos(clamp(dot(d,g),-1.,1.));vec2 y=d.xy-g.xy;float pu=uQ.w>.5?length(y*vec2(3.2,.95)):r*1.05;float ir=.75+.5*ns(vec3(atan(y.y,y.x)*7.,r*3.,2.));c=mix(uQ.rgb*ir*(.45+1.5*smoothstep(.25,.6,r)*smoothstep(.5,-.5,d.y-g.y)),c,smoothstep(.64,.69,r));c*=mix(1.,.62,smoothstep(.35,.95,d.y)*step(.69,r));c=mix(vec3(.01),c,smoothstep(.4,.44,pu));gl=1.;rf=.06;vec2 hl=d.xy-g.xy-vec2(.2,.24);em+=smoothstep(.17,.13,length(hl))+.6*smoothstep(.09,.06,length(hl+vec2(.42,.46)));}}
else if(m==6){float A=l.x,Z=l.y;int k=int(uP.x);vec3 q=vec3(cos(A)*l.z,sin(A)*l.z,Z);float f=ns(q*1.3);if(k==0){float e;float r=cell(vec2(A*4.775,Z*.9),e);c=mix(vec3(.22,.62,.85),vec3(.86,.97,1.),smoothstep(.02,.2,e))*(.7+.5*f);em+=vec3(.05,.35,.5)*(1.-smoothstep(.0,.1,e))*.8;gl=1.;rf=.25;N=normalize(N+.3*(f-.5));}
 else if(k==1){float e;float r=cell(vec2(A*5.73,Z*1.),e);c=mix(vec3(.28,.09,.01),mix(vec3(1.,.66,.2),vec3(1.,.8,.42),f),smoothstep(.16,.26,r));gl=.4;}
 else{float v=abs(sin(A*2.+sin(Z*.25)*1.6+f*1.4));c=mix(vec3(.85,.14,.24),vec3(1.,.42,.46),f);float t=smoothstep(.16,.02,v);em+=t*vec3(1.,.55,.12)*(.35+.4*pow(.5+.5*sin(Z*.55+uT*7.),6.));gl=.8;}
 wr=.5;}
vec3 q=s.xyz/s.w*.5+.5;float sh=0.;for(int i=0;i<4;i++)sh+=texture(uS,vec3(q.xy+vec2(i&1,i>>1)*.0013-.00065,q.z-.0012));sh*=.25;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)sh=1.;sh=mix(1.,sh,uShOn);if(m==1)sh=1.;if(m==3)sh=mix(1.,sh,.55);
float ndl=dot(N,uL),df=max(0.,(ndl+wr)/(1.+wr))*mix(.45,1.,sh);vec3 H=normalize(uL+E);float sp=pow(max(dot(N,H),0.),mix(14.,130.,gl))*gl*1.6*sh,fr=pow(1.-max(dot(N,E),0.),3.);
vec3 am=mix(vec3(.4,.27,.28),vec3(.46,.54,.62),N.y*.5+.5);vec3 r=c*(df*vec3(1.18,1.1,1.)+am)*ao+sp+em;r+=fr*c*.35;if(rf>0.)r=mix(r,env(reflect(-E,N)),rf*(.35+.65*fr));if(m==1){vec3 R=reflect(-E,N);float wx=smoothstep(.0,.07,R.x)*smoothstep(.52,.42,R.x),wy=smoothstep(.16,.26,R.y)*smoothstep(.78,.66,R.y);float win=wx*wy*(1.-.55*smoothstep(.02,.0,abs(R.x-.25)));r+=win*gl*gl*gl*(.26+.4*uQ.z)*vec3(1.,1.02,1.05);r+=vec3(.1,.035,.02)*smoothstep(.55,.0,ndl)*ao*(1.-smoothstep(.3,.6,1.-gl));}
if(uDim>0.){float k=mix(1.,mix(.16,1.15,inS),uDim);r*=mix(vec3(1.),vec3(.65,.75,1.2),(1.-inS)*uDim)*k;}
if(uFog.w>0.)r=mix(r,pow(uFog.rgb,vec3(2.2)),1.-exp(-max(0.,-w.z)*uFog.w));
if(uHole.x>2.)r*=vec3(1.,.91,1.1);r=r*(1.+r*.12)/(1.+r*.42)*1.18;o=vec4(pow(clamp(r,0.,1.),vec3(.4545)),1.);}`;
const VSH=`layout(location=0)in vec3 a;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(a,1.);}`,FSH=`void main(){}`;
const VSP=`layout(location=0)in vec2 a;layout(location=1)in vec4 p;layout(location=2)in vec4 c;layout(location=3)in vec2 k;uniform mat4 uV,uPr;uniform vec2 uBend;out vec2 u;out vec4 C;flat out float t;void main(){u=a;C=c;t=k.x;float s=sin(k.y),q=cos(k.y);vec3 w=p.xyz;w.xy+=uBend*w.z*w.z*.001;vec4 v=uV*vec4(w,1.);v.xy+=mat2(q,s,-s,q)*a*p.w;gl_Position=uPr*v;}`;
const FSP=`in vec2 u;in vec4 C;flat in float t;out vec4 o;void main(){float ad=t>=10.?1.:0.,k=t-ad*10.,r=length(u),a;vec3 c=C.rgb;if(k<.5)a=pow(max(0.,1.-r),2.);else if(k<1.5){vec2 q=abs(u);a=max(0.,1.-r)*(.12/(q.x*3.+.05)*max(0.,1.-q.y)+.12/(q.y*3.+.05)*max(0.,1.-q.x));a=min(a,1.6);}else if(k<2.5){a=smoothstep(1.,.92,r)*(.14+.75*smoothstep(.6,1.,r))+smoothstep(.25,.12,length(u-vec2(-.35,.4)));a=min(a,1.);}else if(k<3.5)a=smoothstep(1.,.2,r)*.6;else if(k<4.5)a=smoothstep(1.,.7,r);else a=smoothstep(1.,.93,r)*smoothstep(.76,.86,r);a*=C.a;o=vec4(c*a,a*(1.-ad));}`;
const VBG=`layout(location=0)in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a,.999,1.);}`;
const FBG=`in vec2 u;out vec4 o;uniform vec3 uA,uB,uR;void main(){vec2 p=u*vec2(uR.x,1.);vec3 c=mix(uB,uA,smoothstep(-1.,.9,u.y));float a=atan(p.x,p.y+.1);c+=.07*smoothstep(-.05,.05,sin(a*14.+uR.y*.12))*smoothstep(1.7,.2,length(p));for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(sin(f*2.4)*uR.x*1.05,fract(f*.37+uR.y*.018*(1.+fract(f*.7)))*2.6-1.3);float r=.07+.1*fract(f*.61);float d=length(p-q);c+=.06*smoothstep(r,r-.01,d);}c*=1.-.8*uR.z;o=vec4(c,1.);}`;
