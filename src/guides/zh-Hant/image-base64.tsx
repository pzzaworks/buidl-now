import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "圖片轉 Base64：把圖片轉換為 data URL",
  features: [
    "把 PNG、JPG、GIF、SVG、WebP 等圖片檔案轉換為 Base64 data URL",
    "圖片預覽",
    "並列顯示原始大小與編碼後大小",
    "一鍵複製 data URL",
    "檔案大小上限 5MB",
    "檔案在你的瀏覽器中讀取，從不上傳",
  ],
  body: (
    <>
      <Section title="把圖片轉換為 Base64">
        <P>
          在<strong>選擇圖片</strong>底下，從你的裝置選擇一個檔案。本工具會立即讀取它，並顯示<strong>圖片預覽</strong>、檔案的
          <strong>原始大小</strong>、結果的<strong>編碼後大小</strong>，以及附有複製按鈕的完整 <strong>Base64 Data URL</strong>。
          <strong>重設</strong>會清除所有內容，讓你可以另選一個檔案。
        </P>
        <P>
          檔案選擇器接受瀏覽器能辨識的任何圖片類型，包括 PNG、JPEG、GIF、SVG 與 WebP，上限為 5MB。不是圖片的檔案會顯示
          <strong>請選擇有效的圖片檔</strong>，超過大小的檔案則會顯示
          <strong>圖片大小必須小於 5MB</strong>。
        </P>
        <P>一個 70 位元組、1×1 像素的 PNG 會產生下面這個長度為 118 個字元的 data URL：</P>
        <Pre label="Base64 Data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="甚麼是 data URL">
        <P>
          data URL 會把檔案直接放在 URL 本身裡面，而不是指向檔案。其格式定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>：
        </P>
        <Pre label="Data URL 結構">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          媒體類型來自瀏覽器讀取的檔案，例如 <C>image/png</C>、
          <C>image/jpeg</C> 或 <C>image/svg+xml</C>。資料部分則是以{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext> 標準 Base64 表示的檔案位元組：每 3 個位元組變成 4 個由 <C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C> 與{" "}
          <C>/</C> 組成的字元，結尾再以 <C>=</C> 填補。輸出來自瀏覽器的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>
          ，所以位元組會原封不動地被編碼；圖片不會被縮放或重新壓縮。
        </P>
      </Section>

      <Section title="編碼後的圖片會大多少">
        <P>
          Base64 會讓資料大約增加三分之一，因為 3 個位元組會變成 4 個字元。
          <strong>編碼後大小</strong>計算的是整個 data URL 的字元數，包括{" "}
          <C>data:image/png;base64,</C> 前綴。大小以每 KB 1024 位元組計算。
        </P>
        <Table
          caption="原始大小與編碼後大小"
          head={["檔案", "原始大小", "編碼後大小", "附註中的增幅"]}
          rows={[
            ["1×1 PNG", "70 位元組", "118 位元組", "69%"],
            ["小型 SVG 圖示", "110 位元組", "174 位元組", "58%"],
            ["30,000 位元組的 PNG", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          data URL 下方會有一則附註，列出你的檔案增加了多少，例如{" "}
          <strong>
            注意：資料 URL 比原始檔案大 33%。Base64 會讓任何檔案增大約 33%，因此大型圖片建議直接引用檔案。
          </strong>{" "}
          非常小的檔案增幅會更高，因為 <C>data:image/png;base64,</C>{" "}
          前綴與填補字元佔了結果的很大一部分。
        </P>
      </Section>

      <Section title="何時該把圖片內嵌">
        <P>內嵌可以省下一次 HTTP 請求，並讓檔案保持自給自足。在任何需要 URL 的地方貼上這個 URL 即可：</P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>適合的情況：</strong>小型圖示與預留位置圖片、HTML 電子郵件或單一檔案報告中的圖片、測試資料，以及鏈上 NFT metadata，其中{" "}
            <C>image</C> 欄位經常存放 <C>data:image/svg+xml;base64,</C> URL。
          </Item>
          <Item>
            <strong>不適合的情況：</strong>大型照片，以及在許多頁面上使用的圖片。內嵌的圖片無法單獨快取，每個包含它的頁面或樣式表都會再下載一次，也會讓 HTML 或 CSS 變大、更費時剖析。
          </Item>
          <Item>
            <strong>SVG：</strong>本工具會像處理其他檔案一樣，以 Base64 編碼 SVG。SVG 是文字，所以在 CSS 中你也可以改用 URL 編碼，結果通常會更小。
          </Item>
        </List>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          檔案是以瀏覽器的 FileReader API 讀取，從不離開你的裝置：本工具不會上傳、不會發出網路請求，也不會儲存任何東西。因此只要你信任目前使用的裝置，拿它來處理螢幕截圖與尚未發布的設計也沒問題。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用 <ToolLink id="base64-text" locale="zh-Hant">Base64 文字</ToolLink>編碼或解碼 Base64 文字。
          </Item>
          <Item>
            用 <ToolLink id="svg-viewer" locale="zh-Hant">SVG 檢視器</ToolLink>預覽與檢查 SVG 標記，或用{" "}
            <ToolLink id="favicon-generator" locale="zh-Hant">favicon 產生器</ToolLink>製作各種尺寸的圖示。
          </Item>
          <Item>
            把 data URL 放進 NFT metadata 的 <C>image</C> 欄位，用{" "}
            <ToolLink id="token-uri-generator" locale="zh-Hant">Token URI 產生器</ToolLink>把 metadata 轉成 token URI，再用{" "}
            <ToolLink id="nft-metadata-validator" locale="zh-Hant">NFT 中繼資料驗證器</ToolLink>檢查，它接受{" "}
            <C>data:</C> 圖片 URL。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把圖片轉換為 Base64？",
      answer:
        "在「選擇圖片」底下選擇檔案。本工具會在你的瀏覽器中讀取它，並顯示可直接複製的 Base64 Data URL，同時附上預覽以及原始大小與編碼後大小。",
    },
    {
      question: "我的圖片會被上傳到伺服器嗎？",
      answer:
        "不會。圖片是以瀏覽器的 FileReader API 讀取，並在你的裝置上編碼。本工具不會發出任何網路請求，也不會儲存檔案。",
    },
    {
      question: "為甚麼 Base64 版本比圖片還大？",
      answer:
        "Base64 會把每 3 個位元組轉成 4 個文字字元，所以資料會增加大約三分之一，再加上 data:image/...;base64, 前綴。一個 30,000 位元組的檔案會變成 40,022 個字元的 data URL。",
    },
    {
      question: "如何在 HTML 或 CSS 中使用 Base64 圖片？",
      answer:
        "在任何需要 URL 的地方使用完整的 data URL：當作 img 標籤的 src，或放在 CSS background-image 的 url(\"...\") 裡面。請只用在小型圖片上，因為內嵌的圖片無法單獨快取。",
    },
  ],
};
