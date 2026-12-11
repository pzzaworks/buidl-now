import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Favicon 產生器：以文字或 Emoji 製作 PNG favicon",
  features: [
    "以一到兩個字母或一個 emoji 製作 favicon",
    "字母、emoji 與顏色預設值",
    "可自訂背景與文字顏色、字型、字型大小與圓角",
    "以 64、32 與 16 像素及瀏覽器分頁的樣子預覽",
    "可下載 16、32、48、64、128、180、192 與 512 像素的 PNG",
    "128px 圖示的 Base64 data URL，以及可直接貼上的 link 標籤",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="用文字或 emoji 製作 favicon">
        <P>
          在<strong>文字或表情符號</strong>中輸入一到兩個字元，或從<strong>字母預設值</strong>（B、A、X、N、S、D）或
          <strong>表情符號預設值</strong>中挑一個。<strong>顏色預設值</strong>下的色塊會同時設定背景與文字顏色；
          <strong>背景顏色</strong>與<strong>文字顏色</strong>則可用取色器或 HEX 碼分別設定。接著選擇
          <strong>字型</strong>、<strong>字型大小</strong>，以及設定邊角的<strong>圓角</strong>。
        </P>
        <P>
          <strong>預覽</strong>會以 64、32 與 16 像素顯示圖示，旁邊還有一個模擬的瀏覽器分頁，你可以在這裡確認兩個字母在
          16px 時是否仍然清楚可讀。在<strong>下載</strong>底下，每個尺寸按鈕都會儲存一個以該尺寸命名的 PNG，例如{" "}
          <C>favicon-32x32.png</C>。
        </P>
      </Section>

      <Section title="圖示的繪製方式">
        <P>
          工具使用瀏覽器的{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext>{" "}
          API 繪製圖示：先畫一個背景顏色的圓角方形，再把文字置中疊在上面。預覽與<strong>Base64 Data URL</strong>
          來自一個 128 x 128 像素的 canvas。每個下載按鈕都會以各自的尺寸重新繪製圖示，而不是縮放預覽圖，所以 512px
          的圖示依然清晰。
        </P>
        <Table
          caption="Favicon 設定及其縮放方式"
          head={["設定", "範圍", "效果"]}
          rows={[
            [
              "字型大小",
              "24 到 96px",
              "以 128px 的 canvas 為基準測量，並隨圖示縮放：64px 在 32x32 的下載檔中會變成 16px",
            ],
            [
              "圓角",
              "0 到 100%",
              "以圖示寬度的一半為基準的比例：20% 在 128px 時是 12.8px 的圓角，在 32px 時是 3.2px",
            ],
          ]}
        />
        <P>
          設為 100% 時，圓角會在每一邊的中點相接，圖示會很接近但不完全是圓形，因為圓角是以曲線而不是圓弧繪製。被修圓的邊角在
          PNG 中是透明的。
        </P>
      </Section>

      <Section title="要下載哪些尺寸">
        <Table
          caption="常見的 favicon 尺寸及其用途"
          head={["尺寸", "常見用途"]}
          rows={[
            ["16x16, 32x32, 48x48", "瀏覽器分頁、書籤與網址列，涵蓋一般與高像素密度"],
            ["180x180", "iOS 主畫面使用的 Apple touch icon"],
            ["192x192, 512x512", "列在 web app manifest 中的圖示，供 Android 與已安裝的網頁應用程式使用"],
            ["64x64, 128x128", "頁面內較大的使用情境，或作為其他工具的來源圖"],
          ]}
        />
        <P>
          瀏覽器會從頁面 head 中的 <C>link</C> 元素挑選圖示。
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            HTML 標準的 rel=&quot;icon&quot;
          </Ext>{" "}
          允許列出多種尺寸，<Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web app manifest</Ext>{" "}
          也有自己的圖示清單。把下載的檔案放在網站根目錄後，常見的 head 寫法如下：
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS 會自行為主畫面圖示加上圓角，所以下載 180x180 檔案前請把圓角設為 0。工具只產生 PNG；它不會製作{" "}
          <C>.ico</C> 檔、SVG 圖示或 manifest 檔案。
        </P>
      </Section>

      <Section title="Link 標籤與 data URL 欄位">
        <P>
          <strong>HTML Link 標籤</strong>欄位包含一個帶有完整 data URL 的標籤，格式為{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>
          。把它複製到頁面的 head 中，圖示不需要任何檔案就能運作。<strong>Base64 Data URL</strong>{" "}
          欄位則單獨包含同一個 data URL。
        </P>
        <P>
          Data URL 會把 128px 的 PNG 嵌入你的 HTML，所以圖示不需要額外的請求。代價是 HTML
          檔案變長，而且瀏覽器無法單獨快取它，這對原型與內部工具來說沒問題，但對公開網站而言通常不如獨立檔案。若要把現有圖片轉成
          data URL，請使用{" "}
          <ToolLink id="image-base64" locale="zh-Hant">
            圖片轉 Base64 轉換器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="常見陷阱">
        <List>
          <Item>
            <strong>Emoji 在其他系統上看起來不一樣。</strong>Emoji 是以你作業系統的 emoji 字型繪製，所以下載的
            PNG 會呈現你看到的 Apple、Windows 或 Google 版 emoji 設計。之後每位造訪你網站的人看到的都是這張相同的圖片。
          </Item>
          <Item>
            <strong>字型必須已安裝。</strong>Canvas
            只能使用你裝置上的字型。如果清單中的某個字型不存在，瀏覽器會在沒有任何警告的情況下改用其他字型，所以下載前請先檢查預覽。
          </Item>
          <Item>
            <strong>最多兩個字元。</strong>欄位會保留你看到的兩個字元。由多個碼位組成的
            emoji，例如國旗、膚色變體或家庭 emoji，都算作一個，所以你可以組合兩個這類 emoji，或一個字母加一個
            emoji。輸入或貼上更多內容時，只會保留前兩個。
          </Item>
          <Item>
            <strong>16px 時對比度不足。</strong>細字型與相近的顏色在分頁中會糊成一團。粗體字母與對比強烈的顏色在小尺寸下最清楚。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          用{" "}
          <ToolLink id="color-palette-generator" locale="zh-Hant">
            調色盤產生器
          </ToolLink>{" "}
          挑選品牌色，或用{" "}
          <ToolLink id="color-converter" locale="zh-Hant">
            顏色轉換器
          </ToolLink>{" "}
          轉換色碼。如果你的標誌是 SVG，請先用{" "}
          <ToolLink id="svg-viewer" locale="zh-Hant">
            SVG 檢視器
          </ToolLink>{" "}
          檢查。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          圖示是在你瀏覽器中的 canvas 上繪製，下載檔也是在本機由該 canvas 產生。工具不發出任何網路請求，也不會上傳任何東西。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何用字母或 emoji 製作 favicon？",
      answer:
        "在「文字或表情符號」中輸入最多兩個字元，或挑選字母或 emoji 預設值，然後選擇顏色、字型、字型大小與圓角。國旗、膚色變體與其他由多個部分組成的 emoji 都算作一個字元。把需要的尺寸下載為 PNG 檔即可。",
    },
    {
      question: "我需要哪些 favicon 尺寸？",
      answer:
        "通常瀏覽器分頁需要 16x16 與 32x32，Apple touch icon 需要 180x180，web app manifest 則需要 192x192 與 512x512。工具可以把這些尺寸全部下載為 PNG 檔。",
    },
    {
      question: "可以直接複製 HTML link 標籤嗎？",
      answer:
        "可以。「HTML Link 標籤」欄位包含 128px 圖示的完整 data URL，所以你可以把標籤照原樣貼到頁面的 head 中。對公開網站來說，連結下載的 PNG 檔通常更好，因為瀏覽器可以快取它們。",
    },
    {
      question: "Favicon 產生器會產生 .ico 檔嗎？",
      answer:
        "不會。它只產生 PNG 檔。目前所有瀏覽器都接受透過 link rel=\"icon\" 標籤設定的 PNG favicon。",
    },
    {
      question: "我的 favicon 會被上傳到任何地方嗎？",
      answer: "不會。圖示是在你瀏覽器中的 canvas 上繪製，PNG 檔也是在你的裝置上產生。",
    },
  ],
};
