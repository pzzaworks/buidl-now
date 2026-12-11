import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL エンコーダー/デコーダー (パーセントエンコーディング)",
  features: [
    "URL のコンポーネントで使えるようにテキストをパーセントエンコード",
    "パーセントエンコードされたテキストを読める文字にデコード",
    "アクセント付き文字、CJK 文字、絵文字に対応する UTF-8 エンコーディング",
    "編集可能な 2 つのボックスで、どちらの方向にもエンコード・デコード",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="URL のコンポーネントをエンコードまたはデコードする">
        <P>
          <strong>デコードされたテキスト</strong>に入力して<strong>エンコード</strong>を押すと、<strong>URL エンコードされたテキスト</strong>が埋まります。エンコードされた値を下のボックスに貼り付けて<strong>デコード</strong>を押すと、上のボックスに読めるテキストが表示されます。どちらのボックスも編集可能なままで、<strong>リセット</strong>で両方がクリアされます。
        </P>
        <Table
          caption="URL エンコードの例"
          head={["デコード済み", "エンコード済み"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          ツールは JavaScript の <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">encodeURIComponent()</Ext> と <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">decodeURIComponent()</Ext> を使います。一度に URL の 1 つの部分、つまりクエリパラメーターの値、パスのセグメント、フラグメントを扱うためのものです。
        </P>
      </Section>

      <Section title="パーセントエンコーディングの仕組み">
        <P>
          URL に含められるのは限られた ASCII 文字だけで、そのうち <C>?</C>、<C>&amp;</C>、<C>=</C>、<C>/</C>、<C>#</C> などは URL の構造を形作ります。<Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext> で定義されているパーセントエンコーディングは、それ以外のバイトを <C>%</C> と 2 桁の 16 進数で書き表します。テキストはまず UTF-8 のバイトに変換されるので、<C>é</C> (2 バイト) は <C>%C3%A9</C> に、絵文字の <C>😀</C> (4 バイト) は <C>%F0%9F%98%80</C> になります。
        </P>
        <P>
          そのまま残るのは <C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>{"- _ . ! ~ * ' ( )"}</C> です。それ以外の文字は構造を表す文字も含めてすべてエンコードされ、それこそが目的です。<C>a+b=c&amp;d</C> のような値が、複数に分割されずに 1 つのパラメーターとして保たれます。
        </P>
        <P>
          RFC 3986 が常に安全とするのは <C>- _ . ~</C> だけです。追加の 5 文字 <C>{"! * ' ( )"}</C> はほとんどの場所で使えますが、一部のスキームでは予約された意味を持ちます。OAuth 1.0 や AWS Signature Version 4 のように、API が厳密な RFC 3986 のエンコーディングでリクエストに署名する場合は、この 5 文字もエンコードしてください。
        </P>
      </Section>

      <Section title="スペースは %20 か + か">
        <P>
          このツールはスペースを <C>%20</C> と書き、<C>+</C> は文字どおりのプラス記号としてデコードします。<C>a+b%20c</C> は <C>a+b c</C> にデコードされます。これはパスやほとんどの API にとって正しい扱いです。
        </P>
        <P>
          HTML フォームと <C>URLSearchParams</C> は別の形式である <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">application/x-www-form-urlencoded</Ext> を使い、そこではスペースは <C>+</C> と書かれます。フォーム送信からコピーしたクエリ文字列をデコードするには、先に各 <C>+</C> をスペースに置き換えるか、コードでデコードしてください。
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>URL 全体をエンコードする。</strong>ツールは <C>:</C>、<C>/</C>、<C>?</C> もエンコードするので、<C>https://example.com/a b?q=1</C> は <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C> になり、もう機能するリンクではありません。挿入する値だけをエンコードしてから URL を組み立ててください。
          </Item>
          <Item>
            <strong>デコード時の不正な入力。</strong><C>100%</C> のような単独の <C>%</C>、<C>%E0%A4%A</C> のような途中で切れたシーケンス、古い Latin-1 形式の <C>caf%E9</C> のような有効な UTF-8 でないバイトはデコードできません。その場合、デコードされたテキストのボックスは、エラーを表示する代わりに空になります。
          </Item>
          <Item>
            <strong>二重エンコード。</strong>すでにエンコードされた値をエンコードすると、<C>%20</C> は <C>%2520</C> になります。URL に <C>%25</C> がある場合は、1 回デコードして二重にエンコードされていないか確認してください。
          </Item>
        </List>
      </Section>

      <Section title="標準でプライベート">
        <P>
          エンコードとデコードは、組み込みの JavaScript 関数を使ってブラウザ内で行われます。ツールはネットワーク経由で何も送信せず、何も保存しません。URL にトークン、署名付きパラメーター、メールアドレスが含まれている場合、これは重要です。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            URL ではなく HTML 内に置くテキストには <ToolLink id="html-encoder" locale="ja">HTML エンティティエンコーダー</ToolLink>。
          </Item>
          <Item>
            バイナリを安全に扱えるテキストには <ToolLink id="base64-text" locale="ja">Base64 エンコーダー</ToolLink>。
          </Item>
          <Item>
            パーセントエンコーディングではなく独自のエンコーディングを使う国際化ドメイン名には <ToolLink id="punycode" locale="ja">Punycode 変換ツール</ToolLink>。
          </Item>
          <Item>
            エンコードがまったく不要な読みやすい URL パスには <ToolLink id="slug-generator" locale="ja">スラッグジェネレーター</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "文字列を URL エンコードするには?",
      answer:
        "デコードされたテキストに入力してエンコードを押します。英字、数字、- _ . ! ~ * ' ( ) 以外のすべての文字が、% とその UTF-8 バイトの 16 進数の値に置き換えられるので、スペースは %20 になります。",
    },
    {
      question: "デコードしても + が + のままなのはなぜですか?",
      answer:
        "パーセントエンコーディングでは、+ は文字どおりのプラス記号です。+ をスペースとして使うのは HTML フォームのエンコーディングだけです。フォームデータをデコードする前に + をスペースに置き換えるか、コードで URLSearchParams を使ってください。",
    },
    {
      question: "このツールで URL 全体をエンコードすべきですか?",
      answer:
        "いいえ。: / ? & = や # もエンコードされるので、URL の構造が壊れます。パラメーターの値やパスのセグメントを 1 つずつエンコードしてから URL を組み立ててください。",
    },
    {
      question: "デコード結果が空になるのはなぜですか?",
      answer:
        "入力が有効なパーセントエンコーディングではありません。% の後に 2 桁の 16 進数が続いていない、シーケンスが途中で切れている、有効な UTF-8 でないバイトがある、のいずれかです。入力を修正して、もう一度デコードを押してください。",
    },
  ],
};
