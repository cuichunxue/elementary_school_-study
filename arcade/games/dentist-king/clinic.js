// WORLD 1・3：お口のちりょう
const HE=2.7;
const TW={i:.62,c:.68,p:.72,m:.86,b:.84,k:.74},TH={i:.63,c:.66,p:.68,m:.64,b:.86,k:.95},TD={i:.4,c:.46,p:.52,m:.6,b:.5,k:.46};
const C={
 start(si,lv,prob){
  if(!G.mesh.head){G.mesh.head=G.ball(d=>sup(d,HE),56,40);this.lipInit()}
  this.end();const S0=STAGES[si],P=this.P=PATIENTS[S0.p];this.prob=prob||P.prob;this.stage=si;this.L=LV[lv];this.lv=lv;
  Object.assign(this,{phase:'intro',t:0,pt:0,open:.15,openT:.9,hy:null,curve:.05,curveT:.05,lid:0,happy:0,look:[0,0],shake:0,teeth:[],tartar:[],cavs:[],germs:[],stuck:null,parts:[],chunks:[],time:this.L.time,score:0,combo:0,comboT:0,best:0,gaman:100,fev:0,fever:0,tool:'brush',ptr:null,focus:null,ev:null,evT:this.L.ev*.8,view:'face',cam:null,dim:0,dimT:0,found:0,targets:[],hintT:0,stats:{plaque:0,tartar:0,germ:0,cav:0},perfect:0,dodge:0,miss:0,el:0,sm:0,fin:false,swp:0,exEnd:0,extraDraw:null,rest:0,stun:0,align:0,hint:null,wave:-1,hyT:null,done:false,shot0:null,shot1:null});
  this.build();S.tune=P.song},
 end(){G.free(this.gU);G.free(this.gL);this.gU=this.gL=null},
 // 顔の表面のz
 hz(x,y){const{c,r}=this.P.head,q=1-Math.abs((x-c[0])/r[0])**HE-Math.abs((y-c[1])/r[1])**HE;return c[2]+r[2]*Math.pow(Math.max(.02,q),1/HE)},
 // 歯列のアーチ：a=まんなかからの角度。奥歯は口の横にそって上がり、奥へ下がる
 arch(s,a){return[2.9*Math.sin(a),s*(.28+2.02*Math.cos(a)),(s>0?.35:.2)-2*(1-Math.cos(a))]},
 path(s,x){return this.arch(s,Math.sign(x)*Math.asin(Math.min(.95,Math.abs(x)/2.9)))},
 build(){const P=this.P,pr=this.prob;
  const A=1.25,RT={uc:[1.3,.85],ul:[1.5,.95],li:[1.72,1.1],uk:[1.62,1.05],lk:[1.72,1.05],pm:[1.3,1.15],um:[1.1,1.05],lm:[1.08,1]},wd=(s,k,j)=>TW[k]*(k=='i'?(s>0?(j?1.5:1.95):(j?1.42:1.34)):k=='m'?(kinds7(this.P)?1.15:1.1)+.12*(j-3):k=='p'?.95:k=='c'?1.24:1);
  for(const[s,kinds]of[[1,P.up],[-1,P.low]]){const N=200,tab=[0];let prev=this.arch(s,0);for(let i=1;i<=N;i++){const q=this.arch(s,A*i/N);tab.push(tab[i-1]+Math.hypot(q[0]-prev[0],q[2]-prev[2],q[1]-prev[1]));prev=q}
   const at=l=>{let i=0;while(i<N-1&&tab[i+1]<l)i++;return A*(i+(l-tab[i])/((tab[i+1]-tab[i])||1))/N};
   const tot=kinds.reduce((a,k,j)=>a+wd(s,k,j),0),f=tab[N]/tot;let l=0;
   kinds.forEach((k,j)=>{const w=wd(s,k,j)*f,a0=at(l+w/2);l+=w;for(const m of[-1,1]){const a=a0*m,big=k=='k'?(P.kh||1)*(j%2?.8:1):1,g=this.arch(s,a),q=(a/A)**2,B=k=='m'||k=='p',S=Math.sin(a);
     let T=V.sub(this.arch(s,a+.02),this.arch(s,a-.02));T[1]=0;const Y=V.norm([-.1*S,-s,B?.5+.35*q:.06+.12*q]);let X=V.norm(V.sub(T,V.mul(Y,V.dot(T,Y))));if(s>0)X=V.mul(X,-1);const Z=V.cross(X,Y);
     const sc=[w*.5*1.01,TH[k]*big*lerp(1,k=='k'?.5:.8,q)*(k=='i'?(s>0?(j?.96:1.12):.92):1),TD[k]*(big>1?1.15:1)];
     // 彫刻した歯：幅にたいする高さ・厚みは実際の歯の比率
     let ge=k,gi=0,po=sc[1]*.55;if(!'kb'.includes(k)){ge=k=='i'?(s>0?(j?'ul':'uc'):'li'):k=='c'?(s>0?'uk':'lk'):k=='p'?'pm':s>0?'um':'lm';const R=RT[ge],mir=m*(s<0?1:-1)<0;gi=(GEO.indexOf(ge)+1)*(mir?-1:1);if(mir)ge+='R';sc[1]=w*R[0]/1.35;sc[2]=Math.max(.27,w*.5*R[1]);po=.17+.35*sc[1]}
     this.teeth.push({i:this.teeth.length,s,m,j,k,g:ge,gi,a,B,X,Y,Z,sc,pos:V.add(g,V.mul(Y,po)),grow:1,shine:0,flash:0,sel:0,mask:new Uint8Array(TS*TS*4),reach:null,p0:0,cur:0,foam:false,cr:null,ca:0,wob:0,clean:true,seed:rnd(100)})}})}
  const gum=s=>{const L=this.teeth.filter(t=>t.s==s),hw=wd(s,L[0].k,0);const B=t=>(t*2-1)*1.78,m=G.tube(t=>{const p=this.arch(s,B(t));p[1]+=s*.35;p[2]-=.1;return p},t=>.52,340,20,false,(t,n)=>{const a=B(t);let q=1;for(const t of L)q=Math.min(q,Math.abs(a-t.a)/(t.sc[0]/2.75));return -s*.2*Math.pow(.5-.5*Math.cos(Math.PI*clamp(q)),1.7)*clamp(.5-s*n[1]*.9)});
   // 波うった面の向きを計算しなおす
   const P=m.pos,I=m.idx,N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,n=V.cross([P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]]);for(const o of[a,b,c]){N[o]+=n[0];N[o+1]+=n[1];N[o+2]+=n[2]}}for(let i=0;i<=340;i++){const a=i*21*3,b=a+60;for(let k=0;k<3;k++)N[a+k]=N[b+k]=N[a+k]+N[b+k]}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}G.g.bindBuffer(G.g.ARRAY_BUFFER,m.b[1]);G.g.bufferSubData(G.g.ARRAY_BUFFER,0,N);return m};
  this.gU=gum(1);this.gL=gum(-1);
  this.group=M.trs(0,0,0);this.open=1;this.pose();
  // 見える（指がとどく）場所だけを汚れの対象にする
  const eye=[0,1,24];for(const t of this.teeth){const sf=surf(t.g),n=TS*TS;t.reach=new Uint8Array(n);t.nr=0;
   for(let i=0;i<n;i++){const lp=[sf.p[i*3],sf.p[i*3+1],sf.p[i*3+2]];if(lp[1]<-.56)continue;const w=M.pt(t.m,lp),nn=V.norm(M.dir(t.m,[sf.n[i*3]/t.sc[0]**2,sf.n[i*3+1]/t.sc[1]**2,sf.n[i*3+2]/t.sc[2]**2])),v=V.norm(V.sub(eye,w));if(V.dot(nn,v)<.15)continue;
    if((Math.abs(w[0])/3.35)**2.5+(Math.abs(w[1])/2.8)**2.5>.9)continue;
    let oc=false;for(const u of this.teeth){if(u===t||V.dot(V.sub(u.pos,w),v)<-.4)continue;const o=M.pt(u.im,w),d=M.dir(u.im,v),A=V.dot(d,d),B=V.dot(o,d),Cc=V.dot(o,o)-.72;if(B<0&&B*B-A*Cc>0){oc=true;break}}
    if(!oc){t.reach[i]=1;t.nr++}}}
  // 歯こう
  const cand=this.teeth.filter(t=>t.nr>60);this.cand=cand;
  for(const t of cand){if(Math.random()>pr.plaque+.1)continue;const sf=surf(t.g),o=rnd(50);for(let i=0;i<TS*TS;i++)if(t.reach[i]){const x=sf.p[i*3],y=sf.p[i*3+1],z=sf.p[i*3+2],v=.62+.35*pr.plaque-.72*smooth(-.2,.7,y)+(n3(x*2.2+o,y*2.2,z*2.2)-.5)*.75;t.mask[i*4]=clamp(v)*255}this.count(t);t.p0=t.cur;t.clean=t.p0<.12;if(t.clean){t.p0=0;for(let i=0;i<TS*TS;i++)t.mask[i*4]=0}}
  const front=cand.filter(t=>t.nr>250),used=new Set();
  // むし歯
  for(let i=0;i<(pr.cav?pr.cav+(this.lv==2?1:0):0);i++){const L=cand.filter(t=>!used.has(t)&&t.nr>300&&Math.abs(t.pos[0])>.7&&(t.B||!cand.some(u=>u.B))),t=pick(L.length?L:front);used.add(t);let c=t.B?this.spotOn(t,.45,.8,1):this.spotOn(t,.0,.45);t.clean=false;const cav={t,lp:c,r:t.B?.27:.32,st:'cav',amt:1,lv:0,found:false};this.cavs.push(cav);const sf=surf(t.g);cav.ix=[];for(let j=0;j<TS*TS;j++){const d=Math.hypot((sf.p[j*3]-c[0])*t.sc[0],(sf.p[j*3+1]-c[1])*t.sc[1],(sf.p[j*3+2]-c[2])*t.sc[2])/cav.r;if(d<1.1){t.mask[j*4+1]=255*(1-smooth(.62,1.08,d));if(d<1)cav.ix.push(j)}}cav.g0=cav.ix.reduce((a,j)=>a+(t.reach[j]?t.mask[j*4+1]:0),0)||1}
  // はさまったもの
  if(pr.stuck){let t,o;if(pr.stuck=='baby'){t=cand.find(t=>t.s>0&&t.k=='i'&&t.pos[0]>0&&t.pos[0]<.9);used.add(t);o={k:'baby',t,p:t.pos,pr:0,off:[0,0,0],v:[0,0,0]};t.wob=1}
   else{const L=this.teeth.filter(t=>t.s>0&&Math.abs(t.pos[0])<1.7&&t.pos[0]>0);t=pick(L);o={k:pr.stuck,t,p:[t.pos[0]+.3,.15,1.1],pr:0,off:[0,0,0],v:[0,0,0]}}this.stuck=o}
  // 歯石
  for(let i=0;i<Math.round((pr.tartar||0)*[1,1.3,1.6][this.lv]);i++){const t=pick(front.filter(t=>!t.wob));const c=this.spotOn(t,-.36,-.12);this.tartar.push({t,lp:c,s:rnd(.15,.22),hp:1,r:[rnd(6),rnd(6),rnd(6)],w:0});t.clean=false}
  // ガタガタ
  if(pr.crook){const L=front.filter(t=>Math.abs(t.pos[0])<2.2&&!t.wob).sort(()=>Math.random()-.5).slice(0,pr.crook);L.forEach((t,i)=>{t.cr=[(i%2?1:-1)*rnd(.2,.36),rnd(.0,.3),rnd(-.1,.1)];t.ca=1;t.br=0})}
  // むし歯きん
  const n=pr.germ?Math.max(2,Math.round(pr.germ*this.L.germ)):0;for(let i=0;i<n;i++)this.addGerm(pick(front));
  this.teeth.forEach(t=>{this.count(t);G.setTile(t.i,t.mask);t.done0=!!(t.p0||t.ca||this.cavs.some(c=>c.t==t)||this.tartar.some(c=>c.t==t)||this.stuck&&this.stuck.t==t)});this.n0={cav:this.cavs.length,tartar:this.tartar.length,plaque:this.teeth.filter(t=>t.p0).length,germ:this.germs.length,pull:this.stuck?1:0,wire:this.teeth.filter(t=>t.ca).length};
  this.w0=this.remain()||1;this.par=[0,Math.round(13+this.w0*.68),Math.round(12+this.w0*.52)][this.lv];this.open=.15;
  this.tools=['brush','water'];if(pr.tartar)this.tools.push('scale');if(pr.stuck)this.tools.push('pull');if(pr.crook)this.tools.push('wire');if(pr.cav)this.tools.push('drill','fill');
  // しんさつのターゲット
  this.targets=this.cavs.map(c=>({c,g:()=>M.pt(c.t.m,c.lp),n:'むし{歯|ば}'}));if(this.stuck)this.targets.push({g:()=>this.stuck.p,n:this.stuck.k=='baby'?'ぐらぐらの{歯|は}':'はさまった もの'});
  if(this.tartar[0]){const q=this.tartar[0];this.targets.push({g:()=>M.pt(q.t.m,q.lp),n:'{歯石|しせき}'})}const dirty=cand.filter(t=>t.p0).sort((a,b)=>b.p0*b.nr-a.p0*a.nr);while(this.targets.length<3&&dirty.length){const t=dirty.shift();this.targets.push({g:()=>M.pt(t.m,[0,.1,.8]),n:'よごれ'})}
 },
 spotOn(t,y0,y1,zc=0){const sf=surf(t.g);let best=null,bs=-9;for(let q=0;q<400;q++){const i=Math.random()*TS*TS|0;if(!t.reach[i])continue;const y=sf.p[i*3+1];const s=-Math.abs(sf.p[i*3])*.7-zc*Math.abs(sf.p[i*3+2])*1.4-(y<y0?y0-y:y>y1?y-y1:0)*4+rnd(.8);if(s>bs){bs=s;best=[sf.p[i*3],y,sf.p[i*3+2]]}}return best||[0,.1,.8]},
 count(t){let s=0;for(let i=0;i<TS*TS;i++)if(t.reach[i])s+=t.mask[i*4];t.cur=t.nr?s/(255*t.nr):0},
 addGerm(t){const c=this.spotOn(t,0,.8);this.germs.push({t,lp:c,to:null,h:0,hp:1,wet:0,w:rnd(1,3),p:M.pt(t.m,c),col:pick(['#8e4fd6','#4aa83a','#d9468f','#3b7fd8']),s:rnd(.26,.32),a:rnd(9),soil:rnd(3,7),face:0})},
 // 歯の位置（口のあき具合・カーブ・ガタガタ）
 pose(){const o=(1-this.open)*1.2,cv=this.curve;for(const t of this.teeth){let X=t.X,Y=t.Y,Z=t.Z,p=[t.pos[0],t.pos[1]-t.s*o+cv*(t.pos[0]**2-3),t.pos[2]];if(t.cr&&t.ca){const a=t.cr[0]*t.ca,c=Math.cos(a),s=Math.sin(a),X2=V.add(V.mul(X,c),V.mul(Y,s));Y=V.sub(V.mul(Y,c),V.mul(X,s));X=X2;p=V.add(p,V.mul(Z,t.cr[1]*t.ca));p[0]+=t.cr[2]*t.ca}
   if(t.wob&&this.stuck&&this.stuck.t==t){const q=this.stuck,a=Math.sin(G.time*7)*(.07+.1*q.pr)+q.off[0]*.15,c=Math.cos(a),s=Math.sin(a),X2=V.add(V.mul(X,c),V.mul(Y,s));Y=V.sub(V.mul(Y,c),V.mul(X,s));X=X2;p=V.add(p,V.mul(q.off,.45))}
   const g=t.grow,sc=t.wob?[t.sc[0]*.8*g,t.sc[1]*.8*g,t.sc[2]*g]:V.mul(t.sc,g);if(g<1)p=V.sub(p,V.mul(Y,(1-g)*t.sc[1]));t.m=M.mul(this.group,M.basis(p,X,Y,Z,sc));t.im=M.inv(t.m)}},
 remain(){let r=0;for(const t of this.teeth)if(t.p0)r+=t.clean?0:clamp(t.cur/t.p0);r+=this.tartar.length*.35;for(const c of this.cavs)r+=c.st=='done'?0:c.st=='hole'?1.5*(1-c.lv*.9):1.5+1.5*c.amt;r+=this.germs.length*.8;if(this.stuck)r+=3;for(const t of this.teeth)if(t.ca)r+=.4;return r},
 pick(px,py){const[o,d]=G.ray(px,py);let best=null,bt=1e9;for(const t of this.teeth){if(t.grow<.3)continue;const lo=M.pt(t.im,o),ld=M.dir(t.im,d),A=V.dot(ld,ld),B=V.dot(lo,ld),c=V.dot(lo,lo)-3;if(B*B-A*c<0)continue;const m=G.mesh[t.g],P=m.pos,I=m.idx;
   for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,e=I[i+2]*3,x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[e]-P[a],y2=P[e+1]-P[a+1],z2=P[e+2]-P[a+2],hx=ld[1]*z2-ld[2]*y2,hy=ld[2]*x2-ld[0]*z2,hz=ld[0]*y2-ld[1]*x2,det=x1*hx+y1*hy+z1*hz;if(det<1e-9)continue;const sx=lo[0]-P[a],sy=lo[1]-P[a+1],sz=lo[2]-P[a+2],u=(sx*hx+sy*hy+sz*hz)/det;if(u<0||u>1)continue;const qx=sy*z1-sz*y1,qy=sz*x1-sx*z1,qz=sx*y1-sy*x1,v=(ld[0]*qx+ld[1]*qy+ld[2]*qz)/det;if(v<0||u+v>1)continue;const T=(x2*qx+y2*qy+z2*qz)/det;if(T>0&&T<bt){bt=T;best=t}}}
  const T=best?bt:(.55-o[2])/d[2];return{p:V.add(o,V.mul(d,T)),t:best,o,d}},
 /* ---------- 入力 ---------- */
 // off：指ではさわる所がかくれるので、道具の先を指の上に出す（マウスは0）
 off:0,touch(v){this.off=v?64:0;HAND=v?V.norm([.28,-.8,.62]):V.norm([.62,.62,.8]);BDIR=v?V.norm([.5,-.78,.3]):V.norm([.8,.42,.18])},
 down(x,y){const y1=y-this.off;this.ptr={x,y:y1,rx:x,ry:y,ax:x,ay:y,h:this.pick(x,y1),mv:0,t:0,first:true};if(this.phase=='work'&&(this.tool=='drill'||this.tool=='fill')){const st=this.tool=='drill'?'cav':'hole';let b=null,bd=this.focus&&this.focus.st==st?1e9:115;for(const c of this.cavs)if(c.st==st){const s=G.scr(M.pt(c.t.m,c.lp)),d=c==this.focus?0:Math.min(Math.hypot(s[0]-x,s[1]-y),Math.hypot(s[0]-x,s[1]-y1));if(d<bd){bd=d;b=c}}if(b){this.ptr.lock=b;this.fy=clamp(y-150,UI.top+(G.h>560?105:60),G.h-UI.bot-90)}}},
 move(x,y){const q=this.ptr;if(!q)return;q.rx=x;q.ry=y;q.x=x;q.y=y-this.off},
 // 道具の先がふれている場所
 tip3(q){if(q.lock){const c=q.lock,w=M.pt(c.t.m,c.lp),k=2*this.cam.d*Math.tan(.3)/G.h;let dx=(q.rx-q.ax)*k,dy=-(q.ry-q.ay)*k;const l=Math.hypot(dx,dy),m=c.r*.75;if(l>m){dx*=m/l;dy*=m/l;q.ax=q.rx-dx/k;q.ay=q.ry+dy/k}return{p:V.add(w,V.add(V.mul([this.group[0],0,0],dx),[0,dy,0])),t:c.t}}
  const h=this.pick(q.x,q.y);if(this.off&&(this.tool=='water'||this.tool=='scale'||this.tool=='wire')&&this.phase=='work'){const L=this.tool=='water'?this.germs.map(g=>g.p):this.tool=='scale'?this.tartar.map(c=>M.pt(c.t.m,c.lp)):this.teeth.filter(t=>t.ca&&!t.br).map(t=>M.pt(t.m,[0,.2,.9]));let b=null,bd=44,near=false;for(const w of L){const s=G.scr(w);if(Math.hypot(s[0]-q.x,s[1]-q.y)<52)near=true;const d=Math.hypot(s[0]-q.rx,s[1]-q.ry);if(d<bd){bd=d;b=w}}if(b&&!near)return{p:b,t:this.near(b,.05)[0]||h.t}}return h},
 up(){if(this.ptr&&this.stuck&&this.stuck.grab)this.stuck.grab=false;if(this.focus&&this.focus.st=='hole'&&this.tool=='fill'&&this.phase=='work')this.release(this.focus);this.ptr=null;S.quiet()},
 setTool(k){if(this.tool==k)return;this.tool=k;S.tap();if(this.focus&&k!='drill'&&k!='fill')this.focus=null},
 /* ---------- 得点 ---------- */
 gain(n,p,txt,c=''){this.combo++;this.comboT=2.6;this.best=Math.max(this.best,this.combo);const m=Math.min(5,1+Math.floor(this.combo/6)),v=n*m*(this.fever>0?2:1);this.score+=v;if(this.fever<=0){this.fev=Math.min(1,this.fev+.034+n/9000);if(this.fev>=1){this.fever=7;this.fev=0;S.fever();UI.banner('キラキラタイム！','なんでも いっきに とれる！','gold');this.burst([0,0,1.5],50,[1,.8,.2],1,.5)}}if(p)UI.pop((txt||'')+' +'+v,p,c)},
 hurt(n,msg){this.miss++;this.gaman-=n*this.L.dmg;this.combo=0;this.shake=Math.max(this.shake,.5);S.no();if(msg)UI.toast(msg);if(this.gaman<=0){this.gaman=60;if(!this.L.free)this.time-=8;this.rest=1.6;this.up();UI.banner('ちょっと きゅうけい','ぶくぶく うがい…','blue')}},
 burst(p,n,c,type=1,sz=.3,sp=5){for(let i=0;i<n;i++){const v=V.mul(V.norm([rnd(-1,1),rnd(-1,1),rnd(-.1,1)]),rnd(sp*.3,sp));this.parts.push({p:p.slice(),v,l:rnd(.4,1),m:1,s:rnd(sz*.5,sz),c,k:type,g:type==4?-9:type==1?-1:0,add:type==1||type==0?1:0})}if(this.parts.length>420)this.parts.splice(0,this.parts.length-420)},
 /* ---------- まいフレーム ---------- */
 go(ph){this.phase=ph;this.pt=0;
  if(ph=='exam'){this.view='work';this.openT=1;this.dimT=1;UI.phase('exam')}
  if(ph=='work'){this.dimT=0;UI.phase('work');UI.banner('ちりょう スタート！','どうぐを えらんで なぞろう','aqua');S.ding(5)}
  if(ph=='after'){this.up();this.focus=null;this.dimT=0;this.view='work';this.openT=1;this.germs.length=0;UI.phase('after')}},
 tick(dt){
  this.t+=dt;this.pt+=dt;const P=this.P;
  // 表情
  this.open+=(this.openT-this.open)*Math.min(1,dt*6);this.curve+=(this.curveT-this.curve)*Math.min(1,dt*4);this.dim+=(this.dimT-this.dim)*Math.min(1,dt*5);if(!this.dimT&&this.dim<.01)this.dim=0;this.sm+=((this.phase=='smile'?1:0)-this.sm)*Math.min(1,dt*7);this.shake=Math.max(0,this.shake-dt*1.6);
  const bl=this.phase=='smile'||(this.t%3.7)<.14?1:0,squint=this.ev?1:0;this.lid+=((bl||squint*.6)-this.lid)*Math.min(1,dt*22);this.happy+=((this.fever>0&&this.phase!='smile'?.3:0)-this.happy)*Math.min(1,dt*8);
  const lk=this.ptr?[clamp((this.ptr.x/G.w-.5)*1.2,-.5,.5),clamp((.35-this.ptr.y/G.h),-.6,.3)]:[Math.sin(this.t*.7)*.25,Math.sin(this.t*.43)*.12];this.look=[lerp(this.look[0],lk[0],.1),lerp(this.look[1],lk[1],.1)];
  const q=this.shake,br=Math.sin(this.t*1.7)*.03;const J=this.sm;this.group=M.trs(Math.sin(this.t*41)*q*.16,J*.28*Math.abs(Math.sin(this.t*4.2))+br+Math.sin(this.t*53)*q*.12,0,Math.sin(this.t*1.1)*.006,Math.sin(this.t*.8)*.012+Math.sin(this.t*37)*q*.02,J*.045*Math.sin(this.t*4.2)+Math.sin(this.t*.9)*.008+Math.sin(this.t*31)*q*.03);
  this.pose();
  if(this.phase=='intro'&&this.pt>.1&&!this.shot0&&!UI.dlg)0;
  if(this.phase=='exam')this.exam(dt);if(this.phase=='work')this.work(dt);
  if(this.phase=='after'){const k=this.pt*9|0;if(this.wave!==k&&k<this.teeth.length){this.wave=k;const L=this.teeth.slice().sort((a,b)=>a.pos[0]-b.pos[0]);const t=L[k];if(t){t.flash=.01;t.shine=1;S.ding(k%10);this.burst(M.pt(t.m,[0,.3,1]),5,[1,.95,.6],1,.5,2)}}
   if(this.pt>2.7&&!this.shot1){this.shot1=this.shot();this.phase='smile';this.pt=0;this.view='face';this.openT=.42;this.curveT=.125;S.win();UI.thanks(P.thanks);for(let i=0;i<5;i++)this.burst([rnd(-4,4),rnd(3,8),2.5],16,pick([[1,.8,.2],[.3,.9,1],[1,.4,.6]]),1,.6,6)}}
  if(this.phase=='smile'&&this.pt>3&&!this.done){this.done=true;UI.clinicEnd(this)}
  // 歯の汚れ更新
  for(const t of this.teeth){let dirty=t.dirty;if(t.foam){let any=false;const m=t.mask;for(let i=3;i<m.length;i+=4)if(m[i]){m[i]=Math.max(0,m[i]-160*dt);any=true}t.foam=any;dirty=true}if(t.fade){let any=false;const m=t.mask;for(let i=0;i<m.length;i+=4)if(m[i]){m[i]=Math.max(0,m[i]-600*dt);any=true}t.fade=any;dirty=true}
   if(dirty){G.setTile(t.i,t.mask);t.dirty=false}if(t.flash>0){t.flash+=dt*1.5;if(t.flash>=1)t.flash=0}t.sel=Math.max(0,t.sel-dt*2);if(t.clean&&this.phase!='exam')t.shine=Math.min(1,t.shine+dt*2);if(t.growing){t.grow=Math.min(1,t.grow+dt*.8);if(t.grow>=1)t.growing=false}}
  for(const p of this.parts){p.v[1]+=p.g*dt;p.p=V.add(p.p,V.mul(p.v,dt));p.l-=dt}this.parts=this.parts.filter(p=>p.l>0);
  for(const c of this.chunks){c.v[1]-=16*dt;c.p=V.add(c.p,V.mul(c.v,dt));c.r=V.add(c.r,V.mul(c.w,dt));c.l-=dt;const f=-2.5+Math.max(0,.5-Math.abs(c.p[0])*.2);if(c.p[1]<f&&c.p[2]<1.4&&c.v[1]<0&&c.b<3){c.b++;c.p[1]=f;c.v[1]*=-.48;c.v[2]+=2.4;c.v[0]*=.8;S.clack()}}this.chunks=this.chunks.filter(c=>c.l>0&&c.p[1]>-14)},
 exam(dt){const q=this.ptr;if(this.pt>1.2&&!this.shot0)this.shot0=this.shot();
  if(q){const h=this.pick(q.x,q.y);q.h=h;for(const g of this.targets){if(g.ok)continue;const w=g.g(),d=segD(w,this.lastP||h.p,h.p);if(d<1){{g.ok=true;this.found++;S.ding(this.found+2);UI.pop('みつけた！ '+plain(g.n),w,'big');this.burst(w,14,[1,.4,.7],1,.5,3);this.score+=100;UI.found(this.found,this.targets.length)}}}this.lastP=h.p}else this.lastP=null;
  if((this.found==this.targets.length&&!this.exEnd)||(this.pt>12&&!this.exEnd)){this.exEnd=this.pt;for(const g of this.targets)g.ok=true}
  if(this.exEnd&&this.pt>this.exEnd+.9){if(!this.shot0)this.shot0=this.shot();this.up();this.go('work')}},
 work(dt){
  if(this.rest>0){this.rest-=dt;this.openT=this.rest>.3?.15:1;if(Math.random()<.3)this.burst([rnd(-2,2),rnd(-1,1),1.5],2,[.7,.95,1],2,.4,2);return}
  this.el+=dt;if(!this.L.free)this.time-=dt;if((this.comboT-=dt)<0)this.combo=0;if(this.fever>0)this.fever-=dt;
  const q=this.ptr;let busy=false;if(q&&!this.stun){q.t+=dt;const h=this.tip3(q),d=Math.max(V.len(V.sub(h.p,q.h.p)),this.off&&!this.focus?Math.hypot(q.rx-(q.lx??q.rx),q.ry-(q.ly??q.ry))*2*this.cam.d*Math.tan(.3)/G.h:0);q.lx=q.rx;q.ly=q.ry;q.sp=lerp(q.sp||0,d/dt,.3);q.last=q.h;q.h=h;busy=this.use(q,h,d,dt)}
  this.stun=Math.max(0,(this.stun||0)-dt);
  this.germTick(dt);this.event(dt);
  // 歯の仕上がり判定
  for(const t of this.teeth){if(t.chk){t.chk=false;this.count(t)}if(!t.clean&&!t.wob&&t.cur<(t.p0?t.p0*this.TH:.01)&&!this.tartar.some(k=>k.t==t)&&!this.cavs.some(k=>k.t==t&&k.st!='done')){t.clean=true;t.fade=true;t.cur=0;t.flash=.01;this.stats.plaque++;const w=M.pt(t.m,[0,.2,.9]);S.ding(this.combo%10);this.gain(100,w,'ピカッ！');this.burst(w,9,[1,.95,.7],1,.5,3)}
   else if(t.cur<.1&&t.p0&&!t.fade&&!t.clean&&t.cur>0&&t.cur<t.p0*this.TH)t.fade=true}
  if(this.align){this.align+=dt*.8;for(const t of this.teeth)if(t.ca){const k=clamp(this.align*1.6-Math.abs(t.pos[0])*.2);t.ca=1-smooth(0,1,k);if(k>=1){t.ca=0;t.flash=.01;S.ding(3);this.gain(80,M.pt(t.m,[0,.3,.9]),'まっすぐ！')}}if(!this.teeth.some(t=>t.ca)&&this.align>1.6){this.align=0;this.teeth.forEach(t=>t.br=0)}}
  const pc=1-this.remain()/this.w0;if(!this.fin&&pc>=.8){this.fin=true;UI.banner('しあげタイム！','ひかる ところを ピカッと しよう','gold');S.fever()}
  if(this.fin&&!this.swp&&pc>=.93&&!this.stuck&&!this.cavs.some(c=>c.st!='done')&&!this.teeth.some(t=>t.ca))this.sweep();
  // ヒント
  this.hintT+=dt;if(busy)this.hintT=0;this.hint=null;if(this.hintT>2.2)this.hint=this.nextHint();
  UI.hud(this);
  if(this.time<=0||this.remain()<.02){this.clear=this.time>0;this.pct=clamp(Math.round(100*(1-this.remain()/this.w0)),0,100);if(this.clear){this.pct=100;this.bonus=this.L.free?1000:Math.round(this.time)*20;this.score+=this.bonus}else this.bonus=0;UI.banner(this.clear?'ピッカピカ！':'タイムアップ！',this.clear?'ぜんぶ なおったよ':this.pct+'% きれいに なったよ','gold');this.go('after')}},
 sweep(){this.swp=1;S.fever();this.shake=.5;for(const c of this.tartar.splice(0)){const q=M.pt(c.t.m,c.lp);this.stats.tartar++;c.t.chk=true;this.gain(70,q);this.chunks.push({p:q,v:[rnd(-3,3),rnd(3,7),rnd(4,7)],r:c.r,w:[rnd(-9,9),5,3],s:c.s,l:2,b:0,c:'#c79a45',m:'rock'})}for(const g of this.germs.splice(0)){this.stats.germ++;S.splash();this.gain(150,g.p,'バイバイきん！');this.chunks.push({p:g.p,v:[rnd(-3,3),8,8],r:[0,0,0],w:[8,5,11],s:g.s,l:1.6,b:9,c:g.col,m:'germ'})}for(const t of this.teeth)if(!t.clean&&!t.wob){t.fade=true;t.cur=0}this.burst([0,0,1.5],60,[1,.9,.5],1,.7,9)},
 info(t){const c=this.cavs.find(c=>c.t==t),B=this.P.name,up=t.s>0?'うえ':'した',sd=t.m<0?'みぎ':'ひだり';let st=c&&c.st=='cav'?['cav','むし{歯|ば}','drill']:c&&c.st=='hole'?['cav','けずった あな','fill']:this.stuck&&this.stuck.t==t?['cr',t.wob?'ぐらぐら':'はさまっている','pull']:t.ca?['cr','ガタガタ','wire']:this.tartar.some(k=>k.t==t)?['tar','{歯石|しせき}','scale']:t.p0&&!t.clean&&t.cur>=t.p0*this.TH?['pl','{歯|は}こう（よごれ）','brush']:t.done0?['ok','なおした！',null]:['no','けんこう',null];return{n:`${up}・${sd}の ${t.k=='i'?'まえば':t.k=='c'||t.k=='k'?(this.P.pat&&t.k=='k'?'キバ':'{犬歯|けんし}'):'おくば'}`,st}},
 left(){const L=[];for(const t of this.teeth)if(t.p0&&!t.clean&&t.cur>=t.p0*this.TH)L.push(M.pt(t.m,[0,.2,.9]));for(const c of this.tartar)L.push(M.pt(c.t.m,c.lp));for(const g of this.germs)L.push(g.p);for(const c of this.cavs)if(c.st!='done')L.push(M.pt(c.t.m,c.lp));if(this.stuck)L.push(V.add(this.stuck.p,this.stuck.off));for(const t of this.teeth)if(t.ca)L.push(M.pt(t.m,[0,.2,.9]));return L},
 get TH(){return this.fin?.45:.16},
 nextHint(){const c=this.cavs.find(c=>c.st!='done');if(this.tool&&this.useful(this.tool))return{tool:null,p:this.useful(this.tool)};for(const k of this.tools){const p=this.useful(k);if(p)return{tool:k,p}}return null},
 useful(k){if(k=='brush'){const t=this.teeth.filter(t=>t.p0&&!t.clean&&t.cur>=t.p0*this.TH).sort((a,b)=>b.cur*b.nr-a.cur*a.nr)[0];return t&&this.dirtAt(t)}if(k=='scale')return this.tartar[0]&&M.pt(this.tartar[0].t.m,this.tartar[0].lp);if(k=='water')return this.germs[0]&&this.germs[0].p;if(k=='pull')return this.stuck&&this.stuck.p;if(k=='wire'){const t=this.teeth.find(t=>t.ca&&!t.br);return t&&M.pt(t.m,[0,.2,1])}const c=this.cavs.find(c=>c.st==(k=='drill'?'cav':'hole'));return c&&M.pt(c.t.m,c.lp)},
 dirtAt(t){const sf=surf(t.g);let x=0,y=0,z=0,n=0;for(let i=0;i<TS*TS;i+=3)if(t.reach[i]&&t.mask[i*4]>90){x+=sf.p[i*3];y+=sf.p[i*3+1];z+=sf.p[i*3+2];n++}return M.pt(t.m,n?[x/n,y/n,z/n]:[0,.2,.9])},
 near(p,r){return this.teeth.filter(t=>V.len(V.sub(M.pt(t.m,[0,0,0]),p))<r+Math.max(...t.sc)*1.3)},
 scrub(p,r,pow,foam){let hit=0;for(const t of this.near(p,r)){if(t.wob)continue;const l=M.pt(t.im,p),sf=surf(t.g),m=t.mask,lx=l[0]*t.sc[0],ly=l[1]*t.sc[1],lz=l[2]*t.sc[2],r2=r*r;let ch=false;for(let i=0;i<TS*TS;i++){const a=sf.p[i*3]*t.sc[0]-lx,b=sf.p[i*3+1]*t.sc[1]-ly,c=sf.p[i*3+2]*t.sc[2]-lz,d=a*a+b*b+c*c;if(d<r2){const f=1-d/r2;if(m[i*4]){const o=m[i*4];m[i*4]=Math.max(0,o-pow*f);hit+=o-m[i*4]}if(foam){m[i*4+3]=Math.min(255,m[i*4+3]+foam*f);t.foam=true}ch=true}}if(ch){t.dirty=true;t.chk=true}}return hit},
 use(q,h,d,dt){const fv=this.fever>0,p=h.p,k=this.tool;let busy=false;
  if(fv){this.scrub(p,1.05,1500*dt,500*dt);this.scale(p,1,9*dt);this.spray(p,1.2,4*dt);for(let i=0;i<2;i++)this.parts.push({p:V.add(p,[rnd(-.6,.6),rnd(-.6,.6),.6]),v:[rnd(-1,1),rnd(0,2),1],l:.6,s:.4,c:[1,.8,.25],k:1,g:0,add:1});S.loop('brush',.12,1.4);busy=true}
  if(k=='brush'){const mv=clamp(q.sp/6);if(!fv)S.loop('brush',mv*.3,.8+.5*Math.sin(this.t*24)*.4+mv*.3);const n=this.scrub(p,this.fin?.8:.52,(70+500*mv)*(this.fin?1.8:1)*dt,h.t?420*dt*mv:0);if(n>30){busy=true;if(Math.random()<.35)this.parts.push({p:V.add(p,[rnd(-.4,.4),rnd(-.4,.4),.4]),v:[rnd(-1,1),rnd(.3,1.6),rnd(1)],l:rnd(.5,1.1),s:rnd(.1,.24),c:[.85,.97,1],k:2,g:0,add:0});if(Math.random()<dt*7)this.gain(10)}
   if(h.t&&q.t>1&&this.tartar.some(c=>c.t==h.t&&V.len(V.sub(M.pt(c.t.m,c.lp),p))<.5)&&h.t.cur<h.t.p0*.3)this.tip('hard','カチカチの{歯石|しせき}は ブラシじゃ とれない！ スケーラーを つかおう')}
  if(k=='water'){S.loop('water',.35,1+.1*Math.sin(this.t*30));const n=this.spray(p,.72,dt*2.1);busy=busy||n;const a=V.add(p,V.mul(HAND,1.7));for(let i=0;i<3;i++){const f=Math.random();this.parts.push({p:V.mix(a,V.add(p,[0,0,.2]),f),v:V.mul(V.sub(p,a),5*(1-f)*.6),l:.09+.07*(1-f),s:rnd(.08,.17),c:[.45,.85,1],k:4,g:0,add:0})}if(Math.random()<.6)this.parts.push({p:V.add(p,[0,0,.25]),v:[rnd(-3,3),rnd(0,3.5),rnd(3)],l:.5,s:rnd(.06,.13),c:[.6,.92,1],k:4,g:-12,add:0});for(const t of this.near(p,.5))if(t.foam)this.scrub(p,.6,0,0)}
  if(k=='scale'){const n=this.scale(p,.42,clamp(q.sp/5)*2.3*dt+.2*dt);if(n){busy=true;S.loop('scale',.25,1+rnd(.4))}else S.loop('scale',h.t?.05*clamp(q.sp/6):0)}
  if(k=='pull'&&this.stuck)busy=this.pull(q,h,dt)||busy;
  if(k=='wire'&&h.t){for(const t of this.near(p,.1))if(t.ca&&!t.br&&V.len(V.sub(M.pt(t.m,[0,.2,.8]),p))<.75){t.br=1;t.sel=1;busy=true;S.ding(this.teeth.filter(t=>t.br).length);this.gain(40,M.pt(t.m,[0,.4,1]),'カチッ');if(!this.teeth.some(t=>t.ca&&!t.br)){this.align=.01;UI.banner('ワイヤー オン！','ほんとうは なんか{月|げつ}も かけて うごかすよ','aqua');S.fever()}}}
  if(k=='drill'){const c=this.cavs.find(c=>c.st=='cav'&&V.len(V.sub(M.pt(c.t.m,c.lp),p))<.6);if(c){busy=true;this.focus=c;S.loop('drill',.1,1+.12*Math.sin(this.t*16));const t=c.t,sf=surf(t.g),l=M.pt(t.im,p),m=t.mask;let s=0;for(const j of c.ix){const D=Math.hypot((sf.p[j*3]-l[0])*t.sc[0],(sf.p[j*3+1]-l[1])*t.sc[1],(sf.p[j*3+2]-l[2])*t.sc[2]);{const f=(Math.max(0,1-D/.24)*760+48)*dt,o=m[j*4+1];m[j*4+1]=Math.max(0,Math.floor(o-f-Math.random()+.5));m[j*4+2]=Math.min(255,m[j*4+2]+(o-m[j*4+1])*1.05)}if(t.reach[j])s+=m[j*4+1]}t.dirty=true;c.amt=s/c.g0;if(Math.random()<.7)this.parts.push({p:V.add(p,[0,0,.15]),v:[rnd(-2.5,2.5),rnd(0,4),rnd(2)],l:.6,s:rnd(.04,.1),c:[.3,.12,.22],k:4,g:-12,add:0});
     if(c.amt<.13){c.st='hole';c.amt=0;for(const j of c.ix){m[j*4+1]=0;m[j*4+2]=255}S.pop(4);S.quiet();this.gain(200,M.pt(t.m,c.lp),'むし{歯|ば} ゼロ！');this.burst(p,6,[.6,.3,.9],3,.22,5);this.ptr=null;this.tool='fill';UI.tools(this);UI.toast('あなを うめよう！ {白|しろ}い わに ピッタリで はなしてね')}}
   else if(h.t&&(q.tick=(q.tick||0)+dt)>.7){q.tick=0;S.squeak();this.hurt(6,this.cavs.some(c=>c.st=='cav')?'くすぐったい！ くろい ところだけ けずろう':'くすぐったい！ もう むし{歯|ば}は ないよ')}else if(!h.t)S.loop('drill',.04)}
  if(k=='fill'){const c=this.focus&&this.focus.st=='hole'?this.focus:this.cavs.find(c=>c.st=='hole'&&V.len(V.sub(M.pt(c.t.m,c.lp),p))<.75);if(c&&V.len(V.sub(M.pt(c.t.m,c.lp),p))<1.1){busy=true;this.focus=c;c.lv+=dt*.72*lerp(.85,1.2,this.lv/2);S.tone(300+c.lv*500,.05,.04,'sine');if(c.lv>1.22){c.lv=.35;S.no();UI.toast('はみだした！ もういちど');this.ptr=null}this.fillMask(c)}
   else if(q.first&&this.cavs.some(c=>c.st=='cav'))this.tip('first','さきに ドリルで むし{歯|ば}を けずろう')}
  if(k=='pull'&&!this.stuck)this.tip('np','ぬく ものは もう ないよ');q.first=false;return busy},
 fillMask(c){const m=c.t.mask;for(const j of c.ix)m[j*4+2]=255*clamp(1-c.lv*.72);c.t.dirty=true},
 release(c){if(c.lv<.78){if(c.lv>.05)UI.toast('まだ たりない！ もっと ながく おしてね');return}const good=Math.abs(c.lv-1)<.1;c.st='done';for(const j of c.ix)c.t.mask[j*4+2]=0;c.t.dirty=true;c.t.flash=.01;this.stats.cav++;const w=M.pt(c.t.m,c.lp);if(good)this.perfect++;this.gain(good?500:250,w,good?'ピッタリ！':'できた！','big');S.pop(good?8:5);this.burst(w,24,[.5,.8,1],1,.6,4);setTimeout(()=>{if(this.focus==c){this.focus=null;this.tool=this.useful('drill')?'drill':'brush';UI.tools(this)}},650)},
 scale(p,r,w){let n=0;for(let i=this.tartar.length-1;i>=0;i--){const c=this.tartar[i],q=M.pt(c.t.m,c.lp);if(V.len(V.sub(q,p))<r+c.s){n++;const o=c.hp;c.hp-=w;c.w=1;if(Math.floor(o*4)!=Math.floor(c.hp*4)){S.crack();this.chip(q,2,.06)}if(c.hp<=0){this.tartar.splice(i,1);c.t.chk=true;this.stats.tartar++;S.pop(this.combo%8);this.chip(q,4,.09);this.chunks.push({p:V.add(q,[0,0,.2]),v:[rnd(-3,3),rnd(3,6),rnd(4,7)],r:c.r,w:[rnd(-9,9),rnd(-9,9),rnd(-9,9)],s:c.s*1.1,l:2.5,b:0,c:'#c79a45',m:'rock'});this.gain(70,q,'ポロッ！');this.shake=Math.max(this.shake,.15);for(const k of this.tartar)if(V.len(V.sub(M.pt(k.t.m,k.lp),q))<.55)k.hp-=.35}}}return n},
 chip(p,n,s){for(let i=0;i<n;i++)this.chunks.push({p:V.add(p,[0,0,.15]),v:[rnd(-4,4),rnd(1,5),rnd(1,5)],r:[0,0,0],w:[rnd(-9,9),rnd(9),0],s:rnd(s*.6,s*1.4),l:1.4,b:0,c:'#d8b060',m:'rock'})},
 spray(p,r,w){let n=0;for(let i=this.germs.length-1;i>=0;i--){const g=this.germs[i];if(V.len(V.sub(g.p,p))<r+.25){n++;g.hp-=w;g.wet=.3;if(!g.to&&g.hp<.55&&!g.fled){g.fled=1;this.hop(g,p);S.squeak()}if(g.hp<=0){this.germs.splice(i,1);this.stats.germ++;S.splash();this.gain(150,g.p,'バイバイきん！');this.burst(g.p,14,[.5,.85,1],4,.16,6);this.chunks.push({p:g.p,v:[rnd(-3,3),7,8],r:[0,0,0],w:[8,5,11],s:g.s,l:1.6,b:9,c:g.col,m:'germ'})}}}return n},
 hop(g,away){const L=this.cand.filter(t=>t!=g.t&&t.nr>250&&(!away||V.len(V.sub(t.pos,away))>1.2)).sort((a,b)=>V.len(V.sub(a.pos,g.p))-V.len(V.sub(b.pos,g.p)));const t=L[Math.random()*Math.min(4,L.length)|0];if(t){g.from=g.p.slice();g.to=t;g.lq=this.spotOn(t,0,.8);g.h=0}},
 germTick(dt){for(const g of this.germs){g.a+=dt;g.wet-=dt;if(g.to){g.h+=dt*2.1*this.L.spd;const e=this.gp(g.to,g.lq);g.p=V.mix(g.from,e,clamp(g.h));g.p[2]+=Math.sin(clamp(g.h)*3.14)*1.3;if(g.h>=1){g.t=g.to;g.lp=g.lq;g.to=null;g.w=rnd(1.2,3)/this.L.spd}}else{g.p=this.gp(g.t,g.lp);if((g.w-=dt)<0)this.hop(g);
    if((g.soil-=dt*this.L.spd)<0){g.soil=rnd(8,13);const t=g.t;if(this.phase=='work'&&!t.wob&&!this.fin&&this.el<75&&this.time>12){const sf=surf(t.g);for(let i=0;i<TS*TS;i++)if(t.reach[i]){const D=Math.hypot((sf.p[i*3]-g.lp[0])*t.sc[0],(sf.p[i*3+1]-g.lp[1])*t.sc[1],(sf.p[i*3+2]-g.lp[2])*t.sc[2]);if(D<.42)t.mask[i*4]=Math.max(t.mask[i*4],235*(1-smooth(.2,.42,D)))}this.count(t);if(t.cur>.05){t.clean=false;t.shine=0;t.fade=false;t.p0=Math.max(t.p0,t.cur,.12)}t.dirty=true;this.burst(g.p,6,[.7,.6,.1],3,.4,1.5);S.tone(180,.12,.08,'square',120)}}}}},
 gp(t,lp){const w=M.pt(t.m,lp),n=V.norm(M.dir(t.m,[lp[0]/t.sc[0]**2,lp[1]/t.sc[1]**2,lp[2]/t.sc[2]**2]));return V.add(w,[n[0]*.12,n[1]*.12,.2+n[2]*.12])},
 pull(q,h,dt){const s=this.stuck,w=s.k=='baby'?M.pt(s.t.m,[0,.3,.5]):V.add(s.p,s.off);if(!s.grab){if(Math.hypot(w[0]-h.p[0],w[1]-h.p[1])<1.15){s.grab=true;s.ax=h.p.slice();S.squeak()}else return false}
  const d=V.sub(h.p,s.ax),l=Math.hypot(d[0],d[1]),a=Math.min(1,l/1.6);s.off=[d[0]*.35/(1+l*.4),d[1]*.35/(1+l*.4),.35*a];const mv=clamp(q.sp/7);s.pr+=dt*(a*.22+mv*.5);if(Math.random()<mv*.25){S.tone(rnd(140,240)+s.pr*200,.08,.12,'sawtooth');this.shake=Math.max(this.shake,.2)}
  if(s.pr>=1){this.stuck=null;S.pop(7);S.boom();this.shake=1;this.stats.pull=1;const c={p:s.k=='baby'?M.pt(s.t.m,[0,0,0]):V.add(s.p,s.off),v:[rnd(-2,2),9,9],r:[0,0,0],w:[5,3,8],s:1,l:2.2,b:9,m:s.k,c:'#ffffff'};this.chunks.push(c);this.gain(600,h.p,'スポーン！','big');this.burst(h.p,40,[1,.85,.3],1,.7,8);this.ptr=null;S.quiet();this.tool='brush';UI.tools(this);
   if(s.k=='baby'){const t=s.t;t.wob=0;t.grow=.05;t.growing=true;t.mask.fill(0);t.dirty=true;t.clean=true;t.p0=0;t.cur=0;t.shine=1;UI.banner('おとなの{歯|は}が でてきた！','ほんとうの ぐらぐらは {歯医者|はいしゃ}さんに みてもらってね','gold')}else UI.banner('ぬけた〜！','スッキリ！','gold')}return true},
 tip(k,m){if(!this.tips)this.tips={};if((this.tips[k]||-9)<this.t-5){this.tips[k]=this.t;UI.toast(m)}},
 event(dt){const L=this.L,e=this.ev,ty=this.P.ev;if(!e){if(!this.focus&&(this.evT-=dt)<0&&this.time>8){this.ev={t:0,s:0};S.warn();UI.warn(EVENTS[ty][1]+'！ ゆびを はなして！')}return}
  e.t+=dt;if(!e.s){this.openT=.92+.08*Math.sin(this.t*20);this.shake=Math.max(this.shake,.12);if(e.t>L.warn){e.s=1;e.t=0;UI.warn(null);const hit=!!this.ptr;this.shake=1.2;ty=='sneeze'||ty=='warp'?S.noise(.5,.6,900,.7,0,200):ty=='snap'?S.boom():S.roar();UI.shout(EVENTS[ty][0]);
     if(hit){this.up();this.stun=.8;this.hurt(26,'うわっ！ つぎは ゆびを はなそう')}else{this.dodge++;this.gain(200,[0,1,2],'ナイス よけ！','big')}
     const fc=ty=='fire'?[1,.45,.1]:ty=='warp'?[.5,1,.9]:[.8,.95,1];for(let i=0;i<60;i++)this.parts.push({p:[rnd(-1.6,1.6),rnd(-1.4,1.4),-1.5],v:[rnd(-4,4),rnd(-3,3),rnd(9,19)],l:rnd(.4,.9),s:rnd(.4,1.1),c:fc,k:ty=='fire'?0:3,g:0,add:ty=='fire'?1:0})}}
  else{if(ty=='snap'){this.openT=0;this.hyT=.5}else this.openT=1;if(e.t>.7){if(this.lv==2&&!e.n&&Math.random()<.5){this.ev={t:L.warn*.35,s:0,n:1};this.hyT=null;S.warn();UI.warn('もう いっかい くるよ！');return}this.ev=null;this.openT=1;this.hyT=null;this.evT=L.ev*rnd(.8,1.25)}}},
 /* ---------- カメラと描画 ---------- */
 camFor(v){const T=UI.top,B=UI.bot,Rh=Math.max(200,G.h-T-B),fov=.6;let hw=3.68,hh=3.15,c=[0,.05,0];if(v=='face'){hw=6.4;hh=6.9;c=[0,2,-1]}if(v=='face'&&this.phase=='smile'){hw=6.1;hh=6.7;c=[0,2.4,-1]}if(v=='title'){hw=6.6;hh=7;c=[0,1.4,-1]}
  const s=Math.max(2*hw/G.w,2*hh/Rh),sl=Rh*s/2-hh;if(v!='face'&&v!='title')c[1]+=clamp(sl*.55,0,1.7);let d=s*G.h/(2*Math.tan(fov/2));let at=c;if(this.focus&&v=='work'){const p=M.pt(this.focus.t.m,this.focus.lp);at=[p[0]*.93,p[1]*.93,p[2]*.5];d*=.42;if(this.fy){const pw=G.h/(2*d*Math.tan(fov/2));at[1]=p[1]-((T+G.h-B)/2-this.fy)/pw}}return{at,d,cy:(B-T)/G.h,fov}},
 setCam(snap){const c=this.camFor(this.view);if(!this.cam||snap)this.cam=c;const k=.09;this.cam.at=V.mix(this.cam.at,c.at,snap?1:k);this.cam.d=lerp(this.cam.d,c.d,snap?1:k);this.cam.cy=c.cy;const a=this.cam,sw=this.phase=='work'||this.phase=='exam'?.25:1,ex=Math.sin(this.t*.35)*sw,q=this.shake*.12;G.cam([a.at[0]+ex+rnd(-q,q),a.at[1]+.8+rnd(-q,q),a.at[2]+a.d],a.at,c.fov,a.cy)},
 shot(){const o=[this.cam,this.view,this.dim,this.ptr,this.open,this.curve,this.focus,this.shake,this.group,this.parts,this.lid];this.view='work';this.dim=0;this.ptr=null;this.open=1;this.curve=.0;this.focus=null;this.shake=0;this.group=M.trs(0,0,0);this.parts=[];this.lid=0;this.cam=null;const T=this.t;this.t=0;this.pose();this.setCam(true);this.draw(true);
  const a=G.scr([-3.6,3.27,0]),b=G.scr([3.6,-3.27,0]),c=document.createElement('canvas');c.width=640;c.height=580;const k=G.dpr;c.getContext('2d').drawImage(G.cv,a[0]*k,a[1]*k,(b[0]-a[0])*k,(b[1]-a[1])*k,0,0,640,580);this.t=T;[this.cam,this.view,this.dim,this.ptr,this.open,this.curve,this.focus,this.shake,this.group,this.parts,this.lid]=o;this.pose();return c.toDataURL('image/jpeg',.85)},
 HX:{},hx(c){return typeof c!='string'?c:this.HX[c]||(this.HX[c]=hex(c.slice(0,7)))},
 lipInit(){const n=64,k=8,x=[];for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=i*(k+1)+j,r=q+k+1;x.push(q,r,r+1,q,r+1,q+1)}const N=(n+1)*(k+1)*3;this.lp=new Float32Array(N);this.ln=new Float32Array(N);this.lip=G.make(this.lp,this.ln,new Float32Array(N),new Uint16Array(x),true)},
 lipUpd(rx,ry,oy,cv){const n=64,k=8;let o=0;for(let i=0;i<=n;i++){const a=i/n*6.28318,c=Math.cos(a),s=Math.sin(a),f=u=>Math.sign(u)*Math.abs(u)**.8,x=rx*f(c),y=ry*f(s)+oy+cv*x*x,z=this.hz(x,y)+.14,r=.29*(1+.18*Math.sin(a)*(s>0?-1:-.6)),nx=c/rx,ny=s/ry,l=Math.hypot(nx,ny);for(let j=0;j<=k;j++){const b=j/k*6.28318,q=Math.cos(b),w=Math.sin(b);this.lp[o]=x+nx/l*r*q;this.lp[o+1]=y+ny/l*r*q;this.lp[o+2]=z+w*r;this.ln[o]=nx/l*q;this.ln[o+1]=ny/l*q;this.ln[o+2]=w;o+=3}}const g=G.g;g.bindBuffer(g.ARRAY_BUFFER,this.lip.b[0]);g.bufferSubData(g.ARRAY_BUFFER,0,this.lp);g.bindBuffer(g.ARRAY_BUFFER,this.lip.b[1]);g.bufferSubData(g.ARRAY_BUFFER,0,this.ln)},
 draw(plainShot){const P=this.P,g=this.group,hx=c=>this.hx(c),t=this.t,add=(m,tr,c,mat=0,p=Z4)=>G.d(m,M.mul(g,tr),hx(c),mat,mat?p:[p[0],p[1],p[2],1],Z4,false);
  this.hyC=this.hyT!=null?lerp(this.hyC??2.8,this.hyT,.4):null;const ry=this.hyC!=null?this.hyC:lerp(1.05,2.8,this.open),rx=lerp(3.2,3.35,this.open),cv=this.curve,oy=-cv*3,h=P.head;
  G.d('head',M.mul(g,M.trs(...h.c,0,0,0,...h.r)),hx(P.skin),3,[P.pat,h.r[0],h.r[1],h.c[1]],[...hx(P.second),0]);
  this.lipUpd(rx,ry,oy,cv);G.d(this.lip,g,hx(P.lip),0,[.75,0,.05,0]);
  G.d('o',M.mul(g,M.trs(0,0,-2.3,0,0,0,3.9,3.9,3.7)),hx('#c93a48'),7,[0,.8,0,0],Z4,false);
  const jo=(1-this.open)*1.2,cj=s=>M.mul(g,M.trs(0,-s*jo+cv*1.5*0,0));G.d(this.gU,cj(1),hx(P.gum),2,[0,1,0,0]);if(this.sm<.5)G.d(this.gL,cj(-1),hx(P.gum),2,[0,1,0,0]);
  const tw=Math.sin(t*2.1)*.1+(this.ev?Math.sin(t*22)*.1:0);G.d('tongue',M.mul(g,M.trs(tw,-1.35+jo+.05*Math.sin(t*1.6),-1.75,.42,tw,0,1.95,.95,2)),hx(P.gum=='#7fd0e0'?'#4aa5d8':'#ea5f74'),2,[0,.6,0,0]);G.d('o',M.mul(g,M.trs(0,1.55-jo*.4,-4.6,.1,0,Math.sin(t*3)*.08,.32,.62,.32)),hx('#d9505f'),2,[0,.8,0,0],Z4,false);
  for(const o of this.teeth)if(o.grow>.06&&(o.s>0||this.sm<.5)){const xr=this.phase=='exam'&&!plainShot?1:0,hl=o.sel*.6+((this.hint&&this.tool=='wire'&&o.ca&&!o.br)?.12+.12*Math.sin(t*8):0);G.d(o.g,o.m,P.tint,1,[xr,o.flash,0,o.gi],[o.i%8,o.i>>3,o.shine,hl]);if(o.br)G.d('box',M.mul(o.m,M.trs(0,.15,.95,0,0,0,.26/o.sc[0]*.6,.26/o.sc[1]*.6,.12/o.sc[2])),hx('#c9d4de'),0,[1,0,.4,0])}
  if(this.align||this.teeth.some(o=>o.br)){for(const s of[1,-1]){const L=this.teeth.filter(o=>o.br&&o.s==s).sort((a,b)=>a.pos[0]-b.pos[0]).map(o=>M.pt(o.m,[0,.15,1.12]));for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];G.d('cyl',M.aim(V.mix(a,b,.5),V.sub(b,a),[.035,V.len(V.sub(b,a))/2,.035]),hx('#e8eef4'),0,[1,this.align?.5:0,.4,0])}}}
  for(const c of this.tartar){const q=M.pt(c.t.m,c.lp),j=c.w>0?rnd(-.03,.03):0;c.w=Math.max(0,c.w-.1);G.d('rock',M.trs(q[0]+j,q[1]+j,q[2]+.06,...c.r,c.s,c.s*.85,c.s*.8),hx('#b98d3e'),0,[.3,this.hint&&this.tool=='scale'?.25+.25*Math.sin(t*8):0,0,0])}
  // 目
  const e2=this.ev?.35:0;for(const[x,y,r,zz]of P.eyes){const z=zz??this.hz(x,y)-r*(P.pat==0&&this.phase=='smile'?.28+.5*this.sm:.28);G.d('o',M.mul(g,M.trs(x,y,z,-.05,x*.05,0,r,r*1.08,r)),hx(P.skin),4,[this.look[0],this.look[1],clamp(this.lid+(P.slit?.14:.13)),clamp(this.happy+e2)],[...hx(P.iris),P.slit],false)}
  if(this.sm>.5)this.joy(add,hx);
  if(P.pat==0){const z=this.hz(0,3.8),k=V.mul(hx(P.skin),.97),n=(x,y,q,...s)=>G.d('o',M.mul(g,M.trs(x,y,z+q,0,0,0,...s)),k,0,[.3,0,.06,0]);n(0,4.05,.3,.6,.52,.55);for(const s of[-1,1]){n(s*.52,3.85,.12,.36,.34,.4);G.d('o',M.mul(g,M.trs(s*.3,3.62,z+.52,.5,0,s*.35,.17,.1,.13)),hx('#7a3326'),0,[.05,0,0,0])}}
  P.extra(add,t);
  // いす・ライト・エプロン
  if(P.song=='clinic'){G.d('box',M.trs(0,2.6,-9.2,0,0,0,7.2,8,1.4),hx('#2f7fe0'),0,[.6,0,.05,0],Z4,false);for(const s of[-1,1])G.d('box',M.trs(s*6.3,.2,-7.6,0,-s*.4,0,1.1,4.6,1.2),hx('#2468c4'),0,[.6,0,.05,0],Z4,false);const L=M.trs(4.9,9.4,1.2,.85,-.35,0),Dl=(m,tr,c,p)=>G.d(m,M.mul(L,tr),hx(c),0,p,Z4,false);Dl('cyl',M.trs(0,0,0,1.57,0,0,1.75,.28,1.75),'#e8eff6',[1,0,.2,0]);Dl('cyl',M.trs(1.8,1.4,-.4,1.57,0,-.8,.25,1.4,.25),'#c4d2e0',[1,0,.2,0]);for(let i=0;i<3;i++){const a=i*2.094+.5;Dl('cyl',M.trs(Math.cos(a)*.82,Math.sin(a)*.82,.24,1.57,0,0,.58,.12,.58),'#fff6cf',[1,1.5,0,0])}}
  G.d('box',M.trs(0,-9.6+this.sm*1.1,-3.4,.1,0,0,6.8,4.2,2.6),hx('#62c8e6'),0,[.2,0,0,0],Z4,false);G.d('tor',M.trs(0,-5.2+this.sm*1.1,-3.6,1.35,0,0,3.6,2.8,2),hx('#dfe8ee'),0,[1,0,.2,0],Z4,false);
  if(this.stuck&&this.stuck.k!='baby'){const s=this.stuck;this.item(s.k,M.mul(g,M.trs(...V.add(s.p,s.off),0,0,s.off[0]*.25+(s.grab?Math.sin(t*40)*.04:0))))}
  for(const o of this.germs)this.germ(o.p,o.s*(1+.06*Math.sin(o.a*9)),o.col,o.a,o.wet>0,o.to?o.h:0);
  for(const c of this.chunks){const m=M.trs(...c.p,...c.r,c.s);if(c.m=='germ')this.germ(c.p,c.s,c.c,t*3,true,0,c.r[2]);else if(c.m=='rock')G.d('rock',m,hx(c.c),0,[.3,0,0,0]);else this.item(c.m,m)}
  for(const p of this.parts)G.s(p.p,p.s*(p.k==3?1.6-p.l:1),p.c,Math.min(1,p.l*2.5),p.k,p.add);
  if(this.fever>0&&!plainShot)for(let i=0;i<10;i++){const a=t*1.5+i*.628;G.s([Math.cos(a)*3.7,Math.sin(a)*3.5,1.3],.5+.2*Math.sin(t*9+i),[1,.8,.3],.8,1)}
  if(this.extraDraw)this.extraDraw(plainShot);
  let spot=[0,0,0,-1];const q=this.ptr;
  if(!plainShot){if(this.phase=='exam'){const p=q?q.h.p:[Math.sin(t*1.3)*1.8,Math.cos(t*.9)*1.5,1];spot=[p[0],p[1],p[2],1.15];G.s([p[0],p[1],1.6],1.4,[.6,.95,1],.75,5,1);for(const o of this.targets){const w=o.g();if(!o.ok){const n=clamp((this.pt-1)/4)*.6+.35;G.s([w[0],w[1],w[2]+.7],.95+.2*Math.sin(t*7),[1,.35,.12],n,0,1);G.s([w[0],w[1],w[2]+.8],.5+((t*1.1)%1)*.6,[1,.75,.2],n*(1-(t*1.1)%1),5,1);continue}G.s([w[0],w[1],w[2]+.8],.75-.25*(o.k||0)+.05*Math.sin(t*6),o.ok?[1,.35,.6]:[1,1,1],.9,5,0)}}
   if(this.phase=='work'){if(q&&!(this.rest>0))this.drawTool(this.fever>0&&this.tool!='pull'?this.tool:this.tool,q.h.p);if(this.hint&&this.hint.p){const w=this.hint.p,k=(t*1.4)%1;G.s([w[0],w[1],w[2]+.7],.45+k*.5,[1,.95,.3],1-k,5,0)}
    if(this.fin&&!this.focus)for(const w of this.left())G.s([w[0],w[1],w[2]+.6],.8+.15*Math.sin(t*8),[1,.85,.2],.6,0,1);const f=this.focus;if(f&&f.st=='hole'){const w=M.pt(f.t.m,f.lp);w[2]+=.45;G.s(w,.62,[1,1,1],.95,5,0);G.s([w[0],w[1],w[2]+.02],.62*Math.max(.08,f.lv),Math.abs(f.lv-1)<.1?[.3,1,.5]:f.lv>1.1?[1,.3,.3]:[.3,.8,1],.95,5,0)}}}
  const a=hx(P.bg[0]).map(v=>v**.4545),b=hx(P.bg[1]).map(v=>v**.4545);G.render({L:V.norm([.35,.75,.9]),lc:[0,1.5,-1],lr:7.5,bg:[a,b],dim:this.dim,spot,hole:[rx,ry,cv,oy]})},
 germ(p,s,c,a,wet,hop,rz=0){const hx=c=>this.hx(c),sq=wet?1.15:1,m=M.trs(...p,0,Math.sin(a*2)*.3,rz+Math.sin(a*5)*.12,s*sq,s/sq,s*sq),d=(ms,tr,col,mat=0,P=Z4,Q=Z4)=>G.d(ms,M.mul(m,tr),hx(col),mat,P,Q);d('o',M.trs(0,0,0),c,0,[.8,.12,.1,0]);for(const x of[-1,1]){d('o',M.trs(x*.4,.25,.72,0,0,0,.36,.4,.36),c,4,[.1*x*-1,-.05,wet?.1:.28,wet?.35:.02],[.1,.02,.02,0]);d('cone',M.aim([x*.5,.85,0],[x*.5,1,0],[.2,.42,.2]),'#ffe45c',0,[.8,.1,0,0]);d('o',M.trs(x*.55,-.85-.1*Math.sin(a*12+x),.15,0,0,0,.28,.22,.36),c,0,[.5,0,0,0]);d('o',M.trs(x*1.05,.0+.3*Math.sin(a*10+x)+(wet?.5:0),.1,0,0,0,.24),c,0,[.5,0,0,0])}d('o',M.trs(0,-.28,.86,0,0,0,.3,wet?.24:.1,.14),'#3a0818',0,[.3,0,0,0])},
 // なおったあとの えがお：にっこり目（∩）・ほっぺ・ばんざいの手
 joy(add,hx){const P=this.P,t=this.t,k='#3a1c18',G5=[.3,0,0,0];
  for(const[x,y,r,zz]of P.eyes){const hu=P.pat==0,z=(zz??this.hz(x,y)-r*(hu?.28+.5*this.sm:.28)),L=[];for(let i=0;i<=8;i++){const u=i/4-1,a=u*.72*r,b=(.42-.62*u*u)*r;L.push([x+a,y+b,z+Math.sqrt(Math.max(.05,r*r*1.06-a*a-b*b))])}
   for(let i=0;i<9;i++){const w=.15*r;add('o',M.trs(...L[i],0,0,0,w,w,w*.7),k,0,G5);if(i<8)add('cyl',M.aim(V.mix(L[i],L[i+1],.5),V.sub(L[i+1],L[i]),[w,V.len(V.sub(L[i+1],L[i]))/2,w*.7]),k,0,G5)}}
  if(P.pat==0)for(const s of[-1,1]){const x=s*3.75,y=2.75;add('o',M.trs(x,y,this.hz(x,y)-.02,0,s*.5,0,.85,.55,.14),V.mix(hx(P.skin),hx('#ff6f7d'),.55),0,[.1,0,0,0])}
  if(P.song=='clinic')for(const s of[-1,1]){const h=.35*Math.sin(t*8.4+s),c=hx(P.skin),m=M.trs(s*5.55,-2.7+h,-2.6,0,0,-s*(.25+.12*Math.sin(t*8.4))),d=(ms,tr,c)=>G.d(ms,M.mul(m,tr),c,0,[.2,0,0,0],Z4,false);
   d('cyl',M.trs(0,-2.1,0,0,0,0,.95,1.5,.95),hx(P.bg[1]));d('tor',M.trs(0,-.72,0,1.57,0,0,.82,.82,.9),hx('#ffffff'));d('o',M.trs(0,0,0,0,0,0,.95,.95,.6),c);for(let i=0;i<4;i++)d('o',M.trs((i-1.5)*.46,.95-Math.abs(i-1.5)*.12,0,0,0,-(i-1.5)*.16,.25,.62,.27),c);d('o',M.trs(-s*.95,.15,.05,0,0,s*.95,.25,.55,.27),c)}},
 // 青い手ぶくろの手
 glove(p,u){const c=this.hx('#4aa6ea'),P=[.35,0,.03,0],r=V.norm(V.cross(u,[0,0,1])),n=V.cross(r,u),K=.78,at=(a,b,q)=>V.add(p,V.mul(V.add(V.mul(u,a),V.add(V.mul(r,b),V.mul(n,q))),K)),d=(m,s)=>G.d('o',m,c,0,P,Z4,true);d(M.aim(at(.95,-.35,.1),u,[.5,.68,.37]));d(M.aim(at(2.1,-.45,.1),u,[.4,.8,.34]));for(let i=0;i<4;i++)d(M.aim(at(.25+i*.36,.12,.3),V.norm(V.add(r,V.mul(u,-.25))),[.15,.4,.15]));d(M.aim(at(.1,-.2,-.05),V.norm(V.add(V.mul(u,-1),V.mul(r,.35))),[.16,.5,.16]))},
 item(k,m){const hx=c=>this.hx(c),d=(ms,tr,c,p=[.4,0,0,0])=>G.d(ms,M.mul(m,tr),hx(c),0,p);
  if(k=='baby'){d('uc',M.trs(0,0,0,0,0,3.14,.42,.62,.34),'#ffffff',[1,.1,.1,0]);d('cone',M.trs(0,.8,0,0,0,0,.24,.4,.2),'#ffe9c9')}
  if(k=='bone'){d('cyl',M.trs(0,0,0,0,0,1.25,.3,1.7,.3),'#f7ecd2');for(const s of[-1,1])for(const q of[-1,1])d('o',M.trs(s*-1.65+q*.1,s*.55+q*.28,0,0,0,0,.44),'#f7ecd2')}
  if(k=='fish'){d('o',M.trs(0,0,0,0,0,.35,1.45,.72,.42),'#3f9be0',[.9,0,.15,0]);d('o',M.trs(.25,-.2,.12,0,0,.35,1.05,.45,.38),'#e8f4ff',[.9,0,.1,0]);d('cone',M.aim([-1.55,-.55,0],[-1,-.2,0],[.55,.55,.14]),'#2b78c0');d('o',M.trs(.85,.42,.34,0,0,0,.2),'#ffffff',[1,0,0,0]);d('o',M.trs(.9,.42,.5,0,0,0,.1),'#101010',[1,0,0,0]);d('cone',M.aim([0,.75,0],[-.4,1,0],[.4,.4,.1]),'#2b78c0')}
  if(k=='log'){d('cyl',M.trs(0,0,0,0,0,1.35,.42,1.9,.42),'#7a4a24',[.1,0,0,0]);d('cyl',M.trs(.7,.7,0,0,0,-.3,.15,.6,.15),'#7a4a24',[.1,0,0,0]);for(const[x,y,r]of[[1,1.35,.6],[1.5,1,.45],[.55,1.5,.42]])d('rock',M.trs(x,y,0,0,0,0,r),'#4f9e35',[.1,0,0,0]);d('cyl',M.trs(-1.88,-.43,0,0,0,1.35,.36,.06,.36),'#e2b878',[.1,0,0,0])}
  if(k=='sword'){d('box',M.trs(0,-.2,0,0,0,.25,.24,1.7,.07),'#d8e6f2',[1,0,.5,0]);d('box',M.trs(-.4,1.35,0,0,0,.25,.75,.13,.16),'#f0b52a',[1,0,.2,0]);d('cyl',M.trs(-.55,1.95,0,0,0,.25,.14,.5,.14),'#8a3030');d('o',M.trs(-.7,2.5,0,0,0,0,.24),'#e83a5a',[1,.2,.2,0])}
  if(k=='sat'){d('box',M.trs(0,0,0,.2,.4,0,.55,.7,.5),'#e8e2c8',[.9,0,.2,0]);for(const s of[-1,1])d('box',M.trs(s*1.35,0,0,.2,.2,0,.75,.42,.05),'#2b62c9',[1,.1,.25,0]);d('cone',M.trs(0,1,0,0,0,0,.4,.3,.4),'#c9d4de',[1,0,.3,0]);d('o',M.trs(0,1.45,0,0,0,0,.12),'#ff4a4a',[1,.8,0,0])}},
 gift(k,m,gold){const hx=c=>this.hx(c),d=(ms,tr,c,p=[.6,.05,.1,0])=>G.d(ms,M.mul(m,tr),hx(gold?'#ffc22a':c),0,gold?[1,.22,.35,0]:p),T=M.trs,R=(n,f)=>{for(let i=0;i<n;i++)f(i/n*6.2832,i)};
  if(k=='ball'){d('o',T(0,0,0,0,0,0,1.5),'#ffffff');for(const v of[[0,0,1],[.9,.3,.3],[-.9,.3,.3],[.55,-.8,.35],[-.55,-.8,.35],[0,.95,.35]]){const n=V.norm(v);d('cyl',M.aim(V.mul(n,1.46),n,[.42,.05,.42]),'#23303a')}}
  if(k=='ribbon'){for(const s of[-1,1]){d('o',T(s*.95,.2,0,0,0,s*.35,.95,.65,.3),'#ff5f8f');d('cone',T(s*.5,-.95,0,0,0,s*.35,.35,.8,.14),'#ff5f8f')}d('o',T(0,.1,.2,0,0,0,.4),'#ffd23e')}
  if(k=='rice'){d('cyl',T(0,0,0,1.4,0,0,1.5,.2,1.5),'#c98a3a');d('box',T(0,-.5,.2,-.17,0,0,.7,.95,.12),'#1f3a2c');for(const[x,y]of[[.8,.6],[-.7,.7],[0,1],[1,-.2],[-1.05,0]])d('o',T(x,y,.33,0,0,0,.09),'#fff0c8')}
  if(k=='cap'){d('o',T(0,.1,-.1,0,0,0,1.35,1.1,1.3),'#e4473f');d('o',T(0,-.45,1,.25,0,0,1.2,.13,1),'#c23830');d('o',T(0,1.2,-.1,0,0,0,.2),'#ffffff')}
  if(k=='flower'){R(6,a=>d('o',T(Math.cos(a)*.85,Math.sin(a)*.85+.5,0,0,0,a,.62,.42,.22),'#b57af0'));d('o',T(0,.5,.15,0,0,0,.45,.45,.3),'#ffd23e');d('cyl',T(0,-1,-.1,0,0,0,.09,1,.09),'#3f9e4a');d('o',T(.45,-1,0,0,0,.6,.5,.2,.1),'#3f9e4a')}
  if(k=='crystal')for(const[x,y,h,r]of[[0,.2,1.6,0],[.75,-.4,1,-.35],[-.75,-.35,1.1,.35],[.3,-.8,.7,-.1]])d('cone',T(x,y,0,0,.4,r,.42,h,.42),'#7fe4ff',[1,.25,.5,0]);
  if(k=='amber'){d('rock',T(0,0,0,0,.5,0,1.6,1.4,1.2),'#ffa51e',[1,.35,.35,0]);d('o',T(.1,.1,1.05,0,0,.5,.3,.14,.1),'#5a2a08')}
  if(k=='crown'){d('cyl',T(0,-.5,0,.15,0,0,1.25,.4,1.25),'#ffc62e',[1,.15,.3,0]);R(7,a=>{d('cone',T(Math.cos(a)*1.1,.4,Math.sin(a)*1.1,0,0,0,.3,.62,.3),'#ffc62e',[1,.15,.3,0]);d('o',T(Math.cos(a)*1.1,1.1,Math.sin(a)*1.1,0,0,0,.17),'#ff4f7e')})}
  if(['fish','bone','sword'].includes(k)){if(!gold)this.item(k,M.mul(m,T(0,k=='sword'?-.3:0,0,0,0,0,k=='sword'?.72:.95)));else{const o=G.list.length;this.item(k,M.mul(m,T(0,k=='sword'?-.3:0,0,0,0,0,k=='sword'?.72:.95)));for(let i=o;i<G.list.length;i++){G.list[i][2]=hx('#ffc22a');G.list[i][4]=[1,.22,.35,0]}}}
  if(k=='egg'){d('o',T(0,0,0,0,0,.12,1.15,1.5,1.15),'#f2e2b8');for(const[x,y,r]of[[.4,.6,.28],[-.5,.1,.34],[.35,-.5,.3],[-.2,1,.2],[-.3,-.9,.22]])d('o',T(x,y,Math.sqrt(Math.max(.1,1.2-x*x-y*y*.5))-.12,0,0,0,r,r,.16),'#6cae4a')}
  if(k=='ufo'){d('o',T(0,-.2,0,.25,0,0,1.75,.42,1.75),'#a9b8c8',[1,0,.5,0]);d('o',T(0,.15,0,0,0,0,.85,.85,.85),'#7ff0d8',[1,.2,.4,0]);R(8,a=>d('o',T(Math.cos(a)*1.4,-.25+Math.sin(a)*.32,Math.sin(a)*1.4,0,0,0,.17),'#ffe14a',[1,.8,0,0]))}
  if(k=='candy'){d('o',T(0,0,0,0,0,0,.8),'#ff5f8f',[1,.1,.15,0]);for(const s of[-1,1])d('cone',M.mul(T(s*1.15,0,0),T(0,0,0,0,0,s*1.57,.62,.5,.24)),'#ffd23e');d('tor',T(0,0,0,0,1.2,0,.79,.79,1.2),'#ffffff')}
  if(k=='badge'){d('cyl',T(0,0,-.2,1.57,0,0,1.6,.16,1.6),'#ffd23e');if(!gold)this.germ([m[12],m[13]-.05,m[14]+.55],.92,'#8e4fd6',1,false,0);else d('o',T(0,0,.3,0,0,0,.8),'#ffffff')}},
 drawTool(k,p,ic){const t=this.t,hx=c=>this.hx(c),gold=this.fever>0,u=ic?V.norm([.62,.62,.8]):HAND,f=s=>V.add(p,V.mul(u,s)),d=(ms,m,c,P=[.8,0,.08,0])=>G.d(ms,m,gold?hx('#ffc62e'):hx(c),0,gold?[1,.25,.3,0]:P),seg=(a,b,r,c,P,ms='cyl')=>d(ms,M.aim(f((a+b)/2),u,[r,(b-a)/2,r]),c,P);
  if(k!='brush'&&!ic&&!this.focus)this.glove(f(3),u);const BD=ic?V.norm([.8,.42,.18]):BDIR;if(k=='brush'){if(!ic)this.glove(V.add([p[0],p[1],p[2]+.42],V.mul(BD,2.7)),BD);const w=Math.sin(t*38)*.07*clamp((this.ptr.sp||0)/4),q=[p[0]+w,p[1],p[2]+.42],b=BD,at=s=>V.add(q,V.mul(b,s));d('box',M.aim(at(.1),b,[.21,.62,.1]),'#19b5c9');for(let i=-2;i<=2;i++)for(const y of[-1,1]){const c=V.add(at(.05+i*.2),[-.4*y*.2,.8*y*.12,-.2]);d('cyl',M.aim(c,[w*2,0,1],[.085,.17,.085]),i%2?'#ffffff':'#ff7f9a',[.2,.1,0,0])}d('cyl',M.aim(at(2.3),b,[.13,1.7,.13]),'#19b5c9');d('cyl',M.aim(at(2.7),b,[.17,.7,.17]),'#ffd23e')}
  if(k=='water'){d('cone',M.aim(f(1.75),V.mul(u,-1),[.17,.4,.17]),'#dfe8ee',[1,0,.4,0]);seg(2,4.4,.24,'#3f9be0');seg(2.4,2.7,.29,'#ffffff')}
  if(k=='scale'){const j=.04*Math.sin(t*60)*clamp((this.ptr.sp||0)/4);d('cone',M.aim([p[0]+j+.12,p[1]+.12,p[2]+.2],[-.4,-.5,-.6],[.1,.24,.1]),'#e8eef4',[1,0,.5,0]);seg(.3,1.4,.065,'#cfd9e2',[1,0,.5,0]);seg(1.4,4,.19,'#ffb020');seg(1.7,2,.22,'#ffffff')}
  if(k=='drill'){d('pin',M.aim(f(.28),V.mul(u,-1),[.11,.3,.11],t*40),'#ffd23e',[1,.1,.3,0]);seg(.55,1.1,.13,'#cfd9e2',[1,0,.5,0]);seg(1.1,3.8,.27,'#ff6b8a');seg(1.3,1.55,.31,'#ffffff')}
  if(k=='fill'){d('pin',M.aim(f(.4),V.mul(u,-1),[.1,.4,.1]),'#dfe8ee',[1,0,.3,0]);seg(.8,2.6,.27,'#bfefff',[1,.1,.2,0]);seg(1,2,.21,'#ffffff');seg(2.6,3.4,.09,'#8a98a6');seg(3.35,3.5,.32,'#8a98a6')}
  if(k=='pull'){const g=this.stuck&&this.stuck.grab?.07:.2;for(const s of[-1,1]){const a=V.add(p,[s*g,0,.35]),b=f(3.2);b[0]+=s*.12;d('cyl',M.aim(V.mix(a,b,.5),V.sub(b,a),[.07,V.len(V.sub(b,a))/2,.07]),'#cfd9e2',[1,0,.5,0])}seg(2.6,3.6,.2,'#7a5fd0')}
  if(k=='wire'){d('o',M.trs(p[0],p[1],p[2]+.25,0,0,0,.14),'#ffffff',[1,.5,.3,0]);seg(.3,1.1,.07,'#cfd9e2',[1,0,.5,0]);seg(1.1,3.4,.18,'#6bcf6b')}}
};
function segD(w,a,b){const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?clamp(((w[0]-a[0])*x+(w[1]-a[1])*y)/l):0;return Math.hypot(w[0]-a[0]-x*t,w[1]-a[1]-y*t)}
const kinds7=P=>P.up.length>6;
let HAND=V.norm([.62,.62,.8]),BDIR=V.norm([.8,.42,.18]);
