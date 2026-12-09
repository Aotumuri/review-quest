const examples = [
  {
    label: '伝わりにくい例',
    text: 'ここ、おかしくないですか？',
    note: 'どの条件で何が起きるのかが書かれていないため、作者は何を直せばよいか分かりません。',
  },
  {
    label: '伝わる例',
    text: '在庫数が0のときも「購入する」ボタンが押せます（要件では在庫切れの商品は購入不可）。'
      + '0個の商品に注文が入り、発送できない注文が残ります。'
      + 'ボタンを表示する条件に 「stock > 0」 を加えるのはどうでしょうか。',
    note: '要件・原因、影響、修正方針の3つがそろっていて、作者がすぐに確認・修正できます。',
  },
];

export function Guide() {
  return (
    <article className="guide">
      <h1>良いレビューコメントの書き方</h1>
      <p className="guide-lead">
        レビューコメントは、作者が「何が問題で、なぜ困り、どう直せばよいか」をすぐ理解できるように書きます。
        Review Quest の模範レビューと評価も、次の3つの観点で書かれています。
      </p>

      <h2>3つの観点</h2>
      <ol className="guide-points">
        <li>
          <strong>要件・原因</strong>
          <span>どの要件や前提と食い違っているか、コードのどこで何が起きているかを書きます。「どんな入力のときに」まで書けると確実です。</span>
        </li>
        <li>
          <strong>影響</strong>
          <span>そのままだと利用者や業務に何が起きるかを、具体的な入力と結果で書きます。影響が分かると、作者は優先度を判断できます。</span>
        </li>
        <li>
          <strong>修正方針</strong>
          <span>どう変えればよいかの提案を書きます。完全なコードでなくてよく、方向が伝われば十分です。</span>
        </li>
      </ol>

      <h2>例</h2>
      <div className="guide-examples">
        {examples.map((example) => (
          <figure key={example.label}>
            <figcaption>{example.label}</figcaption>
            <blockquote>{example.text}</blockquote>
            <p className="muted">{example.note}</p>
          </figure>
        ))}
      </div>

      <h2>そのほかのコツ</h2>
      <ul className="guide-tips">
        <li><strong>1つのコメントに1つの指摘。</strong>複数の問題は分けて書くと、対応漏れを防げます。</li>
        <li><strong>問題が起きている行にコメントする。</strong>原因の行を選ぶと、作者が場所を探さずに済みます。複数行にまたがるときは、ドラッグや Shift+クリックで範囲を選べます。</li>
        <li><strong>大事な指摘から。</strong>誤った金額や消えるデータのような重大な問題を、書き方や命名の好みより先に挙げます。</li>
        <li><strong>確信がないときは質問にする。</strong>「〜の場合はどうなりますか？」と聞くと、見落としを一緒に確認できます。</li>
        <li><strong>人ではなくコードについて書く。</strong>「あなたが間違えた」ではなく「この条件だと〜になる」と書きます。</li>
      </ul>

      <h2>総評に書くこと</h2>
      <p>
        変更全体を見た結論（このままでよいか、直してほしいか）と、いちばん大事な指摘を短くまとめます。
        行コメントで書いた内容を全部くり返す必要はありません。
      </p>

      <p className="guide-back"><a className="button primary" href="#/">問題一覧へ</a></p>
    </article>
  );
}
