// 小さな WebGL2 エンジン：頂点カラー、影、きり、水面
const G={};{
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:true});G.ok=!!gl;G.cv=cv;
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}};G.V=V3;
const mul=G.mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const look=(e,t,up=[0,1,0])=>{const z=V3.n(V3.sub(e,t)),x=V3.n(V3.cr(up,z)),y=V3.cr(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
G.trs=(x,y,z,ry=0,s=1,rx=0,rz=0)=>{const[a,b,c]=Array.isArray(s)?s:[s,s,s],C=Math.cos(ry),S=Math.sin(ry),c2=Math.cos(rx),s2=Math.sin(rx),c3=Math.cos(rz),s3=Math.sin(rz);
 // Ry*Rx*Rz
 const X=[C*c3+S*s2*s3,c2*s3,-S*c3+C*s2*s3],Y=[-C*s3+S*s2*c3,c2*c3,S*s3+C*s2*c3],Z=[S*c2,-s2,C*c2];
 return new Float32Array([X[0]*a,X[1]*a,X[2]*a,0,Y[0]*b,Y[1]*b,Y[2]*b,0,Z[0]*c,Z[1]*c,Z[2]*c,0,x,y,z,1])};
const hex=G.hex=h=>typeof h==='string'?(h.length<5&&(h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]),[1,3,5]).map(i=>parseInt(h.substr(i,2),16)/255):h;
// 形づくり
G.mesh=fn=>{const P=[],N=[],C=[];let mt=null;
 const v=(p,n,c)=>{if(mt){const m=mt;p=[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);n=[0,1,2].map(i=>m[i]*n[0]+m[4+i]*n[1]+m[8+i]*n[2])}P.push(...p);N.push(...n);C.push(c[0],c[1],c[2],c[3]??1)};
 const col=c=>c==='tint'?[1,1,1,.75]:c==='tint2'?[.8,.8,.8,.75]:Array.isArray(c)&&typeof c[0]==='string'?[...hex(c[0]),c[1]]:hex(c);
 const b={tri(p,q,r,c){c=col(c);const n=V3.n(V3.cr(V3.sub(q,p),V3.sub(r,p)));v(p,n,c);v(q,n,c);v(r,n,c)},quad(p,q,r,s,c){b.tri(p,q,r,c);b.tri(p,r,s,c)},
 box(x,y,z,w,h,d,c){const a=x-w/2,e=x+w/2,f=y+h,g=z-d/2,k=z+d/2;b.quad([a,y,k],[e,y,k],[e,f,k],[a,f,k],c);b.quad([e,y,g],[a,y,g],[a,f,g],[e,f,g],c);b.quad([e,y,k],[e,y,g],[e,f,g],[e,f,k],c);b.quad([a,y,g],[a,y,k],[a,f,k],[a,f,g],c);b.quad([a,f,k],[e,f,k],[e,f,g],[a,f,g],c)},
 cyl(x,y,z,r0,r1,h,c,n=10,flat){c=col(c);for(let i=0;i<n;i++){const A=i/n*6.2832,B=(i+1)/n*6.2832,sl=(r0-r1)/h,p=(a,r,yy)=>[x+Math.sin(a)*r,yy,z+Math.cos(a)*r],m=a=>V3.n([Math.sin(a),sl,Math.cos(a)]),na=flat?m((A+B)/2):m(A),nb=flat?na:m(B);
  v(p(A,r0,y),na,c);v(p(B,r0,y),nb,c);v(p(B,r1,y+h),nb,c);v(p(A,r0,y),na,c);v(p(B,r1,y+h),nb,c);v(p(A,r1,y+h),na,c);if(r1>.01){v([x,y+h,z],[0,1,0],c);v(p(A,r1,y+h),[0,1,0],c);v(p(B,r1,y+h),[0,1,0],c)}}},
 ball(x,y,z,a,bb,d,c,n=12,m=8,f){c=col(c);const p=(i,j)=>{const t=i/n*6.2832,u=(j/m-.5)*3.14159;return[Math.cos(u)*Math.sin(t),Math.sin(u),Math.cos(u)*Math.cos(t)]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];for(const k of[0,1,2,0,2,3]){const w=q[k];let cc=c,r=1;if(f){[cc,r]=f(w,q)}v([x+w[0]*a*r,y+w[1]*bb*r,z+w[2]*d*r],V3.n([w[0]/a,w[1]/bb,w[2]/d]),cc)}}},
 at(x,y,z,ry,s,f){const o=mt,m=G.trs(x,y,z,ry,s);mt=o?mul(o,m):m;f();mt=o}};
 fn(b);const va=gl.createVertexArray();gl.bindVertexArray(va);[[P,3],[N,3],[C,4]].forEach(([d,k],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0)});gl.bindVertexArray(null);return{va,n:P.length/3}};
