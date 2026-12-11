import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "顏色轉換器：HEX、RGB、HSL 與 HSV",
  features: [
    "將 HEX、RGB、HSL 或 CSS 色彩名稱轉換成全部四種格式",
    "支援 3、4、6 與 8 位數 HEX，以及帶透明度的 rgba() 與 hsla()",
    "支援逗號與空格分隔的 CSS 語法，以及小數值",
    "提供設計工具使用的 HSV 輸出",
    "即時的顏色預覽色塊",
    "每種格式都能一鍵複製",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="在不同格式之間轉換顏色">
        <P>
          在 <strong>顏色輸入</strong> 中輸入或貼上一個顏色，然後按下 <strong>轉換</strong>
          。工具會顯示 <strong>顏色預覽</strong> 色塊，以及同一個顏色的 <strong>HEX</strong>、
          <strong>RGB</strong>、<strong>HSL</strong> 和 <strong>HSV</strong>
          ，每一個都有自己的複製按鈕。<strong>重設</strong> 會清除欄位與結果。
        </P>
        <P>輸入可以是下列任何一種 CSS 顏色形式：</P>
        <List>
          <Item>
            <strong>HEX</strong>：3、4、6 或 8 位數，可帶或不帶 <C>#</C>
            ，大小寫皆可。簡寫形式會重複每個位數，所以 <C>#F53</C> 就是 <C>#FF5533</C>
            ，而第四位或最後兩位數則是 alpha 通道。
          </Item>
          <Item>
            <strong>RGB</strong>：<C>rgb()</C> 或 <C>rgba()</C>，通道值為 0 到 255
            或百分比。逗號語法 <C>rgb(255, 87, 51)</C> 和現代的空格語法{" "}
            <C>rgb(255 87 51 / 50%)</C> 都能使用，不分大小寫，也允許 <C>rgb(127.5, 0, 0)</C>{" "}
            這樣的小數。
          </Item>
          <Item>
            <strong>HSL</strong>：<C>hsl()</C> 或 <C>hsla()</C>，色相以角度表示（或加上 <C>deg</C>、
            <C>rad</C>、<C>grad</C> 或 <C>turn</C> 單位），飽和度與亮度為 0 到
            100。百分比符號可以省略，也允許小數。
          </Item>
          <Item>
            <strong>色彩名稱</strong>：CSS 的 148 個具名顏色，例如 <C>red</C>、<C>tomato</C> 或{" "}
            <C>RebeccaPurple</C>，以及 <C>transparent</C>。
          </Item>
        </List>
        <Pre label="輸入 #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          工具會在文字中的任何位置找出 <C>rgb()</C> 和 <C>hsl()</C> 函式，所以你可以貼上整行 CSS 宣告：
          <C>color: rgb(1, 2, 3);</C> 會轉換成 <C>#010203</C>。HEX 輸出一律是大寫並以 <C>#</C>{" "}
          開頭，而 <C>red</C> 會得到 <C>#FF0000</C>。
        </P>
      </Section>

      <Section title="HEX、RGB、HSL 與 HSV 說明">
        <P>這四種格式描述的都是相同的 sRGB 顏色，也就是網頁預設使用的色彩空間。差別在於它們如何把一個顏色拆成數字：</P>
        <Table
          caption="各種顏色格式與其數字的意義"
          head={["格式", "範例", "數字", "常見用途"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "紅、綠、藍，各以兩位十六進位數表示（00 到 FF）", "CSS、設計交付、品牌指南"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "紅、綠、藍，範圍 0 到 255", "CSS、canvas、影像函式庫"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "色相角度、飽和度、亮度", "CSS 主題、較亮或較暗的變化"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "色相角度、飽和度、明度（亮度）", "設計與繪圖軟體中的取色器"],
          ]}
        />
        <P>
          HEX 和 RGB 是以不同進位表示的相同數字：十六進位的 <C>62</C> 是 98，<C>7E</C> 是 126，
          <C>EA</C> 是 234。HSL 和 HSV 共用色相，也就是色輪上的角度，0 是紅色，120 是綠色，240
          是藍色，但另外兩個軸的衡量方式不同。在 HSL 中，50% 亮度是純色，100% 是白色。在 HSV 中，100%
          明度是該色相最亮的版本，而白色需要 0% 飽和度。這就是為甚麼 <C>#627EEA</C> 在 HSL 中的飽和度是
          76%，在 HSV 中卻是 58%。
        </P>
        <P>
          CSS 直接支援 HEX、<C>rgb()</C> 和 <C>hsl()</C>；HSV 不是 CSS
          函式，所以只在要求使用它的工具中使用。這些格式定義於{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>。
        </P>
      </Section>

      <Section title="四捨五入與來回轉換">
        <P>
          RGB、HSL 和 HSV 會以整數顯示，這也是它們在 CSS 中通常的寫法，所以 <C>rgb(127.5, 0, 0)</C>{" "}
          會得到 <C>rgb(128, 0, 0)</C> 和 <C>#800000</C>。這種四捨五入的誤差很小，但並非無損。
          <C>#FF5733</C> 會變成 <C>hsl(11, 100%, 60%)</C>，而把 <C>hsl(11, 100%, 60%)</C>{" "}
          轉換回來會得到 <C>#FF5833</C>
          ，綠色通道差了一階。當你需要精確的品牌色時，請以 HEX 或 RGB 值為準，把 HSL 當作衍生值。
        </P>
        <P>
          輸入 HSL 時，HSL 欄位會保留你的數字（包括小數），HEX、RGB 和 HSV 則根據它們計算：
          <C>hsl(9.5, 100%, 60%)</C> 會得到 <C>#FF5333</C>。色相是角度，所以會在色輪上繞回來：
          <C>hsl(360, 100%, 50%)</C> 會顯示為 <C>hsl(0, 100%, 50%)</C> 並得到 <C>#FF0000</C>
          ，而 <C>hsl(0.5turn 100% 50%)</C> 就是 <C>hsl(180, 100%, 50%)</C>
          。灰色沒有色相，所以 <C>#808080</C> 回報的色相為 0，飽和度為 0%。
        </P>
      </Section>

      <Section title="透明度">
        <P>
          當顏色的 alpha 通道低於 1 時，每種 CSS 輸出都會保留它：HEX 會多出兩位數，RGB 會變成{" "}
          <C>rgba()</C>，HSL 會變成 <C>hsla()</C>。HSV 沒有 alpha，所以會顯示不透明的顏色。預覽會連同透明度一起繪製。
        </P>
        <Pre label="輸入 rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> 和 <C>rgba(255, 87, 51, 0.5)</C> 的結果相同。alpha 以 0 到 1
          的數字或百分比表示，而 <C>transparent</C> 會變成 <C>rgba(0, 0, 0, 0)</C>。
        </P>
      </Section>

      <Section title="轉換器會拒絕的輸入">
        <P>
          無法讀取的輸入會顯示{" "}
          <strong>
            色彩無效。請使用 HEX（#RGB、#RRGGBB，可含透明度）、rgb()、rgba()、hsl()、hsla() 或 CSS
            色彩名稱。
          </strong>{" "}
          空白欄位會顯示 <strong>請輸入顏色值</strong>
          。超出範圍的值會被回報，而不是被截斷到範圍內，所以打錯字不會悄悄改變顏色：
        </P>
        <Table
          caption="被拒絕的顏色輸入"
          head={["輸入", "失敗原因"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "通道值超過 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "alpha 超過 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "飽和度超過 100%"],
            [<C key="i">#12345</C>, "五位十六進位數"],
            [<C key="i">rgb(1, 2)</C>, "缺少通道"],
          ]}
        />
        <P>HSV 可以從結果中讀取，但不能作為輸入，因為它不是 CSS 顏色函式。</P>
      </Section>

      <Section title="預設保護隱私">
        <P>轉換是在你的瀏覽器中以 JavaScript 進行的單純算術。本工具不會用你的輸入發出任何網路請求，也不會儲存它。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="image-color-picker" locale="zh-Hant">
              圖片取色器
            </ToolLink>{" "}
            直接從螢幕截圖或標誌中取色。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="color-palette-generator" locale="zh-Hant">
              調色盤產生器
            </ToolLink>{" "}
            建立一組搭配的顏色，或在{" "}
            <ToolLink id="gradient-generator" locale="zh-Hant">
              漸層產生器
            </ToolLink>{" "}
            中混合其中兩種顏色。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="number-base" locale="zh-Hant">
              數字進制轉換器
            </ToolLink>{" "}
            在十六進位與十進位之間轉換單一通道，例如 <C>EA</C>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 HEX 轉換成 RGB？",
      answer:
        "貼上 HEX 色碼（可帶或不帶 #），然後按下「轉換」。每一對十六進位數就是一個 0 到 255 的通道，所以 #FF5733 會變成 rgb(255, 87, 51)。簡寫形式 #F53 會被讀成 #FF5533。",
    },
    {
      question: "HSL 和 HSV 有甚麼不同？",
      answer:
        "兩者使用相同的色相角度。HSL 衡量亮度，50% 是純色，100% 是白色。HSV 衡量明度，100% 是該色相最亮的形式。因此同一個顏色的飽和度數字會不同：#627EEA 是 hsl(228, 76%, 65%)，也是 hsv(228, 58%, 92%)。",
    },
    {
      question: "為甚麼把 HSL 轉換回 HEX 會得到稍微不同的顏色？",
      answer:
        "HSL 會四捨五入成整數，所以會損失一點精確度。#FF5733 會轉換成 hsl(11, 100%, 60%)，而這個 HSL 值轉換回來是 #FF5833。請以 HEX 或 RGB 作為精確值。",
    },
    {
      question: "這個顏色轉換器支援 alpha、3 位數 HEX 和色彩名稱嗎？",
      answer:
        "支援。它可以讀取 3、4、6 與 8 位數 HEX，以逗號或空格語法並帶小數的 rgb()、rgba()、hsl() 和 hsla()，以及 148 個 CSS 色彩名稱。帶 alpha 的顏色會以 8 位數 HEX、rgba() 和 hsla() 顯示，所以 #FF573380 會變成 rgba(255, 87, 51, 0.5)。",
    },
  ],
};
