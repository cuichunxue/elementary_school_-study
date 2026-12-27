# たまごスクール

小学1〜6年生が遊びながら学べるゲームを24本集めたサイトです。学年と教科でゲームを選べます。日替わりの「きょうの1本」と「おまかせ」もあります。

ゲームは [Mini Game Arcade](https://cuichunxue.github.io/Mini_game/#/find?k=a) の「小学生の学習」カテゴリの10本（`cuichunxue/Mini_game` の `add-game-portal` ブランチ、コミット `ef6ffaf` から無改変でコピー）と、作者の claude.ai アーティファクトからコピーした14本です（`cake-shop-king` は、開店準備・家賃・黒字メーター・お金の流れの図をこのリポジトリで追加。`english-typing-king` は、待ち時間の短縮・画面キーボード・級・60秒モードを追加。`dentist-king` は、治療後の笑顔の場面を作り直し、診察後も画面が青暗いままになる不具合を修正。ほかは無改変）。

## 動かす

ビルドも依存パッケージも不要です（ES Modules のため、サーバー経由で開きます）。

    npm start   # http://localhost:8000
    npm test    # 登録とファイルの一致を検査

GitHub Pages は Settings → Pages → Deploy from a branch でこのブランチの `/ (root)` を選ぶと公開できます。

`css/` や `js/` を変えたら、`index.html` と `js/app.js` にある `?v=番号` をすべて同じ新しい番号に上げてください（古いファイルが端末に残り、画面が出なくなるのを防ぎます）。

## 構成

- `js/data/arcade.js`: ゲームの一覧（教科・対象学年）
- `arcade/games/<id>/`, `arcade/thumbs/<id>.webp`: ゲーム本体と一覧の画像
- `js/app.js`, `css/style.css`: ホーム、プレイ画面、「おうちの方へ」

選んだ学年と各ゲームの進みぐあいは、ブラウザの localStorage だけに保存します。

## ライセンス

Copyright (c) 2026 Sai. All rights reserved. オープンソースではありません。複製・改変・再配布・営利利用には事前の許可が必要です。条件は [LICENSE](LICENSE) を見てください。

次の素材には、それぞれのライセンスが適用されます（[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。

- `arcade/games/shared/three.min.js`: Three.js（MIT License）
- `arcade/games/kanji-magic-king/strokes.js`: KanjiVG © Ulrich Apel（CC BY-SA 3.0）を加工したもの
