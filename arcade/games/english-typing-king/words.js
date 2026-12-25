// 単語データ  en:日本語:絵  を , で区切る。1行が1ステージのテーマ
const WORLDS=[
 {id:0,name:'アルファベット草原',lv:'小1',sub:'A から Z まで'},
 {id:1,name:'みじかい ことばの森',lv:'小2',sub:'cat や sun'},
 {id:2,name:'みぢかな ことばの港',lv:'小3',sub:'apple や school'},
 {id:3,name:'うごきと ようすの火山',lv:'小4',sub:'jump や happy'},
 {id:4,name:'みじかい文の雪山',lv:'小5',sub:'I like cats.'},
 {id:5,name:'えいかいわの天空城',lv:'小6',sub:'How are you?'},
 {id:6,name:'ほしの キングタワー',lv:'上級',sub:'What do you want to eat?'}];
const RAW2=[
['どうぶつ','cat:ねこ:🐱,dog:いぬ:🐶,pig:ぶた:🐷,cow:うし:🐮,hen:めんどり:🐔,fox:きつね:🦊,ant:あり:🐜,bee:はち:🐝,bat:こうもり:🦇,rat:ねずみ:🐀,owl:ふくろう:🦉,bug:むし:🐛,duck:あひる:🦆,goat:やぎ:🐐,fish:さかな:🐟,bird:とり:🐦,lamb:こひつじ:🐑,worm:みみず:🪱'],
['いろと かず','red:あか:🔴,blue:あお:🔵,pink:ピンク:🌸,gold:きんいろ:🥇,gray:はいいろ:🩶,one:1:1️⃣,two:2:2️⃣,three:3:3️⃣,four:4:4️⃣,five:5:5️⃣,six:6:6️⃣,seven:7:7️⃣,eight:8:8️⃣,nine:9:9️⃣,ten:10:🔟,zero:0:0️⃣'],
['そらと しぜん','sun:たいよう:☀️,sky:そら:🌤️,sea:うみ:🌊,star:ほし:⭐,moon:つき:🌙,rain:あめ:🌧️,snow:ゆき:❄️,wind:かぜ:🌬️,tree:き:🌳,leaf:はっぱ:🍃,rock:いわ:🪨,hill:おか:⛰️,lake:みずうみ:🏞️,fire:ひ:🔥,ice:こおり:🧊,sand:すな:⏳,seed:たね:🌱'],
['からだ','eye:め:👁️,ear:みみ:👂,nose:はな:👃,lip:くちびる:👄,arm:うで:💪,leg:あし:🦵,hand:て:✋,foot:あしの さき:🦶,head:あたま:🗣️,hair:かみのけ:💇,face:かお:🙂,neck:くび:🦒,knee:ひざ:🧎,toe:あしの ゆび:🐾,back:せなか:🎒'],
['たべもの','egg:たまご:🥚,jam:ジャム:🍓,ham:ハム:🍖,pie:パイ:🥧,tea:おちゃ:🍵,milk:ぎゅうにゅう:🥛,cake:ケーキ:🍰,rice:ごはん:🍚,meat:にく:🥩,soup:スープ:🍲,salt:しお:🧂,corn:とうもろこし:🌽,bean:まめ:🫘,nut:ナッツ:🥜,pear:ようなし:🍐,plum:すもも:🍑'],
['みのまわり','cup:カップ:☕,box:はこ:📦,bag:かばん:👜,pen:ペン:🖊️,cap:ぼうし:🧢,hat:つばの ある ぼうし:👒,bed:ベッド:🛏️,key:かぎ:🔑,map:ちず:🗺️,book:ほん:📖,ball:ボール:⚽,doll:にんぎょう:🪆,desk:つくえ:🪑,door:ドア:🚪,fan:せんぷうき:🪭,bell:ベル:🔔,coin:コイン:🪙'],
['のりもの と まち','car:くるま:🚗,bus:バス:🚌,jet:ジェットき:✈️,van:ワゴンしゃ:🚐,taxi:タクシー:🚕,bike:じてんしゃ:🚲,ship:ふね:🚢,boat:ボート:⛵,road:みち:🛣️,park:こうえん:🛝,shop:みせ:🏪,zoo:どうぶつえん:🦁,farm:のうじょう:🚜,home:いえ:🏠,bank:ぎんこう:🏦,city:とし:🌆,town:まち:🏘️'],
['ひと と かぞく','mom:おかあさん:👩,dad:おとうさん:👨,boy:おとこのこ:👦,girl:おんなのこ:👧,baby:あかちゃん:👶,man:おとこのひと:🧔,woman:おんなのひと:👩‍🦰,king:おうさま:🤴,queen:じょおう:👸,cook:りょうりにん:👨‍🍳,name:なまえ:📛,team:チーム:🤝,kid:こども:🧒,hero:ヒーロー:🦸,twin:ふたご:👯,chef:シェフ:🧑‍🍳'],
['うごき','run:はしる:🏃,sit:すわる:🪑,eat:たべる:🍽️,hop:ぴょんと とぶ:🐇,cut:きる:✂️,dig:ほる:⛏️,hit:うつ:🥊,hug:だきしめる:🤗,cry:なく:😭,fly:とぶ:🕊️,see:みる:👀,go:いく:🟢,mix:まぜる:🥣,win:かつ:🏆,nap:ひるねする:😴'],
['ようす','big:おおきい:🐘,hot:あつい:🥵,cold:つめたい:🥶,new:あたらしい:✨,old:ふるい:🏚️,wet:ぬれた:💦,dry:かわいた:🏜️,sad:かなしい:😢,mad:おこった:😡,shy:はずかしがりや:😳,fun:たのしい:🎉,bad:わるい:👎,good:よい:👍,long:ながい:📏,tall:せが たかい:🦒']];
const RAW3=[
['くだもの','apple:りんご:🍎,banana:バナナ:🍌,orange:オレンジ:🍊,grapes:ぶどう:🍇,lemon:レモン:🍋,avocado:アボカド:🥑,melon:メロン:🍈,peach:もも:🍑,cherry:さくらんぼ:🍒,kiwi:キウイ:🥝,mango:マンゴー:🥭,pineapple:パイナップル:🍍,strawberry:いちご:🍓,watermelon:すいか:🍉,blueberry:ブルーベリー:🫐,coconut:ココナッツ:🥥,fruit:くだもの:🧺,juice:ジュース:🧃,sugar:さとう:🍬,honey:はちみつ:🍯,chestnut:くり:🌰'],
['やさい と りょうり','tomato:トマト:🍅,potato:じゃがいも:🥔,carrot:にんじん:🥕,onion:たまねぎ:🧅,cucumber:きゅうり:🥒,pumpkin:かぼちゃ:🎃,mushroom:きのこ:🍄,cabbage:キャベツ:🥬,broccoli:ブロッコリー:🥦,eggplant:なす:🍆,salad:サラダ:🥗,pizza:ピザ:🍕,bread:パン:🍞,cheese:チーズ:🧀,butter:バター:🧈,noodles:めん:🍜,hamburger:ハンバーガー:🍔,sandwich:サンドイッチ:🥪,spaghetti:スパゲッティ:🍝,ice cream:アイスクリーム:🍨,chocolate:チョコレート:🍫,cookie:クッキー:🍪,candy:あめ:🍭,donut:ドーナツ:🍩'],
['どうぶつえん','lion:ライオン:🦁,tiger:とら:🐯,elephant:ぞう:🐘,monkey:さる:🐵,giraffe:きりん:🦒,zebra:しまうま:🦓,panda:パンダ:🐼,koala:コアラ:🐨,bear:くま:🐻,gorilla:ゴリラ:🦍,camel:らくだ:🐪,kangaroo:カンガルー:🦘,hippo:かば:🦛,wolf:おおかみ:🐺,deer:しか:🦌,snake:へび:🐍,crocodile:わに:🐊,hedgehog:はりねずみ:🦔,squirrel:りす:🐿️,raccoon:あらいぐま:🦝'],
['うみ と とり と むし','dolphin:いるか:🐬,whale:くじら:🐳,shark:さめ:🦈,octopus:たこ:🐙,crab:かに:🦀,turtle:かめ:🐢,shrimp:えび:🦐,shell:かいがら:🐚,penguin:ペンギン:🐧,seal:あざらし:🦭,frog:かえる:🐸,eagle:わし:🦅,parrot:オウム:🦜,peacock:くじゃく:🦚,flamingo:フラミンゴ:🦩,butterfly:ちょう:🦋,beetle:かぶとむし:🪲,spider:くも:🕷️,snail:かたつむり:🐌,cricket:こおろぎ:🦗,lobster:ロブスター:🦞,squid:いか:🦑'],
['がっこう','school:がっこう:🏫,teacher:せんせい:🧑‍🏫,student:せいと:🧑‍🎓,pencil:えんぴつ:✏️,eraser:けしゴム:🧽,ruler:じょうぎ:📐,notebook:ノート:📓,textbook:きょうかしょ:📚,scissors:はさみ:✂️,crayon:クレヨン:🖍️,paper:かみ:📄,glue:のり:🧴,chair:いす:🪑,globe:ちきゅうぎ:🌐,blackboard:こくばん:👩‍🏫,classroom:きょうしつ:🏫,library:としょしつ:📚,gym:たいいくかん:🏀,math:さんすう:➗,science:りか:🔬,music:おんがく:🎵,English:えいご:🔤,homework:しゅくだい:📝,lunch:ひるごはん:🍱'],
['いえの なか','house:いえ:🏡,room:へや:🛋️,kitchen:だいどころ:🍳,window:まど:🪟,table:テーブル:🍽️,sofa:ソファー:🛋️,lamp:ランプ:💡,clock:とけい:🕒,watch:うでどけい:⌚,mirror:かがみ:🪞,camera:カメラ:📷,phone:でんわ:📱,computer:コンピューター:💻,television:テレビ:📺,radio:ラジオ:📻,umbrella:かさ:☂️,basket:かご:🧺,candle:ろうそく:🕯️,spoon:スプーン:🥄,fork:フォーク:🍴,knife:ナイフ:🔪,dish:おさら:🍽️,bottle:びん:🍾,towel:タオル:🧖,soap:せっけん:🧼,toothbrush:はブラシ:🪥'],
['ふく と いろ','shirt:シャツ:👔,pants:ズボン:👖,skirt:スカート:👗,dress:ドレス:👗,shoes:くつ:👟,socks:くつした:🧦,gloves:てぶくろ:🧤,scarf:マフラー:🧣,jacket:ジャケット:🧥,sweater:セーター:🧶,glasses:めがね:👓,ring:ゆびわ:💍,ribbon:リボン:🎀,crown:かんむり:👑,boots:ブーツ:🥾,yellow:きいろ:🟡,green:みどり:🟢,purple:むらさき:🟣,brown:ちゃいろ:🟤,black:くろ:⚫,white:しろ:⚪'],
['まち と のりもの','station:えき:🚉,hospital:びょういん:🏥,airport:くうこう:🛫,restaurant:レストラン:🍴,hotel:ホテル:🏨,museum:はくぶつかん:🏛️,bookstore:ほんや:📚,supermarket:スーパー:🛒,post office:ゆうびんきょく:🏣,police:けいさつ:👮,castle:しろ:🏰,bridge:はし:🌉,tower:とう:🗼,street:とおり:🏙️,train:でんしゃ:🚃,subway:ちかてつ:🚇,airplane:ひこうき:✈️,helicopter:ヘリコプター:🚁,rocket:ロケット:🚀,truck:トラック:🚚,ambulance:きゅうきゅうしゃ:🚑,bicycle:じてんしゃ:🚲'],
['きせつ と じかん','spring:はる:🌸,summer:なつ:🏖️,fall:あき:🍁,winter:ふゆ:⛄,morning:あさ:🌅,noon:しょうご:🕛,evening:ゆうがた:🌇,night:よる:🌃,today:きょう:📅,Monday:げつようび:🌙,Tuesday:かようび:🔥,Wednesday:すいようび:💧,Thursday:もくようび:🌳,Friday:きんようび:🪙,Saturday:どようび:🟫,Sunday:にちようび:☀️,birthday:たんじょうび:🎂,Christmas:クリスマス:🎄,flower:はな:🌼,cloud:くも:☁️,rainbow:にじ:🌈,mountain:やま:🏔️,river:かわ:🏞️,beach:はまべ:🏖️'],
['スポーツ と ゆめ','soccer:サッカー:⚽,baseball:やきゅう:⚾,tennis:テニス:🎾,basketball:バスケットボール:🏀,volleyball:バレーボール:🏐,golf:ゴルフ:⛳,surfing:サーフィン:🏄,swimming:すいえい:🏊,skiing:スキー:⛷️,piano:ピアノ:🎹,guitar:ギター:🎸,violin:バイオリン:🎻,drum:たいこ:🥁,doctor:いしゃ:🧑‍⚕️,nurse:かんごし:👩‍⚕️,singer:かしゅ:🎤,pilot:パイロット:🧑‍✈️,artist:がか:🧑‍🎨,farmer:のうか:🧑‍🌾,dancer:ダンサー:💃,dragon:ドラゴン:🐉,wizard:まほうつかい:🧙,robot:ロボット:🤖,ghost:おばけ:👻,princess:おひめさま:👸,treasure:たからもの:💎']];
const RAW4=[
['からだを うごかす','jump:とぶ、ジャンプする:🤸,walk:あるく:🚶,swim:およぐ:🏊,dance:おどる:💃,climb:のぼる:🧗,throw:なげる:🤾,catch:つかまえる:🧤,kick:ける:🦵,push:おす:👐,pull:ひく:🪢,ride:のる:🏇,skate:スケートを する:⛸️,turn:まがる、まわる:↪️,stand:たつ:🧍,touch:さわる:👆,shake:ふる:🫨,carry:はこぶ:📦,hide:かくれる:🫣,move:うごく:➡️,stop:とまる:🛑,march:こうしんする:🥁'],
['まいにち すること','wake:めを さます:⏰,sleep:ねむる:😴,wash:あらう:🧼,brush:みがく:🪥,wear:きる:👕,drink:のむ:🥤,study:べんきょうする:📖,read:よむ:📚,write:かく:✍️,play:あそぶ:🎮,practice:れんしゅうする:🎯,help:てつだう、たすける:🆘,clean:そうじする:🧹,open:あける:📂,close:しめる:📕,work:はたらく:💼,wait:まつ:⏳,start:はじめる:▶️,finish:おえる:🏁,leave:しゅっぱつする:🚪,visit:おとずれる:🏘️,call:でんわする、よぶ:📞'],
['こころ と あたま','like:すき:👍,love:だいすき:❤️,want:ほしい:🙏,need:ひつようと する:❗,know:しっている:💡,think:かんがえる:🤔,feel:かんじる:💓,hope:のぞむ:🌠,dream:ゆめを みる:💭,remember:おぼえている:🧠,forget:わすれる:🫥,learn:まなぶ:🎓,understand:わかる:🙆,choose:えらぶ:☝️,try:やってみる:💪,enjoy:たのしむ:😆,smile:にっこりする:😊,laugh:わらう:😂,worry:しんぱいする:😟,believe:しんじる:🌟'],
['つくる・つたえる','make:つくる:🛠️,build:たてる:🏗️,draw:えを かく:🖍️,paint:いろを ぬる:🎨,sing:うたう:🎤,speak:はなす:🗣️,talk:おしゃべりする:💬,listen:きく:🎧,tell:つたえる:📣,ask:たずねる:🙋,answer:こたえる:✅,show:みせる:🤲,teach:おしえる:🧑‍🏫,send:おくる:📨,give:あげる:🎁,take:とる:🫴,cheer:おうえんする:📣,share:わけあう:🤝,bring:もってくる:🛍️,buy:かう:🛒,sell:うる:🏷️,use:つかう:🔧,find:みつける:🔍'],
['きもち と ひとがら','happy:しあわせな:😄,angry:おこった:😠,sleepy:ねむい:🥱,hungry:おなかが すいた:🍽️,thirsty:のどが かわいた:🥤,tired:つかれた:😫,excited:わくわくした:🤩,surprised:おどろいた:😲,scared:こわがった:😨,brave:ゆうかんな:🦸,kind:しんせつな:🤗,friendly:ひとなつこい:👋,funny:おもしろい:🤣,smart:かしこい:🤓,active:かっぱつな:🏃,quiet:しずかな:🤫,strong:つよい:💪,gentle:やさしい:🕊️,lucky:うんの よい:🍀,lonely:さびしい:🥺'],
['かたち と おおきさ','small:ちいさい:🐜,little:ちいさな:🤏,short:みじかい:📎,large:おおきい、ひろい:🏟️,huge:きょだいな:🐋,round:まるい:⚪,square:しかくい:🟦,heavy:おもい:🏋️,light:かるい:🪶,thick:あつい（あつみ）:📚,thin:うすい:📄,deep:ふかい:🤿,wide:はばが ひろい:↔️,narrow:せまい:🚪,full:いっぱいの:🈵,empty:からの:🕳️,hard:かたい:🪨,soft:やわらかい:🧸,sharp:するどい:📌,flat:たいらな:🥞'],
['あじ と ようす','sweet:あまい:🍰,sour:すっぱい:🍋,spicy:からい:🌶️,salty:しょっぱい:🧂,bitter:にがい:☕,delicious:とても おいしい:😋,fresh:しんせんな:🥬,warm:あたたかい:🌞,cool:すずしい、かっこいい:😎,sunny:はれた:☀️,cloudy:くもった:☁️,rainy:あめの:🌧️,snowy:ゆきの:🌨️,windy:かぜの つよい:🌬️,dark:くらい:🌑,bright:あかるい:🔆,loud:おとが おおきい:📢,noisy:うるさい:🔊,slow:おそい:🐢,fast:はやい:🐆'],
['せかいを あらわす','beautiful:うつくしい:🌹,pretty:きれいな:💐,cute:かわいい:🐥,great:すばらしい:🎆,nice:すてきな:👌,wonderful:すばらしい:🌟,amazing:おどろくほど すごい:🤯,special:とくべつな:🎖️,famous:ゆうめいな:🌠,popular:にんきの ある:📈,important:たいせつな:❗,easy:かんたんな:👌,difficult:むずかしい:🧩,busy:いそがしい:🐝,free:ひまな、じゆうな:🗽,young:わかい:🌱,rich:ゆたかな:💰,poor:まずしい:🪙,safe:あんぜんな:🦺,dangerous:きけんな:⚠️,different:ちがう:🔀,same:おなじ:🟰,interesting:きょうみぶかい:🧐'],
['ばしょ と くらべる','up:うえへ:⬆️,down:したへ:⬇️,left:ひだり:⬅️,right:みぎ:➡️,front:まえ:🔜,behind:うしろに:🔙,under:したに:🛏️,inside:なかに:📥,outside:そとに:🏕️,near:ちかくに:📍,far:とおくに:🔭,here:ここ:📌,there:そこ:👉,always:いつも:♾️,usually:たいてい:📆,sometimes:ときどき:🎲,never:けっして〜ない:🚫,again:もういちど:🔁,together:いっしょに:🧑‍🤝‍🧑,early:はやく（じかん）:🌄'],
['ぼうけんの ことば','fight:たたかう:⚔️,save:すくう:🛟,protect:まもる:🛡️,attack:こうげきする:💥,escape:にげる:🏃,follow:ついていく:👣,discover:はっけんする:🧭,explore:たんけんする:🗺️,travel:たびを する:🧳,magic:まほう:🪄,power:ちから:⚡,sword:けん:🗡️,shield:たて:🛡️,forest:もり:🌲,desert:さばく:🏜️,island:しま:🏝️,ocean:たいよう（うみ）:🌊,volcano:かざん:🌋,world:せかい:🌍,planet:わくせい:🪐,secret:ひみつ:🤐,victory:しょうり:✌️,adventure:ぼうけん:🏔️,monster:モンスター:👾,champion:チャンピオン:🏆,friend:ともだち:🧑‍🤝‍🧑']];
const SENT=(s)=>s.trim().split('\n').map(l=>{const[a,b,c]=l.split('|');return{en:a,ja:b,pic:c}});
const S5=SENT(`I like cats.|わたしは ねこが すきです。|🐱
I like red.|わたしは あかが すきです。|🔴
I am happy.|わたしは しあわせです。|😄
I am hungry.|おなかが すきました。|🍽️
I have a dog.|いぬを かっています。|🐶
I have two pens.|ペンを 2ほん もっています。|🖊️
I play soccer.|わたしは サッカーを します。|⚽
I play the piano.|わたしは ピアノを ひきます。|🎹
I can swim.|わたしは およげます。|🏊
I can run fast.|わたしは はやく はしれます。|🏃
I can cook.|わたしは りょうりが できます。|👨‍🍳
I want a robot.|ロボットが ほしいです。|🤖
I want some milk.|ぎゅうにゅうが ほしいです。|🥛
I eat breakfast.|わたしは あさごはんを たべます。|🍳
I drink tea.|わたしは おちゃを のみます。|🍵
I get up at six.|わたしは 6じに おきます。|⏰
I go to school.|わたしは がっこうへ いきます。|🏫
I go to bed at nine.|わたしは 9じに ねます。|🛏️
I walk to the park.|わたしは こうえんへ あるいて いきます。|🛝
I study English.|わたしは えいごを べんきょうします。|🔤
I read books.|わたしは ほんを よみます。|📚
It is sunny.|はれています。|☀️
It is very cold.|とても さむいです。|🥶
It is a big dog.|それは おおきな いぬです。|🐕
It is my bag.|それは わたしの かばんです。|👜
This is my friend.|こちらは わたしの ともだちです。|🧑‍🤝‍🧑
This is my mother.|こちらは わたしの ははです。|👩
That is a castle.|あれは おしろです。|🏰
He is my brother.|かれは わたしの きょうだいです。|👦
He can fly high.|かれは たかく とべます。|🕊️
She is a singer.|かのじょは かしゅです。|🎤
She is very kind.|かのじょは とても しんせつです。|🤗
She can dance well.|かのじょは じょうずに おどれます。|💃
We are friends.|わたしたちは ともだちです。|🤝
We live in Japan.|わたしたちは にほんに すんでいます。|🗾
We have a big tree.|おおきな きが あります。|🌳
You are great.|きみは すごいね。|👍
You can do it.|きみなら できるよ。|💪
The sky is blue.|そらは あおいです。|🌤️
The cat is black.|その ねこは くろいです。|🐈‍⬛
The soup is hot.|その スープは あついです。|🍲
My room is clean.|わたしの へやは きれいです。|🧹
My birthday is in May.|わたしの たんじょうびは 5がつです。|🎂
My dog is cute.|わたしの いぬは かわいいです。|🐶
The dragon is strong.|その ドラゴンは つよいです。|🐉
Fish live in the sea.|さかなは うみに すんでいます。|🐟
Birds can sing.|とりは うたえます。|🐦
Let us play tennis.|テニスを しましょう。|🎾
Open the door.|ドアを あけて。|🚪
Look at the moon.|つきを みて。|🌙`);
const S6=SENT(`Hello, my name is Ken.|こんにちは、わたしの なまえは ケンです。|👋
How are you?|げんき ですか？|🙂
I'm fine, thank you.|げんきです、ありがとう。|😊
Nice to meet you.|はじめまして。|🤝
See you tomorrow.|また あした。|👋
Good morning.|おはよう ございます。|🌅
Good night, Mom.|おやすみなさい、おかあさん。|🌃
What's your name?|あなたの なまえは？|📛
How old are you?|なんさい ですか？|🎂
Where are you from?|どこの しゅっしん ですか？|🌏
I'm from Japan.|にほんの しゅっしんです。|🗾
What time is it?|いま なんじ ですか？|🕒
It's ten thirty.|10じ30ぷんです。|🕥
What day is it today?|きょうは なんようび ですか？|📅
How is the weather?|てんきは どうですか？|🌦️
What do you like?|なにが すき ですか？|❤️
Do you like sushi?|すしは すき ですか？|🍣
Yes, I do.|はい、すきです。|🙆
No, I don't.|いいえ、すきでは ありません。|🙅
What sport do you play?|どんな スポーツを しますか？|🏅
Can you play the guitar?|ギターを ひけますか？|🎸
Can you help me?|てつだって くれますか？|🆘
Where is the station?|えきは どこですか？|🚉
Go straight.|まっすぐ いって ください。|⬆️
Turn left at the bank.|ぎんこうを ひだりに まがって。|⬅️
How much is this?|これは いくら ですか？|🏷️
It's five hundred yen.|500えんです。|💴
Here you are.|はい、どうぞ。|🤲
Thank you very much.|どうも ありがとう ございます。|🙏
You're welcome.|どういたしまして。|😊
I'm sorry.|ごめんなさい。|🙇
Excuse me.|すみません。|🙋
Are you ready?|じゅんびは いい？|🚦
Let's play together.|いっしょに あそぼう。|🎮
What's this?|これは なんですか？|❓
Who is she?|かのじょは だれ ですか？|👩
When is your birthday?|たんじょうびは いつ ですか？|🎁
What color do you like?|なにいろが すき ですか？|🎨
I want to be a doctor.|わたしは いしゃに なりたいです。|🧑‍⚕️
I went to the beach.|わたしは はまべへ いきました。|🏖️
It was fun.|たのしかったです。|🎉
I ate ice cream.|アイスクリームを たべました。|🍨
Have a nice day.|よい いちにちを。|🌞
Happy birthday to you.|おたんじょうび おめでとう。|🎂
That sounds good.|それは いいね。|👍
Don't give up.|あきらめないで。|💪
Please sit down.|どうぞ すわって ください。|🪑
Wait a minute.|ちょっと まって。|✋
May I come in?|はいっても いいですか？|🚪
Where do you want to go?|どこへ いきたい ですか？|✈️`);
const S7=SENT(`What do you want to eat?|なにが たべたい ですか？|🍽️
I want to eat pizza and salad.|ピザと サラダが たべたいです。|🍕
What time do you get up on Sundays?|にちようびは なんじに おきますか？|⏰
I usually go to school by bus.|わたしは たいてい バスで がっこうへ いきます。|🚌
Can you tell me the way to the museum?|はくぶつかんへの みちを おしえて くれますか？|🏛️
Go straight and turn right at the corner.|まっすぐ いって、かどを みぎに まがって。|↪️
I went to Kyoto with my family last summer.|きょねんの なつ、かぞくと きょうとへ いきました。|⛩️
We enjoyed swimming in the beautiful sea.|わたしたちは うつくしい うみで およいで たのしみました。|🌊
My favorite subject is science because it is fun.|すきな きょうかは りかです。たのしいからです。|🔬
I want to be an astronaut in the future.|しょうらい、うちゅうひこうしに なりたいです。|🧑‍🚀
What did you do during the winter vacation?|ふゆやすみに なにを しましたか？|⛄
Would you like something to drink?|なにか のみものは いかが ですか？|🥤
I'd like a glass of orange juice, please.|オレンジジュースを 1ぱい ください。|🍊
How many books did you read this month?|こんげつは なんさつ ほんを よみましたか？|📚
There is a big library near my house.|わたしの いえの ちかくに おおきな としょかんが あります。|🏠
My sister can play the violin very well.|わたしの あねは バイオリンが とても じょうずです。|🎻
Which do you like better, dogs or cats?|いぬと ねこ、どちらが すき ですか？|🐕
Elephants are the biggest animals on land.|ぞうは りくで いちばん おおきな どうぶつです。|🐘
Please be quiet in the library.|としょかんでは しずかに して ください。|🤫
Let's clean our town and protect the earth.|まちを きれいにして、ちきゅうを まもろう。|🌏
The train will leave in five minutes.|でんしゃは あと 5ふんで しゅっぱつします。|🚃
I have never seen such a big rainbow.|こんなに おおきな にじは みたことが ありません。|🌈
If you try hard, your dream will come true.|がんばれば、ゆめは かなうよ。|🌠
The hero opened the door and found a secret room.|ヒーローは ドアを あけて、ひみつの へやを みつけた。|🗝️
Thank you for teaching me how to type.|タイピングを おしえてくれて ありがとう。|⌨️
Reading English stories is a great adventure.|えいごの ものがたりを よむのは、すばらしい ぼうけんだ。|📖
Do you know what this word means?|この ことばの いみを しっていますか？|🤔
I was so tired that I went to bed early.|とても つかれていたので、はやく ねました。|😴
My grandmother makes the best cookies in the world.|おばあちゃんは せかいいち おいしい クッキーを つくります。|🍪
You are the true king of typing.|きみこそ ほんものの タイピングキングだ。|👑`);
const ALPHA='apple:🍎,ball:⚽,cat:🐱,dog:🐶,egg:🥚,fish:🐟,gorilla:🦍,hat:👒,ice:🧊,juice:🧃,key:🔑,lion:🦁,moon:🌙,nose:👃,octopus:🐙,pig:🐷,queen:👸,rabbit:🐰,sun:☀️,tiger:🐯,umbrella:☂️,violin:🎻,watch:⌚,box:📦,yellow:🟡,zebra:🦓'.split(',').map((s,i)=>{const[w,p]=s.split(':'),c=String.fromCharCode(65+i);return{en:c,ja:w+' の '+c,pic:p,abc:1,id:'abc-'+c}});
const parse=(raw,lv)=>raw.map(([t,s],k)=>({t,w:s.split(',').map(x=>{const p=x.split(':');return{en:p[0],ja:p[1],pic:p.slice(2).join(':'),lv,th:k,id:p[0]}})}));
const T2=parse(RAW2,2),T3=parse(RAW3,3),T4=parse(RAW4,4);
[S5,S6,S7].forEach((a,i)=>a.forEach(x=>{x.lv=5+i;x.id=x.en;x.sent=1}));
const WORDS=[...T2,...T3,...T4].flatMap(t=>t.w);
const BY={};[...ALPHA,...WORDS,...S5,...S6,...S7].forEach(w=>BY[w.id]=w);
// なぞなぞ  英語のヒント|日本語のヒント|答え
const RIDDLES=`It is a yellow fruit. Monkeys like it.|きいろい くだもの。さるが すき。|banana
It is a red fruit. It is round.|あかくて まるい くだもの。|apple
It says meow.|「ニャー」と なく。|cat
It says bow-wow.|「ワンワン」と なく。|dog
It has a very long nose.|とても ながい はなを もつ。|elephant
It has a very long neck.|とても ながい くびを もつ。|giraffe
You can see it at night. It is round.|よるに みえる。まるい。|moon
It is very hot. It is in the sky.|とても あつい。そらに ある。|sun
You read it.|よむ もの。|book
You write with it. It has an eraser.|これで かく。けしゴムつきも ある。|pencil
You use it on a rainy day.|あめの ひに つかう。|umbrella
It has seven colors in the sky.|そらに 7つの いろ。|rainbow
It opens a door.|ドアを あける もの。|key
You sleep in it.|これで ねる。|bed
It is white and cold. It falls in winter.|しろくて つめたい。ふゆに ふる。|snow
It has black and white stripes.|くろと しろの しまもよう。|zebra
It is black and white. It eats bamboo.|くろと しろ。ささを たべる。|panda
It has eight legs. It lives in the sea.|あしが 8ほん。うみに いる。|octopus
It is a bird. It cannot fly. It likes ice.|とべない とり。こおりが すき。|penguin
It has a hard shell. It walks slowly.|かたい こうら。ゆっくり あるく。|turtle
It tells you the time.|じかんを おしえてくれる。|clock
You study here.|ここで べんきょうする。|school
You wear them on your feet.|あしに はく もの。|shoes
You wear it on your head.|あたまに かぶる もの。|hat
It flies to the moon.|つきまで とんでいく。|rocket
It is orange. Rabbits like it.|オレンジいろ。うさぎが すき。|carrot
It is a big cat. It is the king of animals.|おおきな ネコの なかま。ひゃくじゅうの おう。|lion
It makes honey.|はちみつを つくる。|bee
It is a season. It is very hot.|とても あつい きせつ。|summer
It is a house for a king.|おうさまの いえ。|castle
You see your face in it.|じぶんの かおが うつる。|mirror
You eat it on your birthday.|たんじょうびに たべる。|cake
It takes pictures.|しゃしんを とる もの。|camera
A person who helps sick people.|びょうきの ひとを たすける ひと。|doctor
It is green. It jumps. It likes rain.|みどりいろで とびはねる。あめが すき。|frog
It is a very big animal in the sea.|うみの とても おおきな どうぶつ。|whale
It has wings. People fly in it.|つばさが あり、ひとが のって とぶ。|airplane
It breathes fire. It is in stories.|ひを ふく。ものがたりに でてくる。|dragon
You drink it. It is white.|のみもの。しろい。|milk
It is a hot drink from leaves.|はっぱから つくる あつい のみもの。|tea
It is the opposite of big.|「おおきい」の はんたい。|small
It is the opposite of slow.|「おそい」の はんたい。|fast
You feel this when you smile.|にっこり している ときの きもち。|happy
You use your legs to do it. It is fast.|あしを つかって はやく うごく。|run
It is water that falls from the sky.|そらから ふってくる みず。|rain`.split('\n').map(l=>{const[a,b,c]=l.split('|');return{q:a,j:b,w:BY[c]}});
const FOODS='egg jam ham pie tea milk cake rice soup corn apple banana orange melon peach juice salad pizza bread cheese noodles hamburger sandwich spaghetti|ice cream|chocolate cookie candy donut strawberry pineapple tomato potato'.split('|').flatMap(s=>s=='ice cream'?[s]:s.split(' ')).map(x=>BY[x]);
if(typeof module!='undefined'){const c={};WORDS.forEach(w=>c[w.en]=(c[w.en]||0)+1);console.log('words',WORDS.length,'dup',Object.keys(c).filter(k=>c[k]>1),'riddle bad',RIDDLES.filter(r=>!r.w).length,'food bad',FOODS.filter(x=>!x).length,'nopic',WORDS.filter(w=>!w.pic||!w.ja).length,S5.length,S6.length,S7.length,[T2,T3,T4].map(t=>t.map(x=>x.w.length).join()))}
