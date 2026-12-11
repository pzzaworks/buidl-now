import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "画像から Base64 へ変換：画像をデータ URL にする",
  features: [
    "PNG、JPG、GIF、SVG、WebP などの画像ファイルを Base64 データ URL に変換",
    "画像のプレビュー",
    "元のサイズとエンコード後のサイズを並べて表示",
    "ワンクリックでデータ URL をコピー",
    "5MB までのファイルに対応",
    "ファイルはブラウザ内で読み込まれ、アップロードされることはありません",
  ],
  body: (
    <>
      <Section title="画像を Base64 に変換する">
        <P>
          <strong>画像を選択</strong>でデバイスからファイルを選びます。ツールはすぐにファイルを読み込み、<strong>画像プレビュー</strong>、ファイルの<strong>元のサイズ</strong>、結果の<strong>エンコード後のサイズ</strong>、そしてコピーボタンつきの完全な<strong>Base64 データ URL</strong>{" "}
          を表示します。<strong>リセット</strong>を押すとすべて消去され、別のファイルを選べます。
        </P>
        <P>
          ファイル選択では、PNG、JPEG、GIF、SVG、WebP など、ブラウザが認識できるあらゆる画像形式を 5MB まで受け付けます。画像でないファイルを選ぶと<strong>有効な画像ファイルを選択してください</strong>、それより大きいファイルを選ぶと<strong>画像サイズは 5MB 未満である必要があります</strong>と表示されます。
        </P>
        <P>70 バイト、1×1 ピクセルの PNG からは、長さ 118 文字の次のデータ URL が得られます：</P>
        <Pre label="Base64 データ URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="データ URL とは">
        <P>
          データ URL は、ファイルを指し示す代わりに、URL そのものの中にファイルを含めます。形式は{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext> で定義されています：
        </P>
        <Pre label="データ URL の構造">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          メディアタイプは、<C>image/png</C>、<C>image/jpeg</C>、<C>image/svg+xml</C>{" "}
          のように、ブラウザが読み込んだファイルから決まります。データは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>{" "}
          の標準 Base64 で表したファイルのバイト列です。3 バイトごとに <C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C>、<C>/</C>{" "}
          からなる 4 文字になり、末尾には <C>=</C>{" "}
          のパディングが付きます。出力はブラウザの{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          によるものなので、バイト列はそのままエンコードされます。画像がリサイズされたり再圧縮されたりすることはありません。
        </P>
      </Section>

      <Section title="エンコード後にどれだけ大きくなるか">
        <P>
          Base64 では 3 バイトが 4 文字になるので、データは約 3 分の 1 大きくなります。<strong>エンコード後のサイズ</strong>は、<C>data:image/png;base64,</C>{" "}
          プレフィックスを含むデータ URL 全体の文字数を数えたものです。サイズは 1 KB を 1024 バイトとして計算します。
        </P>
        <Table
          caption="元のサイズとエンコード後のサイズ"
          head={["ファイル", "元のサイズ", "エンコード後のサイズ", "注記に表示される増加率"]}
          rows={[
            ["1×1 PNG", "70 バイト", "118 バイト", "69%"],
            ["小さな SVG アイコン", "110 バイト", "174 バイト", "58%"],
            ["30,000 バイトの PNG", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          データ URL の下には、ファイルの増加率を示す注記が表示されます。たとえば{" "}
          <strong>
            注: データ URL は元のファイルより 33% 大きくなっています。Base64 はどのファイルでも約 33% サイズが増えるため、大きな画像はファイルを直接参照することを検討してください。
          </strong>{" "}
          のように表示されます。ごく小さなファイルでは、<C>data:image/png;base64,</C>{" "}
          プレフィックスとパディングが結果の大部分を占めるので、この数字は高くなります。
        </P>
      </Section>

      <Section title="画像をインライン化すべきとき">
        <P>インライン化すると HTTP リクエストが 1 つ減り、ファイルが単体で完結します。URL を書く場所ならどこにでも貼り付けられます：</P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>向いている用途：</strong>小さなアイコンやプレースホルダー、HTML メールや単一ファイルのレポートに含める画像、テストのフィクスチャ、オンチェーンの NFT メタデータ（<C>image</C>{" "}
            フィールドに <C>data:image/svg+xml;base64,</C> の URL が入っていることがよくあります）。
          </Item>
          <Item>
            <strong>向いていない用途：</strong>大きな写真や、多くのページで使う画像。インライン化した画像は単独でキャッシュできず、それを含むページやスタイルシートのたびに再ダウンロードされ、HTML や CSS が大きくなって解析の負担も増えます。
          </Item>
          <Item>
            <strong>SVG：</strong>このツールは SVG もほかのファイルと同じように Base64 でエンコードします。SVG はテキストなので、CSS では代わりに URL エンコードすることもでき、そのほうが小さくなることがよくあります。
          </Item>
        </List>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          ファイルはブラウザの FileReader API で読み込まれ、デバイスの外に出ることはありません。このツールはアップロードもネットワークリクエストも行わず、何も保存しません。そのため、使っているデバイスが信頼できる限り、スクリーンショットや未公開のデザインにも安心して使えます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            Base64 のテキストをエンコードまたはデコードするなら{" "}
            <ToolLink id="base64-text" locale="ja">Base64 テキスト</ToolLink>。
          </Item>
          <Item>
            SVG のマークアップをプレビューして調べるなら{" "}
            <ToolLink id="svg-viewer" locale="ja">SVG ビューアー</ToolLink>
            、アイコンの各サイズを作るなら{" "}
            <ToolLink id="favicon-generator" locale="ja">ファビコンジェネレーター</ToolLink>。
          </Item>
          <Item>
            データ URL を NFT メタデータの <C>image</C> フィールドに入れ、
            <ToolLink id="token-uri-generator" locale="ja">トークン URI ジェネレーター</ToolLink>でメタデータをトークン URI にし、<C>data:</C> の画像 URL も受け付ける{" "}
            <ToolLink id="nft-metadata-validator" locale="ja">NFT メタデータバリデーター</ToolLink>でチェックしましょう。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "画像を Base64 に変換するには?",
      answer:
        "「画像を選択」でファイルを選びます。ツールがブラウザ内でファイルを読み込み、そのままコピーできる Base64 データ URL を、プレビュー、元のサイズ、エンコード後のサイズと一緒に表示します。",
    },
    {
      question: "画像はサーバーにアップロードされますか?",
      answer:
        "いいえ。画像はブラウザの FileReader API で読み込まれ、デバイス上でエンコードされます。このツールはネットワークリクエストを行わず、ファイルを保存しません。",
    },
    {
      question: "Base64 版が元の画像より大きくなるのはなぜですか?",
      answer:
        "Base64 は 3 バイトごとに 4 つのテキスト文字に変換するので、データは約 3 分の 1 大きくなり、さらに data:image/...;base64, プレフィックスが加わります。30,000 バイトのファイルは 40,022 文字のデータ URL になります。",
    },
    {
      question: "Base64 画像を HTML や CSS で使うには?",
      answer:
        "URL を書く場所に、データ URL 全体をそのまま使います。img タグの src に入れるか、CSS の background-image で url(\"...\") の中に入れてください。インライン化した画像は個別にキャッシュできないので、小さな画像だけにとどめましょう。",
    },
  ],
};
