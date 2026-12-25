// 6つのミッション。1回目は「いまのまま」、2回目からは「しくみ」をえらんで同じ仕事をもう一度する。
const T=45,rand=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.random()*a.length|0];
let P,S; // P:主人公 S:ミッションの状態
const API={say:()=>{},snd:()=>{},pop:()=>{}};
const FRIEND=['#ff8f5a','#4fb0e8','#f0c33c','#7bc47f','#e77fa8','#9a86dd','#58c3b8'];
const stack=(l,h=.42)=>l.forEach((m,i)=>G.d(M[m],P.x,P.y+1.85+i*h,P.z,P.ry));
const FOOD=['onigiri','apple','bread','milk'],JUNK=['bottle','bag','cup'];

const MISSIONS=[
{id:'water',who:{n:'ナディ',k:2,c:'#ffb13d'},pose:[-2,-3],q0:'朝くんだ水は、もう半分しかないの。学校の前に、もう一度くみに行かなくちゃ。',q1:'水が近くなった日は、妹に本を読んであげられるんだ。',at:[0,9.5],amb:['dust','#f7dca8'],met:'とどけた水',name:'水くみの道',place:'川から遠い とある村',lon:20,lat:6,goal:8,unit:'はい',max:8,sky:'#bfe6f2',icon:'bucket',
 task:'川の水を、村のタンクまで運ぼう。ヤギにぶつかると、こぼれるよ。',lead:'じゃぐちが家にない村。今日の水は、歩いてくみに行く。',
 ask:'走っても、川の遠さは変わらない。何を変える？',
 ch:[{k:'A',n:'大きな入れ物にする',d:'一度に2はい運べる。でも重くて、歩くのがおそい。',r:'一度にたくさん運べたけれど、重くて時間がかかった。川の遠さはそのままだ。'},
 {k:'B',n:'村に井戸をほる',d:'水がすぐ近くになる。こわれた時のことは、決めていない。',r:'はじめは楽だった。でもポンプがこわれたら、直せる人がいなくて、また川まで歩くことになった。'},
 {k:'C',n:'井戸をほり、直す人も育てる',d:'使えるまで少し待つ。村の人が手入れを続ける。',r:'使い始めるのはおそかったけれど、最後まで水が出た。「作る」だけでなく「使い続ける」しくみが大切だった。'}],
 fact:{big:'21億人',sub:'安全に管理された飲み水を使えない人（2024年）。世界の4人に1人',body:'水くみは、女の人や女の子の仕事になっている地いきが多い。毎日30分より長く水くみに使う人も多く、勉強や遊びの時間がへってしまう。',good:'2015年から2024年の間に、9億6100万人が新しく安全な水を使えるようになった。',src:'WHO・UNICEF 2025年の報告',url:'https://www.who.int/news/item/26-08-2025-1-in-4-people-globally-still-lack-access-to-safe-drinking-water---who--unicef'},
 talk:{q:'井戸の修理のお金は、だれが出すのがいい？',a:['村の人が、少しずつ出し合う','国や、ほかの国が出す'],b:['自分たちで守る気持ちが育つ。でも、払えない家はどうする？','みんなが使える。でも、お金が止まったらどうする？']},
 act:['水を出しっぱなしにしない','家で1日に使う水の量を調べる','世界の水のことを家の人に話す'],
 make(b){B.ground(b,-26,26,-22,16,['#e9b872','#e6b26a','#edbf7c','#e3ad63']);B.ground(b,-26,26,-34,-28,['#a8c66a','#9fbe62']);b.quad([-26,-.02,-22],[26,-.02,-22],[26,-.02,-28],[-26,-.02,-28],[.2,.62,.8,.25]);B.path(b,0,8,0,-22,3,'#f4d29a');b.box(0,0,-21.4,3,.12,2,'#8a5a38');
  for(const[x,z,s]of[[-7,7,1.15],[-10.5,2,1],[-5.5,12,1.1],[6,12,1.1],[11.5,7,1.15],[12.5,1,.9]])B.hut(b,x,z,s,pick(['#d98f57','#e3a86b','#c97f4d']));
  for(let i=0;i<16;i++)B.rock(b,(i%2?1:-1)*rand(5,17),rand(-20,-1),rand(.7,1.5),'#c08e63');for(const[x,z]of[[-13,-8],[12,-12],[-9,-19],[9,-19.5],[15,-4],[-16,4]])b.at(x,0,z,0,1.2,()=>{b.cyl(0,0,0,.28,.18,2.6,'#8a6240',7);b.ball(0,3,0,2.2,.55,1.8,'#8bab4a',9,5);b.ball(.9,2.6,.4,1.2,.4,1,'#7d9f42',8,5)});
  for(let i=0;i<5;i++)B.hill(b,-24+i*12,-38,10,rand(4,8),['#d99a58',.5]);B.tufts(b,130,-20,20,-21,14,'#b9a24a',x=>Math.abs(x)>2.2);B.tufts(b,120,-24,24,-22.4,-20.6,'#6fae4a',x=>Math.abs(x)>2,['#ffd23f','#fff']);B.pebbles(b,120,-20,20,-21,14,'#b98a5c');for(const x of[-8.6,-4.6])b.cyl(x,0,4.4,.07,.07,2.2,'#7b5434',6);b.box(-6.6,2.1,4.4,4,.03,.03,'#fff');[['#ff8f5a',-7.8],['#4fb0e8',-6.8],['#ffd23f',-5.7]].forEach(([c,x])=>{b.quad([x-.4,1.1,4.4],[x+.4,1.1,4.4],[x+.4,2.1,4.4],[x-.4,2.1,4.4],[c,.95])});for(const[x,z]of[[1.9,10.6],[2.4,10],[-1.9,10.4],[5,9.6]]){b.ball(x,.32,z,.36,.36,.36,'#c4683c',10,8);b.cyl(x,.6,z,.17,.24,.16,'#a9542e',9)}},
 init(){P.x=0;P.z=5;S.goats=[-4,-9,-14,-18.5].map((z,i)=>({z,x:0,ph:i*1.7,s:1+i*.18}));S.solid=[{x:0,z:9.5,r:1.4}];S.well={x:8,z:3};S.cap=S.c==='A'?2:1;S.load=0;if(S.c==='B'||S.c==='C')S.solid.push({x:8,z:3,r:1.6})},
 step(dt){const L=S.load;P.speed=L?(S.c==='A'?3.5:4.5):6.2;S.ready=S.c==='B'?S.t<11:S.c==='C'?S.t>8:false;
  if(S.c==='B'&&S.t>11&&!S.broke){S.broke=1;API.say('ポンプがこわれた！ 直せる人がいない…');API.snd('bad')}if(S.c==='C'&&S.t>8&&!S.op){S.op=1;API.say('井戸が使えるよ！ 直す人もいる。');API.snd('good')}
  if(P.z<-19.6&&Math.abs(P.x)<4&&!L||S.ready&&!L&&dist(P,S.well)<2.5){S.load=S.cap;API.snd('pick')}
  if(L&&dist(P,{x:0,z:9.5})<2.6){S.n+=L;S.load=0;API.snd('good');API.pop('+'+L)}
  for(const g of S.goats){g.px=g.x;g.x=Math.sin(S.t*g.s*.8+g.ph)*4.2;if(S.load&&dist(P,g)<1.05&&!(S.wet>0)){S.load=0;S.wet=1;API.say('ばしゃっ！ 水がこぼれた。');API.snd('bad')}}S.wet-=dt},
 draw(t){for(const g of S.goats)G.d(M.goat,g.x,0,g.z,g.x>g.px?1.57:-1.57);G.d(M.tank,0,0,9.5);G.d(M.bucket,1.6,0,9.6);if(S.c==='B'||S.c==='C'){G.d(M.well,8,0,3,0,S.c==='C'&&S.t<8?[1,Math.max(.15,S.t/8),1]:1,{rz:S.broke?.16:0});if(S.c==='C')person(9.9,0,3.6,-1,Math.sin(t*4)*.4,'#3fae6a',2)}stack(Array(S.load).fill('bucket'),.5);person(-4,0,9,.6,0,'#e77fa8',2);person(3.6,0,11.3,-.6,0,'#7bc47f',1)},
 hint:()=>S.load?{x:0,z:9.5}:S.ready?S.well:{x:0,z:-21},hud:()=>`水 ${S.n} / 8 はい`,score:()=>S.n},

{id:'food',who:{n:'店長のハルさん',k:1,c:'#3fae6a'},pose:[0,-3],q0:'今日も、こんなにのこってしまった。まだ食べられるのになあ。',q1:'あまった分を、だれかがおいしく食べてくれた。それがうれしいよ。',at:[0,9],amb:['petal','#ffc2d1'],met:'食べられた食べ物',name:'食べ物レスキュー',place:'日本の とある町',lon:137,lat:36.5,goal:75,unit:'%',max:100,sky:'#ffe3b8',icon:'onigiri',
 task:'お店の食べ物を、輪が赤くなる前に食卓へ。一度に3つまで。',lead:'食べ物がどんどんとどく町。でも食べきれないと、ごみになる。',
 ask:'食卓は、14こでおなかいっぱい。何を変える？',
 ch:[{k:'A',n:'もっと速く運ぶ',d:'足が速くなり、一度に5つ持てる。',r:'たくさん運べた。でも食卓はすぐおなかいっぱい。多すぎる食べ物は、急いでもあまってしまう。'},
 {k:'B',n:'食べる分だけ仕入れる',d:'とどく食べ物の数をへらす。',r:'とどく数がへり、すてる数もへった。ただ、売り切れでがっかりするお客さんもいた。'},
 {k:'C',n:'フードバンクと組む',d:'あまった食べ物を、必要な人にとどける車が来る。',r:'おなかがすいている人に食べ物がとどいた。運ぶ人やお金、安全に配る決まりも必要になる。'}],
 fact:{big:'6億4500万人',sub:'おなかをすかせている人（2025年）。世界の13人に1人くらい',body:'いっぽう日本では、まだ食べられるのにすてられた食べ物が1年に461万トン（令和6年度）。1人が毎日おにぎり1こ分をすてている計算だ。すてるのをやめれば、すぐに遠くの人のごはんになるわけではない。おなかがすく原因には、まずしさ、争い、きびしい天気などがある。',good:'世界でおなかをすかせている人は、3年続けてへっている。日本の食品ロスも、へってきた。',src:'国連5機関「SOFI 2026」、消費者庁',url:'https://www.caa.go.jp/policies/policy/consumer_policy/information/food_loss/education/'},
 talk:{q:'お店のたなは、いつも商品でいっぱいがいい？',a:['いつも買えるほうがいい','売り切れても、しかたない'],b:['こまる人がへる。でも、あまった分はどうする？','ごみはへる。でも、おそい時間に買う人はどうする？']},
 act:['すぐ食べる物は、たなの手前から取る','食べられる量だけよそう','冷蔵庫の中を家の人と見る'],
 make(b){B.ground(b,-26,26,-20,18,['#ecd3a8']);B.path(b,-26,-3,26,-3,5,'#8c97a1');for(let x=-24;x<25;x+=4)b.box(x,.03,-3,1.8,.02,.2,'#fff');
  [[-15,'#ff8a5c','#5ec2d6'],[-7.5,'#7fc8a9','#ff5a3c'],[0,'#ffd23f','#2f8fe0'],[7.5,'#f4a6bd','#3fae6a'],[15,'#8fb9ea','#ff5a3c']].forEach(([x,w,r])=>{b.box(x,0,-16,7,5.5,4,w);b.box(x,1,-13.95,5.6,1.9,.1,'#fff6d8');for(let i=0;i<7;i++)b.quad([x-3.5+i,2.9,-12.4],[x-2.5+i,2.9,-12.4],[x-2.5+i,3.7,-14],[x-3.5+i,3.7,-14],i%2?'#fff':r);b.box(x,4,-13.9,4.6,1,.14,'#fff')});
  for(const x of[-16,-10,10,16])B.tree(b,x,14,1.2,'#58ad5e');for(const x of[-13,13])B.tree(b,x,4,1);for(let i=0;i<7;i++){const h=rand(8,14),x=-24+i*8;b.box(x,0,-24,6,h,4,pick(['#e9cfa6','#d9c0b0','#c7d3dc']));for(let j=0;j<4;j++)for(let q=0;q<3;q++)b.box(x-1.8+q*1.8,6+j*1.7,-21.95,1,1,.06,j*q%2?'#fff1b8':'#7fa6bd')}for(const x of[-11.2,-3.8,3.8,11.2]){B.lamp(b,x,-6.2);b.box(x,0,-12.6,1.2,.5,.6,'#a9683c');for(let i=0;i<4;i++)b.ball(x-.42+i*.28,.68,-12.6,.2,.22,.2,[pick(['#ff8fa8','#ffd23f','#fff','#5fae58']),.95],6,5)}for(let i=0;i<4;i++)B.bunting(b,-15+i*7.5,5.1,-13.7,-7.5+i*7.5,5.1,-13.7,9);b.box(-18.6,0,-13,1.4,2.3,.9,'#e2402c');b.box(-18.6,1,-12.53,1.1,1,.05,'#eaf6fa');for(let i=0;i<8;i++)b.cyl(-19+i%4*.27,1.1+(i>>2)*.45,-12.5,.09,.09,.32,pick(['#2f8fe0','#ffd23f','#3fae6a']),7);for(let x=-20;x<=20;x+=2.2)b.box(x,0,13,1.9,.7,.7,['#5fae58',.95]);B.tufts(b,60,-22,22,11,14,'#5fae58',()=>1,['#ff8fa8','#fff'])},
 init(){P.x=0;P.z=5;S.items=[];S.load=[];S.sp=0;S.ate=0;S.lost=0;S.table=0;S.solid=[{x:0,z:9,r:2.7},...[-10,-5,0,5,10].map(x=>({x,z:-10,r:.95}))];if(S.c==='C')S.solid.push({x:-13,z:-1,r:1.7});S.gap=S.c==='B'?2.4:1.45;S.cap=S.c==='A'?5:3},
 step(dt){P.speed=S.c==='A'?8.4:6.4;S.sp-=dt;if(S.sp<0&&S.t<T-7){S.sp=S.gap;const f=[-10,-5,0,5,10].flatMap(x=>[x-.5,x+.5]).filter(x=>!S.items.some(i=>i.x===x));if(f.length)S.items.push({x:pick(f),z:-10,l:13,m:pick(FOOD)});else S.lost++}
  S.items=S.items.filter(i=>{i.l-=dt;if(i.l<0){S.lost++;API.snd('bad');API.pop('すてられた');return false}if(S.load.length<S.cap&&dist(P,i)<2.1){S.load.push(i.m);API.snd('pick');return false}return true});
  if(S.load.length&&dist(P,{x:0,z:9})<3.8){if(S.table<14){const k=Math.min(14-S.table,S.load.length);S.table+=k;S.ate+=k;S.load.splice(0,k);API.snd('good');API.pop('+'+k);if(S.table===14)API.say(S.c==='C'?'食卓はいっぱい。フードバンクの車へ！':'食卓は、おなかいっぱい！')}if(S.load.length&&S.table>=14&&S.c!=='C'){S.lost+=S.load.length;S.load=[];API.snd('bad');API.pop('食べきれない')}}
  if(S.c==='C'&&S.load.length&&dist(P,{x:-13,z:-1})<3){S.ate+=S.load.length;API.pop('+'+S.load.length);S.load=[];API.snd('good')}},
 draw(t){for(const x of[-10,-5,0,5,10])G.d(M.shelf,x,0,-10);for(const i of S.items){G.d(M[i.m],i.x,.92,-9.9);const k=i.l/13;G.d(M.ring,i.x,.95,-9.9,0,.48,{t:k<.35?'#ff2f2f':k<.65?'#ffb300':'#2fae5f',g:.8})}
  G.d(M.table,0,0,9);for(let i=0;i<7;i++){const a=i/7*6.28;G.d(M.plate,Math.sin(a)*1.7,1.04,9+Math.cos(a)*1.7);person(Math.sin(a)*3.1,0,9+Math.cos(a)*3.1,a+3.14,0,FRIEND[i],i%4,1)}if(S.c==='C'){G.d(M.bank,-13,0,-1,.2);person(-10.6,0,.3,.8,Math.sin(t*5)*.3,'#3fae6a',3)}stack(S.load)},
 hint(){const n=S.load.length;if(n>=S.cap||n&&(!S.items.length||S.items.every(i=>i.l>9)))return S.c==='C'&&(S.table>=14||P.x<-6)?{x:-13,z:-1}:{x:0,z:9};const i=[...S.items].sort((a,b)=>(a.l+dist(P,a)*.3)-(b.l+dist(P,b)*.3))[0];return i||{x:0,z:-8}},
 hud(){return`食べた ${S.ate}　すてた ${S.lost}`},score:()=>S.ate+S.lost?Math.round(S.ate/(S.ate+S.lost)*100):0},

{id:'sea',who:{n:'漁師のカイさん',k:1,c:'#2f8fe0'},pose:[-10,-17.2],q0:'今日のあみには、魚よりごみが多かった。海は、ぜんぶつながっているんだ。',q1:'川の上のほうの町の人たちも、手伝いに来てくれたよ。',at:[4,-6],amb:['gull','#ffffff'],met:'海のきれいさ',name:'海ごみパトロール',place:'川と海がつながる港',lon:-150,lat:18,goal:85,unit:'%',max:100,sky:'#a9e4ee',icon:'boat',
 task:'船でごみを拾って、右の港へ運ぼう。一度に6つまで。',lead:'海にうかぶごみ。どこから来るのか、よく見てみよう。',
 ask:'拾っても、川からまた流れてくる。何を変える？',
 ch:[{k:'A',n:'大きな船にする',d:'広く拾えて、一度に14こ積める。',r:'たくさん拾えた。でも、ごみは流れ続ける。船をずっと走らせるお金と燃料もかかる。'},
 {k:'B',n:'川の出口に、あみをはる',d:'多くのごみを、海に出る前に止める。',r:'海に出るごみが大きくへった。ただ、あみにたまったごみを毎日かたづける人が必要だ。'},
 {k:'C',n:'使いすてをへらす',d:'町のくらしを変える。きき目はゆっくり出る。',r:'すぐには変わらなかったけれど、後になるほど流れるごみがへった。元からへらすと、ずっときく。'}],
 fact:{big:'1900万〜2300万トン',sub:'毎年、湖・川・海に流れ出すプラスチックごみ',body:'プラスチックは軽くてじょうぶで、病院や食べ物を守るためにも役立っている。でも自然の中では、なくなるまでとても長い時間がかかる。生き物がまちがえて食べたり、からまったりする。',good:'世界の国々が集まって、プラスチックごみをへらす約束を話し合ってきた。',src:'国連環境計画（UNEP）',url:'https://www.unep.org/topics/ocean-seas-and-coasts/ecosystem-degradation-pollution/plastic-pollution-and-marine-litter-0'},
 talk:{q:'使いすてプラスチックは、全部なくすべき？',a:['できるだけなくす','必要な所では使う'],b:['ごみは大きくへる。でも、病院や、体の不自由な人のストローは？','便利さを守れる。でも、「必要」はだれが決める？']},
 act:['水とうやマイバッグを使う','ごみを、町の決まり通りに分ける','家のプラスチックごみを1週間数える'],
 make(b){b.quad([-40,-.02,40],[40,-.02,40],[40,-.02,-15],[-40,-.02,-15],[.1,.64,.76,.25]);b.quad([-2.6,-.01,-15],[2.6,-.01,-15],[2.6,-.01,-40],[-2.6,-.01,-40],[.16,.68,.78,.25]);
  for(const s of[-1,1]){const a=s<0?-36:3,e=s<0?-3:36;B.ground(b,a,e,-40,-16,['#7cc26a','#74ba63','#86ca72'],.5,2.2);b.quad([a,.5,-16],[e,.5,-16],[e,-.1,-13.4],[a,-.1,-13.4],'#f6dfa4')}
  [[-8,-20,'#fff','#ff5a3c'],[-14,-19,'#ffe9b5','#2f8fe0'],[-20,-21,'#fff','#3fae6a'],[7,-21,'#ffe9b5','#ff5a3c'],[20,-20,'#fff','#ffb13d'],[-9,-27,'#fff','#2f8fe0'],[8,-28,'#fff','#3fae6a']].forEach(([x,z,w,r])=>b.at(0,.5,0,0,1,()=>B.house(b,x,z,rand(-.3,.3),w,r,1.1)));for(const[x,z]of[[-5,-23],[-17,-24],[5,-24],[25,-22],[-24,-18],[12,-24]])b.at(0,.5,0,0,1,()=>B.tree(b,x,z,1.3));for(let i=0;i<6;i++)B.hill(b,-30+i*12,-44,10,rand(6,11),'#5aa866');
  b.box(13,-.2,-12.5,4,.7,6,'#a9683c');b.box(13,.5,-14.4,3,1.3,1.6,'#3fae6a');b.box(13,1.8,-14.4,3.1,.15,1.7,'#fff');for(const x of[11.2,14.8])b.cyl(x,-.4,-9.8,.18,.18,1.5,'#7b4a2e',7);b.at(0,.5,0,0,1,()=>{B.tufts(b,260,-30,30,-34,-17,'#5aa84e',x=>Math.abs(x)>3.4,['#fff','#ffd23f','#ff8fa8']);b.cyl(-15.5,0,-17,1.3,.85,6.4,'#ffffff',16);for(const y of[1.2,3.4])b.cyl(-15.5,y,-17,1.27-y*.07,1.2-y*.07,1.1,'#f0452a',16);b.cyl(-15.5,6.4,-17,1.15,1.15,.2,'#34506e',16);b.cyl(-15.5,6.6,-17,.6,.6,.9,'#ffe9a3',12);b.cyl(-15.5,7.5,-17,.9,0,.8,'#f0452a',16)});for(let i=0;i<18;i++){const x=(i%2?1:-1)*(3.6+rnd()*18);if(x>9.5&&x<17)continue;b.ball(x,-.1,-13.2+rnd()*.9,.35+rnd()*.5,.3+rnd()*.3,.4,'#a7a196',7,5)}for(let i=0;i<5;i++)b.box(11.6+(i%3)*.75,.5+(i>2?.55:0),-11.7,.6,.5,.6,'#d9a566')},
 init(){P.x=8;P.z=-2;P.boat=1;S.lit=[];for(let i=0;i<10;i++)S.lit.push(this.junk(rand(-14,14),rand(-8,10)));S.load=0;S.sp=0;S.solid=[{x:13,z:-12.5,r:2.4}];S.turt=[0,1,2].map(i=>({a:i*2,x:0,z:0}));S.cap=S.c==='A'?14:6;S.held=0},
 junk:(x,z,vx=0,vz=0)=>({x,z,vx,vz,m:pick(JUNK),p:rand(0,6)}),bound:{x0:-17,x1:17,z0:-12.4,z1:12},
 step(dt){P.speed=S.c==='A'?6.4:7;S.sp-=dt;if(S.sp<0){S.sp=S.c==='C'?.7+S.t*.055:.7;const j=this.junk(rand(-1.5,1.5),-19,0,4.2);S.lit.push(j)}
  S.lit=S.lit.filter(j=>{if(!j.out&&j.z>-13.4){if(S.c==='B'&&Math.random()<.68){S.held++;return false}j.out=1;j.vx=rand(-5,5);j.vz=rand(2,6.5)}j.x+=j.vx*dt;j.z+=j.vz*dt;if(j.out){j.vx*=1-.45*dt;j.vz*=1-.45*dt}j.x=Math.max(-16.5,Math.min(16.5,j.x+Math.sin(S.t+j.p)*.15*dt));j.z=Math.min(11.5,j.z);
   if(S.load<S.cap&&dist(P,j)<(S.c==='A'?2.4:1.5)){S.load++;API.snd('pick');if(S.load===S.cap)API.say('いっぱい！ 右の港でおろそう。');return false}return true});
  if(S.load&&dist(P,{x:12,z:-9.5})<3){API.pop('−'+S.load);S.n+=S.load;S.load=0;API.snd('good')}
  for(const u of S.turt){u.a+=dt*.25;u.ox=u.x;u.oz=u.z;u.x=Math.sin(u.a*1.3+u.a)*11;u.z=2+Math.cos(u.a*1.7)*7}},
 draw(t){for(const j of S.lit)G.d(M[j.m],j.x,-.05+Math.sin(t*2+j.p)*.08,j.z,j.p,1.25,{rz:.9});for(const u of S.turt)G.d(M.turtle,u.x,-.02,u.z,Math.atan2(u.x-u.ox,u.z-u.oz));if(S.c==='B'){G.d(M.net,0,0,-13);for(let i=0;i<Math.min(S.held,18);i++)G.d(M[JUNK[i%3]],((i*7)%9-4)*.55,0,-13.9-(i%4)*.5,i,1.1,{rz:1})}G.d(M.boat,P.x,Math.sin(t*2)*.07,P.z,P.ry,S.c==='A'?1.5:1.1,{rz:Math.sin(t*1.7)*.05});for(let i=0;i<Math.min(S.load,14);i++){const a=P.ry,ox=((i%3)-1)*.45,oz=.2+((i/3|0)%2)*.5;G.d(M[JUNK[i%3]],P.x+Math.cos(a)*ox+Math.sin(a)*oz,.75+(i/6|0)*.35,P.z-Math.sin(a)*ox+Math.cos(a)*oz,i,.8)}},
 hint(){if(S.load>=S.cap)return{x:12,z:-9.3};return S.lit.filter(j=>j.out||j.z>-12).sort((a,b)=>dist(P,a)-dist(P,b))[0]||{x:0,z:-9}},
 hud:()=>`海のごみ ${S.lit.length}　船 ${S.load}/${S.cap}`,score:()=>Math.max(0,100-S.lit.filter(j=>j.out||j.z>-12).length*3)},

{id:'school',who:{n:'リタ',k:0,c:'#e77fa8'},pose:[0,-5],q0:'教室に、空いているいすがあるの。その子は今日、どこにいるのかな。',q1:'となりの席に、新しい友だちが来たよ！',at:[0,8],amb:['petal','#fff3a0'],met:'学校に来られた子',name:'学校へ行こう',place:'山あいの とある村',lon:84,lat:27,goal:7,unit:'人',max:10,sky:'#cdeafc',icon:'school',
 task:'子どもに近づくと、ついてくる。学校までいっしょに行こう。',lead:'「学校へ行こう！」と声をかける。でも、来られない子がいる。',
 ask:'来られない理由は、一人ひとりちがった。何をする？',
 ch:[{k:'A',n:'スクールバスを走らせる',d:'家が遠い子を、バスで送る。',r:'遠くの子は来られた。でも、仕事がある子や、階段でこまる子は、そのままだった。'},
 {k:'B',n:'学校と給食を無料にする',d:'お金の心配をなくし、家の人とも話す。',r:'働いていた子が来られるようになった。でも、遠さや階段の問題はのこった。'},
 {k:'C',n:'一人ひとりの話を聞く',d:'近くで少し待って理由を聞き、合う方法をさがす。',r:'話を聞く時間はかかったけれど、その子に合う手助けができた。聞く人を、ふだんからふやしておくことも必要だ。'}],
 fact:{big:'2億7300万人',sub:'学校に通っていない子どもや若者（2024年）。学校に行くとしごろの6人に1人',body:'理由は、争い、まずしさ、家の仕事、学校の遠さ、体の不自由、女の子だから、などさまざま。いくつも重なることもある。日本にも、いろいろな理由で学校に行きづらい子がいる。行けないのは、その子のせいではない。',good:'2000年から2024年の間に、世界の小学校から高校に通う人は3億2700万人ふえた。',src:'UNESCO 2026年の報告',url:'https://news.un.org/en/story/2026/03/1167200'},
 talk:{q:'家の仕事を手伝うために、学校を休む子がいたら？',a:['まず学校に来てもらう','まず家のくらしを助ける'],b:['学ぶ権利が守られる。でも、家の人がこまったら？','安心して通えるようになる。でも、その間の勉強は？']},
 act:['こまっている子に「どうしたの？」と聞く','学校の中で、使いにくい場所をさがす','読み終わった本を、ほかの人にゆずる'],
 make(b){B.ground(b,-28,28,-32,18,['#93cc6c','#8bc565','#9bd375']);B.path(b,0,6,0,-28,2.6,'#eed9a5');B.path(b,-20,-8,20,-8,2.2,'#eed9a5');B.path(b,-18,-20,18,-20,2,'#eed9a5');for(const[x,z,w,r]of this.homes)B.house(b,x,z-2.6,0,w,r,.95);for(let i=0;i<26;i++){const x=rand(-26,26),z=rand(-31,14);if(Math.abs(x)>4&&!this.homes.some(h=>Math.abs(h[0]-x)<4&&z-h[1]<3&&z-h[1]>-6)&&(z<3||Math.abs(x)>9))B.pine(b,x,z,rand(.8,1.4))}for(let i=0;i<6;i++){const x=-32+i*13;b.cyl(x,-1,-42,12,0,rand(14,22),'#7fa8b8',7,true)}for(const s of[-1,1])for(let i=0;i<7;i++){b.box(s*(5+i*1.5),0,6.6,.13,.95,.13,'#fff');b.box(s*(5.6+i*1.5),.55,6.6,1.5,.1,.06,'#fff')}B.tufts(b,420,-24,24,-28,14,'#6fb04c',(x,z)=>Math.abs(x)>1.7&&Math.abs(z+8)>1.4&&Math.abs(z+20)>1.3&&!this.homes.some(h=>Math.abs(h[0]-x)<2.1&&z-h[1]<-.8&&z-h[1]>-4.6),['#fff','#ffd23f','#ff8fa8','#b79cf0']);for(const x of[-5,5])b.cyl(x,0,8,.1,.08,5,'#f4f6f7',8);B.bunting(b,-5,4.9,8,5,4.9,8,14);b.cyl(-6.5,0,9,.08,.08,2.2,'#7b8a94',6);b.cyl(-9.5,0,9,.08,.08,2.2,'#7b8a94',6);b.box(-8,2.15,9,3.2,.1,.1,'#ff5a3c');for(const x of[-8.7,-7.3]){for(const q of[-.25,.25])b.box(x+q,.6,9,.03,1.55,.03,'#889');b.box(x,.55,9,.65,.07,.35,'#ffd23f')}b.box(-9,0,-8.9,18,.02,.01,'#eed9a5')},
 homes:[[-6,-4,'#fff3d6','#ff5a3c'],[7,-3,'#ffe1c4','#2f8fe0'],[-14,-6,'#fff','#ffb13d'],[14,-5.5,'#fff3d6','#3fae6a'],[-7,-13,'#ffe1c4','#2f8fe0'],[8,-13,'#fff','#ff5a3c'],[17,-13,'#fff3d6','#ffb13d'],[-15,-21,'#fff','#3fae6a'],[0,-25,'#ffe1c4','#ff5a3c'],[14,-22,'#fff','#2f8fe0']],
 init(){P.x=0;P.z=3;const why=['ok','step','ok','work','ok','work','step','far','far','far'];S.kids=this.homes.map(([x,z],i)=>({hx:x+1.2,hz:z,x:x+1.2,z,w:why[i],st:'home',h:0,k:i%4,c:FRIEND[i%7],ph:0,ry:0}));S.solid=[{x:0,z:10.4,r:3.2}];S.tail=[];S.busy=0},
 step(dt){P.speed=6.6;const gate={x:0,z:6.5};S.tail=[];
  for(const k of S.kids){const d=dist(P,k),ox=k.x,oz=k.z;
   if(k.st==='home'){k.cool=(k.cool||0)-dt;const fix=k.w==='ok'||k.done||S.c==='A'&&k.w==='far'||S.c==='B'&&k.w==='work';if(d<2.3&&k.cool<=0){if(S.c==='C'&&k.w!=='ok'&&!k.done){k.h+=dt;k.msg='話を聞いているよ…';if(k.h>.9){k.done=1;k.msg={far:'自転車があれば行ける！',work:'仕事の相談をして、行ける！',step:'スロープがあれば行ける！'}[k.w];k.mt=2.5;API.snd('good')}}
     else if(k.w==='work'&&!fix){k.msg='仕事があって、行けないんだ。';k.mt=2.5;k.cool=4;API.snd('bad')}
     else if(k.w==='far'&&S.c==='A'){k.st='bus';k.bt=0;k.msg='バスで行ける！';k.mt=2;API.snd('good')}
     else{k.st='go';API.snd('pick');k.msg='行きたい！';k.mt=1.5}}else if(k.h&&!k.done)k.h=Math.max(0,k.h-dt)}
   else if(k.st==='go'){const f=S.tail.at(-1)||P;S.tail.push(k);const q=dist(f,k);if(q>1.15){const m=Math.min(q-1.1,7.2*dt);k.x+=(f.x-k.x)/q*m;k.z+=(f.z-k.z)/q*m}
     if(k.w==='far'&&!k.done&&S.c!=='A'&&dist(k,{x:k.hx,z:k.hz})>11){k.st='back';k.msg='遠くて、もう歩けない…';k.mt=2.5;API.snd('bad')}
     else if(dist(k,gate)<3.4){if(k.w==='step'&&!k.done){k.st='stuck';k.msg='階段が、のぼれない…';k.mt=9;k.x=S.stk?3.4:-3.4;S.stk=1;k.z=6.4;API.snd('bad')}else{k.st='in';S.n++;API.snd('good');API.pop('+1')}}}
   else if(k.st==='back'){const q=Math.hypot(k.hx-k.x,k.hz-k.z);if(q<.3){k.st='home';k.cool=5}else{k.x+=(k.hx-k.x)/q*4*dt;k.z+=(k.hz-k.z)/q*4*dt}}
   else if(k.st==='bus'){k.bt+=dt/4;const e=Math.min(1,k.bt);k.x=k.hx+(4.5-k.hx)*e;k.z=k.hz+1+(6-k.hz-1)*e;if(e>=1){k.st='in';S.n++;API.snd('good');API.pop('+1')}}
   k.mt=(k.mt||0)-dt;const mv=Math.hypot(k.x-ox,k.z-oz);if(mv>.005){k.ph+=mv*2.6;k.ry=Math.atan2(k.x-ox,k.z-oz)}else k.ph=0}},
 draw(t){G.d(M.school,0,0,10.4,3.14);if(S.kids.some(k=>k.w==='step'&&k.done))G.d(M.ramp,0,0,7.6,3.14);for(const k of S.kids)if(k.st==='bus')G.d(M.bus,k.x,0,k.z,k.ry,.9);else if(k.st!=='in')person(k.x,0,k.z,k.ry,k.ph,k.c,k.k,0);else person((S.kids.indexOf(k)-4.5)*.85,0,5.4+(S.kids.indexOf(k)%2)*.6,3.14,Math.sin(t*6+k.hx)*.5,k.c,k.k)},
 labels:()=>S.kids.filter(k=>k.st!=='in'&&(k.mt>0||S.c==='C'&&k.h&&!k.done&&k.st==='home')).map(k=>({x:k.x,y:2.3,z:k.z,t:k.msg})),
 hint(){if(S.tail.length>=3)return{x:0,z:6.5};const o=S.kids.filter(k=>k.st==='home'&&!(k.cool>0)&&(S.c==='C'||k.w==='ok'||k.w==='step'||k.w==='far'||S.c==='B'||!k.msg)).sort((a,b)=>dist(P,a)-dist(P,b))[0];return o||{x:0,z:6.5}},
 hud:()=>`学校に来た子 ${S.n} / 10人`,score:()=>S.n},

{id:'climate',who:{n:'発明ずきのノア',k:3,c:'#9a86dd'},pose:[0,-1.5],q0:'おじいちゃんが子どものころより、夏が暑いんだって。何が変わったんだろう？',q1:'1つずつは小さいけれど、合わせると大きかったね。',at:[0,-4],amb:['petal','#d8f2b0'],met:'CO2をおさえた度合い',name:'まちの明かりとCO2',place:'とある大きなまち',lon:-98,lat:41,goal:55,unit:'%',max:100,sky:'#c4e2f4',icon:'blade',pick:2,
 task:'だれもいない家の明かりを消そう。人がいる家は、そのまま。',lead:'電気を作る時などに出るCO2は、地球をあたためる。',
 ask:'明かりを消すだけでは足りない。2つ組み合わせよう。',
 ch:[{k:'A',n:'むだな電気が止まる家',d:'明かりが自動で消え、家は熱をにがしにくい。',r:'使う電気がへった。'},
 {k:'B',n:'太陽と風で電気を作る',d:'発電で出るCO2が少ない。夜や風のない日のそなえがいる。',r:'電気を作る時のCO2がへった。電気をためるしくみや、作る場所の話し合いも必要だ。'},
 {k:'C',n:'森を守り、木を植える',d:'木がCO2をすう。育つまで時間がかかる。',r:'森がCO2をすってくれた。ただ、木は育つのに何十年もかかる。'}],
 fact:{big:'約1.43℃',sub:'2025年の地球の平均気温。昔（1850〜1900年ごろ）とくらべて上がった温度',body:'2015年から2025年までの11年は、記録の中でいちばん暑い11年だった。おもな原因は、石油・石炭・ガスを燃やすなど、人の活動で出るCO2など。強い暑さや大雨がふえると、くらしや作物、生き物にえいきょうが出る。',good:'CO2を出すのをへらせば、気温の上がり方を小さくできる。0.1℃でも小さくすることに意味がある。',src:'世界気象機関（WMO）2026年の報告',url:'https://wmo.int/media/press-release/wmo-confirms-2025-was-one-of-warmest-years-record'},
 talk:{q:'CO2をへらすお金は、どの国が多く出すのがいい？',a:['昔からたくさん出してきた国','今、たくさん出している国'],b:['これまでの責任を考えている。でも、今ふえている分は？','今の量を早くへらせる。でも、これから豊かになりたい国は？']},
 act:['使わない明かりを消す','近い所へは歩くか自転車で行く','長く使える物をえらぶ'],
 make(b){B.ground(b,-28,28,-26,18,['#a7cf86','#a0c97f','#add58c']);for(const z of[-14,-4,6])B.path(b,-20,z,20,z,3.4,'#8c97a1');B.path(b,0,12,0,-19,3.4,'#8c97a1',.04);for(const[x,z,c,r]of this.homes)b.at(x,0,z,0,1,()=>{b.box(0,0,0,3.6,3.4,3,c);b.box(0,3.4,0,4,.3,3.4,r);b.box(0,0,1.5,.8,1.5,.06,'#7b4a2e');for(const wx of[-.85,.85])for(const y of[.9,2.2])b.box(wx,y-.05,1.48,.92,.87,.06,'#34506e')});b.box(19,0,-20,6,4,4,'#98a2ab');for(const x of[17.5,20.5])b.cyl(x,0,-20,1.1,.8,8,'#d5dade',12);for(let i=0;i<8;i++){const h=rand(5,13),x=-26+i*6;b.box(x,0,-29,4.6,h,3,pick(['#b9cbd8','#cfdae2','#a8bfd0']));for(let y=1;y<h-1;y+=1.4)for(const q of[-1.4,0,1.4])b.box(x+q,y,-27.47,.8,.8,.05,rnd()<.45?'#ffe9a3':'#6f93ab')}for(const x of[-11,-3,3,11])for(const z of[-11.7,-1.7,8.3])B.lamp(b,x,z);for(const[x,z]of[[-11,-7.5],[11,-7.5],[-11,2.6],[11,2.6],[-18.5,-7],[18.5,-7],[-18.5,3],[18.5,3],[-13,11],[13,11]])B.tree(b,x,z,.95,pick(['#4f9f4c','#6bb255','#3f9158']));B.tufts(b,240,-24,24,-24,15,'#6fae4c',(x,z)=>Math.abs(x)>2.2&&[-14,-4,6].every(q=>Math.abs(z-q)>2.2),['#fff','#ffd23f']);for(const z of[-14,-4,6])for(let x=-19;x<20;x+=3)if(Math.abs(x)>2)b.box(x,.05,z,1.2,.012,.14,'#ffffff')},
 homes:[[-15,-9.5,'#ffd9a8','#e2553d'],[-7,-9.5,'#fff3d6','#2f8fe0'],[7,-9.5,'#ffc6b0','#3fae6a'],[15,-9.5,'#fff','#e2553d'],[-15,.8,'#fff','#3fae6a'],[-7,.8,'#ffe08a','#e2553d'],[7,.8,'#fff3d6','#ffb13d'],[15,.8,'#ffd9a8','#2f8fe0'],[-7,11,'#ffc6b0','#2f8fe0'],[7,11,'#fff','#e2553d']],
 init(){P.x=0;P.z=5;S.hs=this.homes.map(([x,z],i)=>({x,z:z+2.6,s:i%3===0?'need':i%3===1?'waste':'off',t:rand(3,8)}));S.solid=this.homes.map(([x,z])=>({x,z,r:2.35}));S.co=22;S.puffs=[]},
 step(dt){P.speed=7;const c=S.c||'',A=c.includes('A'),BB=c.includes('B'),C=c.includes('C');let lit=0;for(const h of S.hs){h.t-=dt;if(h.s==='off'&&h.t<0){h.s=Math.random()<.68?'waste':'need';h.t=h.s==='need'?rand(6,9):99;h.w=0}else if(h.s==='need'&&h.t<0){h.s='waste';h.w=0}
    if(h.s==='waste'){h.w=(h.w||0)+dt;if(A&&h.w>1.5||dist(P,h)<1.7){if(!(A&&h.w>1.5)){API.snd('good');API.pop('消した');S.n++}h.s='off';h.t=rand(5,10)}}else if(h.s==='need'&&dist(P,h)<1.6&&!(h.m>0)){h.m=2}h.m=(h.m||0)-dt;if(h.s!=='off')lit++}
  S.lit=lit;S.co=Math.max(0,Math.min(100,S.co+dt*((.5+lit*.2)*(BB?.42:1)*(A?.82:1)-(C?Math.min(.5,S.t*.02):0))));if((S.ps=(S.ps||0)-dt)<0){S.ps=BB?1.3:.45;S.puffs.push({x:Math.random()<.5?17.5:20.5,y:8,z:-20,a:0})}S.puffs=S.puffs.filter(p=>(p.a+=dt)<7);for(const p of S.puffs){p.y+=dt*1.1;p.x-=dt*1.6}},
 skyf:()=>{const k=S.co/100,a=[.77,.89,.96],b=[.93,.66,.47];return a.map((v,i)=>v+(b[i]-v)*k*k)},
 draw(t){for(let i=0;i<3;i++){const z=[-14,-4,6][i],d=i%2?-1:1,x=((t*(3+i)*d+i*17)%44+44)%44-22;G.d(M['car'+(i+1)],x,0,z+d*.85,d>0?1.571:-1.571,.8)}for(const h of S.hs){const z=h.z-2.6;G.d(M.win,h.x,0,z,0,1,{t:h.s==='off'?'#5b7690':h.s==='need'?'#ffe9a3':'#ffb700',g:h.s==='off'?0:1});if(h.s==='need')G.d(M.inside,h.x,0,z,0,1);if(h.s==='waste')G.d(M.ring,h.x,.08,h.z,0,1.3+Math.sin(t*5)*.12,{t:'#ff5a3c',g:.9})}for(const p of S.puffs)G.d(M.puff,p.x,p.y,p.z,p.x,.7+p.a*.28,{t:'#8d959b'});const c=S.c||'';if(c.includes('B')){for(const[x,z]of[[-21,-17],[-14,-19],[-7,-18.5]]){G.d(M.pole,x,0,z);G.d(M.blade,x,5.6,z+.2,0,.9,{rz:-t*2.4})}for(let i=0;i<3;i++)G.d(M.solar,6+i*3,0,-18)}if(c.includes('C'))for(let i=0;i<14;i++)G.d(M.sprout,(i%2?1:-1)*(20+(i%3)*2),0,-13+i*1.9,i,Math.min(1.3,.25+S.t*.026))},
 labels:()=>S.hs.filter(h=>h.m>0&&h.s==='need').map(h=>({x:h.x,y:3,z:h.z,t:'いま使っているよ'})),
 hint:()=>S.hs.filter(h=>h.s==='waste').sort((a,b)=>dist(P,a)-dist(P,b))[0]||null,hud:()=>`空気中のCO2 ${Math.round(S.co)}　消した ${S.n}`,score:()=>Math.round(100-S.co)},

{id:'refuge',who:{n:'サラ',k:0,c:'#4fb0e8'},pose:[0,7],q0:'前の町では、走るのが一番速かったの。ここでは、まだだれの名前も知らない。',q1:'今日、はじめて名前でよばれた。とてもうれしかった！',at:[0,-3],amb:['petal','#f0a03c'],met:'見つけた場所',name:'はじめての町',place:'にげてきた人をむかえる町',lon:12,lat:49,goal:5,unit:'か所',max:5,sky:'#ffdcc4',icon:'tent',pack:true,
 task:'ことばの分からない町で、たのまれた場所をさがそう。',lead:'家をはなれ、知らない国の町に着いた。かんばんが読めない。',
 ask:'こまったのは、力がないからじゃない。町は何を用意できる？',
 ch:[{k:'A',n:'ことばの教室を開く',d:'はじめに8秒勉強する。すると、かんばんが読める。',r:'勉強の時間は必要だったけれど、その後は自分の力で動けた。ことばは、ずっと役に立つ。'},
 {k:'B',n:'絵のかんばんにする',d:'ことばが分からなくても、絵で分かる。',r:'すぐに分かった。旅行の人や小さな子にも便利だ。ただ、こまかい話はことばがないと伝わらない。'},
 {k:'C',n:'町の友だちが案内する',d:'友だちが先に歩いて、道を教える。',r:'まよわずに着けて、話せる友だちもできた。友だちに会えない日のことも考えておきたい。'}],
 fact:{big:'1億1780万人',sub:'争いなどで家をはなれた人（2025年の終わり）。世界の70人に1人',body:'その半分より多くは、自分の国の中でにげている。国の外ににげて、守ってもらう必要がある人を「難民」という。それまでは、学校に通ったり働いたりする、ふつうのくらしをしていた人たちだ。',good:'2025年は、10年ぶりに数がへった。1470万人が、もとの国や地いきにもどった。ただ、もどった先のくらしが大変な人もいる。',src:'国連難民高等弁務官事務所（UNHCR）2026年の報告',url:'https://www.unhcr.org/globaltrends'},
 talk:{q:'にげてきた人を、どの国がむかえるのがいい？',a:['近くの国','世界の国で分け合う'],b:['早くにげられて、帰りやすい。でも、近くの国だけが大変にならない？','ひとつの国の重さがへる。でも、行き先を自分で選べる？']},
 act:['「こんにちは」を3つの国のことばで覚える','学校のかんばんを、絵でも分かるようにする','はじめて会う子に、自分から声をかける'],
 make(b){B.ground(b,-26,26,-24,18,['#e8bf8a']);b.cyl(0,0,-3,3,3,.35,'#cbbfb0',20);b.cyl(0,.3,-3,2.6,2.6,.1,[.2,.66,.8,.25],20);b.cyl(0,.3,-3,.4,.3,1.6,'#cbbfb0',10);this.homes.forEach(([x,z,w,r],i)=>b.at(x,0,z,Math.atan2(-x,-3-z),1.15,()=>{b.box(0,0,0,4,3,3,w);b.quad([-2.3,2.9,1.9],[2.3,2.9,1.9],[2.3,4.6,0],[-2.3,4.6,0],r);b.quad([2.3,2.9,-1.9],[-2.3,2.9,-1.9],[-2.3,4.6,0],[2.3,4.6,0],r);b.tri([2,3,1.5],[2,3,-1.5],[2,4.5,0],w);b.tri([-2,3,-1.5],[-2,3,1.5],[-2,4.5,0],w);b.box(0,0,1.5,1,1.8,.1,'#7b4a2e');for(const s of[-1.35,1.35])b.box(s,1,1.5,.7,.9,.08,'#8fd3ec')}));for(let i=0;i<9;i++)B.tree(b,-24+i*6,-22,1.4,pick(['#e8a13d','#d97b3a','#8fb04e']));for(const x of[-19,19])for(const z of[-10,-1,8])B.tree(b,x,z,1.2,'#e8a13d');for(let i=0;i<8;i++){const a=i*.785+.39;B.lamp(b,Math.sin(a)*7.6,-3+Math.cos(a)*7.6)}for(let i=0;i<8;i++){const a=i*.785+.39,c=a+.785;B.bunting(b,Math.sin(a)*7.6,3.3,-3+Math.cos(a)*7.6,Math.sin(c)*7.6,3.3,-3+Math.cos(c)*7.6,9)}for(const[x,z,c]of[[-4.6,1.4,'#f0452a'],[4.6,1.4,'#2f7fb8']]){b.box(x,0,z,1.9,.85,.9,'#c08a55');for(let i=0;i<8;i++)b.ball(x-.7+(i%4)*.47,.98,z-.2+(i>>2)*.4,.19,.18,.19,pick(['#e8402f','#ffb13d','#7bb84f']),7,5);for(const q of[-.9,.9])b.cyl(x+q,0,z-.4,.05,.05,2.1,'#7b5434',6);for(let i=0;i<4;i++)b.quad([x-1+i*.5,1.9,z+.7],[x-.5+i*.5,1.9,z+.7],[x-.5+i*.5,2.3,z-.5],[x-1+i*.5,2.3,z-.5],i%2?'#fff':c)}B.pebbles(b,90,-20,20,-20,14,'#cdb089')},
 homes:[[-13,3,'#ffc6b0','#c8442e'],[-13.5,-6,'#fff3d6','#2f7fb8'],[-8,-14,'#ffe08a','#c8442e'],[0,-17,'#fff','#3a8f5c'],[8,-14,'#ffd9a8','#2f7fb8'],[13.5,-6,'#fff','#c8442e'],[13,3,'#d7ecd2','#7a5aa8'],[7.5,10,'#fff3d6','#3a8f5c']],
 spots:['病院','学校','パン屋','役所','駅','図書館','公園の集会所','ねる所'],want:{病院:'おなかがいたい。病院へ行きたい。',学校:'学校に入る相談をしたい。',パン屋:'食べ物を買いたい。',役所:'名前をとどけ出たい。役所へ。',図書館:'本がある所へ行きたい。',ねる所:'つかれた。ねる所へ行きたい。',駅:'家族をむかえに、駅へ行きたい。',公園の集会所:'みんなが集まる場所へ行きたい。'},
 init(){P.x=0;P.z=2;const o=[...this.spots].sort(()=>Math.random()-.5);S.h=this.homes.map(([x,z],i)=>{const a=Math.atan2(-x,-3-z);return{n:o[i],x:x+Math.sin(a)*3,z:z+Math.cos(a)*3,bx:x,bz:z,g:glyph(i)}});S.solid=[...this.homes.map(([x,z])=>({x,z,r:2.3})),{x:0,z:-3,r:3}];S.q=[...this.spots].sort(()=>Math.random()-.5).slice(0,5);S.fr=0;S.learn=S.c==='A'?8:0;S.f={x:1.5,z:3,ph:0,ry:0};if(S.c==='A')API.say('ことばの教室。いっしょに勉強しよう！')},
 tgt:()=>S.h.find(h=>h.n===S.q[S.n]),
 step(dt){S.fr-=dt;if(S.learn>0){S.learn-=dt;S.fr=.1;if(S.learn<=0){API.say('読めるようになった！');API.snd('good')}}P.speed=S.fr>0?0:6;const g=this.tgt();if(!g)return;
  for(const h of S.h){const d=dist(P,h);if(d<1.5&&!h.in){h.in=1;if(h===g){S.n++;API.snd('good');API.pop('見つけた')}else if(S.n<5&&S.fr<=0&&!(S.c&&S.c!=='A'||S.c==='A')){S.fr=2;h.no=2.2;API.snd('bad')}else if(S.fr<=0){h.no=1.5}}else if(d>2.6)h.in=0;h.no=(h.no||0)-dt}
  if(S.c==='C'){const f=S.f,q=dist(f,g),lead=dist(f,P);f.ph=0;if(q>.8&&lead<4.5){const r=route(f,g);f.x+=r[0]*6.2*dt;f.z+=r[1]*6.2*dt;f.ry=Math.atan2(r[0],r[1]);f.ph=S.t*13}}},
 draw(t){if(S.c==='C')person(S.f.x,0,S.f.z,S.f.ry,S.f.ph,'#3fae6a',1);if(S.learn>0){person(0,0,4.6,3.14,Math.sin(t*5)*.3,'#3fae6a',3);person(-1.5,0,2.4,.3,0,'#f0c33c',2);person(1.5,0,2.4,-.3,0,'#9a86dd',0)}S.h.forEach((h,i)=>{if(i%2)person(h.x+2.2,0,h.z+.6,i,Math.sin(t*3+i)*.25,FRIEND[i%7],i%4)})},
 labels:()=>S.h.map(h=>({x:h.bx,y:4.1,z:h.bz,sign:1,t:h.no>0?'「ここは、ちがうよ」':S.c==='A'&&S.learn<=0?h.n:'',h:h.no>0||S.c==='A'&&S.learn<=0?'':S.c==='B'?PIC[h.n]:h.g})),
 hint:()=>S.c==='C'?S.f:null,bot(){if(S.c)return this.tgt();const g=S.h.filter(h=>!h.v);const o=S.bt&&!S.bt.in?S.bt:S.bt=pick(S.h);return o},
 hud(){return S.n<5?this.want[S.q[S.n]]:'全部見つけた！'},score:()=>S.n}
];
// 泉をよけて歩く
function route(f,g){let x=g.x-f.x,z=g.z-f.z,l=Math.hypot(x,z)||1;x/=l;z/=l;const cx=f.x,cz=f.z+3,r=Math.hypot(cx,cz);if(r<4&&(x*cx+z*cz)<0){const s=x*cz-z*cx>0?1:-1;x=cz/r*s+cx/r*.3;z=-cx/r*s+cz/r*.3}return[x,z]}
// 作りものの文字（どこの国の文字でもない）
function glyph(n){let o='';for(let k=0;k<3;k++){const v=(n*7+k*5+3)%8,x=k*26+4;o+=`<path d="${['M0 2h18M9 2v20M2 22h14','M2 2v20h16M2 12h11','M9 2L1 22M9 2l8 20M9 12v10','M1 3q17 0 8 9t9 10','M2 2h15v10H2zM9 12v10','M9 2v20M1 8h17M4 16l10 6','M3 22V6q6-8 12 0v16','M1 12h17M5 2v10M13 12v10'][v]}" transform="translate(${x} 3)"/>`}return`<svg viewBox="0 0 82 30" width="66" height="24">${o}</svg>`}
const pic=d=>`<svg viewBox="0 0 30 30" width="32" height="32"><path d="${d}"/></svg>`;
const PIC={病院:pic('M11 3h8v8h8v8h-8v8h-8v-8H3v-8h8z'),学校:pic('M3 27V13l12-8 12 8v14zM12 27v-8h6v8M15 5V1h6'),パン屋:pic('M4 13q0-8 11-8t11 8q0 3-3 3v10H7V16q-3 0-3-3zM12 11v4M18 11v4'),役所:pic('M6 3h13l5 5v19H6zM10 13h10M10 18h10M10 23h6'),駅:pic('M7 4h16v17H7zM7 13h16M10 21l-4 6M20 21l4 6M11 17h1M18 17h1'),図書館:pic('M15 7q-5-4-12-2v19q7-2 12 2 5-4 12-2V5q-7-2-12 2zM15 7v19'),公園の集会所:pic('M9 9m-4 0a4 4 0 108 0 4 4 0 10-8 0M21 9m-4 0a4 4 0 108 0 4 4 0 10-8 0M3 26q0-9 6-9t6 9q0-9 6-9t6 9'),ねる所:pic('M3 7v19M3 21h24v5M27 21v-5H3M7 12h6v4H7z')};
const PACK=[['水','のどのかわきをふせぐ。でも重い。'],['薬','お店がなくても、体を守れる。'],['身分しょう','自分がだれかを伝えられる。手続きの時に助かる。'],['家族の写真','さみしい時の心の支え。人をさがす時にも使える。'],['けいたい電話','家族と話せる。電気がない所では使えない。'],['ぬいぐるみ','小さな子が安心できる。'],['あたたかい服','寒い夜に役立つ。'],['お金','必要な物を買える。国が変わると使えないこともある。'],['食べ物','すぐに食べられる。何日分も持つのは大変。'],['勉強の本','学校へ行けない間も学べる。']];
// 世界会議で見える「つながり」
const LINKS=[['water','school','水くみの時間がへると、学校に行く時間ができる。'],['food','climate','食べ物を作って運ぶ時にもCO2が出る。むだがへれば、CO2もへる。'],['climate','refuge','大雨や日照りで、家をはなれる人がいる。'],['sea','food','海がきれいだと、魚をとる仕事を続けられる。'],['water','climate','雨のふり方が変わると、水不足やこう水が起きやすくなる。'],['school','refuge','新しい町の学校は、ことばや友だちに出会う場所になる。'],['water','food','作物を育てるには、水がいる。'],['sea','climate','プラスチックは、作る時や燃やす時にCO2を出す。'],['school','food','給食があると、学校に通いやすくなる。']];
