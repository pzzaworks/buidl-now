import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML バリデーター: YAML をチェックして JSON で確認",
  features: [
    "YAML 1.2 をチェックし、解析結果を JSON で表示",
    "マッピング、リスト、マッピングのリスト、フローコレクションに対応",
    "リテラルと折り畳みのブロック文字列 (| と >)",
    "アンカー、エイリアス、<< マージキー",
    "--- で区切られた複数のドキュメントを JSON 配列として表示",
    "重複キーと構文エラーを行と列の位置付きで報告",
    "JSON をワンクリックでコピー",
  ],
  body: (
    <>
      <Section title="YAML を検証する">
        <P>
          YAML を <strong>YAML 入力</strong> に貼り付け、<strong>YAML を検証</strong> を押します。
          緑の <strong>有効な YAML</strong> バナーはテキストが解析できたことを意味し、結果は下に{" "}
          <strong>JSON として解析</strong> として、2 スペースでインデントされたコピー可能な形で表示
          されます。赤の <strong>無効な YAML</strong> バナーには、行と列を示すメッセージと、問題箇所の
          前後の行が表示されます。<strong>リセット</strong> はすべてをクリアします。
        </P>
        <Pre label="YAML 入力">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="JSON として解析">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          JSON を見るのが、YAML が思ったとおりの意味になっているかを確認する最も手早い方法です。
          この例では <C>8080</C> が数値に、<C>true</C> が真偽値に、<C>~</C> が null になり、
          インデントによって <C>host</C>、<C>port</C>、<C>debug</C> が <C>server</C> の子に
          なりました。
        </P>
      </Section>

      <Section title="バリデーターが理解するもの">
        <P>
          ツールは、<Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 仕様</Ext> の完全な実装である
          js-yaml を使い、コアスキーマに <C>&lt;&lt;</C> マージキーを加えて解析します。これで
          Kubernetes のマニフェスト、GitHub Actions のワークフロー、Docker Compose のファイルが使う
          機能をカバーできます。
        </P>
        <List>
          <Item>
            <strong>リスト</strong>: <C>hobbies:</C> の後に <C>{"  - reading"}</C> と{" "}
            <C>{"  - coding"}</C> を続けると <C>{`"hobbies": ["reading", "coding"]`}</C> になります。
            マッピングのリスト、トップレベルのリスト、キーと同じインデントで書かれたリストも使えます。
          </Item>
          <Item>
            <strong>フローコレクション</strong>: <C>tags: [a, b]</C> は配列に、
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> はオブジェクトになります。
          </Item>
          <Item>
            <strong>コメント</strong>: スペースの後の <C>#</C> から行末まではすべて読み飛ばされるので、
            <C>port: 8080 # comment</C> は数値 <C>8080</C> になります。
          </Item>
          <Item>
            <strong>ブロック文字列</strong>: <C>|</C> は改行を保持し、<C>&gt;</C> は行を 1 行に
            折り畳みます。そのため <C>line one</C> と <C>line two</C> の行に <C>&gt;</C> を使うと{" "}
            <C>&quot;line one line two\n&quot;</C> になります。
          </Item>
          <Item>
            <strong>アンカーとマージキー</strong>: <C>&lt;&lt;: *base</C> は <C>&amp;base</C> で
            アンカーされたマッピングのキーをコピーし、その隣に書かれたキーが優先されます。
          </Item>
          <Item>
            <strong>複数のドキュメント</strong>: <C>---</C> の行で新しいドキュメントが始まります。
            ドキュメントが 1 つならその JSON の値として表示され、<C>a: 1</C>、<C>---</C>、<C>b: 2</C> は{" "}
            <C>{`[{"a": 1}, {"b": 2}]`}</C> として、
            <C>2 個のドキュメントを JSON 配列として表示しています</C> という注記付きで表示されます。
          </Item>
        </List>
        <P>
          YAML ではどんな値も有効なドキュメントなので、<C>just text</C> のような単なる文も有効で、
          文字列 <C>&quot;just text&quot;</C> として解析されます。
        </P>
      </Section>

      <Section title="エラーメッセージ">
        <P>
          エラーはパーサーから返され、1 始まりの行と列とともに表示されます。その後に問題箇所の前後の行が
          続き、正確な位置の下にキャレットが付きます。<C>a: 1</C> の後に <C>a: 2</C> が続く場合:
        </P>
        <Pre label="無効な YAML">{`2 行目 1 列: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="よくあるエラーメッセージとその原因"
          head={["入力", "メッセージ"]}
          rows={[
            [
              <>
                <C>a: 1</C> の後に <C>a: 2</C>
              </>,
              <C key="m">2 行目 1 列: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">1 行目 5 列: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>、<C>{"  b: 1"}</C> の後に <C>{" c: 2"}</C>
              </>,
              <C key="m">3 行目 2 列: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">2 行目 1 列: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                2 行目 1 列: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">1 行目 12 列: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          YAML 仕様で禁止されているため、重複キーは拒否されます。多くのパーサーは代わりに最後の値を
          黙って残すため、長い設定ファイルのミスが隠れてしまいます。1 行しかないファイルの 2 行目のように、
          入力の末尾より後を指すメッセージは、何かが開いたままの状態でパーサーが末尾に達したことを意味し、
          通常は括弧か引用符が原因です。
        </P>
      </Section>

      <Section title="注意すべき型の落とし穴">
        <P>
          YAML は値の見た目から型を推測し、JSON 出力ではその推測が目に見えるようになります。数値のように
          見える引用符なしの値は数値になるので、実際にはテキストである値でつまずくことがあります。
        </P>
        <Table
          caption="型が変わる値"
          head={["YAML", "解析結果", "修正"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          <C>yes</C>、<C>no</C>、<C>on</C>、<C>off</C> のような単語は、YAML 1.2 と同様にここでは
          文字列のままで、<C>2024-01-01</C> のような日付も文字列のままです。一部のツールでまだよく使われる
          古い YAML 1.1 のパーサーはこれらを真偽値や日付として読むので、ファイルを複数のツールで共有する
          場合は引用符で囲んでください。引用符が取り除かれるのは値全体を囲んでいる場合だけです。
          <C>title: &quot;It&apos;s fine&quot;</C> は <C>&quot;It&apos;s fine&quot;</C> になります。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          解析はブラウザ内で実行されます。YAML はアップロードも保存もされないので、ホスト名、ポート、
          認証情報を含む設定もマシンの外に出ません。それでも、設定をどこかに貼り付ける前には本物の
          シークレットを取り除いてください。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            入力に合わせて双方向に変換するには <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink>。
          </Item>
          <Item>
            JSON 出力を検証して整形するには <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>。
          </Item>
          <Item>
            TOML の設定ファイルには <ToolLink id="toml-json" locale="ja">TOML から JSON へ変換</ToolLink>。
          </Item>
          <Item>
            XML の設定には <ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink>。
          </Item>
          <Item>
            設定の 2 つのバージョンを比較するには <ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "YAML をオンラインで検証するにはどうすればよいですか?",
      answer:
        "YAML を貼り付けて「YAML を検証」を押してください。解析できれば、ツールは「有効な YAML」と JSON としての結果を表示します。解析できなければ、「無効な YAML」と、問題箇所の行と列、その前後の行を表示します。",
    },
    {
      question: "バリデーターは YAML のリストに対応していますか?",
      answer:
        "はい。ダッシュを使ったブロックリスト、マッピングのリスト、トップレベルのリスト、[a, b] のようなフローリストはすべて解析され、JSON 配列として表示されます。",
    },
    {
      question: "重複キーは検出されますか?",
      answer:
        "はい。同じマッピング内で繰り返されたキーは、YAML 仕様で許可されていないため、duplicated mapping key として行と列の位置付きで報告されます。",
    },
    {
      question: "バージョン番号が 1.10 から 1.1 に変わったのはなぜですか?",
      answer:
        "引用符なしの 1.10 は数値に見えるので、数値 1.1 として解析されます。バージョン、郵便番号、16 進数文字列など、実際にはテキストである値は引用符で囲んでください。",
    },
    {
      question: "複数の YAML ドキュメントを含むファイルを検証できますか?",
      answer:
        "はい。--- で区切られたドキュメントはすべて解析され、結果はドキュメントごとに 1 つの要素を持つ JSON 配列として表示されます。",
    },
  ],
};
