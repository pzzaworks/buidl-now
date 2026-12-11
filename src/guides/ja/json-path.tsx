import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON パスファインダー: JSONPath で値を抽出",
  features: [
    "プロパティのドット記法とブラケット記法",
    "配列インデックス (末尾から数える負のインデックスにも対応)",
    "すべての要素やプロパティに一致するワイルドカード",
    ".. による再帰下降",
    "[start:end:step] による配列スライスと [0,2] のようなユニオン",
    "[?@.price < 10] のような RFC 9535 のフィルター式と関数",
    "無効なパスには空の結果ではなくわかりやすいエラーを表示",
    "一致件数と、整形された JSON での結果表示",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="JSON から値を抽出する">
        <P>
          <strong>JSON データ</strong> にドキュメントを貼り付け、<strong>パス式</strong> に式を入力して{" "}
          <strong>値を抽出</strong> を押します。ツールは一致した値の数 (例: <strong>3 件の一致 が見つかりました</strong>)
          を報告し、それらを <strong>抽出された値</strong>{" "}
          の下にコピーボタン付きで表示します。一致が 1 つなら値そのものが、複数なら JSON 配列が出力されます。
          <strong>リセット</strong> はすべてをクリアします。
        </P>
        <P>このページの例はすべて次のドキュメントを使います。</P>
        <Pre label="JSON データ">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="対応しているパス構文">
        <P>
          JSONPath は Stefan Goessner による非公式な提案として始まり、
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>{" "}
          で標準化されました。このツールは、ユニオン、ステップ付きスライス、フィルター、標準のフィルター関数を含む標準全体を実装した{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext> でパスを評価します。
        </P>
        <Table
          caption="JSONPath の構文と、例のドキュメントに対する結果"
          head={["構文", "意味", "例", "結果"]}
          rows={[
            [<C key="s">$</C>, "ルート。先頭では省略可能", <C key="e">$</C>, "ドキュメント全体"],
            [<C key="s">.name</C>, "プロパティ", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "ブラケット記法のプロパティ", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "配列の要素 (0 から数える)", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "末尾から数えた要素", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "すべての要素またはプロパティの値", <C key="e">$.store.books[*].title</C>, "3 件の一致"],
            [<C key="s">[start:end]</C>, "スライス。end は含まない", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "末尾までのスライス", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "step 個ごとに要素を取るスライス", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "負のステップは逆向きにたどる", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "複数のセレクターのユニオン", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "プロパティのユニオン", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "任意の深さにあるプロパティ", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "フィルターが真になる要素", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          ドット、スペース、その他そのままでは名前の終わりとみなされる文字を含むキーには、<C>$[&apos;content-type&apos;]</C>{" "}
          のようにブラケット記法を使ってください。再帰下降の <C>$..price</C>{" "}
          は、3 冊の本の価格に続けて自転車の価格を一覧表示します。
        </P>
      </Section>

      <Section title="フィルター式">
        <P>
          フィルターは、条件が真になる配列の要素、またはオブジェクトのメンバーの値を残します。フィルターの中では <C>@</C>{" "}
          がテスト対象の要素を表します。条件は <C>==</C>、<C>!=</C>、<C>&lt;</C>、<C>&lt;=</C>、<C>&gt;</C>、
          <C>&gt;=</C> で比較し、<C>&amp;&amp;</C>、<C>||</C>、<C>!</C>{" "}
          で組み合わせ、括弧で囲むこともできます。そのため、古い <C>[?(@.price &lt; 10)]</C> 形式も使えます。
        </P>
        <Table
          caption="例のドキュメントに対するフィルターの例"
          head={["パス", "結果"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          標準の関数は <C>length()</C>、<C>count()</C>、<C>match()</C> (文字列全体が正規表現に一致する必要がある)、
          <C>search()</C> (一部が一致すればよい)、<C>value()</C> です。JavaScript
          の式は評価されないので、パスがページ内でコードを実行することはできません。
        </P>
      </Section>

      <Section title="エラーと空の結果">
        <P>
          RFC 9535 に従っていないパスは、何も返さずに済ませるのではなく、<strong>無効なパス式：</strong>{" "}
          と理由を添えて拒否されます。配列インデックスにドット記法を使うのがその一例です。<C>$.store.books.0</C>{" "}
          ではなく <C>$.store.books[0]</C> と書いてください。前者では次のように表示されます。
        </P>
        <Pre label="エラー">{`無効なパス式：expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          <C>first()</C> のような未知の関数では「unknown function &apos;first&apos;」となり、
          <C>[?count(@.price)]</C>{" "}
          のように真偽の答えが必要な場所で関数を使うと「result of count() must be compared」となります。
        </P>
        <P>
          JSON はブラウザの <C>JSON.parse</C>{" "}
          で解析されるので、無効な入力にはパーサー自身のメッセージが表示されます。たとえばシングルクォートを使うと、Chromium
          ベースのブラウザでは次のように表示されます。
        </P>
        <Pre label="エラー">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          JSON が解析できない場合は、まず <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
          で修正してください。JSON 欄が空なら <strong>JSON データを入力してください</strong>、パスが空なら{" "}
          <strong>パス式を入力してください</strong> と表示されます。<C>$.missing</C>{" "}
          のように、有効でも何も指していないパスはエラーではなく、<strong>0 件の一致 が見つかりました</strong>{" "}
          と表示されます。プロパティ名は大文字と小文字を区別するので、例のドキュメントでは <C>$.Store</C>{" "}
          は何も見つけません。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          解析とパスの評価はブラウザ内で行われます。ツールは JSON を使ってネットワークリクエストを行うことも保存することもないので、トークン、ユーザーレコード、内部 ID
          を含む API レスポンスもデバイスの外に出ません。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          オブジェクトの配列を行と列で見るには{" "}
          <ToolLink id="json-to-table" locale="ja">JSON からテーブル/CSV へ変換</ToolLink>{" "}
          を使ってください。抽出したデータは <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink> や{" "}
          <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink> で変換でき、2 つのレスポンスは{" "}
          <ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink>{" "}
          で比較できます。コントラクトのメタデータについては、
          <ToolLink id="nft-metadata-validator" locale="ja">NFT メタデータバリデーター</ToolLink>{" "}
          がマーケットプレイスの読み取るフィールドをチェックします。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSONPath を使って JSON から値を取得するにはどうすればよいですか?",
      answer:
        "JSON を貼り付け、$.store.books[0].title のようなパスを入力して値を抽出を押します。ツールは一致件数と、一致した値を整形された JSON で表示します。",
    },
    {
      question: "JSONPath の $.. とはどういう意味ですか?",
      answer:
        "2 つのドットは再帰下降です。$..price はドキュメントの任意の深さにある price プロパティをすべて見つけます。例のドキュメントでは、3 冊の本の価格に続けて自転車の価格を一覧表示します。",
    },
    {
      question: "このツールは JSONPath のフィルター式に対応していますか?",
      answer:
        "はい。フィルターは RFC 9535 に従います。$.store.books[?@.price < 10].title は Dune と Neuromancer を返し、括弧を使った古い [?(@.price < 10)] 形式も使えます。標準の関数 length、count、match、search、value が利用できます。無効なフィルターでは空の結果ではなくエラーが表示されます。",
    },
    {
      question: "パスは $ で始める必要がありますか?",
      answer:
        "いいえ。先頭の $ は省略可能なので、store.bicycle.color と $.store.bicycle.color は同じ結果になります。",
    },
    {
      question: "JSON はサーバーに送信されますか?",
      answer: "いいえ。JSON はブラウザ内で解析・検索され、アップロードも保存もされません。",
    },
  ],
};
