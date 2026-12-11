import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS グラデーションジェネレーター: 線形と放射状のグラデーション",
  features: [
    "0 から 360 度の角度を指定できる線形グラデーション",
    "中心に配置した円形の放射状グラデーション",
    "カラーピッカー、テキストフィールド、位置スライダー付きの 2 から 5 個のカラーストップ",
    "ランダムな角度を持つ 2 色のランダムグラデーション",
    "ライブプレビュー",
    "background 宣言、値のみ、background-image 宣言の形式でコピー",
  ],
  body: (
    <>
      <Section title="CSS グラデーションを作る">
        <P>
          <strong>グラデーションの種類</strong> で <strong>線形</strong> か <strong>放射状</strong>{" "}
          を選びます。線形グラデーションでは、<strong>角度</strong> スライダーをドラッグして方向を
          設定します。<strong>カラーストップ</strong> では、各ストップにカラーピッカー、色を入力する
          テキストフィールド、0% から 100% までの位置を指定するスライダーがあります。何かを変更すると、
          <strong>グラデーションプレビュー</strong> がすぐに更新されます。
        </P>
        <P>
          <strong>カラーストップを追加</strong> は 50% の位置にランダムな色を追加し、最大 5 個まで
          増やせます。ストップが 3 個以上ある間は、各ストップに <strong>削除</strong> が表示されます。
          <strong>ランダムグラデーションを生成</strong> はすべてのストップを 0% と 100% の 2 つの
          ランダムな色に置き換え、ランダムな角度を選びます。グラデーションの種類は変更しません。
        </P>
        <P>ツールは次のグラデーションから始まり、すぐにコピーできる 3 つの形式で表示します。</P>
        <Pre label="CSS コード / CSS プロパティ値 / 背景画像">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="どの出力をコピーするか">
        <Table
          caption="3 つの出力フィールド"
          head={["フィールド", "使う場面"]}
          rows={[
            [
              "CSS コード",
              <>
                ルールの中身をそのまま使いたい場合。<C>background</C> はショートハンドなので、要素に
                それ以前に設定された <C>background-color</C>、<C>background-size</C> などの背景
                プロパティもリセットします。
              </>,
            ],
            [
              "CSS プロパティ値",
              "値だけが必要な場合。カスタムプロパティ、JavaScript のスタイルオブジェクト、mask や border-image などです。",
            ],
            [
              "背景画像",
              <>
                同じ要素で、フォールバックの <C>background-color</C> やその他の背景設定を維持したい場合。
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="角度、ストップ、放射状の形">
        <P>
          グラデーションは{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>{" "}
          で定義されています。<C>linear-gradient</C> では <C>0deg</C> が上を指し、角度は時計回りに
          回るので、<C>90deg</C> は左から右、<C>180deg</C> は上から下、<C>270deg</C> は右から左に
          進みます。<C>360deg</C> は <C>0deg</C> と同じ方向です。
        </P>
        <P>
          ストップはリスト内の順序にかかわらず、位置の順に書き出されます。ストップを追加してから最初の
          ストップを 80% に動かすと、次のようになります。
        </P>
        <Pre label="位置順に並べたストップ">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          2 つのストップの間では、ブラウザが色をブレンドします。2 つのストップが同じ位置にある場合は、
          そこでブレンドなしに色が切り替わります。ストライプやくっきりした境界はこうして作ります。
        </P>
        <P>
          放射状の種類では常に <C>radial-gradient(circle, ...)</C> を書き出します。これは要素の中心に
          置かれ、最も遠い角まで広がる円で、CSS のデフォルトサイズです。デフォルトのストップでは{" "}
          <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C> になります。楕円、中心からずれた
          起点、別のサイズにしたい場合は、コピーした値を編集してください。たとえば{" "}
          <C>radial-gradient(ellipse at top left, ...)</C> のようにします。
        </P>
      </Section>

      <Section title="色の入力">
        <P>
          各ストップのテキストフィールドは、CSS の 4 つの HEX 形式 <C>#rgb</C>、<C>#rgba</C>、
          <C>#rrggbb</C>、<C>#rrggbbaa</C> を受け付けます。コードは入力したとおりに CSS に書き込まれる
          ので、<C>#f00</C> は <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C> になり、
          <C>#</C> がなければ自動で付加されます。アルファ付きの形式を使うと透けるストップを作れます。
          <C>#667eea00</C> は最初のデフォルト色を完全に透明にしたもので、画像をページに溶け込ませる
          ときに便利です。
        </P>
        <P>
          それ以外の入力、たとえば <C>#66eea</C> のような 5 桁のコード、<C>tomato</C> のような色名、
          <C>rgb()</C> の値などは、そのストップの下にエラーを表示し、修正されるまで 3 つの出力
          フィールドを空のままにします。無効な色が 1 つでもあるとブラウザは宣言全体を破棄するため、
          ツールはそのような CSS をコピー用に提示しません。他の形式は{" "}
          <ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink> で HEX に変換して
          ください。カラーピッカーはコードの RGB 部分を表示し、アルファは無視します。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong><C>background-color</C> にグラデーションを指定する。</strong> グラデーションは画像
            なので、<C>background</C> や <C>background-image</C> (およびその他の画像プロパティ) でしか
            機能せず、<C>background-color</C> では決して機能しません。
          </Item>
          <Item>
            <strong>グラデーションの上にテキストを置く。</strong> コントラストはグラデーションに沿って
            変化します。中央だけでなく、両端の色に対してもテキストが読みやすいか確認してください。
          </Item>
          <Item>
            <strong>より細かい制御を期待する。</strong> 繰り返しや円錐のオプション、放射状グラデーションの
            角度はありません。これらは有効な CSS ですが、コピーした値を手で編集する必要があります。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          相性のよい色が必要ですか? まずは{" "}
          <ToolLink id="color-palette-generator" locale="ja">カラーパレットジェネレーター</ToolLink>{" "}
          を使うか、<ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink> で色を
          HEX、RGB、HSL の間で変換してください。カードやボタンの仕上げには、
          <ToolLink id="box-shadow-generator" locale="ja">Box Shadow ジェネレーター</ToolLink> で奥行きを
          加え、<ToolLink id="border-radius-generator" locale="ja">Border Radius ジェネレーター</ToolLink>{" "}
          で角を丸めましょう。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          グラデーションは文字列として組み立てられ、ブラウザでプレビューされます。ツールは
          ネットワークリクエストを行わず、何も保存しません。ページを再読み込みすると、デフォルトの
          グラデーションに戻ります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSS グラデーションはどう作りますか?",
      answer:
        "「線形」か「放射状」を選び、線形グラデーションなら角度を設定してから、カラーストップの色と位置を選びます。結果は「CSS コード」「CSS プロパティ値」「背景画像」のいずれかからコピーします。",
    },
    {
      question: "ここではグラデーションにいくつのカラーストップを持たせられますか?",
      answer:
        "2 から 5 個です。「カラーストップを追加」は 50% の位置にランダムな色を追加し、ストップが 3 個以上ある間は各ストップを削除できます。",
    },
    {
      question: "CSS グラデーションの角度はどの方向を指しますか?",
      answer:
        "0deg が上を指し、角度は時計回りに回ります。そのため 90deg は左から右へ、180deg は上から下へ進みます。",
    },
    {
      question: "グラデーションには background と background-image のどちらを使うべきですか?",
      answer:
        "どちらも使えます。background はショートハンドで、background-color などの他の背景プロパティもリセットします。要素のフォールバック色やその他の背景設定を維持したい場合は background-image を使ってください。",
    },
    {
      question: "カラーストップにはどのカラー形式を入力できますか?",
      answer:
        "CSS の 4 つの形式 #rgb、#rgba、#rrggbb、#rrggbbaa のいずれかの HEX コードです。色名や 5 桁の HEX コードなどその他の値はエラーを表示し、色が修正されるまで出力フィールドは空のままです。そのため、ブラウザが破棄するようなグラデーションをコピーしてしまうことはありません。",
    },
  ],
};
