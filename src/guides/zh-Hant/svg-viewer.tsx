import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG 檢視器：線上預覽 SVG 程式碼",
  features: [
    "即時預覽貼上的 SVG 標記",
    "可調整預覽的寬度與高度",
    "附行號的語法上色程式碼檢視",
    "以字元數顯示程式碼長度，以 KB 顯示檔案大小",
    "安全預覽：SVG 以圖片顯示，所以指令碼不會執行",
    "提供範例 SVG 作為起點",
  ],
  body: (
    <>
      <Section title="預覽 SVG 程式碼">
        <P>
          把 SVG 標記貼到 <strong>SVG 程式碼</strong>。只要文字中出現 <C>{"<svg"}</C> 標籤，工具就會顯示：
        </P>
        <List>
          <Item>
            <strong>SVG 預覽</strong>：圖形會在保持長寬比的情況下縮放，以符合{" "}
            <strong>預覽寬度（px）</strong> 和 <strong>預覽高度（px）</strong> 所設定的方框（預設為 300 乘
            300）；
          </Item>
          <Item>一份附有行號和複製按鈕、經過語法上色的程式碼；</Item>
          <Item>
            以字元數表示的 <strong>程式碼長度</strong>，以及以 KB 表示的 <strong>檔案大小</strong>
            ，以 UTF-8 位元組計算。
          </Item>
        </List>
        <P>
          <strong>載入範例 SVG</strong> 會填入一個小小的笑臉讓你試用工具：351 個字元，顯示為 0.34 KB。
          <strong>重設</strong> 會清除程式碼，並將預覽大小恢復為 300 乘 300。
        </P>
        <P>
          如果欄位中只有空格，工具會要求你輸入 SVG 程式碼。沒有 <C>{"<svg>"}</C> 標籤時，它會顯示{" "}
          <strong>無效的 SVG：必須包含 &lt;svg&gt; 標籤</strong>{" "}
          而不是預覽。SVG 屬於 XML，標籤名稱區分大小寫，所以大寫的 <C>{"<SVG>"}</C> 或 <C>{"<Svg>"}</C>{" "}
          無法繪製：遇到這些情況，工具會顯示{" "}
          <strong>無效的 SVG：標籤名稱區分大小寫，請以小寫書寫 &lt;svg&gt;</strong>。
        </P>
      </Section>

      <Section title="為甚麼預覽是一張圖片">
        <P>
          預覽的繪製方式和 <C>{"<img>"}</C> 標籤繪製 SVG 檔案的方式相同，而不是把標記插入頁面中。瀏覽器對作為圖片使用的
          SVG 套用嚴格的規則：
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> 元素和 <C>onload</C>{" "}
            這類事件處理器不會執行，所以貼上的檔案無法在這個網站內做任何動作。
          </Item>
          <Item>
            外部資源不會被載入：以 URL 參照的圖片、字型和樣式表都會是空白的。如果它們必須顯示，請以 data URL 嵌入。
          </Item>
          <Item>檔案中以 SMIL 或 CSS 撰寫的動畫仍然會播放。</Item>
        </List>
        <P>
          因此在這裡開啟來源不明的 SVG 檔案是安全的。這也代表預覽結果與檔案透過 <C>{"<img>"}</C> 或 CSS{" "}
          <C>background-image</C> 在網頁上呈現的樣子一致。如果 SVG 沒有 <C>xmlns</C> 屬性（HTML 中的內嵌
          SVG 不需要它），工具會為了預覽加上 <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C>
          ，讓瀏覽器仍然能把它當作 SVG 讀取。你的程式碼不會被修改。
        </P>
      </Section>

      <Section title="預覽一片空白或看起來不對時">
        <List>
          <Item>
            <strong>XML 格式錯誤。</strong>工具只會檢查 <C>{"<svg"}</C>{" "}
            標籤，不會解析標記。未閉合的標籤、未跳脫的 <C>&amp;</C> 或多餘的引號，都會讓整張圖片無法繪製。
          </Item>
          <Item>
            <strong>沒有 viewBox。</strong>沒有 <C>viewBox</C> 時，SVG
            無法把內容縮放到預覽方框中，所以圖形會以它自己的大小顯示，或被截斷。請加上與座標系統相符的{" "}
            <C>viewBox</C>，例如 24 像素的圖示使用 <C>viewBox=&quot;0 0 24 24&quot;</C>。
          </Item>
          <Item>
            <strong>繪製在 viewBox 之外。</strong>座標落在 <C>viewBox</C> 之外的圖形會被裁切。
          </Item>
          <Item>
            <strong>currentColor 填色。</strong>使用 <C>fill=&quot;currentColor&quot;</C>{" "}
            的圖示會從周圍的文字取得顏色，而圖片沒有周圍文字，所以會呈現為黑色。
          </Item>
        </List>
        <Pre label="一個最精簡的有效 SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          元素和屬性定義於 <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 規格</Ext>；
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            MDN 上的 viewBox 參考文件
          </Ext>{" "}
          說明了座標系統。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          預覽是在你的瀏覽器中以 data URL 建立的。SVG 不會被上傳、不會被儲存，也沒有分享連結，所以內部圖示和尚未發表的作品都會留在你的電腦上。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="zh-Hant">
              圖片轉 Base64
            </ToolLink>
            ：把圖片檔案轉成 data URL。
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="zh-Hant">
              favicon 產生器
            </ToolLink>
            ：建立網站圖示。
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hant">
              XML 格式化工具
            </ToolLink>
            ：為 SVG 標記加上縮排，並檢查它的格式是否正確。
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="zh-Hant">
              顏色轉換器
            </ToolLink>
            ：處理填色與筆畫顏色。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何預覽 SVG 程式碼？",
      answer:
        "把 SVG 標記貼到「SVG 程式碼」欄位。只要文字中出現 <svg> 標籤，預覽就會出現，同時顯示經過上色的程式碼與它的大小。",
    },
    {
      question: "在這裡開啟來源不明的 SVG 安全嗎？",
      answer:
        "安全。預覽是以圖片方式轉譯的，而瀏覽器不會在 SVG 圖片中執行指令碼或事件處理器，也不會載入外部資源。檔案也不會被上傳到任何地方。",
    },
    {
      question: "為甚麼我的 SVG 沒有顯示？",
      answer:
        "常見的原因有 XML 格式錯誤（例如未閉合的標籤或未跳脫的 & 符號）、缺少 <svg> 標籤，或缺少 viewBox，導致圖形無法縮放到預覽方框中。",
    },
    {
      question: "為甚麼我的圖示呈現為黑色？",
      answer:
        "它可能使用了 fill=\"currentColor\"，會從周圍的文字取得顏色。以圖片顯示的 SVG 沒有周圍的文字顏色，所以會退回為黑色。",
    },
  ],
};
