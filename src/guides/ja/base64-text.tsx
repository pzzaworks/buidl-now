import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "テキストの Base64 エンコードとデコード",
  features: [
    "テキストを UTF-8 として標準の Base64 にエンコード",
    "Base64 を UTF-8 テキストにデコード（アクセント記号、CJK、絵文字にも対応）",
    "パディングのない Base64 や、スペース・改行を含む Base64 も受け付け",
    "不正な Base64 やバイナリデータに対するわかりやすいエラーメッセージ",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="Base64 をエンコード・デコードする">
        <P>
          上部で <strong>エンコード</strong> か <strong>デコード</strong> を選び、入力を貼り付けて、入力欄の下にある同じ名前のボタンを押します。結果はコピーボタン付きで下のボックスに表示されます。モードを切り替えると結果はクリアされ、<strong>リセット</strong> を押すと両方のボックスがクリアされます。
        </P>
        <Table
          caption="Base64 の例"
          head={["モード", "入力", "結果"]}
          rows={[
            ["エンコード", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["デコード", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["デコード（パディングなし）", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["デコード（スペースあり）", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          デコードは寛容です。スペースや改行は無視され、<C>=</C> のパディングがなくても受け付けるため、メールや PEM ファイルの折り返された Base64 もそのままデコードできます。
        </P>
      </Section>

      <Section title="Base64 の仕組み">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>{" "}
          で定義されている Base64 は、バイナリデータを 64 個の安全な文字（<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C>、<C>/</C>）で表します。入力を 3 バイト（24 ビット）ずつ取り出し、6 ビットずつの 4 文字として書き出します。入力の長さが 3 の倍数でない場合、最後のグループは 1 個または 2 個の <C>=</C> でパディングされます。
        </P>
        <P>
          そのため、出力は入力より約 3 分の 1 大きくなります。<C>Hello, World!</C> は 13 バイトで、20 文字になります。3 バイトの完全なグループが 4 つと、残りの 1 バイトを 2 文字と <C>==</C> で表したものです。
        </P>
        <P>
          Base64 はエンコーディングであり、暗号化ではありません。誰でもデコードできるので、パスワード、API キー、個人データを隠すことはできません。Base64 は、テキスト用に作られた経路でバイト列を運ぶために存在します。メールの添付ファイル（MIME）、data URL、JSON のフィールド、HTTP Basic 認証ヘッダー、PEM 証明書などです。
        </P>
      </Section>

      <Section title="アクセント記号、他の文字体系、絵文字">
        <P>
          Base64 はバイト列をエンコードするので、テキストはまずバイト列に変換する必要があります。このツールは JavaScript の TextEncoder、Python、Node.js、<C>base64</C>{" "}
          コマンドと同じく UTF-8 を使うため、出力はそれらと一致します。
        </P>
        <Table
          caption="UTF-8 の例"
          head={["テキスト", "UTF-8 のバイト数", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          デコード時はバイト列を UTF-8 として読み戻すので、<C>Y2Fmw6k=</C> は <C>café</C> に、<C>8J+YgA==</C> は <C>😀</C> にデコードされます。コードで同じ変換をすると次のようになります。
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="エラー">
        <List>
          <Item>
            <strong>URL セーフな Base64。</strong> JWT や多くの URL で使われる base64url 形式（
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 section 5</Ext>
            ）は、<C>+</C> と <C>/</C> の代わりに <C>-</C> と <C>_</C> を使います。このツールは標準のアルファベットしか受け付けないため、<C>PDw_Pz8-Pg==</C> では「無効な Base64 です」と表示され、<C>PDw/Pz8+Pg==</C> は <C>{"<<???>>"}</C> にデコードされます。先にこの 2 文字を置き換えるか、トークンには <ToolLink id="jwt-decoder" locale="ja">JWT デコーダー</ToolLink> を使ってください。
          </Item>
          <Item>
            <strong>不正な文字や長さ。</strong> <C>$</C> のようなアルファベット外の文字や、<C>A</C> のように 1 文字だけ余る長さの場合も、同じ「無効な Base64 です」というメッセージが表示されます。
          </Item>
          <Item>
            <strong>バイナリデータ。</strong> Base64 の中身が UTF-8 テキストではないバイト列、たとえば PNG のヘッダー（<C>iVBORw0KGgo=</C>）や Latin-1 のテキスト（<C>6Q==</C> は 1 バイトで表した <C>é</C>）の場合、ツールは文字化けした文字を表示する代わりに、バイト列が有効な UTF-8 テキストではないことを知らせます。画像には <ToolLink id="image-base64" locale="ja">画像から Base64 へ変換</ToolLink> を使ってください。
          </Item>
        </List>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          エンコードとデコードはブラウザ内で実行されます。ツールはネットワークに何も送信せず、何も保存しません。Base64 は Basic 認証ヘッダーのように認証情報を包んでいることが多いので、使っているデバイスを信頼できる限り、ここでデコードしても情報が漏れることはないと知っておくと安心です。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="ja">Hex エンコーダー/デコーダー</ToolLink> と{" "}
            <ToolLink id="binary-text" locale="ja">バイナリエンコーダー/デコーダー</ToolLink> は、同じバイト列を別の表記で表示します。
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink>：クエリの値をパーセントエンコードします。
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="ja">JWT デコーダー</ToolLink>：base64url のセグメントでできたトークンに使います。
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="ja">ハッシュ / チェックサム</ToolLink>：元に戻せるエンコーディングではなく、フィンガープリントが必要なときに使います。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Base64 文字列はどうやってデコードしますか?",
      answer:
        "デコードを選び、Base64 を貼り付けてデコードを押します。たとえば SGVsbG8sIFdvcmxkIQ== は Hello, World! にデコードされます。スペース、改行、パディングの欠落も受け付けます。",
    },
    {
      question: "Base64 は暗号化ですか?",
      answer:
        "いいえ。Base64 は鍵を使わない可逆なエンコーディングです。誰でもデコードできるので、秘密情報の保護に使ってはいけません。",
    },
    {
      question: "Base64 が = や == で終わるのはなぜですか?",
      answer:
        "Base64 は 3 バイトを 4 文字としてエンコードします。入力の長さが 3 の倍数でない場合、最後のグループは 1 個または 2 個の = でパディングされます。",
    },
    {
      question: "アクセント記号や絵文字にも対応していますか?",
      answer:
        "はい。テキストは UTF-8 としてエンコードされるので、é は w6k= に、😀 は 8J+YgA== になり、Node.js、Python、base64 コマンドと同じ結果になります。デコード時はバイト列を UTF-8 として読み戻し、有効な UTF-8 でない場合は文字化けした文字を表示する代わりにその旨を知らせます。",
    },
    {
      question: "このツールは URL セーフな Base64 に対応していますか?",
      answer:
        "いいえ。+ と / を使う標準のアルファベットを受け付けます。base64url の入力をデコードする前に、- を + に、_ を / に置き換えてください。",
    },
  ],
};
