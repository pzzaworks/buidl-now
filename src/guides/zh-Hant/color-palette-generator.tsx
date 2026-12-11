import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "調色盤產生器：隨機、互補色、類比色與單色配色",
  features: [
    "2 到 10 種顏色的隨機配色",
    "從隨機基準色產生互補色、類比色與單色配色",
    "每種顏色都以 HEX、RGB 與 HSL 顯示",
    "可複製單一 HEX 碼，或一次複製全部（每行一個）",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="產生調色盤">
        <P>
          選擇<strong>配色類型</strong>，再按下<strong>產生配色</strong>。每種顏色都會以色塊呈現，並附上大寫的 HEX
          碼、<C>rgb()</C> 值與 <C>hsl()</C> 值。HEX 碼旁的圓形按鈕會複製該顏色，<strong>複製所有 Hex 碼</strong>
          則會複製配色中所有的 HEX 碼，每行一個，可以直接放進設計 token 檔案或 CSS 自訂屬性清單。兩者都會確認已複製：圓形按鈕會顯示勾號，複製所有
          Hex 碼則會顯示<strong>已複製！</strong>兩秒鐘。
        </P>
        <P>
          每次按下都會從新的隨機顏色開始，所以無法鎖定喜歡的顏色只重新產生其他顏色。再次產生之前，請先複製想保留的色碼。
        </P>
        <Table
          caption="配色類型與各自產生的顏色數量"
          head={["配色類型", "顏色數", "產生方式"]}
          rows={[
            ["隨機", "2 到 10", "每種顏色都是獨立的隨機 RGB 值"],
            ["互補色", "2", "一個隨機基準色，以及與它相對（相差 180 度）的色相"],
            ["類比色", "3", "一個隨機基準色，以及左右各相差 30 度的色相"],
            ["單色", "5", "基準色，以及同一色相的另外四個亮度層級"],
          ]}
        />
        <P>
          <strong>顏色數量（2-10）</strong>只會在隨機模式出現，接受 2 到 10 的整數。其他值，例如 0、1、25、2.5
          或空白欄位，都會在欄位下方顯示<strong>請輸入 2 到 10 之間的整數。</strong>，並停用產生配色直到修正為止，所以你永遠不會拿到與要求不同的顏色數量。
        </P>
      </Section>

      <Section title="各配色類型的運作方式">
        <P>
          這些配色方案是在 HSL 色輪上的旋轉：色相是 0 到 360 度的角度，飽和度與亮度則是百分比。HSL 定義於{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          。以相同的基準色 <C>#3B82F6</C>（<C>hsl(217, 91%, 60%)</C>）為例，工具會產生：
        </P>
        <Pre label="互補色">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="類比色">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="單色">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          互補色保留飽和度與亮度，並把色相轉 180 度，從 217 變成 37，所以淺藍色會配上同樣淺的橘色。類比色保留飽和度與亮度，並把色相移動
          +30 與 -30 度。
        </P>
        <P>
          單色保留色相與飽和度，並從 20、35、50、65 與 80 百分比這幾個固定的亮度階層開始。基準色一律取代與自身亮度最接近的階層，所以它會出現在自己的配色中，而各個色階仍維持由深到淺的順序。在這個例子中，亮度
          60% 的基準色取代了 65% 的階層。
        </P>
        <P>
          產生的顏色是從基準色四捨五入為整數後的 HSL 值開始計算。因此轉回 RGB
          時，結果可能與數學上精確的旋轉差一階，這在視覺上沒有影響，但能解釋與其他工具之間的些微差異。若要以其他格式檢查任何 HEX 碼，請使用{" "}
          <ToolLink id="color-converter" locale="zh-Hant">
            顏色轉換器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="常見陷阱">
        <List>
          <Item>
            <strong>隨機就是隨機。</strong>隨機模式以 <C>Math.random()</C>{" "}
            產生每個色版，沒有任何和諧規則，所以它適合快速找靈感，而不是完整的配色方案。當顏色之間需要彼此呼應時，請使用其他模式。
          </Item>
          <Item>
            <strong>不檢查對比度。</strong>類比色配色中相鄰的顏色，用於背景上的文字時可能太過接近。使用前請依照{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">WCAG 最低對比度</Ext>
            （一般文字為 4.5:1）檢查文字與背景的搭配。
          </Item>
          <Item>
            <strong>非常暗或偏灰的基準色。</strong>當基準色的飽和度很低時，因為飽和度會原封不動地沿用，所有類比色與單色的顏色也都會接近灰色。
          </Item>
          <Item>
            <strong>顏色數量只適用於隨機模式。</strong>不論切換前欄位裡填的是甚麼，其他模式一律回傳 2、3 或 5 種顏色。
          </Item>
        </List>
      </Section>

      <Section title="使用這些顏色">
        <P>
          複製所有 Hex 碼會產生像 <C>#3B82F6</C> 這樣的純文字行，可以直接放進 CSS
          自訂屬性清單或主題檔案。接著可以用{" "}
          <ToolLink id="gradient-generator" locale="zh-Hant">
            CSS 漸層產生器
          </ToolLink>
          做背景、用{" "}
          <ToolLink id="box-shadow-generator" locale="zh-Hant">
            box-shadow 產生器
          </ToolLink>
          做有顏色的焦點外框，或用{" "}
          <ToolLink id="favicon-generator" locale="zh-Hant">
            favicon 產生器
          </ToolLink>
          做出配色顏色的網站圖示。如果想從截圖或標誌中既有的顏色開始，可以用{" "}
          <ToolLink id="image-color-picker" locale="zh-Hant">
            圖片取色器
          </ToolLink>
          取樣。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          配色是由你瀏覽器中的 JavaScript 產生。工具不發出任何網路請求、不儲存任何東西，也沒有分享連結，所以你產生的顏色不會有任何資訊離開你的裝置。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何產生調色盤？",
      answer:
        "在「配色類型」中選擇隨機、互補色、類比色或單色，然後按下「產生配色」。每種顏色都以 HEX、RGB 與 HSL 顯示，「複製所有 Hex 碼」會以每行一個色碼的方式複製整組配色。",
    },
    {
      question: "一組配色可以有幾種顏色？",
      answer:
        "隨機配色有 2 到 10 種顏色，在「顏色數量」中設定。互補色一律產生 2 種顏色，類比色 3 種，單色 5 種。",
    },
    {
      question: "類比色和單色有甚麼不同？",
      answer:
        "類比色的色相彼此相鄰，這裡是基準色左右各 30 度，飽和度與亮度相同。單色共用同一個色相與飽和度，只有亮度不同：基準色加上 20、35、50、65 與 80 百分比階層中的四個，由基準色取代與自身亮度最接近的階層。",
    },
    {
      question: "互補色是怎麼計算的？",
      answer:
        "在 HSL 色輪上把色相轉 180 度，飽和度與亮度保持不變，所以 #3B82F6，也就是 hsl(217, 91%, 60%)，會得到 #F6AF3C，也就是 hsl(37, 91%, 60%)。每個色塊都會顯示自己的 HEX、RGB 與 HSL 值。",
    },
    {
      question: "調色盤產生器會檢查顏色對比度嗎？",
      answer:
        "不會。它不測量顏色之間的對比度，所以使用前請依照 WCAG 一般文字 4.5:1 的最低標準檢查文字與背景的搭配。",
    },
  ],
};
