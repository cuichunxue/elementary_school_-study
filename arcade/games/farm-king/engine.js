// 小さなWebGL2エンジン（外部ライブラリ不要）
// 材質番号: 0ふつう 1ゆれる葉 2水 3光る 4地面 5ガラス 6つやつや 7季節で色が変わる葉
const M4={
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp(f,a,n,z,oy){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,-(oy||0),(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])},
 ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
 look(e,c){let z=V.norm(V.sub(e,c)),x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])}
};
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l)}};
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
// 位置・回転・大きさ → 3x4行列
function trs(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0){
 const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);
 return [(a*e+b*d*f)*sx,(-a*f+b*d*e)*sy,b*c*sz,x, c*f*sx,c*e*sy,-d*sz,y, (-b*e+a*d*f)*sx,(b*f+a*d*e)*sy,a*c*sz,z];
}
class Build{
 constructor(){this.v=[];this.i=[];this.g=[]}
 // 部品ごとに分ける：f(中心x,y,z) が真の部品だけを、軸pを原点にして取り出す
 part(f,p=[0,0,0]){const o=new Build();for(const[a,b,c,d]of this.g){const m=[0,0,0];for(let k=a;k<b;k++)for(let q=0;q<3;q++)m[q]+=this.v[k][0][q]/(b-a);if(!f(...m))continue;const s=o.v.length-a;for(let k=a;k<b;k++){const v=this.v[k];o.v.push([v[0].map((n,q)=>n-p[q]),v[1],v[2],v[3]])}for(let k=c;k<d;k++)o.i.push(this.i[k]+s)}return o}
 geo(P,N,I,t,col,mat=0){
  const m=trs(t.x||0,t.y||0,t.z||0,t.ry||0,t.sx??t.s??1,t.sy??t.s??1,t.sz??t.s??1,t.rx||0,t.rz||0),o=this.v.length,i0=this.i.length;
  const s2=[0,1,2].map(k=>m[k]**2+m[4+k]**2+m[8+k]**2);
  for(let k=0;k<P.length;k++){const p=P[k],n=N[k];
   const q=[0,4,8].map(r=>m[r]*p[0]+m[r+1]*p[1]+m[r+2]*p[2]+m[r+3]);
   const u=V.norm([0,4,8].map(r=>m[r]*n[0]/s2[0]+m[r+1]*n[1]/s2[1]+m[r+2]*n[2]/s2[2]));
   const h=typeof col==='function'?col(p,n):col;this.v.push([q,u,h,mat])}
  for(const k of I)this.i.push(k+o);this.g.push([o,this.v.length,i0,this.i.length]);return this}
 sph(t,col,mat,a=14,b=10){const P=[],N=[],I=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const th=j/b*Math.PI,ph=i/a*Math.PI*2,n=[Math.sin(th)*Math.cos(ph),Math.cos(th),-Math.sin(th)*Math.sin(ph)];P.push(n);N.push(n);if(i<a&&j<b){const k=j*(a+1)+i;I.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}}return this.geo(P,N,I,t,col,mat)}
 lathe(pts,t,col,mat,a=16){const P=[],N=[],I=[],n=pts.length;for(let j=0;j<n;j++){const p=pts[Math.max(0,j-1)],q=pts[Math.min(n-1,j+1)];let nr=p[1]-q[1],ny=q[0]-p[0];const l=Math.hypot(nr,ny)||1;nr/=l;ny/=l;for(let i=0;i<=a;i++){const f=i/a*Math.PI*2,c=Math.cos(f),s=-Math.sin(f);P.push([pts[j][0]*c,pts[j][1],pts[j][0]*s]);N.push([nr*c,ny,nr*s]);if(i<a&&j<n-1){const k=j*(a+1)+i;I.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}}}return this.geo(P,N,I,t,col,mat)}
 // 上から下へ r0→r1 の円柱（原点は中心）
 cyl(r0,r1,h,t,col,mat,a=14){const y=h/2;this.lathe([[r0,y],[r1,-y]],t,col,mat,a);const disc=(r,yy,ny)=>{if(r<=0)return;const P=[[0,yy,0]],N=[[0,ny,0]],I=[];for(let i=0;i<=a;i++){const f=i/a*Math.PI*2;P.push([r*Math.cos(f),yy,-r*Math.sin(f)]);N.push([0,ny,0]);if(i)ny>0?I.push(0,i,i+1):I.push(0,i+1,i)}this.geo(P,N,I,t,col,mat)};disc(r0,y,1);disc(r1,-y,-1);return this}
 torus(R,r,t,col,mat,a=20,b=8){const P=[],N=[],I=[];for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const f=i/a*Math.PI*2,g=j/b*Math.PI*2,n=[Math.cos(g)*Math.cos(f),Math.sin(g),Math.cos(g)*Math.sin(f)];P.push([(R+r*Math.cos(g))*Math.cos(f),r*Math.sin(g),(R+r*Math.cos(g))*Math.sin(f)]);N.push(n);if(i<a&&j<b){const k=i*(b+1)+j;I.push(k,k+1,k+b+1,k+1,k+b+2,k+b+1)}}return this.geo(P,N,I,t,col,mat)}
 // 角の丸い箱
 box(w,h,d,t,col,mat,r=.06,n=2){r=Math.min(r,w/2,h/2,d/2);const P=[],N=[],I=[],X=w/2-r,Y=h/2-r,Z=d/2-r,lon=[],lat=[];for(let q=0;q<4;q++)for(let k=0;k<=n;k++)lon.push([(q+k/n)*Math.PI/2,[1,-1,-1,1][q],[1,1,-1,-1][q]]);lon.push([Math.PI*2,1,1]);for(let q=0;q<2;q++)for(let k=0;k<=n;k++)lat.push([(q+k/n)*Math.PI/2,q?-1:1]);const L=lon.length;
  lat.forEach(([th,sy],j)=>lon.forEach(([ph,sx,sz],i)=>{const v=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];P.push([sx*X+v[0]*r,sy*Y+v[1]*r,sz*Z+v[2]*r]);N.push(v);if(i<L-1&&j<lat.length-1){const k=j*L+i;I.push(k,k+1,k+L,k+1,k+L+1,k+L)}}));
  for(const s of[1,-1]){const o=P.length;for(const[x,z]of[[1,1],[-1,1],[-1,-1],[1,-1]]){P.push([x*X,s*h/2,z*Z]);N.push([0,s,0])}s>0?I.push(o,o+2,o+1,o,o+3,o+2):I.push(o,o+1,o+2,o,o+2,o+3)}
  return this.geo(P,N,I,t,col,mat)}
 // 三角屋根（zにのびる）
 roof(w,h,d,t,col,mat){const x=w/2,z=d/2,P=[],N=[],I=[];const f=(pts)=>{const n=V.norm(V.cross(V.sub(pts[1],pts[0]),V.sub(pts[2],pts[0]))),o=P.length;pts.forEach(p=>{P.push(p);N.push(n)});for(let k=2;k<pts.length;k++)I.push(o,o+k-1,o+k)};f([[x,0,z],[x,0,-z],[0,h,-z],[0,h,z]]);f([[-x,0,-z],[-x,0,z],[0,h,z],[0,h,-z]]);f([[-x,0,z],[x,0,z],[0,h,z]]);f([[x,0,-z],[-x,0,-z],[0,h,-z]]);f([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]]);return this.geo(P,N,I,t,col,mat)}
}
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;
layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 d;layout(location=6) in vec4 t;
uniform mat4 uVP,uSM;uniform float uT,uWind;out vec3 vW,vN,vC;out vec4 vT,vS;flat out int vM;
void main(){vec4 q=vec4(p,1);vec3 w=vec3(dot(a,q),dot(b,q),dot(d,q));int m=int(c.a*255.+.5);
if(m==1||m==7){float h=max(w.y-.1,0.);float s=sin(uT*1.7+w.x*.7+w.z*.5)+.4*sin(uT*4.1+w.x*2.);w.x+=s*h*.018*uWind;w.z+=s*h*.01*uWind;}
if(m==2)w.y+=sin(uT*1.5+w.x*1.3+w.z)*.03;
vec3 s2=vec3(a.x*a.x+b.x*b.x+d.x*d.x,a.y*a.y+b.y*b.y+d.y*d.y,a.z*a.z+b.z*b.z+d.z*d.z);vec3 k=n/max(s2,1e-6);
vN=vec3(dot(a.xyz,k),dot(b.xyz,k),dot(d.xyz,k));vW=w;vC=c.rgb;vT=t;vM=m;vS=uSM*vec4(w,1);gl_Position=uVP*vec4(w,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vW,vN,vC;in vec4 vT,vS;flat in int vM;out vec4 o;
uniform sampler2DShadow uShadow;uniform vec3 uEye,uSun,uSunC,uSkyC,uGndC,uFog,uGrass,uLeaf;uniform float uT,uSnow,uSh,uFogD,uTexel,uIcon;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(vN),E=normalize(uEye-vW);vec3 c=pow(vC,vec3(2.2));float al=1.,gl=0.;
if(vM==4){float k=ns(vW.xz*.35)*.6+ns(vW.xz*1.3)*.3+ns(vW.xz*6.)*.25;vec3 g=pow(uGrass,vec3(2.2));c=g*(.78+.42*k);c=mix(c,c*vec3(1.12,1.08,.8),smoothstep(.55,.9,ns(vW.xz*.12+7.)));}
if(vM==7)c*=pow(uLeaf,vec3(2.2))*(.9+.2*ns(vW.xz*2.));
c*=vT.rgb;
if(uSnow>0.&&(vM==0||vM==1||vM==4||vM==7)&&uIcon<.5){float s=smoothstep(.45,.85,N.y)*uSnow*(vM==4?smoothstep(.0,.55,ns(vW.xz*.5)+uSnow*.45):.85);c=mix(c,vec3(.6,.68,.8),s*(vT.a<-.5?0.:1.));}
if(vM==2){float w=ns(vW.xz*1.6+uT*.35)+ns(vW.xz*3.1-uT*.3);c=mix(vec3(.05,.33,.5),vec3(.25,.66,.75),w*.5);gl=smoothstep(1.35,1.5,w)*.6;N=normalize(vec3((w-1.)*.25,1,(w-1.)*.2));}
float sh=1.;if(uSh>.5){vec3 q=vS.xyz/vS.w*.5+.5;if(all(greaterThan(q,vec3(0)))&&all(lessThan(q,vec3(1)))){sh=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sh+=texture(uShadow,vec3(q.xy+vec2(x,y)*uTexel*1.3,q.z-.0016));sh/=9.;}}
float d=dot(N,uSun),l=smoothstep(-.12,.75,d)*sh;
vec3 L=mix(uGndC,uSkyC,N.y*.5+.5)+uSunC*l;vec3 r=c*L;
vec3 H=normalize(uSun+E);float sp=pow(max(dot(N,H),0.),vM==6?46.:18.)*sh;
if(vM==6)r+=vec3(.55)*sp*uSunC;else if(vM==2)r+=sp*.5;else r+=c*sp*.12;
r+=c*pow(1.-max(dot(N,E),0.),3.)*uSkyC*(vM==4?.0:.5);
if(vM==3)r=c*1.5;r+=gl;
if(vM==5){al=.2+.45*pow(1.-max(dot(N,E),0.),2.)+sp*.5;r=mix(r,vec3(.85,.97,1.),.5);}
if(vT.a>0.)r=mix(r,vec3(1.,.97,.8),vT.a);
if(uIcon<.5){float f=1.-exp(-pow(length(uEye-vW)/uFogD,3.));r=mix(r,uFog,f);}
r=r*(1.+r*.12)/(1.+r*.32);r=pow(r,vec3(1./2.2));float g=dot(r,vec3(.3,.59,.11));r=mix(vec3(g),r,1.13);
o=vec4(clamp(r,0.,1.)*al,al);}`;
const FS0=`#version 300 es
precision mediump float;void main(){}`;
class Engine{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
  const mk=(f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
  this.P=mk(FS);this.S=mk(FS0);this.models=[];this.tint=[1,1,1,0];
  const z=this.sz=matchMedia('(pointer:coarse)').matches?1536:2048;this.dt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.dt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,z,z);
  for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.dt,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  this.env={sun:[.5,.8,.35],sunC:[1.5,1.35,1.1],sky:[.62,.72,.85],gnd:[.42,.4,.32],fog:[.7,.86,.95],grass:[.5,.76,.3],leaf:[1,1,1],snow:0,wind:1};this.t=0}
 model(b,opt={}){const gl=this.gl,n=b.v.length,buf=new ArrayBuffer(n*28),f=new Float32Array(buf),u=new Uint8Array(buf);let r=0;
  b.v.forEach(([p,q,h,m],i)=>{f.set(p,i*7);f.set(q,i*7+3);u.set([h>>16&255,h>>8&255,h&255,m],i*28+24);r=Math.max(r,Math.hypot(...p))});
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,28,24);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(b.i),gl.STATIC_DRAW);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let k=0;k<4;k++){gl.enableVertexAttribArray(3+k);gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,64,k*16);gl.vertexAttribDivisor(3+k,1)}
  gl.bindVertexArray(null);const m={vao,ib,ni:b.i.length,arr:new Float32Array(64),n:0,ns:0,r,b,glass:!!opt.glass,noSh:!!opt.noShadow};this.models.push(m);return m}
 put(m,x,t=this.tint){if((m.n+1)*16>m.arr.length){const a=new Float32Array(m.arr.length*2);a.set(m.arr);m.arr=a}m.arr.set(x,m.n*16);m.arr.set(t,m.n*16+12);m.n++}
 // ずっと動かない物は最初に一度だけ登録
 fix(m,x,t){this.put(m,x,t);m.ns=m.n}
 unfix(){for(const m of this.models)m.ns=m.n=0}
 clear(){for(const m of this.models)m.n=m.ns}
 size(d){const c=this.cv,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
 camera(eye,at,fov,oy){this.eye=eye;this.at=at;this.asp=this.cv.width/this.cv.height;this.VP=M4.mul(M4.persp(fov,this.asp,1,400,oy),M4.look(eye,at));this.fov=fov;this.oy=oy||0}
 ray(nx,ny){const z=V.norm(V.sub(this.at,this.eye)),x=V.norm(V.cross(z,[0,1,0])),y=V.cross(x,z),t=Math.tan(this.fov/2);return V.norm([0,1,2].map(i=>z[i]+x[i]*nx*t*this.asp+y[i]*(ny-this.oy)*t))}
 project(x,y,z){const m=this.VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]}
 setU(P){const g=this.gl,u=P.u,e=this.env;g.uniform1f(u.uT,this.t);g.uniform1f(u.uWind,e.wind)}
 draw(P,ms){const gl=this.gl;for(const m of ms){if(!m.n)continue;gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.ni,gl.UNSIGNED_INT,0,m.n)}}
 render(rad){const gl=this.gl,e=this.env,sun=V.norm(e.sun);
  for(const m of this.models)if(m.n){gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,m.arr.subarray(0,m.n*16),gl.DYNAMIC_DRAW)}
  const c=this.at.slice(),st=rad*2/this.sz*8;c[0]=Math.round(c[0]/st)*st;c[2]=Math.round(c[2]/st)*st;
  const SM=M4.mul(M4.ortho(rad,1,160),M4.look([c[0]+sun[0]*80,sun[1]*80,c[2]+sun[2]*80],[c[0],0,c[2]]));
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.sz,this.sz);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.S.p);gl.uniformMatrix4fv(this.S.u.uVP,false,SM);this.setU(this.S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,3);
  this.draw(this.S,this.models.filter(m=>!m.glass&&!m.noSh));gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,this.cv.width,this.cv.height);const f=e.fog;gl.clearColor(...f.map(v=>Math.pow(v*(1+v*.12)/(1+v*.32),1/2.2)),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  this.lit(this.VP,SM,sun,1,0);this.draw(this.P,this.models.filter(m=>!m.glass));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.draw(this.P,this.models.filter(m=>m.glass));gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 lit(VP,SM,sun,sh,icon){const gl=this.gl,e=this.env,u=this.P.u;gl.useProgram(this.P.p);this.setU(this.P);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uSM,false,SM);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.dt);gl.uniform1i(u.uShadow,0);
  gl.uniform3fv(u.uEye,this.eye);gl.uniform3fv(u.uSun,sun);gl.uniform3fv(u.uSunC,e.sunC);gl.uniform3fv(u.uSkyC,e.sky);gl.uniform3fv(u.uGndC,e.gnd);gl.uniform3fv(u.uFog,e.fog);gl.uniform3fv(u.uGrass,e.grass);gl.uniform3fv(u.uLeaf,e.leaf);gl.uniform1f(u.uSnow,e.snow);gl.uniform1f(u.uSh,sh);gl.uniform1f(u.uIcon,icon);gl.uniform1f(u.uFogD,this.fogD||95);gl.uniform1f(u.uTexel,1/this.sz)}
 // モデルを画像アイコンにする
 icon(m,o={}){const gl=this.gl,z=144,c=document.createElement('canvas');c.width=c.height=z;this.cv.width=this.cv.height=z;
  let lo=[9,9,9],hi=[-9,-9,-9];for(const[p]of m.b.v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  const at=lo.map((v,k)=>(v+hi[k])/2),r=Math.hypot(...lo.map((v,k)=>hi[k]-v))/2*(o.z||.86),a=o.a??.5,el=o.e??.4,dd=r/Math.sin(.2);
  this.camera([at[0]+Math.sin(a)*Math.cos(el)*dd,at[1]+Math.sin(el)*dd,at[2]+Math.cos(a)*Math.cos(el)*dd],at,.4);this.VP=M4.mul(M4.persp(.4,1,dd*.2,dd*3),M4.look(this.eye,at));
  const s=new Float32Array(16);s.set([1,0,0,0,0,1,0,0,0,0,1,0,1,1,1,0]);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,s,gl.DYNAMIC_DRAW);
  gl.viewport(0,0,z,z);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.lit(this.VP,this.VP,V.norm([.5,.9,.7]),0,1);gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.ni,gl.UNSIGNED_INT,0,1);gl.bindVertexArray(null);
  c.getContext('2d').drawImage(this.cv,0,0);return c.toDataURL()}
}
