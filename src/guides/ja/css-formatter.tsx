import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS フォーマッターと圧縮ツール",
  features: [
    "Prettier で CSS を整形：宣言を 1 行に 1 つ、ネストしたブロックはインデント",
    "コメントと CSS が無視する空白を取り除いて CSS を圧縮",
    "文字列、url() の値、意味のあるセレクター内のスペースはそのまま保持",
    "整形時は構文エラーを行と列つきで表示",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="CSS を整形または圧縮する">
        <P>
          上部で<strong>整形</strong>か<strong>圧縮</strong>を選び、<strong>CSS 入力</strong>にスタイルシートを貼り付けて、その下にあるモードと同じ名前のボタンを押します。結果はコピーボタンつきで<strong>整形済み CSS</strong>または<strong>圧縮済み CSS</strong>に表示されます。モードを切り替えると結果は消え、<strong>リセット</strong>を押すと両方のボックスが空になります。
        </P>
        <Pre label="CSS 入力">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="整形済み CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="整形の仕組み">
        <P>
          整形モードは <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          でスタイルシートを解析し、出力し直します。セレクターリストの各セレクターはそれぞれ 1 行に、各宣言もそれぞれ 1 行に置かれ、コロンの後にスペース、末尾にセミコロンが付きます。ネストが 1 段深くなるごとに、インデントがスペース 2 つずつ増えます。これは <C>@media</C> や <C>@supports</C>{" "}
          の中のルール、そしてネイティブの CSS ネストにも当てはまります：
        </P>
        <Pre label="整形済み CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="整形済み CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          コメントは保持されます。文字列と <C>url()</C> の値は書かれたとおりに残されるので、<C>{`content: "a;b"`}</C>{" "}
          の中のセミコロンや data URL の中のセミコロンはその位置のまま変わりません：
        </P>
        <Pre label="整形済み CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          スタイルシートを解析するので、無効な CSS は整形されずにエラーとして表示されます。たとえば <C>{".a { color: red"}</C>{" "}
          では <C>CssSyntaxError: Unclosed block (1:1)</C> と表示されます。
        </P>
      </Section>

      <Section title="圧縮で取り除かれるもの">
        <P>
          圧縮モードはスタイルシートをトークンごとに読み込みます。<C>{"/*!"}</C>{" "}
          で始まるライセンスコメントを含むコメント、改行、インデントを削除し、<C>{"{"}</C>、<C>{"}"}</C>、<C>;</C>、<C>,</C>、<C>{">"}</C>、<C>~</C>{" "}
          の前後、<C>:</C> と <C>(</C> の後、<C>)</C> と <C>!</C>{" "}
          の前にある空白を取り除きます。それ以外の連続した空白は 1 つのスペースになるので、<C>4px 8px</C>{" "}
          のような値や、<C>calc()</C> で <C>+</C> と <C>-</C>{" "}
          の前後に必要なスペースは区切りとして残ります。
        </P>
        <Pre label="CSS 入力">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="圧縮済み CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          文字列、<C>url()</C>{" "}
          の値、エスケープされた文字はそのままコピーされます。コロンの前のスペースは保持されます。セレクターの中では子孫結合子になるからです。<C>.list :first-child</C>（<C>.list</C>{" "}
          の中にある任意の最初の子要素）は <C>.list:first-child</C> と同じではありません。
        </P>
        <Pre label="圧縮済み CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          圧縮モードは構文をチェックせず、値の書き換えもしません。色、単位、ゼロ、ルールの最後のセミコロンは書かれたとおりに残り、重複したルールも統合されません。<Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext>{" "}
          や <Ext href="https://lightningcss.dev/">Lightning CSS</Ext>{" "}
          のようなビルドツールはさらに踏み込んだ処理を行い、通常はより多くのサイズを削減できます。さらにサーバーは CSS を gzip や Brotli で圧縮し、繰り返される空白はそこで十分に小さくなります。そのため、圧縮が最も効果を発揮するのはインラインスタイルやサイズ制限のある環境です。
        </P>
      </Section>

      <Section title="CSS の空白の扱い">
        <P>
          文字列の外では、CSS はスペース、タブ、改行の連続をすべて 1 つのスペースと同じものとして扱い、波かっこ、セミコロン、カンマの前後では空白は省略可能です。そのため、どちらのモードも意味を変えずにレイアウトを自由に変えられます。例外は、セレクター内のスペースそのものが演算子になる子孫結合子と、前後にスペースが必要な <C>calc()</C>{" "}
          の中の <C>+</C> と <C>-</C> 演算子です。ルールは{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>{" "}
          に定められています。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          整形と圧縮はブラウザ内で実行されます。このツールはネットワーク経由で何も送信せず、何も保存しません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            ページの残りの部分には <ToolLink id="html-formatter" locale="ja">HTML フォーマッター</ToolLink>と{" "}
            <ToolLink id="js-formatter" locale="ja">JavaScript/TypeScript フォーマッター</ToolLink>。
          </Item>
          <Item>
            HEX、RGB、HSL の値には<ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink>。
          </Item>
          <Item>
            宣言をビジュアルに書くなら{" "}
            <ToolLink id="box-shadow-generator" locale="ja">Box Shadow ジェネレーター</ToolLink>、
            <ToolLink id="gradient-generator" locale="ja">グラデーションジェネレーター</ToolLink>、
            <ToolLink id="border-radius-generator" locale="ja">Border Radius ジェネレーター</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSS をオンラインで整形するには?",
      answer:
        "「整形」を選び、CSS を貼り付けて「整形」を押します。Prettier が宣言を 1 行に 1 つずつ置き、ネストしたブロックをスペース 2 つでインデントし、コメント、文字列、url() の値は書かれたとおりに残します。",
    },
    {
      question: "CSS を圧縮するには?",
      answer:
        "「圧縮」を選び、CSS を貼り付けて「圧縮」を押します。コメント、改行、CSS が無視する空白が取り除かれ、文字列、url() の値、子孫セレクターのスペースは保持されます。",
    },
    {
      question: "フォーマッターは CSS を検証しますか?",
      answer:
        "整形モードは検証します。スタイルシートを解析し、閉じられていないブロックなどの構文エラーを行と列つきで表示します。圧縮モードは構文をチェックしません。",
    },
    {
      question: "圧縮で CSS が壊れることはありますか?",
      answer:
        "壊れないように設計されています。取り除くのは CSS が無視するコメントと空白だけで、文字列、url() の値、疑似クラスの前にある子孫結合子、calc() に必要なスペースは保持されます。",
    },
  ],
};
