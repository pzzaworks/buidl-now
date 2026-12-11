import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown から HTML への変換ツール (HTML から Markdown への逆変換にも対応)",
  features: [
    "入力に合わせて Markdown を HTML に変換し、GitHub Flavored Markdown の表と取り消し線にも対応",
    "入力に合わせて HTML を Markdown に変換し、ATX 見出しとフェンス付きコードブロックで出力",
    "Markdown から生成した HTML はサニタイズされ、スクリプト、イベントハンドラー、javascript: リンクを削除",
    "2 つのフィールドの内容を入れ替えるボタン",
    "ブラウザ内で実行",
  ],
  body: (
    <>
      <Section title="Markdown と HTML を双方向に変換する">
        <P>
          ページには上に <strong>Markdown</strong>、下に <strong>HTML</strong> の 2 つのフィールドが
          あります。どちらかに入力または貼り付けると、キーを押すたびにもう一方が書き換えられるので、
          変換ボタンはありません。間にある丸い <strong>入れ替え</strong> ボタンは、2 つのテキストを
          再変換せずにそのまま入れ替えます。結果をもう一方のフィールドに移して、そこから編集を続けたい
          ときに便利です。
        </P>
        <P>
          フィールドを空にするともう一方も空になるので、もう一致しない結果が表示されることはありません。
          パーサーが例外を投げた場合は、もう一方のフィールドが空になり、フィールドの間の赤いボックスに
          メッセージが表示されます。
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="どの Markdown 方言を読むか">
        <P>
          Markdown から HTML への変換には、<Ext href="https://marked.js.org/">marked</Ext> パーサーを
          デフォルト設定で使います。これは{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> に{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> の拡張を加えたものに
          従います。実際には次のようになります。
        </P>
        <List>
          <Item>
            パイプ区切りの表は、<C>{"<thead>"}</C> と <C>{"<tbody>"}</C> を持つ <C>{"<table>"}</C> に
            なります。
          </Item>
          <Item>
            <C>~~old~~ new</C> は <C>{"<p><del>old</del> new</p>"}</C> になります。
          </Item>
          <Item>
            <C>```js</C> のように言語を指定したフェンスは、<C>{"<code>"}</C> 要素に{" "}
            <C>class=&quot;language-js&quot;</C> を追加し、シンタックスハイライターでそのまま使えます。
          </Item>
          <Item>
            段落内の単一の改行は HTML でも改行のまま残り、<C>{"<br>"}</C> にはなりません。2 行に分けた{" "}
            <C>line one</C> と <C>line two</C> は 1 つの <C>{"<p>"}</C> にまとまります。改行させるには、
            行末に 2 つのスペースかバックスラッシュを置くか、空行を入れてください。
          </Item>
        </List>
      </Section>

      <Section title="HTML から Markdown へ">
        <P>
          逆方向には <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext> を使い、
          <C>#</C> 形式の見出し、フェンス付きコードブロック、強調には <C>*</C> を書き出すよう設定して
          います。リストには <C>*</C> の後に 3 つのスペースを続ける形式を使い、これはどの Markdown
          レンダラーでも受け付けられます。
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Markdown で意味を持つ文字は、プレーンテキスト中に現れるとエスケープされます。
          <C>{"<p>Use * and _ literally</p>"}</C> は <C>Use \* and \_ literally</C> になります。
        </P>
      </Section>

      <Section title="往復変換で失われるもの">
        <P>
          Markdown は HTML より機能が少ないので、HTML を Markdown に変換すると、Markdown に対応する表現の
          ないものは失われます。以下はすべて変換ツールの実際の結果です。
        </P>
        <Table
          caption="Markdown に変換すると変化する HTML"
          head={["HTML 入力", "Markdown 出力", "理由"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "各セルがそれぞれ独立した段落になる",
              "ここで使っている HTML から Markdown への変換ルールには表が含まれていない",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "太字と斜体は保持されるが、取り消し線は削除される",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Markdown の表現がないタグはテキストだけが残る",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "script と style のブロックはコードなので、まるごと除外される",
            ],
          ]}
        />
      </Section>

      <Section title="Markdown 内の生の HTML はサニタイズされる">
        <P>
          Markdown では生の HTML が使え、パーサーは CommonMark の定めどおりそれをそのまま通します。
          HTML フィールドの内容はページに貼り付けることを想定しているため、生成された HTML は、
          フィールドの下の注記にあるとおり、表示前に{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> を通ります。スクリプト、
          <C>iframe</C> 要素、<C>onerror</C> などのイベントハンドラー属性、<C>javascript:</C> のリンク先は
          削除されます。<C>{"<kbd>"}</C>、<C>{"<details>"}</C>、<C>{"<img>"}</C> のような無害なタグは
          残ります。
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Markdown フィールドに <C>{"<script>alert(1)</script>"}</C> だけがある場合、HTML フィールドは
          空になります。サニタイズはマークアップの正規化も行います。属性値は常に引用符で囲まれ、パーサーが
          エスケープした <C>&quot;</C> などの文字は、HTML が許す箇所では通常の文字として書き出されます。
          HTML フィールドに自分で入力または貼り付けた内容はサニタイズされません。そのテキストは Markdown に
          変換されるだけだからです。
        </P>
      </Section>

      <Section title="よくある使い方">
        <List>
          <Item>README や変更履歴の項目を、Web サイト、ニュースレター、CMS のフィールド用の HTML に変換する。</Item>
          <Item>
            CMS やリッチテキストエディターのページを、ドキュメントリポジトリ用の Markdown に移す。
          </Item>
          <Item>
            Markdown の一部がどう解析されるか、たとえばリストやコードフェンスが認識されるかを確認する。
          </Item>
        </List>
        <P>
          HTML ソースではなく描画結果を見るには、
          <ToolLink id="markdown-preview" locale="ja">Markdown プレビュー</ToolLink> を使ってください。
          生成された HTML をインデントするには <ToolLink id="html-formatter" locale="ja">HTML フォーマッター</ToolLink>{" "}
          に貼り付け、HTML をページ上でそのままのテキストとして表示するには{" "}
          <ToolLink id="html-encoder" locale="ja">HTML エンコーダー/デコーダー</ToolLink> でエスケープ
          してください。README をゼロから書き始めるなら、
          <ToolLink id="readme-generator" locale="ja">README ジェネレーター</ToolLink> が Markdown を
          組み立ててくれます。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          どちらの変換ツールもブラウザ内で動作する JavaScript ライブラリです。ツールは入力したテキストを
          使ってネットワークリクエストを行うことはなく、保存もしないので、下書き、社内ドキュメント、
          未公開の投稿はデバイスの外に出ません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown を HTML に変換するにはどうすればよいですか?",
      answer:
        "Markdown を Markdown フィールドに貼り付けてください。入力に合わせて HTML フィールドに HTML が表示されます。変換には CommonMark のルールに GitHub Flavored Markdown の表と取り消し線を加えたものを使います。",
    },
    {
      question: "HTML を Markdown に戻せますか?",
      answer:
        "はい。HTML を HTML フィールドに貼り付けると、入力に合わせて Markdown フィールドが書き換えられます。見出しは #、コードブロックはフェンス付き、強調とリスト項目には * を使います。",
    },
    {
      question: "Markdown に変換すると HTML の表が消えたのはなぜですか?",
      answer:
        "ここで使っている HTML から Markdown への変換ルールは表に対応していないため、各セルのテキストがそれぞれ独立した段落として出力されます。取り消し線や span などのスタイル用タグも削除され、テキストだけが残ります。",
    },
    {
      question: "変換ツールは Markdown から script タグを削除しますか?",
      answer:
        "はい。Markdown から生成された HTML は DOMPurify でサニタイズされるので、script タグ、iframe、onerror などのイベントハンドラー属性、javascript: リンクは削除されます。kbd、details、img などの無害な HTML は保持されます。",
    },
    {
      question: "テキストはどこかにアップロードされますか?",
      answer:
        "いいえ。どちらの変換もブラウザ内で実行され、ツールは入力を送信も保存もしません。",
    },
  ],
};
