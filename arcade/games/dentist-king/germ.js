// WORLD 4：むし歯きん側の体験。さとうを集め、はブラシから逃げる
const GE={
 T:45,GOAL:[[7,16,28],[14,30,52],[18,42,75]],
 start(si,lv){const s=STAGES[si];this.stage=si;this.k=s.gm;this.lv=lv;C.start(si,lv,{plaque:-1,germ:0});C.phase='germ';C.view='work';C.openT=1;Object.assign(this,{t:0,p:[0,-1.5,.8],to:null,ptr:null,size:3,n:0,food:[],spawn:.6,br:null,brT:5,inv:0,wet:0,score:0,combo:0,comboT:0,best:0,hits:0,dodge:0,fin:0,gone:0,done:false,a:0,dash:0});C.extraDraw=q=>this.extra(q);S.tune='wild'},
 end(){},
 down(x,y){this.ptr={x,y:y-C.off}},move(x,y){if(this.ptr){this.ptr.x=x;this.ptr.y=y-C.off}},up(){this.ptr=null;S.quiet()},
 get r(){return .34+.026*Math.min(this.size,16)},
 rowY(s){return s*1.6},
 paint(p,r){for(const t of C.near(p,r)){const sf=surf(t.g),l=M.pt(t.im,p),m=t.mask;let ch=false;for(let i=0;i<TS*TS;i++)if(t.reach[i]){const D=Math.hypot((sf.p[i*3]-l[0])*t.sc[0],(sf.p[i*3+1]-l[1])*t.sc[1],(sf.p[i*3+2]-l[2])*t.sc[2]);if(D<r){const v=225*(1-smooth(.3,1,D/r));if(v>m[i*4]){m[i*4]=Math.min(v,m[i*4]+22);ch=true}}}if(ch){t.dirty=true;t.clean=false;t.shine=0}}},
 tick(dt){C.tick(dt);this.t+=dt;this.a+=dt;this.inv-=dt;this.wet-=dt;if((this.comboT-=dt)<0)this.combo=0;const sp=LV[this.lv].spd*(this.k==2?1.2:1);
  if(this.fin){this.finale(dt);return}
  if(this.ptr){const h=C.pick(this.ptr.x,this.ptr.y).p,d=V.sub([clamp(h[0],-3,3),clamp(h[1],-2.4,2.4),h[2]+.35],this.p),l=Math.hypot(d[0],d[1]),v=Math.min(l,(8.6-this.size*.16)*dt);if(l>.01){this.p[0]+=d[0]/l*v;this.p[1]+=d[1]/l*v}this.p[2]+=d[2]*Math.min(1,dt*9)}
  if(this.t*9%1<dt*9)this.paint(V.sub(this.p,[0,0,.35]),this.r*1.25);
  // おやつ
  if((this.spawn-=dt)<0){this.spawn=rnd(.75,1.25)/sp;const big=Math.random()<.16,t=pick(C.cand),e=C.gp(t,C.spotOn(t,0,.8));this.food.push({e,p:[rnd(-3,3),6,4],a:0,l:5.5/Math.sqrt(sp),big,c:pick(['#ff5f8f','#4fc3ff','#ffd23e','#7be06a'])})}
  for(const f of this.food){f.a+=dt;f.l-=dt;const k=clamp(f.a/.7);f.q=V.mix(f.p,f.e,k);f.q[1]+=Math.sin(k*3.14)*1;if(k>=1&&f.q&&Math.hypot(f.q[0]-this.p[0],f.q[1]-this.p[1])<this.r+.34){f.l=0;const g=f.big?3:1;this.n+=g;this.size=Math.min(16,this.size+g);this.combo++;this.comboT=2.4;this.best=Math.max(this.best,this.combo);const v=100*g*Math.min(5,1+(this.combo>>2));this.score+=v;UI.pop((f.big?'ケーキだ！':'パクッ')+' +'+v,f.q,f.big?'big':'');S.pop(this.combo%8);C.burst(f.q,8,[1,.7,.85],1,.4,3)}}this.food=this.food.filter(f=>f.l>0);
  // はブラシ
  const b=this.br;if(!b){if((this.brT-=dt)<0&&this.t<this.T-3){const s=Math.random()<.65?Math.sign(this.p[1])||1:pick([1,-1]);this.sweepAt(s,0)}}
  else{b.t+=dt;if(b.t<b.w){}else{if(!b.go){b.go=1;UI.warn(null);S.fever()}const k=(b.t-b.w)/(.95/Math.sqrt(sp));b.x=b.d*lerp(-4.6,4.6,k);const a=clamp(Math.abs(b.x)/2.9),pt=C.path(b.s,b.x),y=pt[1]-b.s*.45;b.y=y;if(k<1){S.loop('brush',.35,.9+.3*Math.sin(b.t*40));const q=[b.x,y,pt[2]+.3];C.scrub(q,1.15,2600*dt,1500*dt);if(this.inv<=0&&Math.abs(this.p[0]-b.x)<.75+this.r*.4&&Math.abs(this.p[1]-y)<1.0){this.inv=1.6;this.wet=1;this.hits++;const lost=Math.min(this.size-1,4);this.size-=lost;this.combo=0;C.shake=1;S.boom();S.squeak();UI.pop('ゴシゴシ！',this.p,'big bad');C.burst(this.p,22,[.9,.98,1],2,.5,6)}}
    else{S.loop('brush',0);if(b.hit==this.hits){this.dodge++;this.score+=200;UI.pop('にげきった！ +200',this.p,'big')}this.br=null;this.brT=rnd(4.2,6)/sp;if(this.lv==2&&!b.n&&Math.random()<.5)this.sweepAt(-b.s,1)}}}
  if(this.t>=this.T){this.fin=.01;this.up();this.br=null;UI.warn(null);UI.banner('はみがき タイム！','ぜんぶの{歯|は}を みがくよ','aqua');S.fever();for(const t of C.teeth)t.clean=false}
  UI.ghud(this)},
 sweepAt(s,n){this.br={s,t:0,w:LV[this.lv].warn*(n?.5:.72),d:pick([1,-1]),n,hit:this.hits,x:-9};S.warn();UI.warn((s>0?'うえ':'した')+'の{歯|は}を みがくよ！ にげろ！')},
 finale(dt){this.fin+=dt;const f=this.fin;if(f>1&&f<3.6){const k=(f-1)/2.6,s=k<.5?1:-1,x=lerp(-4,4,(k*2)%1)*s,a=clamp(Math.abs(x)/2.9),pt=C.path(s,x),y=pt[1]-s*.45;this.br={go:1,s,x,y,t:9,w:0};C.scrub([x,y,pt[2]+.3],1.5,5200*dt,1500*dt);S.loop('brush',.35,1.2);if(Math.random()<.7)C.burst([x,y,1],2,[.9,.98,1],2,.6,3)}
  if(f>3.2&&!this.gone){this.gone=1;S.splash();S.boom();C.shake=1;UI.shout('まけた〜！');C.chunks.push({p:this.p.slice(),v:[2,9,10],r:[0,0,0],w:[8,5,11],s:this.r,l:2.4,b:9,c:'#8e4fd6',m:'germ'});C.burst(this.p,40,[.5,.85,1],4,.2,8)}
  if(f>3.6&&this.br){this.br=null;S.quiet();for(const t of C.teeth){t.fade=true;t.clean=true;t.flash=.01}C.phase='smile';C.pt=-9;C.view='face';C.openT=.05;C.curveT=.085;S.win();UI.thanks('はみがきすると きもちいい！')}
  if(f>6.6&&!this.done){this.done=true;UI.germEnd(this)}},
 extra(){const t=C.t,hx=c=>C.hx(c);
  if(!this.gone){if(!(this.inv>0&&Math.sin(t*45)>.4))C.germ(this.p,this.r*(1+.05*Math.sin(this.a*9)),'#8e4fd6',this.a*1.4,this.wet>0||this.fin>0,0);G.s([this.p[0],this.p[1],this.p[2]-.2],this.r*2.3,[1,.9,.3],.5,0,1);if(this.ptr==null&&this.t<3){const k=(t*1.4)%1;G.s([this.p[0],this.p[1],this.p[2]+.5],.6+k*.7,[1,1,1],1-k,5,0)}}
  for(const f of this.food)if(f.q){if(f.l<1.2&&Math.sin(t*30)>.3)continue;const m=M.trs(f.q[0],f.q[1],f.q[2]+.15,.3,f.a*2,.3,f.big?.42:.3);if(f.big){G.d('cyl',M.mul(m,M.trs(0,-.3,0,0,0,0,1,.55,1)),hx('#ffe3b0'),0,[.3,.05,0,0]);G.d('cyl',M.mul(m,M.trs(0,.35,0,0,0,0,1.06,.18,1.06)),hx('#ffffff'),0,[.6,.1,0,0]);G.d('o',M.mul(m,M.trs(0,.85,0,0,0,0,.4,.45,.4)),hx('#ff3b4e'),0,[1,.1,.1,0])}else{G.d('o',M.mul(m,M.trs(0,0,0,0,0,0,.8)),hx(f.c),0,[1,.15,.15,0]);for(const s of[-1,1])G.d('cone',M.mul(m,M.trs(s*1.05,0,0,0,0,s*1.57,.5,.42,.2)),hx('#ffffff'),0,[.6,.1,0,0])}G.s([f.q[0],f.q[1],f.q[2]],.7,[1,.6,.8],.35)}
  const b=this.br;if(b){if(!b.go){const k=.5+.5*Math.sin(t*18);for(let i=-4;i<=4;i++){const x=i*.68,a=clamp(Math.abs(x)/2.9);G.s([x,C.path(b.s,x)[1]-b.s*.4,1.6-a],.85,[1,.2,.2],.25+.4*k,0,1)}}else{const w=Math.sin(t*50)*.12,u=V.norm([.5*(b.x>0?1:-1),b.s*.62,.5]),p=[b.x+w,b.y,1.75-Math.abs(b.x)*.2];G.d('box',M.aim(p,[0,1,0],[.6,1.05,.2]),hx('#19b5c9'),0,[.8,0,.1,0]);for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)G.d('cyl',M.aim([p[0]+i*.36+w,p[1]+j*.4,p[2]-.42],[w,0,1],[.15,.32,.15]),hx((i+j)%2?'#ffffff':'#ff7f9a'),0,[.2,.1,0,0]);G.d('cyl',M.aim(V.add(p,V.mul(u,3.4)),u,[.3,2.7,.3]),hx('#ffd23e'),0,[.8,0,.1,0])}}},
 draw(){C.draw()}
};