if(gl){
const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}['p','n','c'].forEach((k,i)=>gl.bindAttribLocation(p,i,k));gl.linkProgram(p);return{p,u:new Proxy({},{get:(t,k)=>t[k]??=gl.getUniformLocation(p,k)})}};
const NZ=`float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*41.7);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}`;
// 材質は頂点カラーのα：1=ふつう .95=葉（風でゆれる） .75=色がえ .5=地面 .25=水
const SW=`vec3 sway(vec3 w,float a,float t){if(a>.93&&a<.97){float h=max(w.y-.1,0.);w.x+=sin(t*1.7+w.x*.6+w.z*.4)*.035*min(h,3.);w.z+=cos(t*1.3+w.z*.7)*.022*min(h,3.);}return w;}`;
const main=prog(`in vec3 p,n;in vec4 c;uniform mat4 M,VP,LP;uniform float t;out vec3 w,N;out vec4 C,L;${SW}void main(){vec4 q=M*vec4(p,1.);q.xyz=sway(q.xyz,c.a,t);w=q.xyz;N=mat3(M)*n;C=c;L=LP*q;gl_Position=VP*q;}`,
`in vec3 w,N;in vec4 C,L;uniform vec3 E,F,T,D,SK;uniform vec2 R;uniform float t,glow,flat_;uniform highp sampler2DShadow S;out vec4 o;${NZ}
float caus(vec2 p){float m=9.;vec2 i=floor(p),f=fract(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);float h=hs(i+g);vec2 c=g+.5+.38*vec2(sin(t*.9+h*6.3),cos(t*1.1+h*9.1))-f;m=min(m,dot(c,c));}return sqrt(m);}
void main(){vec3 k=C.rgb;vec3 n=normalize(N),v=normalize(E-w),h=normalize(v+D);float a=C.a,sp=0.,em=glow,wet=0.,up=n.y;
if(a>.6&&a<.9)k*=T;
if(a>.4&&a<.6){float b=nz(w.xz*.22),d=nz(w.xz*1.3+7.),e=nz(w.xz*7.),g=hs(floor(w.xz*26.));k*=.83+.2*b+.13*d+.09*e+.05*g;k=mix(k,k*vec3(1.08,1.03,.86),b*d);}
if(a<.4){wet=1.;if(flat_<.5){float q=caus(w.xz*.62+vec2(t*.12,t*.07)),q2=caus(w.xz*1.35-vec2(t*.1,0.));k=mix(k*.78,k*1.12,nz(w.xz*.16+t*.05));k+=vec3(.20,.30,.30)*smoothstep(.58,.92,q)*.75+vec3(.5,.6,.6)*smoothstep(.7,1.,q2)*.16;}
 n=normalize(n+vec3(nz(w.xz*2.3+t*.8)-.5,0.,nz(w.xz*2.3-t*.7+9.)-.5)*(flat_>.5?.12:.42));sp=pow(max(dot(n,h),0.),110.)*1.5;}
float d=max(dot(n,D),0.);vec3 s=L.xyz/L.w*.5+.5;float sh=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)sh+=texture(S,vec3(s.xy+vec2(x,y)*.00068,s.z-.0016-.0016*(1.-d)));sh/=9.;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)sh=1.;
float cl=flat_>.5?1.:mix(.72,1.,smoothstep(.32,.62,nz(w.xz*.045+vec2(t*.03,t*.012))));sh*=cl;
if(a>.93&&a<.97)d=d*.75+.25*max(dot(-v,D)*.5+.5,0.);
vec3 amb=mix(vec3(.42,.36,.34),SK*.30+vec3(.30,.34,.42),up*.5+.5);float ao=flat_>.5||wet>.5||up>.7?1.:mix(.62,1.,smoothstep(-.1,1.1,w.y));
vec3 l=amb*ao+vec3(1.,.90,.72)*d*sh*.72;l+=vec3(.10,.09,.06)*max(-n.y,0.)+k*.05;
if(wet<.5)sp=pow(max(dot(n,h),0.),28.)*.10;float fr=pow(1.-max(dot(normalize(N),v),0.),3.);
vec3 r=k*l+vec3(1.,.95,.85)*sp*sh+SK*fr*(wet>.5?.42:.17)*(.45+.55*sh);
r=mix(r,k*1.18,min(glow,1.));em=max(em*.75,min(sp*sh,1.)*.8*wet);
float f=smoothstep(R.x,R.y,length(E-w));f=max(f,(1.-exp(-max(length(E-w)-14.,0.)*.008))*.34*(1.-flat_));o=vec4(mix(r,F,f),em*(1.-f));}`);
const shp=prog(`in vec3 p;in vec4 c;uniform mat4 M,LP;uniform float t;${SW}void main(){vec4 q=M*vec4(p,1.);q.xyz=sway(q.xyz,c.a,t);gl_Position=LP*q;}`,`void main(){}`);
const FS=`out vec2 u;void main(){u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(u*2.-1.,.99999,1.);}`;
const sky=prog(FS,`in vec2 u;uniform vec3 X,Y,Z,F,SK,D;uniform vec2 A,sf;uniform float t,sp;out vec4 o;${NZ}
void main(){vec2 q=u*2.-1.-sf;vec3 d=normalize(Z+X*q.x*A.x+Y*q.y*A.y);
if(sp>.001){vec2 g=(u*2.-1.)*A/A.y*46.;vec2 i=floor(g);float h=hs(i+3.);vec2 c=fract(g)-.5;float s=step(.88,h)*smoothstep(.2,0.,length(c-(vec2(hs(i+9.),hs(i+17.))-.5)*.6))*(.55+.45*sin(t*1.4+h*80.));float r=length(q*A)/sp;vec3 k=mix(vec3(.015,.13,.20),vec3(.02,.05,.13),length(u-.5)*1.2);k+=vec3(.05,.17,.20)*nz(u*1.6+t*.02)*.22;float gl=smoothstep(1.75,.98,r);k+=vec3(.12,.62,.80)*gl*gl*.75;o=vec4(k+s*.85,max(s*.7,gl*gl*.22));return;}
float e=max(d.y,0.);vec3 k=mix(F,SK*vec3(.62,.80,1.02),smoothstep(0.,.55,e));float s=max(dot(d,D),0.);k+=vec3(1.,.8,.5)*(pow(s,9.)*.28+pow(s,300.));
if(d.y>.02){vec2 c=d.xz/(d.y+.12)*1.1+t*.012;float m=nz(c)*.55+nz(c*2.3)*.3+nz(c*5.1)*.15;k=mix(k,vec3(1.,.985,.95),smoothstep(.5,.72,m)*.85*smoothstep(.02,.16,d.y));}o=vec4(k,pow(s,300.)*.8);}`);
const down=prog(FS,`in vec2 u;uniform sampler2D A;uniform vec2 px;uniform float th;out vec4 o;void main(){vec4 s=vec4(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++)s+=texture(A,u+(vec2(x,y)-.5)*px*2.);s*.25;s*=.25;float l=max(s.r,max(s.g,s.b));o=th>.5?vec4(s.rgb,max(s.a,smoothstep(.9,1.,l)*.22)):s;}`.replace('s*.25;s*=.25','s*=.25'));
const blur=prog(FS,`in vec2 u;uniform sampler2D A;uniform vec2 px;uniform float pre;out vec4 o;void main(){vec4 s=vec4(0.);float w[5]=float[5](.227,.194,.121,.054,.016);for(int i=-4;i<5;i++)s+=texture(A,u+px*float(i))*w[abs(i)];o=s;}`);
const comp=prog(FS,`in vec2 u;uniform sampler2D A,B,Cc;uniform float dof,t,fade;uniform vec2 foc;out vec4 o;${NZ}
void main(){vec4 a=texture(A,u),b=texture(B,u),g=texture(Cc,u);float f=smoothstep(foc.y,foc.y+.34,abs(u.y-foc.x))*dof;vec3 k=mix(a.rgb,b.rgb,f);k+=g.rgb*g.a*1.25+g.rgb*g.a*g.a;
float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.27)*1.05;k=mix(k*vec3(.95,.99,1.06),k*vec3(1.05,1.01,.94),smoothstep(.15,.85,l));k=k*k*(3.-2.*min(k,1.))*.34+k*.68;k=k/(1.+max(k-.86,0.)*.9);
vec2 c=u-.5;k*=1.-dot(c,c)*.42;k+=(hs(gl_FragCoord.xy+fract(t)*91.)-.5)/160.;o=vec4(k*fade,1.);}`);
const SZ=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)),st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);
const tgt=(w,h)=>{const x=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);return{x,f,w,h}};
let ms,rc,rd,full,h1,h2,q1,q2;const free=o=>{if(o){gl.deleteTexture(o.x);gl.deleteFramebuffer(o.f)}};
const setup=(w,h)=>{[full,h1,h2,q1,q2].forEach(free);if(ms){gl.deleteFramebuffer(ms);gl.deleteRenderbuffer(rc);gl.deleteRenderbuffer(rd)}const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));ms=gl.createFramebuffer();rc=gl.createRenderbuffer();rd=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);const m=v=>Math.max(1,v|0);full=tgt(w,h);h1=tgt(m(w/2),m(h/2));h2=tgt(m(w/2),m(h/2));q1=tgt(m(w/6),m(h/6));q2=tgt(m(w/6),m(h/6))};
const ev=gl.createVertexArray();const pass=(p,to,tex,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);gl.useProgram(p.p);tex.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.x);gl.uniform1i(p.u[['A','B','Cc'][i]],i)});gl.activeTexture(gl.TEXTURE0);set?.(p.u);gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3)};
gl.enable(gl.DEPTH_TEST);G.q=1;const Q=[];let vp;
G.d=(m,x,y,z,ry=0,s=1,o)=>Q.push({m,M:G.base?mul(G.base,G.trs(x,y,z,ry,s,o?.rx,o?.rz)):G.trs(x,y,z,ry,s,o?.rx,o?.rz),t:o?.t,g:o?.g||0});G.dm=(m,M,o)=>Q.push({m,M,t:o?.t,g:o?.g||0});
G.size=()=>{const r=Math.min(devicePixelRatio||1,2)*G.q,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}return[w,h]};
// c:{eye,at,sky,fog:[近,遠],span(影のはんい),t}
G.render=c=>{const[W,H]=G.size();if(!W||!H){Q.length=0;return}if(!full||full.w!==cv.width||full.h!==cv.height)setup(cv.width,cv.height);
 const D=V3.n(c.sun||[-.45,.9,.4]),a=c.sc||c.at,sf=c.shift||[0,0],F=hex(c.sky),SK=c.top?hex(c.top):F.map((v,i)=>v*[.72,.9,1.05][i]),fv=c.fov||.8,T=c.t||0,LP=mul(ortho(c.span||24,1,120),look([a[0]+D[0]*55,a[1]+D[1]*55,a[2]+D[2]*55],a,[0,0,-1]));
 const vw=look(c.eye,c.at);vp=mul(persp(fv,W/H,.4,220),vw);if(c.shift)vp=mul(new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,sf[0],sf[1],0,1]),vp);
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shp.p);gl.uniformMatrix4fv(shp.u.LP,false,LP);gl.uniform1f(shp.u.t,T);
 for(const q of Q){if(q.g>.3)continue;gl.uniformMatrix4fv(shp.u.M,false,q.M);gl.bindVertexArray(q.m.va);gl.drawArrays(gl.TRIANGLES,0,q.m.n)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let u=main.u;gl.useProgram(main.p);gl.uniformMatrix4fv(u.VP,false,vp);gl.uniformMatrix4fv(u.LP,false,LP);gl.uniform3fv(u.E,c.eye);gl.uniform3fv(u.F,F);gl.uniform3fv(u.SK,SK);gl.uniform3fv(u.D,D);gl.uniform2fv(u.R,c.fog||[40,75]);gl.uniform1f(u.t,T);gl.uniform1f(u.flat_,c.space?1:0);gl.bindTexture(gl.TEXTURE_2D,st);
 for(const q of Q){gl.uniformMatrix4fv(u.M,false,q.M);gl.uniform3fv(u.T,q.t?hex(q.t):[1,1,1]);gl.uniform1f(u.glow,q.g);gl.bindVertexArray(q.m.va);gl.drawArrays(gl.TRIANGLES,0,q.m.n)}Q.length=0;
 gl.depthFunc(gl.LEQUAL);u=sky.u;gl.useProgram(sky.p);gl.uniform3f(u.X,vw[0],vw[4],vw[8]);gl.uniform3f(u.Y,vw[1],vw[5],vw[9]);gl.uniform3f(u.Z,-vw[2],-vw[6],-vw[10]);const k=Math.tan(fv/2);gl.uniform2f(u.A,k*W/H,k);gl.uniform2fv(u.sf,sf);gl.uniform3fv(u.F,F);gl.uniform3fv(u.SK,SK);gl.uniform3fv(u.D,D);gl.uniform1f(u.t,T);gl.uniform1f(u.sp,0);if(c.space){const e=Math.hypot(...c.eye);gl.uniform1f(u.sp,c.space/Math.sqrt(e*e-c.space*c.space));}
 gl.bindVertexArray(ev);if(c.space){gl.uniform1f(u.sp,Math.max(.01,c.space/Math.sqrt(Math.hypot(...c.eye)**2-c.space**2)))}gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,full.f);gl.blitFramebuffer(0,0,cv.width,cv.height,0,0,cv.width,cv.height,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);
 pass(down,h1,[full],u=>{gl.uniform2f(u.px,1/full.w,1/full.h);gl.uniform1f(u.th,1)});pass(down,q1,[h1],u=>{gl.uniform2f(u.px,1/h1.w,1/h1.h);gl.uniform1f(u.th,0)});
 for(const r of[1,1.8]){pass(blur,q2,[q1],u=>gl.uniform2f(u.px,r/q1.w,0));pass(blur,q1,[q2],u=>gl.uniform2f(u.px,0,r/q1.h))}
 if(c.dof){pass(blur,h2,[h1],u=>gl.uniform2f(u.px,1.3/h1.w,0));pass(blur,h1,[h2],u=>gl.uniform2f(u.px,0,1.3/h1.h))}
 pass(comp,null,[full,h1,q1],u=>{gl.uniform1f(u.dof,c.dof||0);gl.uniform1f(u.t,T);gl.uniform1f(u.fade,c.fade??1);gl.uniform2fv(u.foc,c.foc||[.5,.2])})};
G.proj=(x,y,z)=>{const p=[0,1,3].map(i=>vp[i]*x+vp[4+i]*y+vp[8+i]*z+vp[12+i]);return[(p[0]/p[2]*.5+.5)*cv.clientWidth,(.5-p[1]/p[2]*.5)*cv.clientHeight,p[2]]};
}}
