import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "画像カラーピッカー: 画像から HEX と RGB を取得",
  features: [
    "画像の任意の点をクリックしてその色を読み取り",
    "選択した色を HEX、RGB、HSL で表示",
    "最大 5 つの主要な色を抽出し、似た色合いはまとめ、透明部分はスキップ",
    "各値をワンクリックでコピー",
    "5MB までの画像をブラウザ内で読み込み、アップロードは一切なし",
  ],
  body: (
    <>
      <Section title="画像から色を選ぶ">
        <List ordered>
          <Item>
            <strong>画像を選択</strong>{" "}
            で、スクリーンショット、ロゴ、写真、モックアップなどをデバイスから選びます。ブラウザで表示できる画像形式なら何でも使え、上限は
            5MB です。
          </Item>
          <Item>
            画像が <strong>画像をクリックして色を選択</strong>{" "}
            の下に表示され、カーソルが十字になります。目的の場所をクリックしてください。
          </Item>
          <Item>
            <strong>選択した色</strong> に色見本と、<strong>HEX</strong>、<strong>RGB</strong>、
            <strong>HSL</strong> での色の値が表示され、それぞれにコピーボタンがあります。別の場所をもう一度クリックすると置き換わります。
          </Item>
        </List>
        <P>赤 98、緑 126、青 234 のピクセルは次のように読み取られます。</P>
        <Pre label="選択した色">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          画像でないファイルを選ぶと <strong>有効な画像ファイルを選択してください</strong>{" "}
          と表示され、上限を超えるファイルでは <strong>画像サイズは 5MB 未満である必要があります</strong>{" "}
          と表示されます。<strong>リセット</strong> は画像とすべての結果を削除します。
        </P>
      </Section>

      <Section title="ピッカーがピクセルを読み取る仕組み">
        <P>
          画像は非表示のキャンバスにフル解像度で描画され、ツールはキャンバスの{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API で 1
          つのピクセルを読み取ります。クリック位置は表示サイズから画像の実際のサイズに換算されるので、大きな画像を画面上で縮小表示していても、カーソルの下にあるピクセルが得られます。
        </P>
        <P>
          読み取るのはちょうど 1
          ピクセルで、平均化はしません。ロゴ、UI のスクリーンショット、アイコンのような単色の部分では正確ですが、写真や JPEG
          ファイルでは、ノイズや圧縮のせいで隣り合うピクセルの値が数段階ずれることがよくあります。その領域の何か所かをクリックして比べるか、全体を見渡すには下の主要な色を使ってください。
        </P>
      </Section>

      <Section title="主要な色を抽出する">
        <P>
          <strong>主要な色を抽出</strong> を押すと、画像全体で最も多く使われている色が最大 5 つ、
          <strong>主要な色</strong>{" "}
          の下に多い順で一覧表示されます。各項目には色見本、HEX と RGB の値、HEX コードをコピーするコピーボタンがあります。
        </P>
        <P>一覧の作られ方を知っておくと、結果を読み解きやすくなります。</P>
        <Table
          caption="主要な色の計算方法"
          head={["ステップ", "結果への影響"]}
          rows={[
            [
              "250,000 ピクセルまでの画像はすべてのピクセルを読み取る",
              "それより大きい画像は均等なグリッドで読み取る (たとえば 1000×1000 なら縦横とも 2 ピクセルおき)。そのため結果がすぐに出る",
            ],
            [
              "ほぼ透明なピクセルはスキップする",
              <span key="t">
                アルファ値が 128 (255 中) 未満のピクセルは数えないので、ロゴの透明な背景が黒として現れることはありません。見えるピクセルがない画像では{" "}
                <strong>
                  画像に見えるピクセルがありません。全体またはほぼ全体が透明です。
                </strong>{" "}
                と表示されます。
              </span>,
            ],
            [
              "似た色合いをまとめる",
              <span key="e">
                RGB での距離が 24 以内の色は 1 つの色として数え、その平均で表示します。そのため、ノイズ、アンチエイリアス、JPEG
                のアーティファクトによって 1 つの色がほぼ重複した色に分かれることはありません
              </span>,
            ],
          ]}
        />
        <P>
          たとえば 10×10 のロゴで、透明なピクセルが 50、<C>#627EEA</C> が 30、アンチエイリアスの色合い <C>#637EEA</C> が
          10、<C>#FF5733</C> が 6、白が 4 の場合、<C>#627EEA</C>、<C>#FF5733</C>、<C>#FFFFFF</C>{" "}
          の順で一覧表示されます。2 つの青は 1 つの項目にまとまり、透明な領域は除外されます。
        </P>
        <P>
          まとめた色は平均値なので、項目の値がどの単一のピクセルとも 1、2
          段階ずれることがあります。正確なブランドカラーが必要なら、主要な色の一覧で主な候補を見つけてから、その領域をクリックして正確な値を読み取ってください。ブラウザが画像のピクセルを読み取れない場合、ツールは{" "}
          <strong>
            ブラウザーが画像のピクセルを読み取れませんでした。もう一度試すか、別のブラウザーを使ってください。
          </strong>{" "}
          と表示します。
        </P>
      </Section>

      <Section title="HEX、RGB、HSL">
        <P>
          3 つの出力は同じ sRGB の色を表しています。HEX は赤、緑、青をそれぞれ 2 桁の 16 進数で書き、RGB はそれらを 0 から 255
          で書き、HSL は色相の角度、彩度、明度を整数に丸めて示します。3 つとも CSS にそのまま使えます。定義は{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>{" "}
          にあります。選択したピクセルのアルファ値は表示されません。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          画像はブラウザの FileReader で読み込まれ、ページ内のキャンバスで解析されます。何もアップロードされず、何も保存されないので、未公開のデザインや個人情報を含むスクリーンショットもデバイスの外に出ません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            選択した HEX を HSV に変換したり、別の形式を確認したりするには{" "}
            <ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink> を使います。
          </Item>
          <Item>
            選択したベースカラーから完全なパレットを作るには{" "}
            <ToolLink id="color-palette-generator" locale="ja">カラーパレットジェネレーター</ToolLink>、CSS
            の背景を作るには <ToolLink id="gradient-generator" locale="ja">グラデーションジェネレーター</ToolLink>{" "}
            を使います。
          </Item>
          <Item>
            画像そのものを HTML や CSS に埋め込むには{" "}
            <ToolLink id="image-base64" locale="ja">画像から Base64 へ変換</ToolLink> を使います。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "画像内の色の HEX コードを取得するにはどうすればよいですか?",
      answer:
        "画像を選択で画像を選び、目的の場所をクリックします。選択した色のパネルに HEX、RGB、HSL の値が表示され、それぞれにコピーボタンがあります。",
    },
    {
      question: "画像はアップロードされますか?",
      answer:
        "いいえ。画像はブラウザの FileReader で読み込まれ、ページ内のキャンバスで解析されます。ツールはネットワークリクエストを一切行わず、何も保存しません。",
    },
    {
      question: "近くの点をクリックすると少しずつ違う色になるのはなぜですか?",
      answer:
        "ピッカーは平均化せずにちょうど 1 ピクセルを読み取ります。写真や JPEG ファイルにはノイズや圧縮のアーティファクトがあるので、隣り合うピクセルの値が数段階ずれることがあります。ロゴや UI のスクリーンショットのような単色のグラフィックでは、一貫した値が得られます。",
    },
    {
      question: "透明な背景は主要な色に含まれますか?",
      answer:
        "いいえ。アルファ値が 255 中 128 未満のピクセルはスキップされるので、ロゴの周りの透明な領域が黒や白として一覧に出ることはありません。数えられるのは見える色だけです。",
    },
  ],
};
