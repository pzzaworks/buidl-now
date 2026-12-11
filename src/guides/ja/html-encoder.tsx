import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML エンティティのエンコーダーとデコーダー",
  features: [
    "& < > \" ' / を HTML エンティティとしてエスケープ",
    "同じエンティティと &apos; を 1 層ずつ文字に戻すデコード",
    "編集可能な 2 つのボックスで、どちらの方向にもエンコード・デコード",
    "非 ASCII のテキストはそのまま",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="HTML エンティティをエンコード・デコードする">
        <P>
          このツールには 2 つのボックスがあります。<strong>プレーンテキスト</strong> に入力または貼り付けて{" "}
          <strong>エンコード</strong> を押すと、<strong>HTML エンコード済みテキスト</strong>{" "}
          にエスケープされたバージョンが入ります。エスケープされたテキストを下のボックスに貼り付けて <strong>デコード</strong>{" "}
          を押すと、上のボックスに元の文字が戻ります。どちらのボックスも編集できるので、行き来しながら使えます。
          <strong>リセット</strong> は両方をクリアします。
        </P>
        <Pre label="プレーンテキスト">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML エンコード済みテキスト">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          エンコードしたバージョンをページに貼り付けると、リンクが作られる代わりにマークアップがテキストとして表示されます。ドキュメントが
          HTML のソースを見せるときも、テンプレートがユーザー入力をタグに変えないようにするときも、この仕組みを使っています。
        </P>
      </Section>

      <Section title="エンコードされる文字">
        <Table
          caption="エンコーダーが置き換える文字"
          head={["文字", "エンティティ", "重要な理由"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "すべてのエンティティの始まりなので、リテラルの & は最初にエスケープする必要がある"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "タグの始まり"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "タグの終わり"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "ダブルクォートで囲んだ属性値の終わり"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "シングルクォートで囲んだ属性値の終わり"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML では必須ではない。念のためエスケープするが無害"],
          ]}
        />
        <P>
          それ以外の文字は、アクセント付きの文字、記号、絵文字も含めてそのまま通過します。<C>café © 2024 →</C>{" "}
          はまったく変わりません。これは UTF-8
          で配信されるページ、つまり今日のほぼすべてのページにとって正しい動作です。このツールは文字を <C>{"&copy;"}</C> や{" "}
          <C>{"&eacute;"}</C> のような名前付きエンティティには変換しません。
        </P>
        <P>
          エンティティ (文字参照とも呼ばれます) のルールは{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>{" "}
          に記載されています。
        </P>
      </Section>

      <Section title="デコードが理解するもの">
        <P>
          デコードは、エンコーダーのエンティティと <C>{"&apos;"}</C> をちょうど元に戻します。対象は{" "}
          <C>{"&amp;"}</C>、<C>{"&lt;"}</C>、<C>{"&gt;"}</C>、<C>{"&quot;"}</C>、<C>{"&#39;"}</C>、
          <C>{"&#x2F;"}</C>、<C>{"&apos;"}</C> です。そのため{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> は{" "}
          <C>{"<p>Fish & Chips</p>"}</C> になります。
        </P>
        <P>完全な HTML エンティティデコーダーではありません。次のものはそのまま残ります。</P>
        <List>
          <Item>
            その他の名前付きエンティティ (<C>{"&copy;"}</C>、<C>{"&nbsp;"}</C>、<C>{"&eacute;"}</C> など)。
          </Item>
          <Item>
            別の書き方の数値参照 (<C>{"&#60;"}</C>、<C>{"&#x27;"}</C>、小文字の <C>{"&#x2f;"}</C> など)。
          </Item>
          <Item>
            大文字・小文字が異なるエンティティ (<C>{"&QUOT;"}</C> など)。
          </Item>
        </List>
        <P>
          デコードはエスケープをちょうど 1 層だけ取り除くので、エンコードの逆変換になります。2 回エスケープされたテキスト{" "}
          <C>{"&amp;lt;b&amp;gt;"}</C> は <C>{"&lt;b&gt;"}</C> になり、その結果をもう一度デコードすると{" "}
          <C>{"<b>"}</C> になります。これで、値が何回エスケープされたかを簡単に確かめられます。任意の文字の数値参照には、
          <ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink> の HTML モードで{" "}
          <C>{"&#x...;"}</C> 形式と <C>{"&#...;"}</C> 形式をデコードできます。
        </P>
      </Section>

      <Section title="エスケープと XSS">
        <P>
          クロスサイトスクリプティング (XSS) は、ユーザー入力がマークアップとしてページに届くことで起こります。入力をエンコードすると{" "}
          <C>{"<script>alert(1)</script>"}</C> は <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>{" "}
          になり、ブラウザはこれをテキストとして表示するだけで、実行することはありません。
        </P>
        <P>
          この種のエスケープが守るのは、タグの間のテキストと、クォートで囲んだ属性値の 2 か所です。
          <C>{"<script>"}</C> ブロックの中、<C>onclick</C> のようなイベントハンドラー、URL (<C>javascript:</C>{" "}
          リンクには特殊文字がまったく必要ありません)、CSS、クォートのない属性の中では、入力は安全になりません。各コンテキストのルールは{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          にまとめられています。
        </P>
        <P>
          アプリケーションのコードでは、フレームワークが行うエスケープに任せるのが望ましいです。React、Vue、Angular、Svelte
          やほとんどのサーバー側テンプレートエンジンは、埋め込まれた値をデフォルトでエスケープします。このツールは、ドキュメントに HTML
          の例を書く、CMS の欄に入れるスニペットを用意する、値がエスケープされるとどう見えるかを確認する、といった単発の作業に使ってください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          エンコードとデコードは、ブラウザ内での単純なテキスト置換です。ツールはネットワーク経由で何も送信せず、何も保存しません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink>: URL やクエリ文字列に入れる値に。
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="ja">エスケープ / アンエスケープ</ToolLink>: 文字列リテラルのように{" "}
            <C>{"\\n"}</C> や <C>{'\\"'}</C> といったバックスラッシュシーケンスで文字列をエスケープ・アンエスケープします。
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="ja">HTML フォーマッター</ToolLink>: エスケープする前にマークアップをインデントします。
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="ja">Markdown から HTML へ変換</ToolLink>: そもそものマークアップを作成します。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HTML の特殊文字をエスケープするにはどうすればよいですか?",
      answer:
        "テキストをプレーンテキストに貼り付けてエンコードを押します。& < > \" ' / の各文字が &amp; &lt; &gt; &quot; &#39; &#x2F; に置き換えられ、それ以外はすべてそのまま残ります。",
    },
    {
      question: "HTML エンティティをデコードするにはどうすればよいですか?",
      answer:
        "エンコードされたテキストを HTML エンコード済みテキストに貼り付けてデコードを押します。&amp; &lt; &gt; &quot; &#39; &#x2F; &apos; がデコードされます。&copy; や &#60; のようなその他の名前付きエンティティや数値エンティティはそのまま残ります。",
    },
    {
      question: "HTML エンコードで XSS を防げますか?",
      answer:
        "タグの間のテキストと、クォートで囲んだ属性値では XSS を防げます。script ブロック、イベントハンドラー属性、URL、CSS、クォートのない属性の中では不十分で、それぞれに専用のエンコードや検証が必要です。",
    },
    {
      question: "アクセント付きの文字や絵文字がエンコードされないのはなぜですか?",
      answer:
        "HTML では特別な意味を持たないからです。UTF-8 で配信されるページならそのまま表示できるので、このツールはマークアップを変えうる文字だけをエスケープします。",
    },
  ],
};
