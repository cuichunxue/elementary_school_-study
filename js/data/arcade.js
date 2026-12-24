// Mini Game Arcade の「小学生の学習」カテゴリにある10本だけを登録する。
// 本体は arcade/games/<id>/（元のファイルのまま）。from〜to は対象学年。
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
].map(([id, title, lead, subject, from, to]) => ({ id, title, lead, subject, from, to }));
export const arcadeFor = grade => ARCADE.filter(g => g.from <= grade && grade <= g.to);
