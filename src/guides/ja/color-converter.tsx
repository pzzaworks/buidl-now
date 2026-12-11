import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "カラーコンバーター：HEX、RGB、HSL、HSV",
  features: [
    "HEX、RGB、HSL、CSS の色名を 4 つの形式すべてに変換",
    "3 桁・4 桁・6 桁・8 桁の HEX、透明度付きの rgba() と hsla()",
    "カンマ区切りとスペース区切りの CSS 構文、小数値に対応",
    "デザインツール向けの HSV 出力",
    "リアルタイムの色プレビュー",
    "各形式をワンクリックでコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="色を別の形式に変換する">
        <P>
          <strong>色の入力</strong> に色を入力または貼り付けて、<strong>変換</strong> を押します。ツールは <strong>色のプレビュー</strong> の見本と、同じ色を <strong>HEX</strong>、<strong>RGB</strong>、<strong>HSL</strong>、<strong>HSV</strong> で表した値を、それぞれコピーボタン付きで表示します。<strong>リセット</strong> を押すと入力欄と結果がクリアされます。
        </P>
        <P>入力には次のいずれの CSS の色の形式も使えます。</P>
        <List>
          <Item>
            <strong>HEX</strong>：3 桁、4 桁、6 桁、8 桁のいずれかで、<C>#</C> の有無や大文字・小文字は問いません。短い形式では各桁が繰り返されるので <C>#F53</C> は <C>#FF5533</C> になり、4 桁目または最後の 2 桁はアルファチャンネルです。
          </Item>
          <Item>
            <strong>RGB</strong>：<C>rgb()</C> または <C>rgba()</C> で、各チャンネルは 0 から 255 の値かパーセンテージです。カンマ構文の <C>rgb(255, 87, 51)</C> とモダンなスペース構文の <C>rgb(255 87 51 / 50%)</C> の両方が使え、大文字・小文字は無視され、<C>rgb(127.5, 0, 0)</C> のような小数も使えます。
          </Item>
          <Item>
            <strong>HSL</strong>：<C>hsl()</C> または <C>hsla()</C> で、色相は度数（または <C>deg</C>、<C>rad</C>、<C>grad</C>、<C>turn</C> の単位付き）、彩度と明度は 0 から 100 です。パーセント記号は省略でき、小数も使えます。
          </Item>
          <Item>
            <strong>色名</strong>：<C>red</C>、<C>tomato</C>、<C>RebeccaPurple</C> など CSS の 148 個の名前付きの色と、<C>transparent</C>。
          </Item>
        </List>
        <Pre label="入力 #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>rgb()</C> と <C>hsl()</C> の関数はテキスト中のどこにあっても見つかるので、CSS の宣言全体を貼り付けることもできます。<C>color: rgb(1, 2, 3);</C> は <C>#010203</C> に変換されます。HEX の出力は常に大文字で先頭に <C>#</C> が付き、<C>red</C> は <C>#FF0000</C> になります。
        </P>
      </Section>

      <Section title="HEX、RGB、HSL、HSV の違い">
        <P>
          4 つの形式はどれも、Web がデフォルトで使う色空間である sRGB の同じ色を表します。違いは、色をどのように数値に分けるかです。
        </P>
        <Table
          caption="色の形式とその数値の意味"
          head={["形式", "例", "数値", "主な用途"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "赤、緑、青をそれぞれ 2 桁の 16 進数で表す（00 から FF）", "CSS、デザインの受け渡し、ブランドガイド"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "赤、緑、青を 0 から 255 で表す", "CSS、canvas、画像ライブラリ"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "色相の角度、彩度、明度", "CSS テーマ、明るい・暗いバリエーション"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "色相の角度、彩度、明るさ（value）", "デザインアプリやペイントアプリのカラーピッカー"],
          ]}
        />
        <P>
          HEX と RGB は同じ数値を別の基数で表したものです。16 進数の <C>62</C> は 98、<C>7E</C> は 126、<C>EA</C> は 234 です。HSL と HSV は色相（カラーホイール上の角度で、0 が赤、120 が緑、240 が青）を共有しますが、残りの 2 軸の測り方が異なります。HSL では明度 50% が純色で、100% が白です。HSV では value 100% がその色相の最も明るい色で、白にするには彩度を 0% にする必要があります。そのため <C>#627EEA</C> の彩度は HSL では 76% ですが、HSV では 58% になります。
        </P>
        <P>
          CSS は HEX、<C>rgb()</C>、<C>hsl()</C> を直接サポートしています。HSV は CSS の関数ではないので、それを求めるツールでだけ使ってください。これらの形式は{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext> で定義されています。
        </P>
      </Section>

      <Section title="丸めと往復変換">
        <P>
          RGB、HSL、HSV は CSS で通常書かれるように整数で表示されるため、<C>rgb(127.5, 0, 0)</C> は <C>rgb(128, 0, 0)</C> と <C>#800000</C> になります。丸めはわずかですが、損失がないわけではありません。<C>#FF5733</C> は <C>hsl(11, 100%, 60%)</C> になり、<C>hsl(11, 100%, 60%)</C> を変換し直すと <C>#FF5833</C> となって、緑チャンネルが 1 段階ずれます。ブランドカラーを正確に扱う必要がある場合は、HEX か RGB の値を正とし、HSL は派生値として扱ってください。
        </P>
        <P>
          HSL を入力した場合、HSL 欄には小数も含めて入力した数値がそのまま残り、HEX、RGB、HSV はそこから計算されます。<C>hsl(9.5, 100%, 60%)</C> は <C>#FF5333</C> になります。色相は角度なのでカラーホイールを一周して戻ります。<C>hsl(360, 100%, 50%)</C> は <C>hsl(0, 100%, 50%)</C> と表示されて <C>#FF0000</C> になり、<C>hsl(0.5turn 100% 50%)</C> は <C>hsl(180, 100%, 50%)</C> になります。グレーには色相がないので、<C>#808080</C> は色相 0、彩度 0% となります。
        </P>
      </Section>

      <Section title="透明度">
        <P>
          色のアルファチャンネルが 1 未満の場合、CSS の出力はすべてそれを保持します。HEX には 2 桁が追加され、RGB は <C>rgba()</C> に、HSL は <C>hsla()</C> になります。HSV にはアルファがないので、不透明な色を表示します。プレビューは透明度を反映して描画されます。
        </P>
        <Pre label="入力 rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> と <C>rgba(255, 87, 51, 0.5)</C> は同じ結果になります。アルファは 0 から 1 の数値かパーセンテージで書き、<C>transparent</C> は <C>rgba(0, 0, 0, 0)</C> になります。
        </P>
      </Section>

      <Section title="コンバーターが受け付けない入力">
        <P>
          読み取れない入力には{" "}
          <strong>
            無効な色です。HEX（#RGB、#RRGGBB、アルファ付きも可）、rgb()、rgba()、hsl()、hsla()、または CSS の色名を使用してください。
          </strong>{" "}
          と表示されます。入力欄が空の場合は <strong>色の値を入力してください</strong> と表示されます。範囲外の値はクランプされずにエラーとして報告されるので、打ち間違いで色が知らないうちに変わることはありません。
        </P>
        <Table
          caption="受け付けられない色の入力"
          head={["入力", "失敗する理由"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "チャンネルが 255 を超えている"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "アルファが 1 を超えている"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "彩度が 100% を超えている"],
            [<C key="i">#12345</C>, "16 進数が 5 桁"],
            [<C key="i">rgb(1, 2)</C>, "チャンネルが足りない"],
          ]}
        />
        <P>
          HSV は CSS の色関数ではないため、結果から読み取ることはできても、入力として使うことはできません。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          変換はブラウザ内の JavaScript による単純な計算です。ツールは入力を使ってネットワークリクエストを送ることはなく、保存もしません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            スクリーンショットやロゴから直接色を拾うには <ToolLink id="image-color-picker" locale="ja">画像カラーピッカー</ToolLink> を使います。
          </Item>
          <Item>
            調和する色のセットを作るには <ToolLink id="color-palette-generator" locale="ja">カラーパレットジェネレーター</ToolLink>、2 色をブレンドするには <ToolLink id="gradient-generator" locale="ja">グラデーションジェネレーター</ToolLink> を使います。
          </Item>
          <Item>
            <C>EA</C> のような 1 つのチャンネルを 16 進数と 10 進数の間で変換するには <ToolLink id="number-base" locale="ja">基数変換</ToolLink> を使います。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HEX を RGB に変換するにはどうすればよいですか?",
      answer:
        "HEX コードを # の有無にかかわらず貼り付けて、変換を押します。16 進数 2 桁の組がそれぞれ 0 から 255 の 1 チャンネルになるので、#FF5733 は rgb(255, 87, 51) になります。短い形式の #F53 は #FF5533 として読み取られます。",
    },
    {
      question: "HSL と HSV の違いは何ですか?",
      answer:
        "どちらも同じ色相の角度を使います。HSL は明度を測り、50% が純色、100% が白です。HSV は value を測り、100% がその色相の最も明るい色です。そのため同じ色でも彩度の数値が異なり、#627EEA は hsl(228, 76%, 65%) と hsv(228, 58%, 92%) になります。",
    },
    {
      question: "HSL を HEX に戻すと色が少し変わるのはなぜですか?",
      answer:
        "HSL は整数に丸められるため、精度がわずかに失われます。#FF5733 は hsl(11, 100%, 60%) に変換され、その HSL の値を変換し直すと #FF5833 になります。正確な値としては HEX か RGB を保持してください。",
    },
    {
      question: "カラーコンバーターはアルファ、3 桁の HEX、色名に対応していますか?",
      answer:
        "はい。3 桁・4 桁・6 桁・8 桁の HEX、カンマ構文またはスペース構文で小数を含む rgb()、rgba()、hsl()、hsla()、そして 148 個の CSS の色名を読み取ります。アルファ付きの色は 8 桁の HEX、rgba()、hsla() で表示されるので、#FF573380 は rgba(255, 87, 51, 0.5) になります。",
    },
  ],
};
