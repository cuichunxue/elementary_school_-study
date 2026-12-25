// Small WebGL2 renderer: vertex-coloured meshes, one shadow map, globe, flag billboards, particles.
'use strict';
const V={
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const M={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 t:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 s:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 seq:(...m)=>m.reduce((a,b)=>M.mul(a,b)),
 basis:(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1],
 persp(f,a,n,r){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]},
 ortho:(s,n,f)=>[1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
 look(e,c,u){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);
  return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
 pt(m,p,w=1){const o=[0,0,0,0];for(let r=0;r<4;r++)o[r]=m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]*w;return o}};
const hex=h=>{if(Array.isArray(h))return h;if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};

// Mesh builder. y is the bottom of boxes and cylinders, the centre of spheres.
class B{
 constructor(){this.v=[];this.m=[M.id()];this.glow=0}
 at(...a){const f=a.pop();this.m.push(M.mul(this.m[this.m.length-1],M.seq(...a)));f(this);this.m.pop();return this}
 lit(g,f){const o=this.glow;this.glow=g;f(this);this.glow=o;return this}
 vert(p,n,c){const m=this.m[this.m.length-1],a=M.pt(m,p),b=V.norm(M.pt(m,n,0));this.v.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],this.glow)}
 tri(a,b,c,col,na,nb,nc){const n=na||V.norm(V.cross(V.sub(b,a),V.sub(c,a)));this.vert(a,n,col);this.vert(b,nb||n,col);this.vert(c,nc||n,col)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 box(x,y,z,w,h,d,col,taper=1){col=hex(col);const a=w/2,b=d/2,p=a*taper,q=b*taper;
  const v=[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-p,y+h,z-q],[x+p,y+h,z-q],[x+p,y+h,z+q],[x-p,y+h,z+q]];
  for(const f of[[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4],[0,1,2,3]])this.quad(v[f[0]],v[f[1]],v[f[2]],v[f[3]],col);return this}
 cyl(x,y,z,r0,r1,h,col,n=14){col=hex(col);const sl=(r0-r1)/h;for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
   const A=[x+ca*r0,y,z+sa*r0],Bb=[x+cb*r0,y,z+sb*r0],C=[x+cb*r1,y+h,z+sb*r1],D=[x+ca*r1,y+h,z+sa*r1];
   const na=V.norm([ca,sl,sa]),nb=V.norm([cb,sl,sb]);
   if(n<7){const nn=V.norm([ca+cb,sl*2,sa+sb]);this.tri(A,D,C,col,nn);this.tri(A,C,Bb,col,nn)}
   else{this.tri(A,D,C,col,na,na,nb);this.tri(A,C,Bb,col,na,nb,nb)}
   if(r1>.001)this.tri([x,y+h,z],C,D,col,[0,1,0]);if(r0>.001)this.tri([x,y,z],A,Bb,col,[0,-1,0])}return this}
 sph(x,y,z,rx,col,ry=rx,rz=rx,n=12,top=0){col=hex(col);const m=Math.max(4,n>>1),P=(i,j)=>{const t=Math.PI*(top?j/m/2:j/m),a=i/n*6.28319;return[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)]};
  const W=p=>[x+p[0]*rx,y+p[1]*ry,z+p[2]*rz],N=p=>V.norm([p[0]/rx,p[1]/ry,p[2]/rz]);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j)this.tri(W(a),W(b),W(c),col,N(a),N(b),N(c));if(j<m-1||top)this.tri(W(a),W(c),W(d),col,N(a),N(c),N(d))}return this}
 // rod between two points
 rod(a,b,r,col,r1=r,n=8){const d=V.sub(b,a),l=V.len(d),y=V.norm(d),x=V.norm(V.cross(Math.abs(y[1])>.9?[1,0,0]:[0,1,0],y)),z=V.cross(x,y);
  return this.at(M.basis(x,y,z,a),q=>q.cyl(0,0,0,r,r1,l,col,n))}
 roof(x,y,z,w,h,d,col){col=hex(col);const a=w/2,b=d/2,A=[x-a,y,z-b],Bb=[x+a,y,z-b],C=[x+a,y,z+b],D=[x-a,y,z+b],E=[x,y+h,z-b],F=[x,y+h,z+b];
  this.quad(D,F,E,A,col);this.quad(C,Bb,E,F,col);this.tri(D,C,F,col);this.tri(Bb,A,E,col);return this}
 torus(x,y,z,R,r,col,n=24,k=8){col=hex(col);const P=(i,j)=>{const a=i/n*6.28319,b=j/k*6.28319,n0=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];return[[x+Math.cos(a)*R+n0[0]*r,y+Math.sin(a)*R+n0[1]*r,z+n0[2]*r],n0]};
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);this.tri(a[0],b[0],c[0],col,a[1],b[1],c[1]);this.tri(a[0],c[0],d[0],col,a[1],c[1],d[1])}return this}
}

