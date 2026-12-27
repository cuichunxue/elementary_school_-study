// WORLD 2：歯のなかを飛ぶミクロの冒険
const MI={
 LEN:[50,54,34],
 start(si,lv){const s=STAGES[si];this.stage=si;this.k=s.m;this.L=LV[lv];this.lv=lv;Object.assign(this,{t:0,z:0,x:0,y:-1,tx:0,ty:-1,vx:0,hp:100,score:0,combo:0,comboT:0,best:0,fev:0,fever:0,en:[],sh:[],parts:[],spawn:1.5,shootT:0,inv:0,boss:null,phase:'fly',shake:0,ptr:null,kills:0,min:0,ending:0,done:false,wave:0,bossIn:false});S.tune='micro'},
 end(){},
 down(x,y){this.ptr={x,y}},move(x,y){const q=this.ptr;if(!q)return;const k=9.5/Math.min(G.w,G.h*.62);this.tx=clamp(this.tx+(x-q.x)*k*1.25,-3,3);this.ty=clamp(this.ty-(y-q.y)*k*1.25,-3.1,3.1);q.x=x;q.y=y},up(){this.ptr=null},
 add(o){this.en.push(Object.assign({x:0,y:0,z:-75,hp:1,r:.75,a:rnd(9),s:.7,vx:0,vy:0,v:15*this.L.spd},o))},
 waves(){const r=Math.random,n=this.wave++,q=rnd(6.28),R=rnd(1.2,2.6),x=Math.cos(q)*R,y=Math.sin(q)*R,H=1+this.lv*.5,k=n%7;
  if(k==0||k==3)for(let i=0;i<4;i++)this.add({ty:'germ',x:x*(1-i*.45),y:y*(1-i*.45),z:-70-i*5,hp:H,mv:'sin',col:pick(['#8e4fd6','#4aa83a','#d9468f'])});
  if(k==1)for(let i=0;i<6;i++)this.add({ty:'min',x:Math.cos(q+i*.5)*2.1,y:Math.sin(q+i*.5)*2.1,z:-66-i*3.4,r:1.1});
  if(k==2||k==5){this.add({ty:'sugar',x,y,z:-72,hp:3+this.lv,s:.8,r:.95,v:11*this.L.spd});for(let i=0;i<3;i++)this.add({ty:'germ',x:-x+i-1,y:-y,z:-84-i*4,hp:H,mv:'sugar',v:17*this.L.spd,col:'#8e4fd6'})}
  if(k==4){const g=rnd(-2,2),v=r()<.5;for(let i=-3;i<=3;i++){if(Math.abs(i*1.05-g)<1.25)continue;this.add({ty:'acid',x:v?i*1.05:0,y:v?0:i*1.05,z:-74,hp:99,s:.62,r:.72,v:13*this.L.spd})}for(let i=0;i<3;i++)this.add({ty:'min',x:v?g:0,y:v?0:g,z:-72-i*3,r:1.1,v:13*this.L.spd})}
  if(k==6)for(let i=0;i<8;i++)this.add({ty:'germ',x:Math.cos(i*.785)*2.3,y:Math.sin(i*.785)*2.3,z:-76,hp:H,mv:'spin',ph:i*.785,col:'#3b7fd8'})},
 hit(n,p){if(this.inv>0||this.ending)return;this.hp=Math.max(0,this.hp-n*this.L.dmg);this.inv=1.1;this.combo=0;this.shake=.7;S.boom();this.burst(p,16,[.7,1,.2],4,.2);if(this.hp<=0){this.hp=35;UI.banner('ミネラル チャージ！','だ{液|えき}の ちからで もういちど！','aqua');this.inv=3;this.score=Math.max(0,this.score-500);for(const e of this.en)if(e.ty!='min')e.dead=true}},
 gain(n,p,txt,c){this.combo++;this.comboT=2.2;this.best=Math.max(this.best,this.combo);const m=Math.min(5,1+Math.floor(this.combo/8)),v=n*m;this.score+=v;if(this.fever<=0&&(this.fev+=.03)>=1){this.fev=0;this.fever=8;S.fever();UI.banner('フッ{素|そ} パワー！','あわが いっぱい とびだす！','gold')}UI.pop((txt||'')+' +'+v,p,c)},
 burst(p,n,c,k=1,s=.3){for(let i=0;i<n;i++)this.parts.push({p:p.slice(),v:[rnd(-6,6),rnd(-6,6),rnd(-3,8)],l:rnd(.3,.8),s:rnd(s*.5,s*1.3),c,k,add:k<2?1:0});if(this.parts.length>300)this.parts.splice(0,this.parts.length-300)},
 tick(dt){this.t+=dt;const T=this.LEN[this.k],sp=this.boss&&!this.ending?9:16;this.z+=dt*sp*(this.ending?2.2:1);this.inv-=dt;this.shake=Math.max(0,this.shake-dt*1.5);if((this.comboT-=dt)<0)this.combo=0;if(this.fever>0)this.fever-=dt;
  const px=this.x;this.x=lerp(this.x,this.tx,Math.min(1,dt*13));this.y=lerp(this.y,this.ty,Math.min(1,dt*13));this.vx=lerp(this.vx,(this.x-px)/dt,.15);
  if(!this.ending){
   if((this.shootT-=dt)<0){this.shootT=this.fever>0?.09:.15;S.shoot();const f=this.fever>0?[-1,0,1]:[0];for(const i of f)this.sh.push({x:this.x+i*.45,y:this.y,z:-1.5,vx:i*3.2,vy:0,l:1.3})}
   if(this.t<T){if((this.spawn-=dt)<0){this.waves();this.spawn=2.5/this.L.spd}}
   else if(this.k==2){if(!this.bossIn){this.bossIn=true;this.boss={hp:1,m:95+this.lv*45,x:0,y:0,z:-60,a:0,at:2.5,hit:0,n:0};S.roar();UI.banner('むし{歯|ば}キング とうじょう！','あわで やっつけろ！','red')}}
   else if(!this.en.some(e=>e.ty!='min'))this.finish()}
  else if((this.ending+=dt)>2.6&&!this.done){this.done=true;UI.microEnd(this)}
  // あわ
  for(const s of this.sh){s.z-=46*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;let b=null,bd=2.1;for(const e of this.en)if(e.ty!='min'&&e.ty!='acid'&&e.z<s.z&&e.z>s.z-14){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;b=e}}if(b){s.x+=(b.x-s.x)*dt*7;s.y+=(b.y-s.y)*dt*7}
   for(const e of this.en){if(e.dead||e.ty=='min'||Math.abs(e.z-s.z)>1.6||Math.hypot(e.x-s.x,e.y-s.y)>e.r+.35)continue;s.l=0;if(e.ty=='acid'){this.burst([e.x,e.y,e.z],2,[.7,1,.2],2,.2);break}e.hp--;e.f=.12;if(e.hp<=0){e.dead=true;const p=[e.x,e.y,e.z];if(e.ty=='sugar'){this.gain(200,p,'とけた！','big');this.burst(p,20,[1,1,1],1,.6);S.pop(6)}else{this.kills++;this.gain(100*(e.big?3:1),p);this.burst(p,12,[.8,.9,1],2,.4);S.ding(this.combo%10);S.noise(.08,.25,1500,1)}}else S.clack();break}
   const B=this.boss;if(B&&B.hp>0&&s.l>0&&Math.abs(B.z-s.z)<2.5&&Math.hypot(B.x-s.x,B.y-s.y)<2.6){s.l=0;B.hp-=1/B.m;B.hit=.1;this.score+=20;if(Math.random()<.3)S.tone(rnd(200,300),.06,.1,'square');this.burst([s.x,s.y,B.z+2.4],3,[.7,.9,1],2,.35);if(B.hp<=0){B.hp=0;this.gain(3000,[B.x,B.y,B.z],'たおした！','big');for(let i=0;i<5;i++)setTimeout(()=>{S.boom();this.shake=1;this.burst([B.x+rnd(-2,2),B.y+rnd(-2,2),B.z],30,pick([[1,.8,.3],[.6,.9,1],[1,.4,.8]]),1,1)},i*180);for(const e of this.en)e.dead=true;this.finish()}}}
  this.sh=this.sh.filter(s=>s.l>0);
  for(const e of this.en){e.a+=dt;e.f=(e.f||0)-dt;e.z+=e.v*dt;if(e.ty=='germ'){if(e.mv=='sin'){e.x+=Math.sin(e.a*2.4)*dt*1.8;e.y+=Math.cos(e.a*1.9)*dt*1.4}if(e.mv=='spin'){e.ph+=dt*1.2;e.x=Math.cos(e.ph)*2.3;e.y=Math.sin(e.ph)*2.3}if(e.mv=='sugar'){const g=this.en.find(q=>q.ty=='sugar'&&!q.dead);if(g){e.x+=(g.x-e.x)*dt*1.4;e.y+=(g.y-e.y)*dt*1.4;if(!e.big&&Math.abs(g.z-e.z)<1.6&&Math.hypot(g.x-e.x,g.y-e.y)<1.6){e.big=true;e.s=1.25;e.r=1.25;e.hp+=3;S.squeak();UI.pop('さとうで パワーアップ！',[e.x,e.y,e.z],'bad')}}}}
   if(e.aim){e.x+=e.vx*dt;e.y+=e.vy*dt}
   if(e.ty=='min'){const d=Math.hypot(e.x-this.x,e.y-this.y);if(e.z>-12&&d<2.4){e.x+=(this.x-e.x)*dt*6;e.y+=(this.y-e.y)*dt*6}if(e.z>-1&&e.z<2&&d<1.2){e.dead=true;this.min++;this.hp=Math.min(100,this.hp+3);S.ding(3+this.min%6);this.gain(50,[e.x,e.y,0]);this.burst([e.x,e.y,0],6,[.4,1,1],1,.5)}}
   else if(e.z>-1&&e.z<1.2&&!e.dead&&Math.hypot(e.x-this.x,e.y-this.y)<e.r*.75+.42){if(e.ty!='acid')e.dead=true;this.hit(e.ty=='acid'?16:12,[this.x,this.y,0])}
   if(e.z>9)e.dead=true}
  this.en=this.en.filter(e=>!e.dead);
  const B=this.boss;if(B&&B.hp>0){B.a+=dt;B.hit-=dt;B.z=lerp(B.z,-19,dt*1.6);B.x=Math.sin(B.a*.9)*1.9;B.y=Math.sin(B.a*1.4)*1.1+.3;if(B.z>-24&&(B.at-=dt*this.L.spd)<0){B.n++;B.at=B.hp<.4?1.5:2.1;const k=B.n%3;S.tone(200,.25,.2,'sawtooth',90);if(k==1){for(let i=-1;i<=1;i++)this.add({ty:'acid',x:B.x,y:B.y,z:B.z+2,v:12,s:.6,r:.7,hp:99,aim:1,vx:(this.x-B.x)/1.5+i*1.7,vy:(this.y-B.y)/1.5})}else if(k==2){for(let i=0;i<3+this.lv;i++)this.add({ty:'germ',x:B.x+rnd(-1,1),y:B.y+rnd(-1,1),z:B.z+1,v:8,hp:1,mv:'sin',col:'#d9468f',aim:1,vx:rnd(-1.2,1.2),vy:rnd(-1.2,1.2)})}else{const g=rnd(-2,2);for(let i=-3;i<=3;i++)if(Math.abs(i*1.05-g)>1.2)this.add({ty:'acid',x:i*1.05,y:3.4,z:B.z+2,v:11,vy:-1.7,vx:0,aim:1,s:.55,r:.62,hp:99});for(let i=0;i<2;i++)this.add({ty:'min',x:g,y:rnd(-2,2),z:B.z-i*4,v:11})}}}
  for(const p of this.parts){p.p=V.add(p.p,V.mul(p.v,dt));p.p[2]+=sp*dt*.5;p.l-=dt}this.parts=this.parts.filter(p=>p.l>0);
  if(Math.random()<.8)this.parts.push({p:[this.x+rnd(-.2,.2),this.y-.05,1.4],v:[rnd(-.4,.4),rnd(-.4,.4),4],l:.5,s:rnd(.12,.28),c:this.fever>0?[1,.85,.3]:[.7,.95,1],k:2,add:0});
  UI.mhud(this,Math.min(1,this.t/T))},
 finish(){if(this.ending)return;this.ending=.01;this.score+=Math.round(this.hp)*20;UI.banner('ミッション クリア！',['エナメル{質|しつ}を まもった！','{象牙質|ぞうげしつ}を まもった！','しずいに へいわが もどった！'][this.k],'gold');S.win()},
 draw(){const hx=c=>C.hx(c),t=this.t,q=this.shake*.25,port=G.w/G.h<.8,d=port?11.5:9.5;
  const cy=(UI.bot-UI.top)/G.h*.5,ex=this.x*.45,ey=this.y*.45+.7;G.cam([ex+rnd(-q,q),ey+rnd(-q,q),d],[this.x*.3,this.y*.3+.15,-8],port?.95:.85,cy);
  const bend=[Math.sin(t*.31)*7,Math.sin(t*.43+1)*5];
  G.d('tun',M.trs(0,0,0),[1,1,1],6,[this.k,this.z,0,0],Z4,false);
  // 船「ミクロごう」
  if(!(this.inv>0&&Math.sin(t*40)>.3)){const z=this.ending?-9*this.ending*this.ending:0,m=M.trs(this.x,this.y,z,-.1+(this.ty-this.y)*.12,-this.vx*.02,-clamp(this.vx*.045,-.6,.6)),D=(ms,tr,c,P=[.9,0,.12,0])=>G.d(ms,M.mul(m,tr),hx(c),0,P);
   D('o',M.trs(0,0,0,0,0,0,.58,.46,1.05),'#ffffff');D('tor',M.trs(0,-.02,.45,0,0,0,.56,.44,.9),'#19b5c9');D('cyl',M.trs(0,-.04,1,1.57,0,0,.26,.16,.24),'#34505c');D('o',M.trs(0,-.04,1.12,0,0,0,.19,.18,.08),'#7ff0ff',[1,1.2,0,0]);D('o',M.trs(0,.62,.1,0,0,0,.36,.34,.34),'#ffcfa3',[.2,0,0,0]);D('o',M.trs(0,.72,.14,0,0,0,.39,.33,.36),'#3b2a20',[.4,0,0,0]);D('cyl',M.trs(0,1.02,.08,0,0,0,.3,.13,.3),'#ffffff',[.3,.1,0,0]);D('tor',M.trs(0,.42,.08,1.57,0,0,.42,.42,.6),'#ffd23e');for(const s of[-1,1]){D('o',M.trs(s*.72,-.08,.35,0,s*.3,s*.25,.42,.07,.3),'#ff5f86');D('cyl',M.trs(s*.98,-.02,.2,1.57,0,0,.12,.42,.12),'#ffd23e')}
   G.s([this.x,this.y,z+1.2],.7+.2*Math.sin(t*40),[.4,.9,1],.9);if(this.fever>0)G.s([this.x,this.y,z],1.9,[1,.8,.2],.45)}
  for(const e of this.en){const f=e.f>0,m=M.trs(e.x,e.y,e.z);if(e.ty=='germ')C.germ([e.x,e.y,e.z],e.s*(1+.06*Math.sin(e.a*9)),e.big?'#c9252f':e.col,e.a*1.6,f,0);
   if(e.ty=='sugar'){G.d('box',M.trs(e.x,e.y,e.z,e.a,e.a*.7,0,e.s),hx('#ffffff'),0,[.6,f?.6:.12,.1,0]);G.s([e.x,e.y,e.z],1.7,[1,1,1],.22)}
   if(e.ty=='acid'){const w=1+.12*Math.sin(e.a*8);G.d('o',M.trs(e.x,e.y,e.z,0,0,0,e.s*w,e.s/w,e.s),hx('#a8e020'),0,[1,.45,.15,0]);G.s([e.x,e.y,e.z],e.s*2,[.6,1,.1],.35)}
   if(e.ty=='min'){G.d('o',M.trs(e.x,e.y,e.z,0,e.a*3,0,.34,.5,.34),hx('#38e0e8'),0,[1,.5,.4,0]);G.s([e.x,e.y,e.z],1,[.3,.9,1],.5,1,1,e.a)}}
  const B=this.boss;if(B&&B.hp>0){const p=[B.x,B.y,B.z],w=B.hit>0;C.germ(p,2.3+.12*Math.sin(B.a*4),w?'#ff8ab0':'#6a2bb8',B.a,w,0);G.d('cyl',M.trs(p[0],p[1]+2.35,p[2],0,0,0,1.15,.35,1.15),hx('#ffc62e'),0,[1,.15,.3,0]);for(let i=0;i<6;i++){const a=i*1.047+B.a*.4;G.d('cone',M.trs(p[0]+Math.cos(a)*1,p[1]+2.95,p[2]+Math.sin(a)*1,0,0,0,.26,.42,.26),hx('#ffc62e'),0,[1,.15,.3,0]);G.s([p[0]+Math.cos(a)*1,p[1]+3.5,p[2]+Math.sin(a)*1],.35,[1,.3,.5],.9)}}
  for(const s of this.sh)G.s([s.x,s.y,s.z],.42,this.fever>0?[1,.9,.4]:[.8,.97,1],1,2,0);
  for(const p of this.parts)G.s(p.p,p.s,p.c,Math.min(1,p.l*2.5),p.k,p.add);
  if(this.ending)G.s([0,0,-60],Math.min(160,this.ending**3*9),[1,1,1],1,0,1);
  const fog=[[.72,.93,1],[.93,.62,.25],[.72,.12,.26]][this.k];G.render({L:V.norm([.3,.75,.65]),lc:[0,0,-6],lr:9,bg:[fog,fog],bend,fog:[...fog,.021],shadow:false})}
};
