import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode のエスケープとアンエスケープ: \\u、\\U、CSS、HTML",
  features: [
    "テキストを JavaScript の \\uXXXX、Python の \\u / \\U、CSS の \\XXXX、HTML の &#x...; シーケンスにエスケープ",
    "同じ 4 つの形式をテキストにデコード",
    "絵文字など U+FFFF を超える文字にも対応 (JavaScript ではサロゲートペア)",
    "ASCII を含むすべての文字をエスケープするオプション",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="Unicode テキストをエスケープまたはアンエスケープする">
        <P>
          <strong>エンコード</strong>か<strong>デコード</strong>を選び、<strong>エスケープ形式</strong> (<strong>JavaScript</strong>、<strong>Python</strong>、<strong>CSS</strong>、<strong>HTML</strong>) を選んでテキストを貼り付け、入力欄の下の<strong>エンコード</strong>または<strong>デコード</strong>ボタンを押します。形式ボタンの下の行には、選択した形式の構文が表示されます。結果はコピーボタン付きで<strong>エスケープされた出力</strong>または<strong>デコードされたテキスト</strong>に表示されます。
        </P>
        <P>
          エンコード時、印字可能な ASCII 文字 (スペースから <C>~</C> まで、U+0020 から U+007E) はそのまま残り、それ以外は改行やタブも含めてすべてエスケープされます。すべての文字をエスケープするには、<strong>すべての文字をエンコード（ASCII を含む）</strong>にチェックを入れてください。
        </P>
        <Table
          caption="テキスト café 😀 と改行を各形式でエスケープした結果"
          head={["形式", "エスケープされた出力"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          すべての文字をエンコードにチェックを入れると、<C>Hi!</C> は JavaScript では <C>{"\\u0048\\u0069\\u0021"}</C>、CSS では <C>{"\\48 \\69 \\21 "}</C>、HTML では <C>{"&#x48;&#x69;&#x21;"}</C> になります。
        </P>
      </Section>

      <Section title="4 つの形式">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> とちょうど 4 桁の 16 進数です。<Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript の文字列リテラル</Ext>と JSON の文字列 (<Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>) の構文です。U+FFFF を超える文字は 4 桁に収まらないので、UTF-16 のサロゲートペアとして書かれます。😀 (U+1F600) は <C>{"\\ud83d\\ude00"}</C> になります。
          </Item>
          <Item>
            <strong>Python</strong>: <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">Python のエスケープシーケンス</Ext>の説明どおり、基本多言語面には 4 桁の <C>{"\\u"}</C>、それを超える文字には 8 桁の <C>{"\\U"}</C> を使います。😀 は <C>{"\\U0001f600"}</C> になります。
          </Item>
          <Item>
            <strong>CSS</strong>: <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext> に従い、バックスラッシュと 1 から 6 桁の 16 進数の後に、エスケープを終えるスペースが続きます。このスペースはエスケープの一部で、表示されません。そのため <C>café 😀</C> では、ツールの出力で <C>{"\\e9"}</C> エスケープの後にスペースが 2 つ続きます。1 つはエスケープを終えるもの、もう 1 つはテキストにあるスペースです。
          </Item>
          <Item>
            <strong>HTML</strong>: <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">HTML 標準</Ext>で定義されている 16 進数の数値文字参照で、<C>{"&#x"}</C>、コードポイント、<C>;</C> の形です。
          </Item>
        </List>
        <P>4 つの形式とも、エンコード時は 16 進数の桁を小文字で書き、デコード時は大文字・小文字のどちらも受け付けます。</P>
      </Section>

      <Section title="デコードが受け付けるもの">
        <Table
          caption="デコードの例"
          head={["形式", "エスケープされた入力", "デコードされたテキスト"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          JavaScript の入力にあるサロゲートペアは、1 つの文字に結合し直されます。HTML モードは 16 進数 (<C>{"&#x48;"}</C>) と 10 進数 (<C>{"&#105;"}</C>) の両方の参照を読み取ります。選択した形式が認識しないものは、そのまま残ります。
        </P>
        <List>
          <Item>
            JavaScript の <C>{"\\u{1F600}"}</C> や <C>{"\\x41"}</C> の形式、<C>{"\\n"}</C> のようなエスケープ。
          </Item>
          <Item>
            <C>{"\\N{BULLET}"}</C> のような Python の名前付きエスケープ。
          </Item>
          <Item>
            <C>{"&amp;"}</C> や <C>{"&eacute;"}</C> のような名前付きの HTML エンティティ。よく使われるものには <ToolLink id="html-encoder" locale="ja">HTML エンティティデコーダー</ToolLink>を使ってください。
          </Item>
        </List>
        <P>
          CSS エスケープの <C>{"\\110000"}</C> のように、U+10FFFF を超えるコードポイントを指すシーケンスはデコードできず、出力には <C>エラー: 無効な入力</C> と表示されます。
        </P>
      </Section>

      <Section title="主な用途">
        <List>
          <Item>
            <strong>見えない文字を見つける。</strong>どうしても一致しない文字列をエンコードすると、ゼロ幅スペースは <C>{"\\u200b"}</C>、ノーブレークスペースは <C>{"\\u00a0"}</C> として現れます。
          </Item>
          <Item>
            <strong>ASCII だけのソースファイル。</strong>一部のビルドツール、Java の properties ファイル、古いシステムでは、ASCII 以外のテキストを <C>{"\\uXXXX"}</C> エスケープで書く必要があります。
          </Item>
          <Item>
            <strong>CSS のアイコンとコンテンツ。</strong>アイコンフォントや <C>content</C> プロパティでは、→ を表す <C>{'content: "\\2192"'}</C> のように、コードポイントで文字を指定することがよくあります。
          </Item>
          <Item>
            <strong>ログや JSON を読む。</strong>シリアライザーは ASCII 以外のテキストをエスケープすることが多いので、デコードして元のテキストを読みます。
          </Item>
        </List>
        <P>
          エンコードでエスケープされるのは、印字可能な ASCII 以外の文字だけです。引用符やバックスラッシュはエスケープしないので、出力はそれだけでは完全な文字列リテラルになりません。そのためには <ToolLink id="escape-unescape" locale="ja">エスケープ / アンエスケープツール</ToolLink>も併せて使ってください。
        </P>
      </Section>

      <Section title="標準でプライベート">
        <P>
          エスケープとアンエスケープはブラウザ内で行われます。ツールはネットワーク経由で何も送信せず、何も保存しません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            パーセントエンコードされた UTF-8 バイトには <ToolLink id="url-encoder" locale="ja">URL エンコーダー</ToolLink>。
          </Item>
          <Item>
            国際化ドメイン名には <ToolLink id="punycode" locale="ja">Punycode 変換ツール</ToolLink>。
          </Item>
          <Item>
            バイト単位で見るには <ToolLink id="hex-text" locale="ja">テキストから 16 進数</ToolLink>と <ToolLink id="binary-text" locale="ja">テキストからバイナリ</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "テキストを \\u エスケープシーケンスに変換するには?",
      answer:
        "エンコードと JavaScript 形式を選び、テキストを貼り付けてエンコードを押します。印字可能な ASCII 以外の文字は \\uXXXX になり、たとえば é は \\u00e9 になります。",
    },
    {
      question: "JavaScript では絵文字はどのようにエスケープされますか?",
      answer:
        "\\u はちょうど 4 桁の 16 進数を取るので、2 つの \\u エスケープからなる UTF-16 のサロゲートペアになります。😀 (U+1F600) は \\ud83d\\ude00 になります。Python では \\U0001f600 です。",
    },
    {
      question: "\\u0048\\u0069 をデコードするには?",
      answer:
        "デコードと JavaScript または Python 形式を選び、エスケープされたテキストを貼り付けてデコードを押します。\\u0048\\u0069 は Hi にデコードされます。",
    },
    {
      question: "CSS の出力で各エスケープの後にスペースがあるのはなぜですか?",
      answer:
        "CSS の 16 進数エスケープは最大 6 桁まで続けられ、その後の 1 つのスペースでエスケープが終わります。このスペースはエスケープの一部で、ページには表示されません。",
    },
  ],
};
