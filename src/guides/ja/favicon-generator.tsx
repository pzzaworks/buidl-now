import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "ファビコンジェネレーター：テキストや絵文字の favicon を PNG で作成",
  features: [
    "1 文字か 2 文字のテキスト、または絵文字から favicon を作成",
    "文字、絵文字、色のプリセット",
    "背景色、文字色、フォントファミリー、フォントサイズ、角の半径をカスタマイズ",
    "64、32、16 ピクセルとブラウザタブでのプレビュー",
    "16、32、48、64、128、180、192、512 ピクセルの PNG をダウンロード",
    "128px アイコンの Base64 データ URL と、そのまま貼れる link タグ",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="テキストや絵文字から favicon を作る">
        <P>
          <strong>テキストまたは絵文字</strong>に 1 文字か 2 文字を入力するか、<strong>文字プリセット</strong>（B、A、X、N、S、D）や<strong>絵文字プリセット</strong>から 1 つ選びます。<strong>カラープリセット</strong>の見本を選ぶと背景色と文字色がまとめて設定されます。<strong>背景色</strong>と<strong>文字色</strong>では、カラーピッカーか HEX コードで 1 つずつ設定できます。次に<strong>フォントファミリー</strong>、<strong>フォントサイズ</strong>、そして角の<strong>角の丸み</strong>{" "}
          を選びます。
        </P>
        <P>
          <strong>プレビュー</strong>には、64、32、16 ピクセルのアイコンがブラウザタブの模型と並べて表示されます。ここで、2 文字が 16px でもまだ読めるかどうかを確かめられます。<strong>ダウンロード</strong>の下にある各サイズのボタンを押すと、<C>favicon-32x32.png</C>{" "}
          のようにサイズにちなんだ名前の PNG が保存されます。
        </P>
      </Section>

      <Section title="アイコンの描き方">
        <P>
          ツールはブラウザの{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext>{" "}
          API でアイコンを描きます。背景色の角丸の正方形を描き、その上に中央揃えでテキストを描きます。プレビューと<strong>Base64 データ URL</strong>{" "}
          は 128 x 128 ピクセルの canvas から作られます。各ダウンロードボタンはプレビューを拡大縮小するのではなく、それぞれのサイズでアイコンを描き直すので、512px のアイコンもくっきりしたままです。
        </P>
        <Table
          caption="favicon の設定と拡大縮小のされ方"
          head={["設定", "範囲", "効果"]}
          rows={[
            [
              "フォントサイズ",
              "24 から 96px",
              "128px の canvas 上で測られ、アイコンに合わせて拡大縮小される。64px は 32x32 のダウンロードでは 16px になる",
            ],
            [
              "角の丸み",
              "0 から 100%",
              "アイコンの幅の半分に対する割合。20% なら 128px で 12.8px、32px で 3.2px の角になる",
            ],
          ]}
        />
        <P>
          100% では角が各辺の中央で合わさり、アイコンは円に近くなりますが、正確な円にはなりません。角が円弧ではなく曲線として描かれるためです。丸められて削られた角の部分は、PNG では透明になります。
        </P>
      </Section>

      <Section title="ダウンロードするサイズ">
        <Table
          caption="よく使われる favicon のサイズと用途"
          head={["サイズ", "主な用途"]}
          rows={[
            ["16x16, 32x32, 48x48", "通常と高ピクセル密度での、ブラウザタブ、ブックマーク、アドレスバー"],
            ["180x180", "iOS のホーム画面用の Apple touch icon"],
            ["192x192, 512x512", "Android とインストールされた Web アプリ向けに、Web アプリマニフェストに記載するアイコン"],
            ["64x64, 128x128", "ページ内での大きめの表示、またはほかのツールの素材"],
          ]}
        />
        <P>
          ブラウザはページの head にある <C>link</C>{" "}
          要素からアイコンを選びます。
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            HTML 標準の rel=&quot;icon&quot;
          </Ext>{" "}
          では複数のサイズを並べることができ、
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">Web アプリマニフェスト</Ext>には独自のアイコンリストがあります。ダウンロードしたファイルをサイトのルートに置いた場合、典型的な head は次のようになります：
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS はホーム画面のアイコンを自動で角丸にするので、180x180 のファイルをダウンロードする前に 角の丸みを 0 にしてください。このツールが作るのは PNG だけで、<C>.ico</C>{" "}
          ファイル、SVG アイコン、マニフェストファイルは作りません。
        </P>
      </Section>

      <Section title="link タグとデータ URL のフィールド">
        <P>
          <strong>HTML link タグ</strong>のフィールドには、データ URL 全体を含む完全なタグが{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>{" "}
          の形で入っています。これをページの head にコピーすれば、ファイルなしでアイコンが機能します。<strong>Base64 データ URL</strong>{" "}
          のフィールドには、同じデータ URL だけが入っています。
        </P>
        <P>
          データ URL は 128px の PNG を HTML に埋め込むので、アイコンのための追加のリクエストが要りません。その代わり HTML ファイルが長くなり、ブラウザはアイコンを別にキャッシュできません。プロトタイプや社内ツールなら問題ありませんが、公開サイトでは通常ファイルを使うほうが良いでしょう。既存の画像をデータ URL に変換するには<ToolLink id="image-base64" locale="ja">画像から Base64 へ変換</ToolLink>を使ってください。
        </P>
      </Section>

      <Section title="よくある落とし穴">
        <List>
          <Item>
            <strong>絵文字はシステムによって見た目が異なります。</strong>絵文字は OS の絵文字フォントで描かれるので、ダウンロードした PNG には、今見えている Apple、Windows、Google のいずれかのデザインの絵文字が描かれます。サイトを訪れる人は全員、その同じ画像を見ることになります。
          </Item>
          <Item>
            <strong>フォントはインストールされている必要があります。</strong>canvas で使えるのはデバイス上のフォントだけです。一覧のフォントがない場合、ブラウザは警告なしに別のフォントで代用するので、ダウンロードする前にプレビューを確認してください。
          </Item>
          <Item>
            <strong>最大 2 文字まで。</strong>フィールドには見た目どおりの 2 文字が保持されます。国旗、肌の色のバリエーション、家族の絵文字のように複数のコードポイントからなる絵文字は 1 文字として数えられるので、それらを 2 つ組み合わせたり、文字と絵文字を組み合わせたりできます。それ以上を入力したり貼り付けたりすると、最初の 2 文字だけが残ります。
          </Item>
          <Item>
            <strong>16px でのコントラスト不足。</strong>細いフォントや似た色同士は、タブの中でぼやけて見分けにくくなります。小さいサイズでは、太い文字とコントラストの強い色がいちばん見やすく保たれます。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          ブランドカラーを選ぶなら<ToolLink id="color-palette-generator" locale="ja">カラーパレットジェネレーター</ToolLink>
          、カラーコードを変換するなら
          <ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink>
          を使ってください。ロゴが SVG なら、まず{" "}
          <ToolLink id="svg-viewer" locale="ja">SVG ビューアー</ToolLink>で確認しましょう。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          アイコンはブラウザ内の canvas に描かれ、ダウンロードするファイルもその canvas からローカルで作られます。このツールはネットワークリクエストを送らず、何もアップロードしません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "文字や絵文字から favicon を作るには?",
      answer:
        "「テキストまたは絵文字」に 2 文字まで入力するか、文字や絵文字のプリセットを選び、色、フォント、フォントサイズ、角の丸みを選びます。国旗、肌の色のバリエーションなど、複数の部品からなる絵文字は 1 文字として数えられます。必要なサイズを PNG ファイルとしてダウンロードしてください。",
    },
    {
      question: "favicon にはどのサイズが必要ですか?",
      answer:
        "通常は、ブラウザタブ用に 16x16 と 32x32、Apple touch icon 用に 180x180、Web アプリマニフェスト用に 192x192 と 512x512 です。このツールはこれらすべてを PNG ファイルとしてダウンロードできます。",
    },
    {
      question: "HTML の link タグを直接コピーできますか?",
      answer:
        "はい。「HTML link タグ」のフィールドには 128px アイコンの完全なデータ URL が含まれているので、タグをそのままページの head に貼り付けられます。公開サイトでは、ブラウザがキャッシュできるように、ダウンロードした PNG ファイルをリンクするほうが通常は良い方法です。",
    },
    {
      question: "ファビコンジェネレーターは .ico ファイルを作りますか?",
      answer:
        "いいえ。作るのは PNG ファイルだけです。現在のブラウザはすべて、link rel=\"icon\" タグによる PNG の favicon に対応しています。",
    },
    {
      question: "favicon がどこかにアップロードされることはありますか?",
      answer:
        "いいえ。アイコンはブラウザ内の canvas に描かれ、PNG ファイルはデバイス上で作られます。",
    },
  ],
};
