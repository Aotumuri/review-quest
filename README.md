# Review Quest

TypeScript・Pythonのコードを読み、実務に近い変更や利用者からの報告をレビューする練習用リポジトリです。

- **PR差分**では、変更の目的と要件を読み、差分や関連ファイルを確認します。
- **要件レビュー**では、業務要件と実装全体を照合します。
- **バグ報告**では、利用者が見た症状を起点に、既存仕様とコードを調べます。

コードの行番号の横からコメントを書けます。コメントと総評は問題・言語ごとにブラウザー内に保存されます。答え合わせを開くと、模範レビュー、修正前後の差分、検証テストを読めます。 コードの配色は VS Code Dark+・VS Code Light+・GitHub Dark High Contrast から選べます。

## ローカルで使う

Node.js 24以上と、Python問題の検証用にPython 3.12以上が必要です。

~~~sh
npm ci
npm run dev
~~~

ターミナルに表示されるURLから問題を選びます。Webを起動せずに読む場合は、各問の `brief.json` を開き、`submitted/` のコードをレビューします。PR形式では `before/` と比較できます。

## 検証

~~~sh
npm test
npm run verify:exercises
npm run build
~~~

`verify:exercises` は、問題版で通常ケースが通り、模範レビューに対応するケースだけが失敗することを確認します。修正版では通常ケースと回帰ケースの両方が通る必要があります。問題を指定して実行することもできます。

~~~sh
npm run verify:exercises -- 01-shipping-quote
~~~

## 問題を追加する

1. `exercises/` の既存問題を参考に、問題IDを付けたディレクトリと `brief.json` を作ります。`format` は `pr`・`spec`・`report`、`difficulty` は `beginner`・`intermediate`・`advanced` のいずれかです。
2. 言語別に `submitted/` と `fixed/` に実装を置きます。PR形式には `before/` も置きます。実装は処理の役割ごとにファイルを分け、通常の入口から関連コードへ辿れるようにします。
3. `answer.json` の指摘に、`ファイル名#問題箇所のコード断片` で位置と、対応する検証ケースIDを記録します。言語フォルダー直下の `checks.ts` または `checks.py` に通常ケースと回帰ケースを置きます。両言語に対応する場合はケースIDと検証する契約を共有します。
4. 個別検証を通し、課題文・実装・解説・修正版・検証テストを同じコミットにまとめます。

## GitHub Pages

リポジトリの **Settings → Pages → Source** で **GitHub Actions** を選ぶと、`main` へのプッシュで検証と公開を行います。`Review Quest` ワークフローは手動実行にも対応しています。
