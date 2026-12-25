// ゲームのルール（画面とは独立。node でも動く）
var SIM=(function(){
const CROPS={ // t:成長秒 seed:種 sell:売値 s:旬の季節 0春1夏2秋3冬
 carrot:{n:'にんじん',t:15,seed:10,sell:25,s:[2,3]},
 tomato:{n:'トマト',t:20,seed:20,sell:50,s:[1]},
 corn:{n:'とうもろこし',t:30,seed:30,sell:80,s:[1]},
 ichigo:{n:'いちご',t:40,seed:50,sell:130,s:[0,3]},
 suika:{n:'スイカ',t:60,seed:80,sell:220,s:[1]},
 melon:{n:'メロン',t:90,seed:150,sell:450,s:[0,1]},
 grape:{n:'ぶどう',t:120,seed:200,sell:650,s:[2]}};
const ANI={chicken:{n:'にわとり',cost:300,max:6,t:25,out:'egg',feed:5},cow:{n:'うし',cost:1500,max:4,t:45,out:'milk',feed:20},sheep:{n:'ひつじ',cost:2500,max:4,t:70,out:'wool',feed:30}};
const TREES={ringo:{n:'りんご',cost:800,t:40,s:[2]},mikan:{n:'みかん',cost:800,t:40,s:[3,0]},momo:{n:'もも',cost:1000,t:40,s:[1]}};
const ITEMS={egg:{n:'たまご',sell:40},milk:{n:'ぎゅうにゅう',sell:120},wool:{n:'ようもう',sell:220},ringo:{n:'りんご',sell:110},mikan:{n:'みかん',sell:90},momo:{n:'もも',sell:180},
 ketchup:{n:'ケチャップ',sell:340},cheese:{n:'チーズ',sell:640},jam:{n:'いちごジャム',sell:680},juice:{n:'りんごジュース',sell:580}};
for(const k in CROPS)ITEMS[k]={n:CROPS[k].n,sell:CROPS[k].sell};
// 新商品：組み合わせを 自分で 発見する
const MIX={pudding:['プリン','egg','milk'],ichimilk:['いちごミルク','ichigo','milk'],csoup:['コーンスープ','corn','milk'],omelet:['トマトオムレツ','tomato','egg'],vjuice:['にんじんりんごジュース','carrot','ringo'],pie:['アップルパイ','ringo','egg'],yogurt:['ピーチヨーグルト','momo','milk'],jelly:['フルーツゼリー','grape','mikan'],ice:['メロンアイス','melon','milk'],punch:['フルーツポンチ','suika','momo']};
const RECIPE={ketchup:{from:[['tomato',4]],t:10},jam:{from:[['ichigo',3]],t:12},cheese:{from:[['milk',3]],t:13},juice:{from:[['ringo',3]],t:12}};
for(const k in MIX){const[n,a,b]=MIX[k];RECIPE[k]={from:[[a,2],[b,2]],t:12,mix:1};ITEMS[k]={n,sell:Math.round((ITEMS[a].sell+ITEMS[b].sell)*2*1.9/10)*10}}
const recipes=()=>Object.keys(RECIPE).filter(k=>!RECIPE[k].mix||S.inv[k]);
// 地方：送料・かかる秒・産地（安い）
const LAND={'北海道':[1200,26,['milk','corn','melon']],'東北':[700,18,['ringo','momo']],'関東':[300,10,['carrot','ichigo']],'中部':[200,8,['grape','momo']],'近畿':[400,12,['mikan']],'中国':[600,16,['grape']],'四国':[700,18,['mikan']],'九州・沖縄':[900,22,['tomato','suika','ichigo']]};
const GEAR={
 scare:{n:'かかし',cost:400,lv:1,d:'鳥が はたけに 来なくなる'},
 drain:{n:'みぞ（はい水）',cost:1500,lv:2,d:'大雨でも はたけに 水が たまらない'},
 sprink:{n:'じどう水やり',cost:12000,lv:4,d:'土が かわかなくなる'},
 tractor:{n:'トラクター',cost:15000,lv:4,d:'しゅうかく・種まき・水やりを 一気にする'},
 drone:{n:'農業ドローン',cost:25000,lv:4,d:'虫たいじと、どうぶつ・くだものの とり入れを 手つだう'},
 house:{n:'ビニールハウス',cost:30000,lv:4,d:'おくの 8マスが 1年中 ちょうどいい 温度になる'},
 factory:{n:'食品加工工場',cost:80000,lv:5,d:'とれた物を ジャムや チーズに 変えて ねだんを上げる'},
 shop:{n:'直売所',cost:60000,lv:5,d:'たくさん売っても ねだんが 下がりにくくなる'},
 logi:{n:'物流センター',cost:100000,lv:5,d:'全国8つの 地方へ 発送できる'}};
const FIELD=[[6,0,1],[9,300,1],[12,1200,2],[16,4000,2],[20,12000,3],[24,30000,4]]; // マス, 費用, 必要レベル
const REG=['北海道','東北','関東','中部','近畿','中国','四国','九州・沖縄'];
const LVN=['','小さな農場','動物牧場','果樹園','スマート農場','農業王国','世界一の農場'];
const DAY=120,SEASON=['春','夏','秋','冬'];
const CUST=[['となりの おばあちゃん',1],['学校の きゅう食室',1],['まちの やお屋さん',1],['レストラン',2],['パン屋さん',2],['スーパー',3],['ホテル',3]];
let S,emit=()=>{},rnd=Math.random;
const pick=a=>a[Math.floor(rnd()*a.length)],ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const base=k=>k.replace(/[*!]$/,''),mult=k=>k.endsWith('!')?5:k.endsWith('*')?1.5:1;
function fresh(){return{v:1,grade:1,money:100,lv:1,t:0,day:1,weather:0,fc:20,field:0,plots:Array.from({length:6},np),seed:'carrot',stock:{},gear:{},ani:[],trees:Array(6).fill(null),
 price:{},hist:{},boom:null,orders:[],big:null,ordT:0,evT:50,evN:0,heat:0,birds:0,contest:null,
 tot:{harv:0,sales:0,orders:0,cake:0,fruit:0,star:0,gold:0,bugs:0,win:0,ship:0},got:{},rare:{},reg:{},cake:{ship:0,n:{}},
 today:nd(),log:[],fac:[],trac:null,tcd:0,tut:0,inv:{},tried:{},dem:{},ships:[],race:null,ht:0,st:{},combo:0,comboT:0,seen:{},end:false,saved:Date.now()}}
function np(){return{c:null,g:0,w:0,care:1,dry:0,bug:0,bird:0,pud:0}}
function nd(){return{sale:0,seed:0,feed:0,gear:0,harv:0,by:{}}}
const season=()=>Math.floor((S.day-1)/2)%4;
const unlocked=k=>({carrot:1,tomato:1,ichigo:1,corn:S.tot.harv>=15||S.lv>1,suika:S.lv>1,melon:S.lv>2,grape:S.lv>2})[k];
const inHouse=i=>S.gear.house&&i<8;
const price=k=>{const b=base(k);return Math.max(1,Math.round(ITEMS[b].sell*(S.price[b]??1)*(S.boom&&S.boom.k===b?2:1)*mult(k)))};
const have=b=>(S.stock[b]||0)+(S.stock[b+'*']||0)+(S.stock[b+'!']||0);
const haveO=b=>(S.stock[b]||0)+(S.stock[b+'*']||0); // レアは注文に使わない
function add(k,n=1){S.stock[k]=(S.stock[k]||0)+n}
function take(b,n){for(const s of['','*']){const m=Math.min(n,S.stock[b+s]||0);if(m){S.stock[b+s]-=m;n-=m;if(!S.stock[b+s])delete S.stock[b+s]}}return n===0}
function pay(n,w){if(S.money<n)return false;S.money-=n;S.today[w]+=n;return true}
function earn(n){S.money+=n;S.today.sale+=n;S.tot.sales+=n}
function speed(i){const p=S.plots[i];if(p.bug||p.pud||p.bird)return 0;const sn=CROPS[p.c].s.includes(season());return (p.w>0?1:.2)*(sn||inHouse(i)?1.25:1)}
function plant(i,c=S.seed){const p=S.plots[i];if(p.c||!unlocked(c))return 0;if(!pay(CROPS[c].seed,'seed'))return emit('poor',{i}),0;Object.assign(p,np(),{c,w:S.gear.sprink||raining()?1:0,pud:p.pud});emit('plant',{i});return 1}
function water(i){const p=S.plots[i];p.w=1;p.dry=0;emit('water',{i})}
function harvest(i,auto){const p=S.plots[i],c=p.c;let k=c;const r=rnd();
 if(r<.012+(p.care>.85?.013:0)){k=c+'!';if(!S.rare[c])emit('rare',{c});S.rare[c]=(S.rare[c]||0)+1}else if(p.care>=.85){k=c+'*';S.tot.star++}
 add(k);S.tot.harv++;S.today.harv++;S.got[c]=(S.got[c]||0)+1;S.today.by[c]=(S.today.by[c]||0)+1;
 if(!auto){S.combo++;S.comboT=1.6}Object.assign(p,np(),{pud:p.pud});emit('harvest',{i,k,combo:auto?0:S.combo})
 if(!auto&&S.combo%6===0){const b=S.combo*2*S.lv;earn(b);emit('combo',{n:S.combo,b,i})}}
// マスにさわる → 今ひつような事をする
function tap(i,only){const p=S.plots[i];if(!p)return'';let a='';
 if(p.pud)a='pud';else if(p.bird)a='bird';else if(p.bug)a='bug';else if(!p.c)a='plant';else if(p.g>=1)a='harvest';else if(p.w<.6)a='water';else a='wait';
 if(only&&a!==only&&!(['bug','bird','pud'].includes(a)))return'';
 if(a==='pud'){p.pud=0;emit('pud',{i})}else if(a==='bird'){p.bird=0;emit('bird',{i})}else if(a==='bug'){p.bug=0;S.tot.bugs++;emit('bug',{i})}
 else if(a==='plant'){if(!plant(i))return'poor'}else if(a==='harvest')harvest(i);else if(a==='water')water(i);return a}
const raining=()=>S.weather===2;
function sell(k,n){n=Math.min(n,S.stock[k]||0);if(!n)return 0;const p=price(k),v=p*n,b=base(k);S.stock[k]-=n;if(!S.stock[k])delete S.stock[k];earn(v);
 S.price[b]=Math.max(.5,(S.price[b]??1)-n*.012*(S.gear.shop?.4:1)*(24/(24+S.plots.length-6)));emit('sell',{k,n,v,p});return v}
function buyField(){const f=FIELD[S.field+1];if(!f||S.lv<f[2]||!pay(f[1],'gear'))return 0;S.field++;while(S.plots.length<f[0])S.plots.push(np());emit('field',{});return 1}
function buyGear(k){const g=GEAR[k];if(S.gear[k]||S.lv<g.lv||!pay(g.cost,'gear'))return 0;S.gear[k]=1;if(k==='scare')S.plots.forEach(p=>p.bird=0);if(k==='drain')S.plots.forEach(p=>p.pud=0);emit('gear',{k});return 1}
const NM=['ぴよ','こむぎ','はな','ふわり','もも','そら','だいち','ゆず','ミルク','ポポ','くるみ','まる','あずき','モカ'];
function buyAni(k){const a=ANI[k];if(S.lv<2||S.ani.filter(x=>x.k===k).length>=a.max||!pay(a.cost,'gear'))return 0;const u=S.ani.map(x=>x.name),x={k,name:pick(NM.filter(n=>!u.includes(n))),g:0,love:0};S.ani.push(x);emit('ani',{x});return 1}
function tapAni(i,auto){const x=S.ani[i];if(!x)return'';const a=ANI[x.k];if(x.g<1){if(!auto)emit('pet',{i});return'pet'}
 if(!pay(a.feed,'feed'))return emit('poor',{}),'poor';x.love++;x.g=0;const star=x.love>=8&&rnd()<Math.min(.8,x.love/30),k=a.out+(star?'*':'');add(k);S.got[a.out]=(S.got[a.out]||0)+1;S.today.by[a.out]=(S.today.by[a.out]||0)+1;emit('aniGet',{i,k});return'get'}
function buyTree(i,k){const t=TREES[k];if(S.lv<3||S.trees[i]||!pay(t.cost,'gear'))return 0;S.trees[i]={k,age:0,g:0};emit('tree',{i});return 1}
function tapTree(i){const t=S.trees[i];if(!t||t.g<1)return'';t.g=0;add(t.k,3);S.tot.fruit+=3;S.got[t.k]=(S.got[t.k]||0)+3;S.today.by[t.k]=(S.today.by[t.k]||0)+3;emit('fruit',{i,k:t.k});return'get'}
const treeOn=t=>TREES[t.k].s.includes(season());
function pool(){const o=Object.keys(CROPS).filter(unlocked).map(k=>k);const s=new Set(S.ani.map(a=>ANI[a.k].out));S.trees.forEach(t=>t&&treeOn(t)&&s.add(t.k));if(S.gear.factory)recipes().forEach(k=>{if(have(k)||RECIPE[k].from.every(f=>CROPS[f[0]]||s.has(f[0])))s.add(k)});return[...o,...s]}
function val(items){return items.reduce((a,x)=>a+ITEMS[x.k].sell*x.n,0)}
function newOrder(){const P=pool(),n=Math.min(P.length,S.lv<2?ri(1,2):ri(1,3)),it=[];while(it.length<n){const k=pick(P);if(!it.find(x=>x.k===k)){const v=ITEMS[k].sell;it.push({k,n:Math.max(1,Math.min(12,Math.round(ri(80,180)*[0,1,2.2,4,7,12,14][S.lv]/v/n+.5)))})}}
 const miss=S.gear.logi?REG.filter(r=>!S.reg[r]&&!S.orders.find(o=>o.reg===r)):[];
 const reg=S.gear.logi&&rnd()<.4?(miss.length?pick(miss):pick(REG)):null;
 const m=reg?1.7:1.45;return{id:Math.floor(rnd()*1e9),who:reg?reg+'の お客さん':pick(CUST.filter(c=>c[1]<=S.lv))[0],reg,it,pay:Math.round(val(it)*m/10)*10}}
const can=o=>o&&o.it.every(x=>haveO(x.k)>=x.n);
function deliver(i){const o=i==='big'?S.big:S.orders[i];if(!can(o))return 0;o.it.forEach(x=>take(x.k,x.n));earn(o.pay);S.tot.orders++;
 if(i==='big'){S.big=null;S.tot.cake++;o.it.forEach(x=>{S.cake.ship+=x.n;S.cake.n[x.k]=(S.cake.n[x.k]||0)+x.n})}else{S.orders.splice(i,1);S.ordT=6;if(o.reg)S.reg[o.reg]=(S.reg[o.reg]||0)+1}
 emit('deliver',{o,big:i==='big'});return 1}
function skip(i){S.orders[i]=newOrder();emit('orders',{})}
const cakeLv=()=>1+Math.min(9,Math.floor(Math.sqrt(S.cake.ship/12)));
function bigOrder(){const c=cakeLv(),s=.7+S.lv*.35+c*.15,it=[{k:'ichigo',n:Math.round(5*s)}],s2=new Set(S.ani.map(a=>ANI[a.k].out));if(s2.has('egg'))it.push({k:'egg',n:Math.round(3*s)});if(s2.has('milk'))it.push({k:'milk',n:Math.round(2*s)});
 S.big={who:'ケーキ屋さん',it,pay:Math.round(val(it)*2/10)*10,t:300};emit('big',{})}
function startFac(k){const r=RECIPE[k];if(!S.gear.factory||S.fac.length>=3||!recipes().includes(k)||r.from.some(f=>haveO(f[0])<f[1]))return 0;r.from.forEach(f=>take(...f));S.fac.push({k,t:0});emit('fac',{k});return 1}
function goTractor(){if(!S.gear.tractor||S.trac||S.tcd>0)return 0;S.trac={i:0,t:0};emit('tractor',{});return 1}
function pos(i){const n=S.plots.length;if(i<9){return[i%3,Math.floor(i/3)]}if(i<12)return[3,i-9];return[i%4,Math.floor(i/4)]}
// トラクターの通り道（行ごとに折り返す）
function path(){return S.plots.map((_,i)=>[i,...pos(i)]).sort((a,b)=>a[2]-b[2]||(a[2]%2?b[1]-a[1]:a[1]-b[1])).map(a=>a[0])}
function goals(){const g=S.gear,n=k=>S.ani.filter(a=>a.k===k).length;return[[],
 [['野菜を しゅうかく',S.tot.harv,12,'こ'],['注文を 届ける',S.tot.orders,1,'回'],['売上の 合計',S.tot.sales,1200,'円']],
 [['にわとりを かう',n('chicken'),2,'羽'],['はたけを ひろげる',S.plots.length,12,'マス'],['売上の 合計',S.tot.sales,16000,'円']],
 [['くだものを とる',S.tot.fruit,6,'こ'],['ケーキ屋へ 出荷',S.tot.cake,1,'回'],['売上の 合計',S.tot.sales,45000,'円']],
 [['トラクターを 買う',g.tractor?1:0,1,'台'],['スマート設備',['sprink','tractor','drone','house'].filter(k=>g[k]).length,3,'こ'],['売上の 合計',S.tot.sales,200000,'円']],
 [['王国の しせつ',['factory','shop','logi'].filter(k=>g[k]).length,3,'つ'],['全国に 発送',Object.keys(S.reg).length,8,'地方'],['新商品の 発明',Object.keys(S.inv).length,3,'こ'],['ランキング 1位',S.tot.win,2,'回']],[]][S.lv]}
const ready=()=>S.lv<6&&goals().every(g=>g[1]>=g[2]);
function levelUp(){if(!ready())return 0;S.lv++;const b=[0,0,300,1000,3000,10000,100000][S.lv];S.money+=b;if(S.lv===2)S.evT=Math.min(S.evT,30);emit('level',{lv:S.lv,b});return 1}
function contestGo(k){const b=base(k);if(!S.contest||!S.stock[k]||!CROPS[b])return null;S.stock[k]--;if(!S.stock[k])delete S.stock[k];
 const pt=[['おいしさ',k.endsWith('!')?40:k.endsWith('*')?35:22],['見た目',k.endsWith('!')?30:k.endsWith('*')?27:18],['育てる むずかしさ',Math.min(30,14+Object.keys(CROPS).indexOf(b)*3)]],sc=pt.reduce((a,x)=>a+x[1],0),riv=[ri(66,74)+S.lv*2,ri(58,65)+S.lv],rank=1+riv.filter(r=>r>sc).length,prize=Math.round([0,600,250,100][rank]*S.lv*S.lv**.7/50)*50;
 S.contest=null;if(rank===1)S.tot.gold++;earn(prize);emit('contestEnd',{});return{k,pt,sc,riv,rank,prize}}
function event(){S.evN++;const L=S.lv,P=S.plots,g=P.map((p,i)=>i).filter(i=>P[i].c&&P[i].g<1);
 let o=['bug','bug'];if(!S.gear.scare)o.push('bird','bird');o.push('boom');if(season()===1||L===1)o.push('heat');if(L>1){o.push('flood','contest')}
 if(L>1&&!S.big&&(S.evN%3===2||S.tot.cake===0&&S.ani.length)){bigOrder();return}
 
 const e=S.evN===1?'bug':pick(o);
 if(e==='bug'){if(!g.length){S.evT=8;S.evN--;return}for(let n=Math.min(g.length,ri(1,1+Math.ceil(P.length/6)));n--;)P[g.splice(ri(0,g.length-1),1)[0]].bug=1}
 if(e==='bird'){const c=P.map((p,i)=>i).filter(i=>P[i].c);if(!c.length){S.evT=8;return}for(let n=Math.min(c.length,ri(1,3));n--;)P[c.splice(ri(0,c.length-1),1)[0]].bird=1}
 if(e==='boom')S.boom={k:pick(pool()),t:50};
 if(e==='heat')S.heat=40;
 if(e==='flood'){S.weather=2;if(!S.gear.drain)P.forEach(p=>{if(rnd()<.5)p.pud=1})}
 if(e==='contest'){if(S.contest)return;S.contest={t:120}}
 emit('event',{e,safe:e==='flood'&&!!S.gear.drain})}
function newDay(){S.log.push({d:S.day,s:season(),...S.today});if(S.log.length>14)S.log.shift();const old=season(),td=S.today;raceEnd();S.today=nd();S.day++;raceNew();demand();const r=rnd()*100;S.weather=r<S.fc?2:r<S.fc+25?1:0;const w=season();S.fc=pick(w===0?[20,30,50]:w===1?[10,20,60]:w===2?[20,40,60]:[10,30,40]);
 emit('day',{td,season:old!==season()})}
const RV=['コケ山農園','みどり村ファーム','ビッグ大地農場'];
// 1日の売上で きそう。強さは さいきんの じぶんに 合わせる
function raceNew(){if(S.lv<4){S.race=null;return}const a=S.log.slice(-3).map(l=>l.sale),m=a.length?Math.max(...a):8000;S.race=[1.12,.85,.55].map((r,i)=>({n:RV[i],v:Math.round(Math.max(3000,m)*r*(.85+rnd()*.25)/100)*100,w:rnd()*6}))}
const raceNow=()=>S.race?[...S.race.map(r=>({n:r.n,v:Math.round(r.v*Math.max(0,Math.min(1,S.t/DAY+Math.sin(S.t/9+r.w)*.03))/10)*10})),{n:'きみの 農場',v:S.today.sale,me:1}].sort((a,b)=>b.v-a.v||(a.me?-1:1)):[];
function raceEnd(){if(!S.race)return;const l=[...S.race,{me:1,v:S.today.sale}].sort((a,b)=>b.v-a.v),k=l.findIndex(x=>x.me)+1,p=[0,.2,.08,.03,0][k]*S.today.sale,z=Math.round(p/100)*100;S.money+=z;if(k===1)S.tot.win++;S.lastRace={k,z};emit('race',{k,z})}
function demand(){REG.forEach(r=>S.dem[r]=pick(pool().filter(k=>!LAND[r][2].includes(k))))}
const regMul=(r,k)=>S.dem[r]===base(k)?1.6:LAND[r][2].includes(base(k))?.8:1.15;
const regPrice=(r,k)=>Math.round(ITEMS[base(k)].sell*mult(k)*regMul(r,k));
function shipTo(r,k,n){n=Math.min(n,20,S.stock[k]||0);const c=LAND[r][0];if(!S.gear.logi||S.ships.length>=3||n<1||!pay(c,'feed'))return 0;const want=S.dem[r]===base(k);S.stock[k]-=n;if(!S.stock[k])delete S.stock[k];S.ships.push({r,k,n,v:regPrice(r,k)*n,t:LAND[r][1],T:LAND[r][1],want});if(want)S.dem[r]=pick(pool().filter(x=>x!==base(k)&&!LAND[r][2].includes(x)));emit('ship',{r});return 1}
// 2つの 材料を 1こずつ まぜて ためす
function invent(a,b){if(!S.gear.factory||a===b||haveO(a)<1||haveO(b)<1)return null;take(a,1);take(b,1);const id=[a,b].sort().join('+'),k=Object.keys(MIX).find(m=>[MIX[m][1],MIX[m][2]].sort().join('+')===id);S.tried[id]=1;if(k){const nw=!S.inv[k];S.inv[k]=1;add(k);S.got[k]=(S.got[k]||0)+1;return{k,nw}}return{k:null}}
// たまごろうの お手つだい（かわいた土 → まっている どうぶつ・くだもの）
function help(){let i=S.plots.findIndex(p=>p.c&&p.g<1&&p.w<=0&&p.dry>2);if(i>=0){water(i);return}i=S.ani.findIndex(a=>(a.rt||0)>14);if(i>=0&&S.money>60){S.ani[i].rt=0;tapAni(i,1);emit('helped',{ani:i});return}i=S.trees.findIndex(t=>t&&(t.rt||0)>14);if(i>=0){S.trees[i].rt=0;tapTree(i);emit('helped',{tree:i})}}
function tick(dt,quiet){S.t+=dt;if(S.t>=DAY){S.t-=DAY;newDay()}
 S.heat=Math.max(0,S.heat-dt);S.comboT-=dt;if(S.comboT<0)S.combo=0;
 S.plots.forEach((p,i)=>{if(!p.c||p.g>=1)return;if(raining()||S.gear.sprink)p.w=1;else p.w=Math.max(0,p.w-dt/(S.grade<3?75:55)*(S.heat?2:1));
  if(p.w<=0){p.dry+=dt;if(p.dry>6)p.care-=dt*.03}if(p.bug||p.pud||p.bird)p.care-=dt*.02;
  const g=p.g;p.g=Math.min(1,p.g+dt/CROPS[p.c].t*speed(i));if(g<1&&p.g>=1)emit('ripe',{i})});
 S.ani.forEach(a=>{a.g=Math.min(1,a.g+dt/ANI[a.k].t);a.rt=a.g>=1?(a.rt||0)+dt:0});
 if(S.lv>1&&(S.ht+=dt)>(S.grade<3?2:3)){S.ht=0;help()}
 if(S.lv>3&&!S.race)raceNew();if(S.gear.logi&&!S.dem[REG[0]])demand();
 for(let i=S.ships.length;i--;){const s=S.ships[i];if((s.t-=dt)<=0){S.ships.splice(i,1);earn(s.v);S.tot.ship++;S.reg[s.r]=(S.reg[s.r]||0)+1;emit('arrive',{s})}}
 S.trees.forEach(t=>{if(!t)return;t.age=Math.min(1,t.age+dt/30);if(t.age>=1&&treeOn(t))t.g=Math.min(1,t.g+dt/40);else if(!treeOn(t)&&t.g<1)t.g=0;t.rt=t.g>=1?(t.rt||0)+dt:0});
 for(const k in ITEMS){const v=S.price[k]??1;if(rnd()<dt*.5)S.price[k]=Math.min(1.35,Math.max(.5,v+(1-v)*.05+(rnd()-.5)*.03+(v<1?.006:0)))}
 S.hT=(S.hT||0)+dt;if(S.hT>6){S.hT=0;for(const k in ITEMS){(S.hist[k]=S.hist[k]||[]).push(price(k));if(S.hist[k].length>20)S.hist[k].shift()}}
 if(S.boom&&(S.boom.t-=dt)<0)S.boom=null;if(S.contest&&(S.contest.t-=dt)<0)S.contest=null;if(S.big&&(S.big.t-=dt)<0){S.big=null;emit('bigEnd',{})}
 S.ordT-=dt;if(S.orders.length<3&&S.ordT<0&&S.tut>=6){S.orders.push(newOrder());S.ordT=S.orders.length<2?4:12;emit('orders',{n:1})}
 S.fac.slice(0,1).forEach(f=>{f.t+=dt/RECIPE[f.k].t;if(f.t>=1){S.fac.shift();add(f.k);S.got[f.k]=(S.got[f.k]||0)+1;emit('facDone',{k:f.k})}});
 S.tcd=Math.max(0,S.tcd-dt);
 if(S.trac){S.trac.t+=dt;const P=path();while(S.trac&&S.trac.t>.22){S.trac.t-=.22;const i=P[S.trac.i],p=S.plots[i];p.bug=p.bird=p.pud=0;if(p.c&&p.g>=1)harvest(i,1);if(!p.c)plant(i);if(p.c)p.w=1;if(++S.trac.i>=P.length){S.trac=null;S.tcd=12;emit('tracEnd',{})}}}
 if(S.gear.drone){S.drT=(S.drT||0)+dt;if(S.drT>1.1){S.drT=0;let i=S.plots.findIndex(p=>p.bug||p.bird||p.pud);if(i>=0){tap(i);emit('drone',{i})}else if((i=S.ani.findIndex(a=>a.g>=1))>=0&&S.money>50){tapAni(i,1);emit('drone',{ani:i})}else if((i=S.trees.findIndex(t=>t&&t.g>=1))>=0){tapTree(i);emit('drone',{tree:i})}}}
 if(!quiet&&S.money<10&&S.plots.every(p=>!p.c)&&!Object.keys(S.stock).length){S.money+=60;emit('help',{})}
 if(!quiet&&S.tut>=6){S.evT-=dt;if(S.evT<0){S.evT=ri(38,60);event()}}}
// るす中も 作物は育つ（さいだい10分ぶん）
function away(sec){const s=Math.min(600,sec);let n=0;S.plots.forEach(p=>{if(p.c&&p.g<1){p.g=Math.min(1,p.g+s/CROPS[p.c].t);p.bug=p.bird=p.pud=0;p.w=.5;p.dry=0;if(p.g>=1)n++}});S.ani.forEach(a=>{a.g=Math.min(1,a.g+s/ANI[a.k].t);if(a.g>=1)n++});return n}
return{CROPS,ANI,TREES,ITEMS,RECIPE,GEAR,FIELD,REG,LVN,DAY,SEASON,get S(){return S},load(o){const f=fresh();S=o?Object.assign(f,o,{tot:{...f.tot,...o.tot}}):f;if(o)S.fac=S.fac.filter(x=>RECIPE[x.k]);return S},on(f){emit=f},rand(f){rnd=f},
 season,unlocked,price,have,haveO,base,mult,tap,plant,sell,buyField,buyGear,buyAni,tapAni,buyTree,tapTree,treeOn,can,deliver,skip,cakeLv,startFac,goTractor,pos,path,goals,ready,levelUp,contestGo,event,bigOrder,tick,away,MIX,LAND,recipes,raceNow,regMul,regPrice,shipTo,invent,val,raining,inHouse,speed,nd}})();
if(typeof module!=='undefined')module.exports=SIM;
