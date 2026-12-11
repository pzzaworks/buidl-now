import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS border-radius 圓角產生器",
  features: [
    "每個角各有一個滑桿，也可以四角連動",
    "支援 px、% 與 rem 單位，切換時自動換算",
    "12 個預設值，從直角到 blob 與 leaf 形狀",
    "最精簡的 border-radius 簡寫，一到四個值",
    "個別角屬性與 Tailwind class",
    "即時預覽，可調整顏色與尺寸",
  ],
  body: (
    <>
      <Section title="將元素的角變圓">
        <P>
          選擇 <strong>單位</strong>（px、% 或 rem），然後拖曳 <strong>左上</strong>、
          <strong>右上</strong>、<strong>左下</strong> 與 <strong>右下</strong>{" "}
          滑桿。勾選 <strong>連動所有角</strong> 時，移動任何一個滑桿都會把四個角設成同一個值；取消勾選即可單獨調整每個角。px 與 % 的滑桿最高到 100，以整數為單位；rem 最高到 10，每格 0.125rem，所以像 <C>0.375rem</C> 和 <C>0.5rem</C> 這樣的值都能直接在滑桿上選到。
        </P>
        <P>
          <strong>預覽</strong> 會以 <strong>預覽顏色</strong> 顯示一個正方形，寬度依{" "}
          <strong>預覽尺寸</strong> 介於 50 到 250px 之間。結果會以三種形式輸出。以每個角都是起始值 12px 為例：
        </P>
        <Pre label="CSS 程式碼 / 個別角屬性 / Tailwind 類別">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="簡寫的寫法">
        <P>
          <C>border-radius</C> 可接受一到四個值，定義於{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          。缺少的值會從對角複製過來，而本工具一律輸出能產生相同形狀的最短寫法：
        </P>
        <Table
          caption="border-radius 簡寫形式"
          head={["值的數量", "對應的角", "工具輸出範例"]}
          rows={[
            ["1", "四個角", <C key="e">12px</C>],
            ["2", "左上與右下，接著是右上與左下", <C key="e">30px 70px</C>],
            ["3", "左上，接著是右上與左下，最後是右下", <C key="e">20px 12px 4px</C>],
            ["4", "左上、右上、右下、左下（順時針）", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          請注意順序。四個值的寫法是從左上開始順時針排列，但畫面上的滑桿是以網格排列，左下在右下之前。和 CSS 對照時，請看角的名稱，而不是滑桿的位置。
        </P>
        <P>
          當各角不同時，Tailwind 欄位會為每個角各列一個 class，例如{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>。
        </P>
      </Section>

      <Section title="預設值">
        <Table
          caption="預設值與其產生的 CSS"
          head={["預設值", "border-radius"]}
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
          每個預設值除了數值之外也會設定自己的單位，不管之前選的是哪個單位，所以 ticket 永遠產生{" "}
          <C>8px 8px 0px 0px</C>。blob 與 leaf 形狀使用 %，因此在任何元素尺寸下都能維持比例；其他預設值則使用 px。full 和 pill 產生的 CSS 相同：full 對應 Tailwind 的 <C>rounded-full</C> 名稱，pill 則是以它在寬元素上形成的形狀來命名。
        </P>
        <P>
          四個角相等的預設值不會改變你設定的 <strong>連動所有角</strong>。blob-1、blob-2、ticket 與 leaf 的各角不相等，所以會取消勾選：下一次移動滑桿時只會改變那個角，而不會把形狀壓平成單一值。套用 ticket 之後，把左上移到 16 會得到{" "}
          <C>16px 8px 0px 0px</C>。
        </P>
      </Section>

      <Section title="膠囊形、圓形與百分比">
        <P>
          百分比半徑是相對於元素本身的尺寸計算：水平方向相對於寬度，垂直方向相對於高度。在正方形預覽上，<C>50%</C> 會形成圓形，但在寬按鈕上則會形成橢圓，而不是膠囊形。要做出側邊筆直、兩端圓弧的真正膠囊形，pill 預設值使用一個非常大的長度{" "}
          <C>9999px</C>。當相鄰角的弧線會重疊時，瀏覽器會依規格中的{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          規則把所有半徑等比例縮小直到放得下，因此兩端都會變成半圓。
        </P>
      </Section>

      <Section title="切換單位">
        <P>
          變更單位時會換算半徑，讓角維持原本的大小。px 與 rem 以預設的 16px 根字型大小換算：起始的 <C>12px</C> 會變成 <C>0.75rem</C>，換回來也一樣。百分比取決於元素的尺寸，而工具無從得知，所以 % 是以預覽正方形來換算：<C>12px</C> 在預設 150px 的預覽中是 <C>8%</C>，當{" "}
          <strong>預覽尺寸</strong> 為 200px 時則是 <C>6%</C>。如果想要精確對應，請在切換到 % 或從 % 切回之前，先把預覽尺寸設成你元素的尺寸。
        </P>
        <P>
          百分比上限為滑桿的最大值 100%，所以 pill 預設值的 <C>9999px</C> 會變成{" "}
          <C>100%</C>，畫出來的是圓形或橢圓，而不是膠囊形。膠囊形請保持使用 px 或 rem。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>rem 與自訂根字型大小。</strong>px 與 rem 的換算假設根字型大小為 16px。如果你的網站在 <C>html</C> 上設定了不同的 <C>font-size</C>，rem 半徑就會比原本的 px 值更大或更小。
          </Item>
          <Item>
            <strong>橢圓角。</strong>斜線語法，例如 <C>50% / 30%</C>，可以分別設定水平與垂直半徑。這是有效的 CSS，但本工具不會產生這種寫法。
          </Item>
          <Item>
            <strong>內容超出範圍。</strong>圓角不會裁切子元素（例如圖片）。請在圓角元素上加上{" "}
            <C>overflow: hidden</C>，或是把子元素也設成圓角。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          <C>box-shadow</C> 會跟著圓角走，所以接下來可以用{" "}
          <ToolLink id="box-shadow-generator" locale="zh-Hant">
            Box Shadow 產生器
          </ToolLink>{" "}
          增加層次感。用{" "}
          <ToolLink id="gradient-generator" locale="zh-Hant">
            漸層產生器
          </ToolLink>{" "}
          填滿形狀，或用{" "}
          <ToolLink id="favicon-generator" locale="zh-Hant">
            favicon 產生器
          </ToolLink>{" "}
          做出圓角的網站圖示，它也有自己的圓角半徑滑桿。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          CSS 在你的瀏覽器中產生並預覽。本工具不會發出任何網路請求，也不會儲存任何內容；重新整理頁面會重設回 12px。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何只讓部分角變圓？",
      answer:
        "取消勾選「連動所有角」，再移動你想變圓的每個角的滑桿。此時「CSS 程式碼」欄位會顯示最短的 border-radius 簡寫，例如只有上方兩角為圓角時是 8px 8px 0px 0px。",
    },
    {
      question: "border-radius 的四個值是甚麼順序？",
      answer:
        "從左上開始順時針：左上、右上、右下、左下。只有兩個值時，第一個是左上與右下，第二個是右上與左下。",
    },
    {
      question: "如何用 border-radius 做出膠囊形按鈕？",
      answer:
        "使用非常大的長度，例如 9999px，這也是 pill 預設值的設定。瀏覽器會縮小會重疊的半徑，因此兩端會變成半圓。50% 在寬元素上會形成橢圓，而不是膠囊形。",
    },
    {
      question: "可以把圓角複製成 Tailwind class 嗎？",
      answer:
        "可以。所有角相同時，「Tailwind 類別」欄位會顯示像 rounded-[12px] 這樣的任意值 class；各角不同時，則會為每個角各列一個 rounded-tl、rounded-tr、rounded-br 與 rounded-bl class。",
    },
  ],
};
