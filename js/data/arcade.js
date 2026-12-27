// Mini Game Arcade の「小学生の学習」の10本と、追加した14本。
// 本体は arcade/games/<id>/（cake-shop-king・english-typing-king・dentist-king 以外は元のファイルのまま）。from〜to は対象学年。
export const ARCADE = [
  ['math-adventure-king', 'MATH ADVENTURE KING 3D', '九九で ドラゴンに 勝て', '算数', 3, 3],
  ['math-adventure-king-4', 'MATH ADVENTURE KING 4', '算数で 未来都市を つくる', '算数', 4, 4],
  ['math-adventure-king-5', 'MATH ADVENTURE KING 5', '割合や 速さで 世界を 動かす', '算数', 5, 5],
  ['math-adventure-king-6', 'MATH ADVENTURE KING 6', '算数で 宇宙に 文明を きずく', '算数', 6, 6],
  ['kanji-magic-king', '漢字魔法 KANJI MAGIC KING 3D', '漢字を 書くと 魔法に なる', '国語', 3, 3],
  ['science-genius-king', 'SCIENCE GENIUS KING 3D', 'よそうして 3Dで じっけんしよう', '理科', 3, 6],
  ['physics-genius-king', 'PHYSICS GENIUS KING 3D', 'よそうして じっけん、しくみを はっけん', '理科', 1, 6],
  ['romaji-rocket', 'ローマじロケット', 'うつほど つよくなる タイピング', 'タイピング', 1, 6],
  ['genius-world-king', 'GENIUS WORLD KING 3D', 'むじんとうで かんがえる 力を きたえる', '総合', 1, 6],
  ['genius-detective-king', 'GENIUS DETECTIVE KING 3D', 'しょうこを あつめて じけんを かいけつ', '総合', 1, 6],
  ['english-typing-king', 'ENGLISH TYPING KING', '英単語を うって 魔法で たたかおう', '英語', 1, 6],
  ['mental-math-king', '暗算バトルKING 3D', '暗算で モンスターと バトル', '算数', 1, 6],
  ['cake-creator-king', 'CAKE CREATOR KING', 'はかって 焼いて 売って、算数で ケーキ屋さん', '算数', 1, 6],
  ['jiyu-kenkyu-king', '自由研究 KING', 'じっけんして レポートを まとめよう', '理科', 1, 6],
  ['world-explorer-king', 'WORLD EXPLORER KING', '地球を とびまわって 世界を しろう', '社会', 1, 6],
  ['world-mission-king', 'WORLD MISSION KING 3D', '世界の もんだいを 体験して かんがえる', '社会', 1, 6],
  ['investment-king', 'INVESTMENT KING 3D', 'かくうの 会社に 投資して お金を 学ぶ', '社会', 3, 6],
  ['cake-shop-king', 'CAKE SHOP KING', 'ケーキ屋さんを ひらいて お金を 学ぶ', '社会', 1, 6],
  ['supermarket-king', 'SUPERMARKET KING', '八百屋から 世界の スーパーを めざす', '社会', 1, 6],
  ['farm-king', 'FARM KING', '畑を たがやし 売って、農業王国へ', '社会', 1, 6],
  ['health-quest-king', 'HEALTH QUEST KING', '食べて 動いて ねて、体と 街を そだてる', '保健', 1, 6],
  ['dentist-king', 'DENTIST KING 3D', '歯医者さんに なって、むし歯きんを やっつけよう', '保健', 1, 6],
  ['logic-master', 'ロジックマスター3D', 'もんだいを 見つけて かいけつしよう', '総合', 1, 6],
  ['imagination-king', 'IMAGINATION KING', '道具を 合体させる はつめいパズル', '総合', 1, 6],
].map(([id, title, lead, subject, from, to]) => ({ id, title, lead, subject, from, to }));
export const arcadeFor = grade => ARCADE.filter(g => g.from <= grade && grade <= g.to);
