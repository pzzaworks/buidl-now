import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown プレビュー: 入力しながらレンダリング結果を確認",
  features: [
    "キー入力のたびに更新されるライブプレビュー",
    "CommonMark 構文に加えて、テーブル、取り消し線、タスクリストに対応",
    "URL をそのまま書くとリンクに変換",
    "単一の改行は改行として保持",
    "生の HTML も使用可能で、レンダリング前にサニタイズ",
    "コピーボタン付きの生成された HTML 出力",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="Markdown をライブでプレビューする">
        <P>
          Markdown を <strong>Markdown 入力</strong> に入力するか貼り付けます。{" "}
          <strong>ライブプレビュー</strong>{" "}
          パネルはボタンを押さなくても入力に合わせてレンダリングし、その下の{" "}
          <strong>生成された HTML</strong>{" "}
          欄にはプレビューの元になる HTML が表示され、ページ、CMS、メールテンプレートにそのままコピーできます。入力が空のときは、代わりに短いプレースホルダーメッセージがプレビューに表示されます。
        </P>
        <Pre label="Markdown 入力">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="生成された HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          基本構文以外に 3 つのことが起きています: 単一の改行が{" "}
          <C>{"<br>"}</C> になり、そのまま書いた URL がリンクになり、<C>~~one~~</C>{" "}
          が取り消し線付きのテキストになりました。
        </P>
      </Section>

      <Section title="対応している Markdown">
        <P>
          ツールは{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>{" "}
          でレンダリングします。markdown-it は{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark 仕様</Ext> に従い、{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>{" "}
          のテーブルと取り消し線を追加しています。ツールはさらに GFM のタスクリストを追加しています。markdown-it の 4 つのオプションが有効になっています:
        </P>
        <Table
          caption="レンダリングオプションとその効果"
          head={["オプション", "効果", "例"]}
          rows={[
            ["改行 (breaks)", "段落内の単一の改行が <br> になる", "2 行は 2 行のまま"],
            ["Linkify", "そのまま書いた URL がリンクになる", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "ストレートクォートがカーリークォートに、(c) が © に、... が … になる",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "入力内の生の HTML タグがサニタイズ後にレンダリングされる", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          見出し、強調、リンク、画像、引用ブロック、番号付き・番号なしリスト、インラインコード、フェンスで囲んだコードブロック、水平線、パイプテーブルはすべてレンダリングされます。<C>```js</C>{" "}
          のように言語を指定したフェンスブロックでは、その <C>code</C> 要素に{" "}
          <C>class=&quot;language-js&quot;</C>{" "}
          が付くので、自分のサイトのシンタックスハイライターがそれを拾えます。プレビュー自体はコードに色を付けません。
        </P>
      </Section>

      <Section title="タスクリスト">
        <P>
          <C>[ ]</C> または <C>[x]</C> (または <C>[X]</C>){" "}
          の後にスペースが続く形で始まるリスト項目は、GitHub と同じようにチェックボックスになります。チェックボックスは無効化されているので、Markdown に書かれた状態を表示するだけで、プレビュー上でチェックすることはできません。同じリスト内でマーカーのない項目は箇条書きの記号のままです。
        </P>
        <Pre label="Markdown 入力">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="生成された HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          クラス名は GitHub が使っているものと同じなので、GitHub 形式のタスクリスト向けに書かれたスタイルシートはコピーした HTML でも機能します。マーカーは項目の先頭に置き、その後にスペースを続ける必要があります: <C>- [ ]x</C>{" "}
          はテキスト <C>[ ]x</C>{" "}
          を持つ通常のリスト項目のままです。タスクリストは番号付きリスト、ネストしたリスト、ルーズリストでも機能します。
        </P>
      </Section>

      <Section title="GitHub との違い">
        <P>
          プレビューは GitHub に近いものの同一ではありません。README をプッシュする前に確認するときには、この点が重要です:
        </P>
        <Table
          caption="プレビューが GitHub と異なる点"
          head={["入力", "このプレビュー", "GitHub の README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "脚注にならない。定義付きの [^1] はリンクとしてレンダリングされる", "番号付きの脚注"],
            ["単一の改行", "<br> の改行", "スペースになり、行が連結される"],
            [<C key="i">{'"quotes"'}</C>, "カーリークォート", "ストレートクォート"],
          ]}
        />
        <P>
          GitHub も Issue やプルリクエストのコメントでは単一の改行を <C>{"<br>"}</C>{" "}
          に変換するので、それらについてはプレビューと一致します。README ファイルで GitHub でも表示される強制改行が必要な場合は、行末にスペースを 2 つ置くか、バックスラッシュで終えてください。
        </P>
      </Section>

      <Section title="生の HTML と安全性">
        <P>
          Markdown では生の HTML が使えるため、貼り付けた README にタグが含まれていることがあります。何かを表示する前に、レンダリングされた HTML は{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>{" "}
          を通され、スクリプトとイベントハンドラー属性が取り除かれます。markdown-it も{" "}
          <C>javascript:</C> の URL をリンクにすることを拒否し、プレーンテキストのまま残します:
        </P>
        <Pre label="Markdown 入力">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="生成された HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          生成された HTML は、このサニタイズ済みのバージョンです。これを別のサイトに貼り付ける場合でも、そのサイトは自分で書いていないコンテンツを引き続きサニタイズする必要があります。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          レンダリングはブラウザー内で行われ、Markdown がアップロードされたり保存されたりすることはありません。例外はコンテンツ自体に由来するものだけです:{" "}
          <C>![logo](https://example.com/logo.png)</C>{" "}
          のような画像は、Web ページ上の画像と同じように、プレビューに表示するためにブラウザーがそのアドレスから読み込みます。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          ライブプレビューなしで Markdown を HTML に変換するには、{" "}
          <ToolLink id="markdown-html" locale="ja">Markdown から HTML へ変換</ToolLink>{" "}
          を使ってください。プロジェクトの README は{" "}
          <ToolLink id="readme-generator" locale="ja">README ジェネレーター</ToolLink>{" "}
          で作り始め、ここでプレビューできます。生成されたマークアップは{" "}
          <ToolLink id="html-formatter" locale="ja">HTML フォーマッター</ToolLink>{" "}
          で整え、データから Markdown のテーブルを作るには{" "}
          <ToolLink id="ascii-table" locale="ja">ASCII テーブルジェネレーター</ToolLink>{" "}
          を使えます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown をオンラインでプレビューするにはどうすればよいですか?",
      answer:
        "Markdown を入力欄に入力するか貼り付けます。ライブプレビューは入力に合わせて更新され、その下の生成された HTML 欄には HTML が表示され、コピーできます。",
    },
    {
      question: "プレビューは GitHub Flavored Markdown に対応していますか?",
      answer:
        "ほぼ対応しています。テーブル、取り消し線、タスクリストのチェックボックス、自動リンクはレンダリングされます。脚注はレンダリングされず、単一の改行は改行になります。これは GitHub がコメントでは行いますが、README ファイルでは行わない処理です。",
    },
    {
      question: "Markdown の中で HTML を使えますか?",
      answer:
        "はい。生の HTML タグはレンダリングされますが、出力は先にサニタイズされるため、スクリプト、イベントハンドラー属性、javascript: リンクは取り除かれるか、テキストのまま残されます。",
    },
    {
      question: "HTML で引用符の見た目が変わるのはなぜですか?",
      answer:
        "typographer オプションが有効になっているため、ストレートクォートはカーリークォートになり、(c) や ... といった文字列は © や … になります。GitHub ではこの変換は行われません。",
    },
    {
      question: "Markdown はサーバーに送信されますか?",
      answer:
        "いいえ。ブラウザー内でレンダリングされ、保存もされません。Markdown 内で参照されている画像は、プレビューに表示するためにその URL から読み込まれます。",
    },
  ],
};
