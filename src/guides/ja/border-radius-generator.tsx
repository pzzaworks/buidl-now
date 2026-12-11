import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "角丸を作る CSS border-radius ジェネレーター",
  features: [
    "角ごとのスライダー、または 4 つの角をまとめて操作",
    "px、%、rem の単位に対応し、切り替え時に値を変換",
    "四角い角からブロブや葉の形まで、12 種類のプリセット",
    "1 つから 4 つの値で書く、最短の border-radius ショートハンド",
    "角ごとのプロパティと Tailwind クラス",
    "色とサイズを調整できるライブプレビュー",
  ],
  body: (
    <>
      <Section title="要素の角を丸くする">
        <P>
          <strong>単位</strong>（px、%、rem）を選び、<strong>左上</strong>、<strong>右上</strong>、<strong>左下</strong>、<strong>右下</strong>のスライダーをドラッグします。<strong>すべての角をリンク</strong>にチェックが入っている間は、どのスライダーを動かしても 4 つの角すべてがその値になります。チェックを外すと、角を 1 つずつ個別に調整できます。スライダーの上限は px と % では 100（整数刻み）、rem では 10（0.125rem 刻み）なので、<C>0.375rem</C> や <C>0.5rem</C> といった値もスライダーで選べます。
        </P>
        <P>
          <strong>プレビュー</strong>には<strong>プレビューの色</strong>で塗られた正方形が表示され、その幅は<strong>プレビューのサイズ</strong>に応じて 50px から 250px まで変わります。結果は 3 つの形式で出力されます。すべての角が初期値の 12px の場合は次のとおりです：
        </P>
        <Pre label="CSS コード / 角ごとのプロパティ / Tailwind クラス">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="ショートハンドの書き方">
        <P>
          <C>border-radius</C> は 1 つから 4 つの値を取ります。これは{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          で定義されています。省略された値は向かい側の角からコピーされ、このツールは常に同じ形になる最短の書き方を出力します：
        </P>
        <Table
          caption="border-radius ショートハンドの形式"
          head={["値の数", "角", "ツールでの例"]}
          rows={[
            ["1", "4 つすべて", <C key="e">12px</C>],
            ["2", "左上と右下、次に右上と左下", <C key="e">30px 70px</C>],
            ["3", "左上、次に右上と左下、次に右下", <C key="e">20px 12px 4px</C>],
            ["4", "左上、右上、右下、左下（時計回り）", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          順番に注意してください。4 つの値を使う形式は左上から時計回りに並びますが、画面上のスライダーはグリッド状に配置されていて、左下が右下より先に来ます。CSS と見比べるときは、スライダーの位置ではなく角の名前で判断してください。
        </P>
        <P>
          角の値が異なる場合、Tailwind のフィールドには角ごとに 1 つずつクラスが並びます。たとえば{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C> です。
        </P>
      </Section>

      <Section title="プリセット">
        <Table
          caption="プリセットと出力される CSS"
          head={["プリセット", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          各プリセットは、それまで選ばれていた単位に関係なく、値と一緒に自分の単位も設定します。そのため ticket は常に <C>8px 8px 0px 0px</C> になります。blob と leaf の形は % を使うので、要素のサイズが変わっても比率が保たれます。それ以外は px を使います。full と pill は同じ CSS を出力します。full は Tailwind の <C>rounded-full</C> の名前に合わせたもので、pill は横長の要素で作られる形を表した名前です。
        </P>
        <P>
          4 つの角が同じ値のプリセットは、<strong>すべての角をリンク</strong>の設定をそのままにします。blob-1、blob-2、ticket、leaf は角の値が異なるので、チェックを外します。こうすることで、次にスライダーを動かしたときにその角だけが変わり、形が 1 つの値に平らにならされることはありません。ticket を選んだ後に左上を 16 にすると、<C>16px 8px 0px 0px</C> になります。
        </P>
      </Section>

      <Section title="ピル、円、パーセント">
        <P>
          パーセントの半径は要素自身のサイズを基準に計算されます。水平方向は幅、垂直方向は高さが基準です。正方形のプレビューでは <C>50%</C> で円になりますが、横長のボタンではピルではなく楕円になります。辺がまっすぐで両端が丸い本当のピル形にするため、pill プリセットは <C>9999px</C> という非常に大きな長さを使います。隣り合う角のカーブが重なる場合、ブラウザは仕様の{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          のルールに従って、収まるまですべての半径を縮小します。その結果、両端がそれぞれ半円になります。
        </P>
      </Section>

      <Section title="単位の切り替え">
        <P>
          単位を変えると、角の大きさが保たれるように半径が変換されます。px と rem はデフォルトのルートフォントサイズ 16px で変換されるので、初期値の <C>12px</C> は <C>0.75rem</C> になり、戻すと元の値になります。パーセントは要素のサイズに依存しますが、ツールはそれを知ることができないため、% はプレビューの正方形を基準に変換されます。<C>12px</C> はデフォルトの 150px のプレビューでは <C>8%</C>、<strong>プレビューのサイズ</strong>が 200px のときは <C>6%</C> です。正確に合わせたい場合は、% への切り替えや % からの切り替えの前に、プレビューのサイズを実際の要素のサイズに設定してください。
        </P>
        <P>
          パーセントはスライダーの最大値である 100% で頭打ちになるので、pill プリセットの <C>9999px</C> は <C>100%</C> になり、ピルではなく円や楕円が描かれます。ピルは px か rem のままにしておきましょう。
        </P>
      </Section>

      <Section title="よくあるミス">
        <List>
          <Item>
            <strong>rem とカスタムのルートサイズ。</strong>px と rem の変換は、ルートフォントサイズが 16px であることを前提にしています。サイトで <C>html</C> に別の <C>font-size</C> を設定している場合、rem の半径は変換元の px の値より大きく、または小さくなります。
          </Item>
          <Item>
            <strong>楕円形の角。</strong><C>50% / 30%</C> のようなスラッシュ構文は、水平方向と垂直方向に異なる半径を設定します。有効な CSS ですが、このツールでは生成しません。
          </Item>
          <Item>
            <strong>はみ出すコンテンツ。</strong>角丸は画像などの子要素を切り抜きません。角を丸めた要素に <C>overflow: hidden</C> を追加するか、子要素も角丸にしてください。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          <C>box-shadow</C> は角丸に沿って描かれるので、次は{" "}
          <ToolLink id="box-shadow-generator" locale="ja">Box Shadow ジェネレーター</ToolLink>で奥行きを加えましょう。形を塗りつぶすなら
          <ToolLink id="gradient-generator" locale="ja">グラデーションジェネレーター</ToolLink>
          、角丸のサイトアイコンを作るなら独自の角の半径スライダーを持つ{" "}
          <ToolLink id="favicon-generator" locale="ja">ファビコンジェネレーター</ToolLink>
          が使えます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          CSS の生成とプレビューはブラウザ内で行われます。このツールはネットワークリクエストを送らず、何も保存しません。ページを再読み込みすると 12px にリセットされます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "一部の角だけを丸くするには?",
      answer:
        "「すべての角をリンク」のチェックを外し、丸くしたい角のスライダーをそれぞれ動かします。すると CSS コードのフィールドに最短の border-radius ショートハンドが表示されます。たとえば上側の角だけを丸くする場合は 8px 8px 0px 0px です。",
    },
    {
      question: "border-radius の 4 つの値はどの順番で並びますか?",
      answer:
        "左上から時計回りに、左上、右上、右下、左下の順です。値が 2 つの場合、1 つ目が左上と右下、2 つ目が右上と左下です。",
    },
    {
      question: "border-radius でピル形のボタンを作るには?",
      answer:
        "9999px のような非常に大きな長さを使います。これは pill プリセットが出力する値です。ブラウザは重なり合う半径を縮小するので、両端が半円になります。50% だと横長の要素ではピルではなく楕円になります。",
    },
    {
      question: "border-radius を Tailwind クラスとしてコピーできますか?",
      answer:
        "はい。Tailwind クラスのフィールドには、すべての角が同じなら rounded-[12px] のような任意値クラスが、角ごとに異なるなら rounded-tl、rounded-tr、rounded-br、rounded-bl のクラスが角ごとに 1 つずつ表示されます。",
    },
  ],
};
