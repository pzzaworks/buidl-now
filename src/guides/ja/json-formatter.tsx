import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "オンライン JSON フォーマッター・バリデーター",
  features: [
    "2 スペースのインデントで JSON を整形",
    "JSON を 1 行に圧縮",
    "JSON を検証し、パーサーのエラーメッセージを表示",
    "数値、文字列のエスケープ、キーの順序を書かれたとおりに保持",
    "結果をワンクリックでコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="JSON を整形、圧縮、検証する">
        <P>
          <strong>JSON 入力</strong>に JSON を貼り付け、<strong>整形 (Pretty)</strong>を押すと 1 階層ごとに 2 スペースでインデントされ、<strong>圧縮</strong>を押すと余分な空白のない 1 行になります。どちらのボタンも最初に検証を行います。有効な入力では<strong>有効な JSON</strong>と結果が、コピーボタン付きで表示されます。無効な入力では<strong>無効な JSON:</strong>に続けてブラウザ自身のパーサーのメッセージが表示されるので、何がどこで壊れているかがわかります。
        </P>
        <P>
          検証にはブラウザに組み込まれた <C>JSON.parse</C> を使い、これは JSON の標準 (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>) に従います。その後の出力はパースした値からではなく元のテキストから生成されるので、数値、<C>é</C> のような文字列のエスケープ、キーの順序は書いたとおりに出力されます。これは大きな整数で重要です。パースして文字列化し直すと、<C>9007199254740993</C> は <C>9007199254740992</C> になってしまいます。
        </P>
        <Pre label="整形 (Pretty)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="よくある JSON のエラーと修正方法">
        <P>
          無効な JSON の多くは、JavaScript のオブジェクト構文で書いたものや、ワープロを経由したテキストが原因です。以下のメッセージは、Chromium ベースのブラウザと Node.js (どちらも V8 エンジンを使用) が各例に対して表示するものです。Firefox と Safari では表現が異なり、ブラウザのバージョンによっても表現が変わることがありますが、原因は同じです。
        </P>
        <Table
          caption="よくある JSON のエラー、V8 のメッセージ、修正方法"
          head={["問題", "無効な入力", "メッセージ (Chromium、Node.js)", "修正方法"]}
          rows={[
            [
              "末尾のカンマ",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "最後の項目の後のカンマを削除する",
            ],
            [
              "シングルクォート",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "キーと文字列にはダブルクォートを使う",
            ],
            [
              "引用符のないキー",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "すべてのキーを引用符で囲む: \"name\"",
            ],
            [
              "コメント",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "// や /* */ のコメントを削除する (JSON にコメントはない)",
            ],
            [
              "NaN や undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "null、数値、文字列のいずれかを使う",
            ],
            [
              "スマートクォート",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "曲がった引用符をまっすぐなダブルクォートに置き換える",
            ],
            [
              "カンマの欠落",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "メンバーの間にカンマを追加する",
            ],
            [
              "途中で切れた入力",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "閉じ括弧を含めてレスポンス全体をコピーする",
            ],
            [
              "余分な閉じ波括弧",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "トップレベルの値の後にあるものを削除する",
            ],
          ]}
        />
        <P>
          <strong>位置の読み方。</strong>position は 0 から数える文字のインデックスで、line と column は 1 から数えるので、position 29 は 30 文字目です。エディターでその位置に移動し、その直前を見てください。たとえば末尾のカンマは、その後に続く閉じ波括弧の位置で報告されます。古いバージョンの Chrome と Node.js では、<C>{"Unexpected token } in JSON at position 29"}</C> のような短い形式が使われていました。
        </P>
        <P>
          <strong>見えない文字。</strong>バイトオーダーマーク (BOM) 付きで保存されたファイルは見えない文字 U+FEFF で始まり、<C>JSON.parse</C> はこれを <C>Unexpected token</C> と、何も表示されていないように見える引用符で拒否します。最初の 1 文字を削除するか、ファイルを BOM なしの UTF-8 で保存し直してください。
        </P>
      </Section>

      <Section title="整形と圧縮">
        <P>
          整形は人のためのものです。API レスポンスの確認、設定ファイルの読み取り、他の人が差分を見るファイルのコミットなどに使います。圧縮は機械のためのものです。文字列の外にあるすべてのスペースと改行を取り除くので、ペイロード、フィクスチャー、環境変数が小さくなり、値が 1 行に収まります。上の例は圧縮すると 83 文字、整形すると 113 文字で、同じデータで約 36% 多くなります。階層ごとに内側の各行に 2 スペースずつ加わるので、ネストが深くなるほど差は広がります。
        </P>
        <P>
          どちらの操作も、トークン間の空白を変えるだけです。値、キーの順序、重複したキーはそのまま残り、キーの並べ替えは行いません。
        </P>
      </Section>

      <Section title="API レスポンスを扱う">
        <List ordered>
          <Item>
            ブラウザの開発者ツールで Network タブを開き、リクエストを選択してレスポンスをコピーします。
          </Item>
          <Item>ここに貼り付けて整形 (Pretty) を押し、内容を読むか、パースに失敗する理由を確認します。</Item>
          <Item>
            <ToolLink id="json-path" locale="ja">パスで JSON をクエリ</ToolLink>して必要なフィールドを取り出すか、<ToolLink id="json-to-table" locale="ja">JSON からテーブルへの変換</ToolLink>でオブジェクトの配列を表形式で表示します。
          </Item>
          <Item>
            別のシステムが別の形式を必要とする場合は、<ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink>や <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink>で変換します。
          </Item>
          <Item>
            2 つのレスポンスの間で何が変わったかを見るには、両方を整形してから<ToolLink id="text-comparer" locale="ja">2 つの JSON ドキュメントを比較</ToolLink>します。先に整形すると両方のレイアウトがそろうので、実際の変更だけが表示されます。
          </Item>
        </List>
        <P>
          XML を扱っている場合は、<ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink>が XML をインデントし、整形式であることを確認します。
        </P>
      </Section>

      <Section title="標準でプライベート">
        <P>
          整形と検証は、組み込みの JSON パーサーを使ってブラウザ内で行われます。ツールは入力を含むネットワークリクエストを送らず、入力を保存せず、保存や共有のリンクもないので、貼り付けた内容が公開 URL からアクセス可能になることはありません。そのため、使っているデバイスを信頼できる限り、トークン、内部のホスト名、顧客データを含むレスポンスにも適しています。
        </P>
      </Section>

      <Section title="Web3 開発者のための JSON">
        <P>
          コントラクトの ABI、コンパイラのアーティファクト、NFT のメタデータはすべて JSON です。ABI を整形して関数やイベントのシグネチャを探し、<ToolLink id="abi-encoder" locale="ja">ABI エンコーダー</ToolLink>で呼び出しをエンコードまたはデコードできます。トークンのメタデータについては、このページが構文をチェックし、<ToolLink id="nft-metadata-validator" locale="ja">NFT メタデータバリデーター</ToolLink>が name、image、attributes などマーケットプレイスが想定するフィールドをチェックします。
        </P>
        <P>
          出力はすべての数値を書かれたとおりに保つので、<C>uint256</C> の最大値や wei 単位の残高のような値は、文字列ではなく JSON の数値として保存されていても、整形後に 1 桁も変わりません。ただし自分のコードでは注意が必要です。JavaScript の素の <C>JSON.parse</C> はこのような数値を浮動小数点数に変換し、2^53 を超えると精度が失われます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "オンラインで JSON を整形するには?",
      answer:
        "JSON を入力欄に貼り付けて整形 (Pretty) を押します。ツールは JSON を検証し、2 スペースのインデントで出力するので、そのままコピーできます。1 行にしたい場合は代わりに圧縮を押してください。",
    },
    {
      question: "JSON が無効になるのはなぜですか?",
      answer:
        "よくある原因は、末尾のカンマ、シングルクォート、引用符のないキー、コメント、NaN や undefined のような値、ワープロから入り込んだスマートクォート、途中で切れた入力です。エラーメッセージに問題の位置が表示されるので、その文字とその直前の文字を確認してください。",
    },
    {
      question: "JSON では末尾のカンマやコメントを使えますか?",
      answer:
        "いいえ。標準の JSON (RFC 8259) ではどちらも使えず、JSON.parse はどちらも拒否します。JSON5 や JSONC などの形式では使えますが、それぞれ専用のパーサーが必要です。",
    },
    {
      question: "JSON の整形と圧縮の違いは何ですか?",
      answer:
        "整形は改行とインデントを加えて、人が構造を読めるようにします。圧縮は文字列の外にあるすべての空白を取り除き、データをできるだけ小さくします。どちらも値は変わりません。",
    },
    {
      question: "オンラインのフォーマッターに JSON を貼り付けても安全ですか?",
      answer:
        "このツールでは、JSON はブラウザ内の JavaScript でパース・整形され、サーバーに送信されたり保存されたりすることはなく、共有リンクもありません。それでも、共有のコンピューターや信頼できないコンピューターでは、本番環境の秘密情報を貼り付けないでください。",
    },
    {
      question: "JSON を検証するには?",
      answer:
        "貼り付けて整形 (Pretty) または圧縮を押します。有効な入力では有効な JSON と表示され、無効な入力では問題の位置を含むパーサーのエラーメッセージが表示されます。これは JSON の構文をチェックするもので、JSON Schema のチェックではありません。",
    },
  ],
};
