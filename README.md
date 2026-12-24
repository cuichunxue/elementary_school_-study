# たまごスクール

小学1〜6年生向けの、ミニゲームで学べる学習サイトです。問題に正解すると「えさ」がたまり、たまごから動物が生まれて牧場がにぎやかになります。

| ゲーム | 教科 | 内容 |
| --- | --- | --- |
| たまごキャッチ | 算数 | 答えのたまごをかごで受け止める60秒アクション |
| ろうそくフーッ！ | 算数 | 答えが同じ式のろうそくを全部消す |
| かんじペア | 国語 | 学年別の漢字と読みを結ぶ |
| はかせクイズ | 生活・理科・社会 | 解説つき4択 |
| えいごスペル | 英語 | 絵と発音から単語を組み立てる |
| とけいの はり | 算数 | 針を回して時刻・時間を合わせる |

ほかに、日替わりの「きょうの1本」、おまかせ、教科での絞り込み、にがてノート（まちがいの復習）、きょうのミッション、どうぶつずかん、保護者向けの学習記録があります。

## ぼうけんゲーム

[Mini Game Arcade](https://cuichunxue.github.io/Mini_game/#/find?k=a) の「小学生の学習」カテゴリの10本だけを `arcade/` に収録しています（`cuichunxue/Mini_game` の `add-game-portal` ブランチ、コミット `ef6ffaf` から無改変でコピー）。一覧は `js/data/arcade.js` で、選んだ学年に合うものが表示されます。進みぐあいは各ゲームが別に保存し、えさやミッションには連動しません。

- `arcade/games/shared/three.min.js`: Three.js（MIT License）
- `arcade/games/kanji-magic-king/strokes.js`: KanjiVG © Ulrich Apel（CC BY-SA 3.0）を加工したもの

## 動かす

ビルドも依存パッケージも不要です（ES Modules のため、ファイルを直接開くのではなくサーバー経由で開きます）。

    npm start   # http://localhost:8000
    npm test    # 問題データと計算の正しさを検査

GitHub Pages は Settings → Pages → Deploy from a branch でこのブランチの `/ (root)` を選ぶと公開できます。

## 問題を増やす

`js/data/` の `quiz.js`（クイズ）、`kanji.js`（漢字）、`words.js`（英単語）、`math.js`（計算）を編集します。

学習記録はブラウザの localStorage だけに保存し、外部へ送信しません。
