import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML フォーマッター: HTML をオンラインで整形・圧縮",
  features: [
    "Prettier で HTML を整形し、ネストの各階層を 2 スペースでインデント",
    "インライン要素、pre ブロック、インラインのスクリプトとスタイルを正しく処理",
    "コメントとブラウザが描画しない空白を取り除いて HTML を圧縮",
    "整形時に不正なマークアップを行と列の位置付きで報告",
    "結果をワンクリックでコピー",
    "ブラウザ内で実行",
  ],
  body: (
    <>
      <Section title="HTML を整形または圧縮する">
        <P>
          上部でモードを <strong>整形</strong> か <strong>圧縮</strong> から選び、マークアップを{" "}
          <strong>HTML 入力</strong> に貼り付けて、<strong>HTML を整形</strong> または{" "}
          <strong>HTML を圧縮</strong> を押します。結果は下に <strong>整形済み HTML</strong> または{" "}
          <strong>圧縮済み HTML</strong> としてコピーボタン付きで表示されます。モードを切り替えると前回の
          結果は消え、<strong>リセット</strong> を押すと両方のフィールドが空になります。
        </P>
        <P>
          整形は <Ext href="https://prettier.io/">Prettier</Ext> でマークアップを解析し、子要素を
          2 スペースでインデントします。見出しやリスト項目のような短い要素は 1 行のまま残ります。
          空要素、つまり{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML 標準
          </Ext>{" "}
          で終了タグなしと定義されている要素 (<C>meta</C>、<C>img</C>、<C>br</C>、<C>input</C>、
          <C>link</C> など) には <C>{" />"}</C> の終端が付き、コメントは保持されます。
        </P>
        <Pre label="入力">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="HTML を整形">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          同じ入力を圧縮すると、コメントとタグ間の空白が取り除かれ、それ以外はすべて保持されます。
        </P>
        <Pre label="HTML を圧縮">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="整形がマークアップをどう読むか">
        <P>
          マークアップを解析するので、フォーマッターはどの要素がインラインかを把握しています。リンクや
          強調を含むテキストは段落としてまとまったまま 80 文字で折り返され、ブラウザが空白を表示する
          位置は変わりません。
        </P>
        <Pre label="HTML を整形">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          2 つのインライン要素が間に空白なしで接している場合、改行を入れると目に見える空白が増えて
          しまいます。そこで Prettier はタグの内側で改行し、<C>{">"}</C> が次の行に移ります。
          見慣れない形ですが、ページは以前とまったく同じように描画されます。
        </P>
        <Pre label="HTML を整形">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          <C>{"<script>"}</C> と <C>{"<style>"}</C> の中身は JavaScript と CSS として整形されるので、
          スクリプト内の <C>{"<"}</C> はタグではなく比較演算子として扱われます。
          <C>{"<pre>"}</C> の中身は空白がそのまま保たれます。フォーマッターは <C>{"<pre>"}</C> の直後に
          改行を 1 つ加えるだけで、これはブラウザに無視されます。
        </P>
        <Pre label="HTML を整形">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="HTML を整形">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          パーサーが読めないマークアップは、整形されずに報告されます。
          <C>{"<div><span>x</div>"}</C> の場合、エラーは{" "}
          <C>{'Unexpected closing tag "div".'}</C> で始まり、位置 <C>(1:13)</C> で終わります。ただし
          フォーマッターはバリデーターではありません。完全なチェックには{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> を使ってください。
        </P>
      </Section>

      <Section title="圧縮で取り除かれるもの">
        <P>
          圧縮はマークアップをタグ、テキスト、生テキストとして読み取ります。コメントを取り除き、テキスト中の
          連続する空白を 1 つのスペースにまとめ、<C>p</C>、<C>div</C>、<C>li</C>、<C>body</C> などの
          ブロックレベルのタグに接する空白や、<C>head</C> の要素間にある空白を削除します。ブラウザは
          そこでは空白を描画しないからです。インライン要素の間ではスペースが 1 つ残るので、単語が
          くっつくことはありません。
        </P>
        <Pre label="入力">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="HTML を圧縮">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          タグの内側では属性間の空白が 1 つのスペースになり、属性値は書かれたとおりに保持されます。
          <C>pre</C>、<C>textarea</C>、<C>script</C>、<C>style</C>、<C>title</C> の中身はそのまま
          コピーされるので、<C>a</C>、改行、インデントされた <C>b</C> を含む <C>pre</C> ブロックは
          元のまま残ります。インラインのスクリプトとスタイルは圧縮されません。必要な場合は、先に{" "}
          <ToolLink id="js-formatter" locale="ja">JavaScript</ToolLink> または{" "}
          <ToolLink id="css-formatter" locale="ja">CSS</ToolLink> の圧縮ツールにかけてください。
        </P>
        <P>
          圧縮はマークアップをチェックせず、インラインかどうかをタグ名で判断します。CSS でインライン要素を
          ブロックにしている (またはその逆の) 場合や、<C>pre</C> 以外の要素に{" "}
          <C>white-space: pre</C> を設定している場合は、出力のその部分を確認してください。
        </P>
      </Section>

      <Section title="整形すべきときと圧縮すべきとき">
        <P>
          自分で書いていないマークアップを読むときは整形します。ページのソース、フレームワークが描画した
          テンプレート、メールテンプレート、ブラウザの開発者ツールからコピーした HTML などです。手で編集する
          前に、どの要素がどこで閉じているかを素早く確認する方法としても使えます。
        </P>
        <P>
          読みやすさよりサイズが重要なときは圧縮します。JSON 文字列や環境変数に格納する HTML スニペット
          などです。本番のページでは、通常はサーバーの gzip や Brotli 圧縮のほうが空白の除去よりも
          大きく削減でき、ビルドツールならインラインのスクリプトとスタイルも同時に圧縮できます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          整形と圧縮はブラウザ内で実行されます。ツールはマークアップをどこにも送信せず、保存もせず、
          共有リンクもないので、社内 URL や顧客データを含むテンプレートを貼り付けても公開されることは
          ありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          ページ内で HTML をテキストとして表示するには、
          <ToolLink id="html-encoder" locale="ja">HTML エンコーダー/デコーダー</ToolLink> でエスケープ
          してください。Markdown を HTML に変換するには{" "}
          <ToolLink id="markdown-html" locale="ja">Markdown から HTML へ変換</ToolLink> を使うか、
          <ToolLink id="markdown-preview" locale="ja">Markdown プレビュー</ToolLink> で描画結果を
          ライブで確認できます。XML ドキュメントやフィードには、入力が整形式かどうかもチェックする{" "}
          <ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink> があります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HTML をオンラインで整形するにはどうすればよいですか?",
      answer:
        "「整形」を選び、HTML を入力欄に貼り付けて「HTML を整形」を押してください。Prettier がネストの各階層を 2 スペースでインデントし、インライン要素をテキストと一緒に保ち、インラインのスクリプトとスタイルも整形します。結果はコピーできます。",
    },
    {
      question: "HTML フォーマッターは HTML を検証しますか?",
      answer:
        "整形は、対応しない終了タグなど解析できないマークアップを行と列の位置付きで報告します。完全なバリデーターではないので、それには W3C Nu HTML Checker を使ってください。圧縮はマークアップをチェックしません。",
    },
    {
      question: "HTML の圧縮では何が取り除かれますか?",
      answer:
        "コメント、ブロックレベルのタグに接する空白と head の要素間の空白、タグ内の余分なスペース、そしてテキスト中の連続する空白 (1 つのスペースになります) です。属性値と、pre、textarea、script、style の中身は保持されます。",
    },
    {
      question: "HTML を圧縮するとページが壊れることはありますか?",
      answer:
        "ブラウザがデフォルトで描画する空白、つまりインライン要素間のスペース 1 つと、pre と textarea の中身はすべて保持されます。取り除かれた空白が問題になるのは、要素の display や white-space を変更する CSS がある場合だけです。",
    },
    {
      question: "HTML はサーバーに送信されますか?",
      answer:
        "いいえ。整形と圧縮はブラウザ内で行われ、ツールはマークアップをアップロードも保存もしません。",
    },
  ],
};
