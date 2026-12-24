const p = s => s.split(' ').map(x => { const [emoji, en, ja] = x.split(','); return { emoji, en, ja }; });
const easy = p('🐱,cat,ねこ 🐶,dog,いぬ 🐷,pig,ぶた 🐮,cow,うし 🥚,egg,たまご ☀️,sun,たいよう 🚌,bus,バス 📦,box,はこ 🎩,hat,ぼうし 🐝,bee,ハチ 🔑,key,かぎ 🐜,ant,アリ');
const mid = p('🍎,apple,りんご 🐟,fish,さかな 📖,book,本 🌳,tree,木 🐻,bear,くま ⭐,star,星 🍋,lemon,レモン 🍞,bread,パン 🐯,tiger,とら 🚃,train,電車 🥛,milk,ぎゅうにゅう 🌧️,rain,雨 🐸,frog,かえる 🎂,cake,ケーキ');
const hard = p('🏫,school,学校 🌸,flower,花 🐧,penguin,ペンギン 🍓,strawberry,いちご ⛰️,mountain,山 🚲,bicycle,自転車 🏥,hospital,病院 🌈,rainbow,にじ 🎸,guitar,ギター 🐘,elephant,ゾウ 🥕,carrot,にんじん ☂️,umbrella,かさ 👩‍🏫,teacher,先生 🍳,breakfast,朝食');
export const WORDS = { 1: easy, 2: easy, 3: mid, 4: mid, 5: hard, 6: hard };