const E=(()=>{
 let gl,cv,W=1,H=1,dpr=1,P={},shadow,flagTex,mapTex,quad,pbuf,pvao,globe,halo,SN=2048;
 const cam={eye:[0,0,5],at:[0,0,0],up:[0,1,0],fov:.8,vp:M.id()};
 const env={sun:[.4,.8,.45],sunC:[1.5,1.4,1.2],amb:[.5,.6,.75],gnd:[.3,.28,.25],top:[.1,.3,.7],hor:[.6,.8,1],fog:.008,stars:0,focus:[0,0,0],rad:18};
 const HD=`#version 300 es
precision highp float;precision highp int;
`;
 function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,HD+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
 const TONE=`vec3 tone(vec3 c){c=c*(1.+c*.12)/(1.+c*.55);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
 const FSQ=`out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,0,1);}`;
 let rt=null;
 function target(){if(rt&&rt.w===W&&rt.h===H)return;const T=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
  if(rt){for(const x of[rt.a,rt.b,rt.c]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}gl.deleteRenderbuffer(rt.rc);gl.deleteRenderbuffer(rt.rd);gl.deleteFramebuffer(rt.ms)}
  const bw=Math.max(1,W>>2),bh=Math.max(1,H>>2),n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),ms=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer();rt={w:W,h:H,a:T(W,H),b:T(bw,bh),c:T(bw,bh),ms,rc,rd};
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd)}
 function post(){const Q=(p,src,dst,dx,dy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(p.u.t,0);if(p.u.px!==undefined)gl.uniform2f(p.u.px,dx,dy)};
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,rt.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rt.a.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(quad);
  const D=()=>gl.drawArrays(gl.TRIANGLES,0,3);Q(P.br,rt.a,rt.b,1/W,1/H);D();for(const k of[1,2.2]){Q(P.bl,rt.b,rt.c,k/rt.b.w,0);D();Q(P.bl,rt.c,rt.b,0,k/rt.b.h);D()}
  Q(P.fin,rt.a,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rt.b.t);gl.uniform1i(P.fin.u.b,1);gl.uniform1f(P.fin.u.sep,env.sepia||0);D();gl.enable(gl.DEPTH_TEST)}
 function init(c){cv=c;gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
  P.main=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;uniform mat4 M,VP,L;uniform float time;out vec3 N,W;out vec4 C,S;void main(){vec4 w=M*vec4(p,1);if(c.a<-.1&&c.a>-.6)w.xz+=vec2(sin(time*1.5+w.x*.5+w.z*.7),cos(time*1.2+w.x*.6))*.022*max(w.y,0.);W=w.xyz;N=mat3(M)*n;C=c;S=L*w;gl_Position=VP*w;}`,
  `in vec3 N,W;in vec4 C,S;out vec4 o;uniform vec3 sun,sunC,amb,gnd,hor,top,eye;uniform vec4 tint;uniform float fog,clip,sh,gl,time,shore;uniform highp sampler2DShadow sm;${TONE}
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  void main(){if(W.y>clip)discard;vec3 n=normalize(N),v=normalize(eye-W);if(dot(n,v)<-.2)n=-n;float s=1.;
  if(sh>.5){vec3 q=S.xyz*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){q.z-=.0025;s=0.;for(int i=0;i<4;i++)s+=texture(sm,vec3(q.xy+(vec2(i&1,i>>1)-.5)*.0009,q.z));s*=.25;}}
  float d=max(dot(n,sun),0.)*s;vec3 a=mix(gnd,amb,n.y*.5+.5);vec3 b=mix(C.rgb,tint.rgb,tint.a);
  if(C.a<-.8){float r=length(W.xz),d0=distance(eye,W);vec2 q=W.xz;float fd=1./(1.+d0*.03);
   vec2 g=vec2(cos(q.x*.9+q.y*.5+time*1.1)+cos(q.x*2.1-q.y*1.3+time*1.7)*.7,cos(q.y*1.1-q.x*.4+time*.9)+cos(q.y*2.3+q.x*1.7-time*1.5)*.7)*.075*fd+(vec2(n2(q*1.7+time*.5),n2(q*1.7-time*.4+9.))-.5)*.16*fd;
   n=normalize(vec3(g.x,1.,g.y));float f=pow(1.-max(dot(n,v),0.),4.);float sl=clamp((r-shore)/13.,0.,1.);
   vec3 deep=b*(amb*.8+sunC*.5),shal=vec3(.12,.78,.72)*(amb*.55+sunC*.45);vec3 c=mix(shal,deep,sqrt(sl));c=mix(c,mix(hor,top,.6),clamp(f*.55+.04,0.,.6));
   c+=sunC*pow(max(dot(n,normalize(sun+v)),0.),220.)*1.4*s;float w=n2(q*.9+time*.15)*1.6;float fo=smoothstep(.75,1.,sin((r-shore)*2.3-time*1.1+w*2.))*smoothstep(4.2,.2,r-shore)+smoothstep(.55,.0,r-shore-w*.25);
   c=mix(c,(amb+sunC*.7)*.8,clamp(fo,0.,.85));c=mix(c,hor,1.-exp(-fog*fog*d0*d0));o=vec4(tone(c),1);return;}
  if(n.y>.8&&W.y<.2)b*=.82+.2*n2(W.xz*.55)+.16*n2(W.xz*3.1)+.1*n2(W.xz*11.);else b*=.95+.1*n2(vec2(W.x+W.z,W.y)*7.);
  vec3 c=b*(sunC*d+a);if(C.a<-.1)c+=b*sunC*.22*pow(max(dot(-v,sun),0.),3.);c+=hor*.3*pow(1.-max(dot(n,v),0.),3.)*(.3+a);c+=sunC*.12*pow(max(dot(n,normalize(sun+v)),0.),40.)*s;
  c=mix(c,b*2.2,clamp(C.a*gl,0.,1.));float e=clip-W.y;if(clip<900.&&e<.35)c+=vec3(1.6,1.1,.3)*(1.-e/.35);
  c=mix(c,hor,1.-exp(-fog*fog*dot(eye-W,eye-W)));o=vec4(tone(c),1);}`);
  P.dep=prog(`layout(location=0)in vec3 p;uniform mat4 M,L;out float y;void main(){vec4 w=M*vec4(p,1);y=w.y;gl_Position=L*w;}`,`in float y;uniform float clip;void main(){if(y>clip)discard;}`);
  P.sky=prog(`out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;u=p;gl_Position=vec4(p,.9999,1);}`,
  `in vec2 u;out vec4 o;uniform mat4 iv;uniform vec3 top,hor,sun,sunC,eye;uniform float stars,sp;${TONE}
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec4 a=iv*vec4(u,1,1);vec3 d=normalize(a.xyz/a.w-eye);float y=sp>.5?clamp(.5+.5*u.y,0.,1.):clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(y,.55));
  if(sp<.5){c+=sunC*(pow(max(dot(d,sun),0.),900.)*4.+pow(max(dot(d,sun),0.),12.)*.12);
   vec2 q=d.xz/(max(d.y,0.)+.12)*1.4;float n=0.,w=.5;for(int i=0;i<4;i++){n+=w*(.5+.5*sin(q.x*1.7+sin(q.y*1.3+float(i)))*cos(q.y*1.9+q.x*.6));q=q*2.1+3.7;w*=.5;}
   c=mix(c,vec3(1.15)*(.35+.65*length(hor)/1.4),smoothstep(.5,.75,n)*smoothstep(.02,.25,d.y)*.7*(1.-stars));}
  vec3 g=floor(d*380.);float s=h(g);if(s>.9982)c+=stars*(s-.9982)*560.*(sp>.5?1.:smoothstep(.02,.3,d.y));o=vec4(tone(c),1);}`);
  P.globe=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;uniform mat4 VP;out vec3 W;void main(){W=p;gl_Position=VP*vec4(p,1);}`,
  `in vec3 W;out vec4 o;uniform sampler2D t,lt;uniform vec3 sun,eye;uniform float time,cl,nr;${TONE}
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
  float N(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
  void main(){vec3 n=normalize(W),v=normalize(eye-W);float lo=atan(n.x,n.z),la=asin(clamp(n.y,-1.,1.));vec2 uv=vec2(lo/6.283185+.5,.5-la/3.14159265);
  vec2 dx=dFdx(uv),dy=dFdy(uv);if(abs(dx.x)>.5)dx.x=0.;if(abs(dy.x)>.5)dy.x=0.;vec3 c=pow(textureGrad(t,uv,dx,dy).rgb,vec3(2.2));
  float sea=smoothstep(.02,.14,c.b-c.r*1.05);float day=smoothstep(-.25,.35,dot(n,sun));
  vec3 q=n*5.+vec3(time*.012,0,0);float k=N(q)*.5+N(q*2.1)*.27+N(q*4.3)*.15+N(q*9.)*.08;k=smoothstep(.52,.74,k)*cl;
  c=mix(c,vec3(.95),k*.8);c*=mix(vec3(.34,.42,.62),vec3(1.45,1.38,1.25),day);
  float nt=1.-smoothstep(-.12,.12,dot(n,sun));float li=texture(lt,uv).r;c+=nt*(1.-k*.7)*li*vec3(2.2,1.35,.5);c+=vec3(.9,.35,.12)*.22*exp(-pow(dot(n,sun)*9.,2.));
  c+=sea*(1.-k)*day*nr*vec3(1.,.9,.7)*pow(max(dot(n,normalize(sun+v)),0.),60.)*.55;
  float f=1.-max(dot(n,v),0.);c+=vec3(.25,.6,1.2)*pow(f,2.6)*(.35+.75*day)*nr;o=vec4(tone(c),1);}`);
  P.halo=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;uniform mat4 VP;out vec3 W;void main(){W=p*1.17;gl_Position=VP*vec4(W,1);}`,
  `in vec3 W;out vec4 o;uniform vec3 eye;void main(){vec3 v=normalize(W-eye);float b=length(cross(eye,v));float a=clamp(1.-(b-1.)/.17,0.,1.);a=a*a*a*.75;o=vec4(vec3(.3,.66,1.)*a,a*.0);}`);
  P.bill=prog(`uniform mat4 M,VP;uniform vec4 r;out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=r.xy+vec2(q.x,1.-q.y)*r.zw;gl_Position=VP*M*vec4((q-.5)*vec2(1.5,1),0,1);}`,`in vec2 u;out vec4 o;uniform sampler2D t;uniform float k;void main(){vec4 c=texture(t,u);o=vec4(c.rgb*k,1);}`);
  P.br=prog(FSQ,`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 q=texture(t,u+(vec2(i&1,i>>1)*2.-1.)*px).rgb;float l=max(q.r,max(q.g,q.b)),m=min(q.r,min(q.g,q.b));c+=q*smoothstep(.8,1.,l)*(.35+.65*smoothstep(.0,.35,l-m));}o=vec4(c*.25,1);}`);
  P.bl=prog(FSQ,`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,u).rgb*.227;float w[4]=float[4](.194,.121,.054,.016);for(int i=0;i<4;i++){vec2 d=px*(float(i)*1.6+1.);c+=(texture(t,u+d).rgb+texture(t,u-d).rgb)*w[i];}o=vec4(c,1);}`);
  P.fin=prog(FSQ,`in vec2 u;out vec4 o;uniform sampler2D t,b;uniform float sep;void main(){vec3 c=texture(t,u).rgb;vec3 g=texture(b,u).rgb;c=1.-(1.-c)*(1.-g*.75);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,vec3(l*1.08,l*.9,l*.66)+.03,sep);vec2 q=u-.5;c*=1.-dot(q,q)*(.32+sep*.5);o=vec4(c,1);}`);
  P.pts=prog(`layout(location=0)in vec4 p;layout(location=1)in vec4 c;uniform mat4 VP;uniform float h;out vec4 C;void main(){gl_Position=VP*vec4(p.xyz,1);gl_PointSize=min(90.,p.w*h/gl_Position.w);C=c;}`,`in vec4 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=C.a*(1.-r)*(1.-r*.3);o=vec4(C.rgb*a,a*.25);}`);
  const g=new B();g.sph(0,0,0,1,'#ffffff',1,1,96);globe=mesh(g);
  quad=gl.createVertexArray();pvao=gl.createVertexArray();pbuf=gl.createBuffer();gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,1200*32,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SN,SN);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);shadow={t,f};
  resize();return true}
 function resize(q=1){dpr=Math.min(devicePixelRatio||1,2)*q;W=Math.max(1,Math.round(cv.clientWidth*dpr));H=Math.max(1,Math.round(cv.clientHeight*dpr));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}}
 function mesh(b){const a=new Float32Array(b.v),vao=gl.createVertexArray(),bf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,4,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);
  let hi=0,rad=0;for(let i=0;i<a.length;i+=10){hi=Math.max(hi,a[i+1]);rad=Math.max(rad,Math.hypot(a[i],a[i+2]))}return{vao,bf,n:a.length/10,hi,rad}}
 const free=m=>{if(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.bf)}};
 function tex(c,old){const t=old||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return t}
 let lightTex;const setLights=c=>{lightTex=tex(c,lightTex)};const setMap=c=>{mapTex=tex(c,mapTex)},setFlags=c=>{flagTex=tex(c,flagTex)};
 function setCam(){const pj=M.persp(cam.fov,W/H,cam.near||.1,cam.far||200);pj[9]=-(cam.sy||0);cam.vp=M.mul(pj,M.look(cam.eye,cam.at,cam.up))}
 function inv(m){const v=M.look(cam.eye,cam.at,cam.up),t=Math.tan(cam.fov/2),a=W/H;// unproject far-plane point: eye + basis
  const x=[v[0],v[4],v[8]],y=[v[1],v[5],v[9]],z=[v[2],v[6],v[10]],e=cam.eye;return[x[0]*t*a,x[1]*t*a,x[2]*t*a,0,y[0]*t,y[1]*t,y[2]*t,0,0,0,0,0,e[0]-z[0]-y[0]*t*(cam.sy||0),e[1]-z[1]-y[1]*t*(cam.sy||0),e[2]-z[2]-y[2]*t*(cam.sy||0),1]}
 function proj(p){const q=M.pt(cam.vp,p);return{x:(q[0]/q[3]*.5+.5)*cv.clientWidth,y:(.5-q[1]/q[3]*.5)*cv.clientHeight,ok:q[3]>0,w:q[3]}}
 function ray(px,py){const u=px/cv.clientWidth*2-1,v=1-py/cv.clientHeight*2,q=M.pt(inv(),[u,v,0]);return V.norm(V.sub(q,cam.eye))}
 const u3=(l,v)=>l!==undefined&&gl.uniform3fv(l,v);
 // items:{m:mesh,t:mat4,tint,clip}  o:{globe,space,items,flags:[{t,i}],pts:[[x,y,z,size,r,g,b,a]]}
 function draw(o){setCam();target();const sun=V.norm(env.sun);let L=M.id();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  if(o.shadow){L=M.mul(M.ortho(env.rad,1,80),M.look(V.add(env.focus,V.mul(sun,40)),env.focus,[0,1,.01]));gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.f);gl.viewport(0,0,SN,SN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.dep.p);gl.uniformMatrix4fv(P.dep.u.L,false,L);
   for(const i of o.items)if(!i.noSh){gl.uniformMatrix4fv(P.dep.u.M,false,i.t);gl.uniform1f(P.dep.u.clip,i.clip??999);gl.bindVertexArray(i.m.vao);gl.drawArrays(gl.TRIANGLES,0,i.m.n)}gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.ms);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  let p=P.sky;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.iv,false,inv());for(const k of['top','hor','sunC'])u3(p.u[k],env[k]);u3(p.u.sun,sun);u3(p.u.eye,cam.eye);gl.uniform1f(p.u.stars,env.stars);gl.uniform1f(p.u.sp,o.globe?1:0);gl.depthMask(false);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
  if(o.globe){p=P.globe;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,cam.vp);u3(p.u.sun,sun);u3(p.u.eye,cam.eye);gl.uniform1f(p.u.time,o.time||0);gl.uniform1f(p.u.cl,o.clouds??1);gl.uniform1f(p.u.nr,o.near?.3:1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mapTex);gl.uniform1i(p.u.t,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lightTex);gl.uniform1i(p.u.lt,1);gl.bindVertexArray(globe.vao);gl.drawArrays(gl.TRIANGLES,0,globe.n);
   if(!o.near){p=P.halo;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,cam.vp);u3(p.u.eye,cam.eye);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,globe.n);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)}}
  p=P.main;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,cam.vp);gl.uniformMatrix4fv(p.u.L,false,L);u3(p.u.sun,sun);u3(p.u.eye,cam.eye);for(const k of['sunC','amb','gnd','hor','top'])u3(p.u[k],env[k]);gl.uniform1f(p.u.time,o.time||0);gl.uniform1f(p.u.shore,o.shore||20);gl.uniform1f(p.u.fog,env.fog);gl.uniform1f(p.u.sh,o.shadow?1:0);gl.uniform1f(p.u.gl,o.glow??1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow.t);gl.uniform1i(p.u.sm,1);
  for(const i of o.items){gl.uniformMatrix4fv(p.u.M,false,i.t);gl.uniform4fv(p.u.tint,i.tint||[0,0,0,0]);gl.uniform1f(p.u.clip,i.clip??999);gl.bindVertexArray(i.m.vao);gl.drawArrays(gl.TRIANGLES,0,i.m.n)}
  if(o.flags&&o.flags.length){p=P.bill;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,cam.vp);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,flagTex);gl.uniform1i(p.u.t,0);gl.uniform1f(p.u.k,1);gl.bindVertexArray(quad);
   for(const f of o.flags){gl.uniformMatrix4fv(p.u.M,false,f.t);gl.uniform4f(p.u.r,f.i%5/5+.002,(f.i/5|0)/4+.002,.196,.246);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  if(o.pts&&o.pts.length){const n=Math.min(1200,o.pts.length),a=new Float32Array(n*8);for(let i=0;i<n;i++)a.set(o.pts[i],i*8);p=P.pts;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,cam.vp);gl.uniform1f(p.u.h,H);gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,n);gl.depthMask(true);gl.disable(gl.BLEND)}
  post();gl.bindVertexArray(null)}
 return{init,setLights,resize,mesh,free,setMap,setFlags,draw,cam,env,proj,ray,setCam,get maxTex(){return gl.getParameter(gl.MAX_TEXTURE_SIZE)},get aspect(){return cv.clientWidth/cv.clientHeight}}
})();
// longitude / latitude in degrees -> unit sphere (y up, lon 0 faces +z, east is +x)
const LL=(lon,lat)=>{const a=lon*Math.PI/180,b=lat*Math.PI/180;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]};
