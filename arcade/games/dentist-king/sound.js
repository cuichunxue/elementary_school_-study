// 効果音とBGM（すべてその場で合成）
const S={on:true,ctx:null,loops:{},
 start(){if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ctx=new A()}catch(e){return}const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.on?.8:0;const k=c.createDynamicsCompressor();this.out.connect(k);k.connect(c.destination);
   const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;this.bg=c.createGain();this.bg.gain.value=.16;this.bg.connect(this.out);this.next=0;this.step=0;
   for(const[n,f,q]of[['brush',3800,1.1],['water',2100,.5],['scale',6200,3]]){const s=c.createBufferSource();s.buffer=b;s.loop=true;const l=c.createBiquadFilter();l.type='bandpass';l.frequency.value=f;l.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(l);l.connect(g);g.connect(this.out);s.start();this.loops[n]={g,l,f}}
   const o=c.createOscillator(),o2=c.createOscillator();o.type=o2.type='triangle';o.frequency.value=523;o2.frequency.value=659;const g=c.createGain();g.gain.value=0;o.connect(g);o2.connect(g);g.connect(this.out);o.start();o2.start();this.loops.drill={g,o,o2}}
  if(this.ctx.state=='suspended')this.ctx.resume().catch(()=>{})},
 set(v){this.on=v;if(this.out)this.out.gain.setTargetAtTime(v?.8:0,this.ctx.currentTime,.03)},
 loop(n,v,p=1){const l=this.loops[n];if(!l)return;const t=this.ctx.currentTime;l.g.gain.setTargetAtTime(v,t,.03);if(l.l)l.l.frequency.setTargetAtTime(l.f*p,t,.03);else{l.o.frequency.setTargetAtTime(523*p,t,.05);l.o2.frequency.setTargetAtTime(659*p,t,.05)}},
 quiet(){for(const k in this.loops)this.loop(k,0)},
 tone(f,d=.2,v=.2,type='sine',to=0,w=0,dest){if(!this.ctx||this.ctx.state!='running')return;const c=this.ctx,t=c.currentTime+w,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||this.out);o.start(t);o.stop(t+d+.05)},
 noise(d,v,f,q=1,w=0,to){if(!this.ctx||this.ctx.state!='running')return;const c=this.ctx,t=c.currentTime+w,s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;l.type='bandpass';l.frequency.setValueAtTime(f,t);if(to)l.frequency.exponentialRampToValueAtTime(to,t+d);l.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l);l.connect(g);g.connect(this.out);s.start(t,Math.random());s.stop(t+d+.05)},
 PEN:[523,587,659,784,880,1047,1175,1319,1568,1760],
 ding(n=0){const f=this.PEN[Math.min(n,9)];this.tone(f,.35,.16);this.tone(f*2,.25,.07,'sine',0,.03)},
 crack(){this.noise(.06,.5,rnd(2500,4200),2);this.tone(rnd(1500,2300),.04,.12,'square')},
 pop(n=0){this.noise(.1,.55,1700,1.2);this.tone(300,.1,.25,'sine',850);this.ding(n)},
 clack(){this.tone(rnd(900,1500),.05,.07,'triangle')},
 splash(){this.noise(.3,.3,1200,.7,0,400);this.tone(700,.18,.12,'sine',180)},
 squeak(){this.tone(900,.14,.12,'square',1500)},
 no(){this.tone(240,.16,.16,'triangle',170)},
 tap(){this.tone(880,.07,.12,'triangle',1200)},
 warn(){this.tone(660,.12,.16,'square');this.tone(660,.12,.16,'square',0,.2)},
 boom(){this.noise(.6,.7,300,.6,0,80);this.tone(120,.5,.4,'sine',40)},
 roar(){this.noise(.9,.6,380,.8,0,150);this.tone(130,.8,.28,'sawtooth',62)},
 shoot(){this.tone(1300,.06,.035,'sine',700)},
 win(){[0,2,4,5,7,9].forEach((n,i)=>{this.tone(this.PEN[n],.45,.17,'triangle',0,i*.1);this.tone(this.PEN[n]*2,.3,.05,'sine',0,i*.1)})},
 fever(){for(let i=0;i<8;i++)this.tone(600*Math.pow(1.12,i),.12,.12,'square',0,i*.05)},
 // BGM：木琴ふう
 tune:'clinic',TUNES:{clinic:{bpm:124,ch:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],r:60},micro:{bpm:138,ch:[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],r:57},wild:{bpm:116,ch:[[0,7,12],[3,7,10],[5,8,12],[7,10,14]],r:53}},
 music(){const c=this.ctx;if(!c||c.state!='running'||!this.on)return;const T=this.TUNES[this.tune],d=30/T.bpm;if(this.next<c.currentTime)this.next=c.currentTime+.05;while(this.next<c.currentTime+.2){const s=this.step++,b=T.ch[(s>>3)%4],w=this.next-c.currentTime,f=n=>440*Math.pow(2,(T.r+n-69)/12),i=s%8;
   if([0,2,3,5,6].includes(i))this.tone(f(b[[0,1,2,1,2,2,1,0][i]]+12),.22,.32,'triangle',0,w,this.bg);if(i%4==0)this.tone(f(b[0]-12),.3,.6,'sine',0,w,this.bg);if((s>>5)%2&&i%2==0)this.tone(f([12,14,16,19,16,14,12,7][(s>>1)%8]+(T.r==60?12:b[0]%12)),.18,.2,'sine',0,w,this.bg);if(i%4==2)this.noise(.03,.03,7000,1,w);this.next+=d}}
};
