import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "複数のシャドウを重ねられる CSS box-shadow ジェネレーター",
  features: [
    "最大 5 つのシャドウを重ねて使用可能",
    "シャドウごとに水平・垂直オフセット、ぼかし、広がり、色、不透明度を設定",
    "内側 (inset) のシャドウ",
    "6 つのプリセット: 控えめ、中、大、XL、内側、アウトライン",
    "好きな背景色の上でリアルタイムにプレビュー",
    "CSS または Tailwind の任意の値としてコピー",
  ],
  body: (
    <>
      <Section title="ボックスシャドウをデザインする">
        <P>
          プリセットか、デフォルトの 2 層シャドウから始めて、<strong>シャドウ</strong>{" "}
          の下で各シャドウを調整します。どのシャドウにも <strong>水平</strong> と{" "}
          <strong>垂直</strong> のオフセット (-50 から 50px)、<strong>ぼかし</strong> (0 から 100px)、{" "}
          <strong>広がり</strong> (-50 から 50px) のスライダーがあり、テキスト欄付きの{" "}
          <strong>色</strong> ピッカー、<strong>不透明度</strong> スライダー、<strong>内側</strong>{" "}
          チェックボックスも備えています。<strong>シャドウを追加</strong> で最大 5 つまでレイヤーを追加でき、{" "}
          <strong>削除</strong> は 2 つ以上残っている間だけ 1 つを削除します。
        </P>
        <P>
          <strong>プレビュー</strong> には、<strong>プレビューの背景</strong>{" "}
          で設定した色の上に白い角丸の正方形が表示されるので、自分のページの色の上でシャドウがどう見えるかを確認できます。その下の{" "}
          <strong>CSS コード</strong> には宣言が、<strong>Tailwind 任意の値</strong>{" "}
          には同じシャドウを Tailwind クラスにしたものが入ります:
        </P>
        <Pre label="デフォルトのシャドウ">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="プリセット">
        <P>
          プリセットをクリックすると、現在のシャドウがすべて置き換えられます。高さ (エレベーション) を表すプリセットは、大きくぼかした層と引き締まった層という 2 つの柔らかい黒の層を重ねており、1 つのシャドウより自然に見えます。
        </P>
        <Table
          caption="box-shadow のプリセットとその CSS"
          head={["プリセット", "box-shadow の値"]}
          rows={[
            ["控えめ", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["中", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["大", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["内側", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["アウトライン", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          アウトラインにはオフセットもぼかしもなく広がりだけなので、要素の角丸に沿ったくっきりしたリングが描かれます。そのためフォーカスインジケーターとしてよく使われます。{" "}
          <C>border</C> と違ってシャドウはレイアウト上のスペースを占めないので、追加しても隣の要素がずれることはありません。
        </P>
      </Section>

      <Section title="box-shadow の値のしくみ">
        <P>
          構文は{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          で定義されています。各シャドウは{" "}
          <C>[inset] offset-x offset-y blur spread color</C> の形で書き、複数のシャドウはカンマで区切ります。
        </P>
        <List>
          <Item>
            <strong>オフセット</strong> はシャドウを右と下に動かします。負の値では左と上に動きます。
          </Item>
          <Item>
            <strong>ぼかし</strong> は縁を柔らかくします。負の値にはできないため、スライダーは 0 で止まります。
          </Item>
          <Item>
            <strong>広がり</strong> はぼかす前にシャドウを大きくします。負の広がりはシャドウを縮め、柔らかいシャドウが要素の側面にはみ出すのを防ぎます。
          </Item>
          <Item>
            <strong>内側</strong> は、要素が押し込まれたかのように、枠の内側にシャドウを描きます。
          </Item>
          <Item>
            <strong>順序</strong> が重要です: リストの最初のシャドウが一番上に描かれます。ツールのシャドウ
            1 が CSS の最初のシャドウです。
          </Item>
        </List>
        <P>
          色と不透明度は 1 つの <C>rgba()</C> 値にまとめられるため、不透明度 10% の黒いシャドウは{" "}
          <C>rgba(0, 0, 0, 0.1)</C> になります。シャドウを追加で作った新しいシャドウは{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C> から始まります。
        </P>
      </Section>

      <Section title="カラー形式">
        <P>
          色の欄は、先頭の <C>#</C> の有無にかかわらず、CSS の 4 つの HEX 形式{" "}
          <C>#rgb</C>、<C>#rgba</C>、<C>#rrggbb</C>、<C>#rrggbbaa</C> を受け付けます。短いコードは展開されるので、アウトラインのプリセットで{" "}
          <C>#f00</C> を指定すると <C>#ff0000</C> と同じ{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C> になります。コードに含まれるアルファは不透明度スライダーと掛け合わされます: <C>#ff000080</C> (約 50% のアルファ) を不透明度 50% にすると{" "}
          <C>rgba(255, 0, 0, 0.251)</C> になります。
        </P>
        <P>
          それ以外の値、たとえば <C>red</C> のような色名や <C>rgb()</C> の値を入力すると、欄の下にエラーが表示され、色が修正されるまで CSS コードと Tailwind の欄は空のままになるので、間違った色のシャドウをコピーしてしまうことはありません。他の形式は{" "}
          <ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink> で HEX に変換してください。プレビューの背景の欄も同じ形式を受け付けます。
        </P>
      </Section>

      <Section title="Tailwind の値を使う">
        <P>
          Tailwind のクラス名にはスペースを含められないため、ツールはすべてのスペースをアンダースコアに置き換えます。Tailwind は CSS を生成するときにアンダースコアをスペースに戻します。これは{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            任意の値 (arbitrary value)
          </Ext>{" "}
          の構文なので、Tailwind のテーマにシャドウを追加しなくてもクラスが動作します。クラスはそのまま貼り付けてください: アンダースコアをスペースに戻すと、壊れた複数のクラスに分割されてしまいます。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>汚れて見えるシャドウ。</strong> 不透明度が高く、ぼかしが大きいと灰色のもやになります。プリセットのように不透明度の低い 2 つの層を重ねるほうが、1 つの強いシャドウより通常はすっきり見えます。
          </Item>
          <Item>
            <strong>切り取られるシャドウ。</strong> <C>overflow: hidden</C> を持つ親要素は、その外にはみ出したシャドウの部分を切り取ります。親にパディングを付けるか、シャドウを親に移してください。
          </Item>
          <Item>
            <strong>テキストへのシャドウ。</strong> <C>box-shadow</C> は要素のグリフではなくボックスに沿います。テキストには{" "}
            <C>text-shadow</C> が必要です。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          シャドウは <C>border-radius</C> に沿うので、まず{" "}
          <ToolLink id="border-radius-generator" locale="ja">Border Radius ジェネレーター</ToolLink>{" "}
          で角の形を整えましょう。カードには{" "}
          <ToolLink id="gradient-generator" locale="ja">グラデーションジェネレーター</ToolLink>{" "}
          の背景を組み合わせ、色付きリングのブランドカラーは{" "}
          <ToolLink id="color-palette-generator" locale="ja">カラーパレットジェネレーター</ToolLink>{" "}
          で選び、最終的なスタイルシートは <ToolLink id="css-formatter" locale="ja">CSS フォーマッター</ToolLink>{" "}
          で整えられます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          シャドウの文字列はブラウザー内で生成・プレビューされます。ツールはネットワークリクエストを一切行わず、何も保存しません。ページを再読み込みするとデフォルトのシャドウに戻ります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ボックスシャドウを複数追加するにはどうすればよいですか?",
      answer:
        "シャドウを追加を押すと、最大 5 つまでレイヤーを追加できます。ツールはそれらをカンマ区切りの 1 つの box-shadow 値として書き出し、リストの最初のシャドウが一番上に描かれます。",
    },
    {
      question: "box-shadow の spread (広がり) は何をしますか?",
      answer:
        "広がりはぼかす前にシャドウを全方向に大きくし、負の広がりはシャドウを縮めます。オフセットもぼかしもない場合、アウトラインのプリセットのように広がりだけでくっきりしたリングが描かれます。",
    },
    {
      question: "シャドウを Tailwind CSS で使うにはどうすればよいですか?",
      answer:
        "Tailwind 任意の値の欄をコピーします。たとえばアウトラインのプリセットなら shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] です。アンダースコアはスペースを表し、Tailwind が CSS を生成するときにスペースに戻します。",
    },
    {
      question: "シャドウにはどのカラー形式を入力できますか?",
      answer:
        "CSS の HEX 形式なら何でも使えます: #rgb、#rgba、#rrggbb、#rrggbbaa で、# は付けても付けなくても構いません。コードに含まれるアルファは不透明度スライダーと掛け合わされます。色名や rgb() の値はエラーになり、HEX コードを入力するまで CSS の欄は空のままです。",
    },
  ],
};
