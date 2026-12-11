import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 漸層產生器：線性與放射狀漸層",
  features: [
    "角度可設定為 0 到 360 度的線性漸層",
    "置中的圓形放射狀漸層",
    "2 到 5 個色標，各有取色器、文字欄位與位置滑桿",
    "以隨機角度產生隨機的雙色漸層",
    "即時預覽",
    "可複製為 background 宣告、單純的值，或 background-image 宣告",
  ],
  body: (
    <>
      <Section title="建立 CSS 漸層">
        <P>
          在 <strong>漸層類型</strong> 下選擇 <strong>線性</strong> 或 <strong>放射狀</strong>
          。若是線性漸層，請拖曳 <strong>角度</strong> 滑桿來設定方向。在 <strong>色標</strong>{" "}
          下，每個色標都有取色器、用來輸入色彩的文字欄位，以及設定其位置（0% 到 100%）的滑桿。
          <strong>漸層預覽</strong> 會在你變更任何設定時即時更新。
        </P>
        <P>
          <strong>新增色標</strong> 會在 50% 的位置加入一個隨機色彩，最多五個色標；當色標超過兩個時，每個色標上都會出現{" "}
          <strong>移除</strong>。<strong>產生隨機漸層</strong> 會把所有色標換成兩個分別位於 0% 與 100%
          的隨機色彩，並挑選一個隨機角度；它不會改變漸層類型。
        </P>
        <P>工具一開始會顯示這個漸層，並以三種可直接複製的形式呈現：</P>
        <Pre label="CSS 程式碼 / CSS 屬性值 / 背景圖片">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="該複製哪一個輸出">
        <Table
          caption="三個輸出欄位"
          head={["欄位", "適用時機"]}
          rows={[
            [
              "CSS 程式碼",
              <>
                你需要完整的規則內容。<C>background</C> 是簡寫屬性，所以它也會重設先前在該元素上設定的{" "}
                <C>background-color</C>、<C>background-size</C> 以及其他 background 屬性。
              </>,
            ],
            [
              "CSS 屬性值",
              "你需要單純的值：用於自訂屬性、JavaScript 中的 style 物件，或是 mask 或 border-image。",
            ],
            [
              "背景圖片",
              <>
                你想在同一個元素上保留備用的 <C>background-color</C> 或其他 background 設定。
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="角度、色標與放射狀形狀">
        <P>
          漸層定義於{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          。對 <C>linear-gradient</C> 來說，<C>0deg</C> 指向上方，角度依順時針方向旋轉，所以{" "}
          <C>90deg</C> 是由左到右，<C>180deg</C> 是由上到下，<C>270deg</C> 是由右到左。
          <C>360deg</C> 與 <C>0deg</C> 的方向相同。
        </P>
        <P>
          不論色標在清單中的順序如何，輸出時都會依位置順序排列。新增一個色標，然後把第一個色標移到 80%，會得到：
        </P>
        <Pre label="依位置排序的色標">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          瀏覽器會在兩個色標之間混合色彩。當兩個色標位於同一個位置時，色彩會在該處直接切換而不混合，條紋與銳利邊緣就是這樣做出來的。
        </P>
        <P>
          放射狀類型一律輸出 <C>radial-gradient(circle, ...)</C>
          ：一個置於元素中心、延伸到最遠角落的圓形，這是 CSS 的預設大小。使用預設色標時就是{" "}
          <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>
          。若需要橢圓、偏離中心的起點或不同的大小，請編輯複製出來的值，例如{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>。
        </P>
      </Section>

      <Section title="輸入色彩">
        <P>
          每個色標的文字欄位接受四種 CSS HEX 形式：<C>#rgb</C>、<C>#rgba</C>、<C>#rrggbb</C> 與{" "}
          <C>#rrggbbaa</C>。色碼會依照輸入的樣子寫入 CSS，所以 <C>#f00</C> 會得到{" "}
          <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>，而缺少的 <C>#</C>{" "}
          會自動幫你補上。含 alpha 的形式可以做出半透明的色標：<C>#667eea00</C>{" "}
          是第一個預設色彩的完全透明版本，很適合讓圖片漸漸融入頁面。
        </P>
        <P>
          其他任何值，例如像 <C>#66eea</C> 這樣的五位數色碼、像 <C>tomato</C> 這樣的色彩名稱，或{" "}
          <C>rgb()</C>{" "}
          值，都會在該色標下方顯示錯誤，並讓三個輸出欄位保持空白，直到修正為止。只要有一個無效的色彩，瀏覽器就會捨棄整個宣告，所以工具絕不會提供這種
          CSS 讓你複製。其他格式請用{" "}
          <ToolLink id="color-converter" locale="zh-Hant">顏色轉換器</ToolLink>{" "}
          轉換成 HEX。取色器會顯示色碼的 RGB 部分，並忽略其 alpha。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>把漸層用在 <C>background-color</C> 上。</strong>漸層是一張圖片，所以它只能用在{" "}
            <C>background</C> 或 <C>background-image</C>（以及其他圖片屬性）中，絕不能用在{" "}
            <C>background-color</C> 中。
          </Item>
          <Item>
            <strong>漸層上的文字。</strong>對比度會沿著漸層變化。請確認文字在兩端的色彩上都清楚可讀，而不只是在中間。
          </Item>
          <Item>
            <strong>期待更多控制選項。</strong>這裡沒有重複或圓錐漸層的選項，放射狀漸層也沒有角度設定。這些都是有效的
            CSS，但你需要手動編輯複製出來的值。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          需要彼此搭配的色彩？請先從{" "}
          <ToolLink id="color-palette-generator" locale="zh-Hant">調色盤產生器</ToolLink>{" "}
          開始，或用{" "}
          <ToolLink id="color-converter" locale="zh-Hant">顏色轉換器</ToolLink>{" "}
          在 HEX、RGB 與 HSL 之間轉換色彩。若要完成卡片或按鈕，可以用{" "}
          <ToolLink id="box-shadow-generator" locale="zh-Hant">Box Shadow 產生器</ToolLink>{" "}
          增加立體感，並用{" "}
          <ToolLink id="border-radius-generator" locale="zh-Hant">Border Radius 產生器</ToolLink>{" "}
          讓邊角變圓。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          漸層是以字串組合而成，並由你的瀏覽器進行預覽。本工具不會發出任何網路請求，也不會儲存任何東西；重新載入頁面就會回到預設的漸層。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何建立 CSS 漸層？",
      answer:
        "選擇「線性」或「放射狀」，若是線性漸層就設定角度，接著挑選色標的色彩與位置。從「CSS 程式碼」、「CSS 屬性值」或「背景圖片」複製結果。",
    },
    {
      question: "這裡的漸層最多可以有幾個色標？",
      answer:
        "2 到 5 個。「新增色標」會在 50% 的位置加入一個隨機色彩，而當色標超過兩個時，每個色標都可以移除。",
    },
    {
      question: "CSS 漸層的角度指向哪個方向？",
      answer:
        "0deg 指向上方，角度依順時針方向旋轉，所以 90deg 是由左到右，180deg 是由上到下。",
    },
    {
      question: "漸層應該用 background 還是 background-image？",
      answer:
        "兩者都可以。background 是簡寫屬性，也會重設其他 background 屬性，例如 background-color。若你想在元素上保留備用色彩或其他 background 設定，請使用 background-image。",
    },
    {
      question: "色標中可以輸入哪些色彩格式？",
      answer:
        "四種 CSS 形式中任一種的 HEX 色碼：#rgb、#rgba、#rrggbb 或 #rrggbbaa。其他值，例如色彩名稱或五位數的 HEX 色碼，會顯示錯誤，輸出欄位也會保持空白，直到色彩修正為止，因此你絕不會複製到瀏覽器會捨棄的漸層。",
    },
  ],
};
