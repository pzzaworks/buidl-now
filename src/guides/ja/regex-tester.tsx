import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "正規表現テスター: JavaScript の正規表現をオンラインでテスト",
  features: [
    "ブラウザー自身の JavaScript 正規表現エンジンでパターンをテキストに対してテスト",
    "g、i、m、s、u をはじめ JavaScript が対応するすべてのフラグ",
    "すべてのマッチを位置とキャプチャグループ付きで表示",
    "無効なパターンやフラグにはエンジンのエラーメッセージを表示",
    "すべてのマッチをテキストとしてコピー",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="正規表現をテストする">
        <P>
          前後のスラッシュを付けずにパターンを <strong>正規表現パターン</strong> に入力し、{" "}
          <strong>フラグ</strong> を設定して (初期値は <C>g</C>)、テキストを{" "}
          <strong>テスト文字列</strong>{" "}
          に貼り付けます。入力、貼り付け、削除のいずれでも、3 つの欄のどれかが変わるとすぐに結果が更新されます。
        </P>
        <P>
          <strong>マッチ</strong>{" "}
          の下には、件数とマッチごとの項目が表示されます: マッチしたテキスト、その <strong>位置</strong>{" "}
          (テスト文字列内の 0 から始まる文字インデックス)、そしてパターンにキャプチャグループがある場合は{" "}
          <C>$1</C>、<C>$2</C> などの形式の <strong>グループ</strong>{" "}
          です。何もマッチしない場合は <strong>マッチが見つかりません</strong> と表示されます。
        </P>
        <Pre label="パターン、フラグ、テスト文字列">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="マッチ (2)">{`
マッチ 1: "alice@example.com"
位置: 0
グループ: $1="alice", $2="example"
マッチ 2: "bob@test.com"
位置: 19
グループ: $1="bob", $2="test"
`}</Pre>
        <P>
          件数の横にあるコピーボタンを押すと、1 行に 1 つのマッチの形で一覧全体がクリップボードにコピーされます:
        </P>
        <Pre label="コピーされたテキスト">{`
マッチ 1: "alice@example.com" (位置: 0) [グループ: $1="alice", $2="example"]
マッチ 2: "bob@test.com" (位置: 19) [グループ: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="フラグ">
        <P>
          パターンは JavaScript の <C>RegExp</C>{" "}
          でコンパイルされるので、構文とフラグは{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript 仕様
          </Ext>{" "}
          で定義されている{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            JavaScript の正規表現
          </Ext>{" "}
          のものです。ここで動くパターンは、Node.js でもブラウザーのコードでも同じように動きます。
        </P>
        <Table
          caption="正規表現のフラグとその効果 (このツールでの結果付き)"
          head={["フラグ", "効果", "例"]}
          rows={[
            [
              <C key="f">g</C>,
              "すべてのマッチを検索します。付けない場合は最初のマッチだけが表示されます。",
              "上のメールアドレスのパターンは、g ありで 2 件、なしで 1 件マッチします。",
            ],
            [
              <C key="f">i</C>,
              "大文字と小文字を区別しません。",
              <span key="e">
                <C>gi</C> を付けた <C>error</C> は Error、error、ERROR にマッチします。
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> と <C>$</C> が先頭と末尾だけでなく、改行ごとにマッチします。
              </span>,
              <span key="e">
                2 行に対する <C>^\w+</C>: <C>g</C> では 1 件、<C>gm</C> では 2 件。
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> が改行にもマッチします。
              </span>,
              <span key="e">
                <C>a.c</C> は <C>s</C> がある場合にのみ <C>a</C>、改行、<C>c</C> を見つけます。
              </span>,
            ],
            [<C key="f">u</C>, "Unicode モード: コードポイント、\\u{...} エスケープ、\\p{L} のようなプロパティエスケープ。", "-"],
          ]}
        />
        <P>
          対応しているブラウザーでは、エンジンは <C>y</C> (sticky)、<C>d</C> (マッチのインデックス)、<C>v</C>{" "}
          (より新しい Unicode セットモード) も受け付けます。認識できない文字はエラーになります。
        </P>
      </Section>

      <Section title="エラーと意外な挙動">
        <Table
          caption="無効なパターンとフラグ、および表示されるメッセージ"
          head={["入力", "メッセージ (Chromium、Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          メッセージはブラウザーが出すものなので、Firefox や Safari では表現が異なります。その他に知っておくとよいこと:
        </P>
        <List>
          <Item>
            <strong>名前付きグループには番号が付きます。</strong> <C>v2024-05 and 2025-11</C>{" "}
            に対する <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C>{" "}
            は <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C> と表示され、名前は表示されません。
          </Item>
          <Item>
            <strong>マッチに参加しなかったグループ</strong> は <C>（未マッチ）</C>{" "}
            と表示されます: <C>a ab</C> に対する <C>(a)(b)?</C> は、最初のマッチでは{" "}
            <C>$1=&quot;a&quot;, $2 （未マッチ）</C>、2 番目のマッチでは{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C>{" "}
            になります。空文字列にマッチしたグループは <C>&quot;&quot;</C>{" "}
            と表示されるので、2 つのケースは区別できます。
          </Item>
          <Item>
            <strong>エスケープは 1 回だけ。</strong> パターンはスラッシュの間に書くのと同じように入力します:{" "}
            <C>\d+</C> であって、ソースコードの文字列内で必要になる二重の <C>\\d+</C>{" "}
            ではありません。
          </Item>
          <Item>
            <strong>空のマッチも表示されます。</strong> <C>a*</C> や <C>^</C>{" "}
            のように何にもマッチしうるパターンは、文字と文字の間の空文字列にもマッチします。ツールは{" "}
            <C>String.prototype.matchAll</C>{" "}
            と同じように、空のマッチのたびに 1 文字先に進むので、<C>baac</C> に対する <C>a*</C>{" "}
            は 4 件マッチします: 0 の <C>&quot;&quot;</C>、1 の <C>&quot;aa&quot;</C>、{" "}
            3 の <C>&quot;&quot;</C>、4 の <C>&quot;&quot;</C> です。<C>u</C> または <C>v</C>{" "}
            があるとコードポイント単位で進むので、絵文字が分割されることはありません。
          </Item>
          <Item>
            <strong>長い結果は上限があります。</strong>{" "}
            件数はすべてのマッチを数えますが、表示とコピーの対象になるのは最初の 1,000 件だけで、その旨の注記が表示されます。
          </Item>
        </List>
      </Section>

      <Section title="Web3 データ向けのパターン">
        <P>
          ログ、トレース、エクスプローラーのページから16進数の値を手早く取り出すには、固定長の文字クラスが便利です。{" "}
          <C>0x[0-9a-fA-F]{"{40}"}</C> は EVM アドレスを見つけます:
        </P>
        <Pre label="テスト文字列">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="マッチ (1)">{`
マッチ 1: "0x52908400098527886E0F7030069857D2E4169EE7"
位置: 3
`}</Pre>
        <P>
          トランザクションハッシュやストレージスロットには <C>{"0x[0-9a-fA-F]{64}"}</C>、関数セレクターには{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C>{" "}
          を使います。正規表現がチェックするのは形だけです: アドレスのチェックサムを検証するには、{" "}
          <ToolLink id="address-checksum" locale="ja">アドレスチェックサムツール</ToolLink>{" "}
          を使ってください。
        </P>
      </Section>

      <Section title="関連ツールとプライバシー">
        <P>
          メールアドレス、URL、日付のパターンのたたき台が必要ですか?{" "}
          <ToolLink id="regex-generator" locale="ja">正規表現ジェネレーター</ToolLink>{" "}
          はよく使われるパターンを説明付きで作成します。マッチした行を整理するには、{" "}
          <ToolLink id="line-sorter" locale="ja">行ソート</ToolLink>{" "}
          で並べ替えと重複除去を行えます。
        </P>
        <P>
          パターンとテスト文字列は、ブラウザーの JavaScript エンジンで評価されます。ツールはそれらを使ったネットワークリクエストを行わず、何も保存しないので、実際のログ行に対してテストしても問題ありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "このテスターはどの正規表現の方言を使っていますか?",
      answer:
        "JavaScript です。パターンはブラウザーの RegExp でコンパイルされるため、構文、フラグ、エラーメッセージはブラウザーの JavaScript や Node.js と同じです。後読み、名前付きグループ、Unicode プロパティエスケープは現行のブラウザーで動作します。",
    },
    {
      question: "正規表現が最初のマッチしか見つけないのはなぜですか?",
      answer:
        "g フラグがありません。g がない場合は最初のマッチだけが表示されます。フラグ欄の初期値は g なので、削除されていないか確認してください。",
    },
    {
      question: "複数行にまたがってマッチさせるにはどうすればよいですか?",
      answer:
        "m を追加すると ^ と $ が各行の先頭と末尾にマッチし、s を追加するとドットが改行にもマッチします。",
    },
    {
      question: "結果に表示される位置とは何ですか?",
      answer:
        "テスト文字列内でマッチの最初の文字がある、0 から始まるインデックスです。位置 0 は先頭の文字です。",
    },
    {
      question: "テスト文字列はサーバーに送信されますか?",
      answer:
        "いいえ。マッチングはブラウザー自身の正規表現エンジンでブラウザー内で行われ、ツールは入力内容を送信も保存もしません。",
    },
  ],
};
