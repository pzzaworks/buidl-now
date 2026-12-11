import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "QR 碼產生器：把文字與 URL 轉成 PNG",
  features: [
    "從任何文字、URL 或結構化內容產生 QR Code",
    "圖片尺寸從 128 到 1024 像素，預設為 256",
    "下載為剛好符合所選尺寸的 PNG 檔案",
    "標準的 4 模組靜區（ISO/IEC 18004）",
    "自動選擇最小的 QR 版本，錯誤修正等級為 M",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="建立 QR Code">
        <P>
          在 <strong>文字或 URL</strong> 中輸入或貼上內容，設定以像素為單位的{" "}
          <strong>QR 碼尺寸（128-1024）</strong>，再按 <strong>產生 QR 碼</strong>
          。條碼會以白底黑碼的圖片顯示在下方，按 <strong>下載 QR 碼</strong> 會把它儲存為{" "}
          <C>qrcode.png</C>。
        </P>
        <P>
          尺寸從 256 開始，接受 128 到 1024 之間的整數。其他任何值（包括 0 或空白欄位）都會在欄位下方顯示{" "}
          <strong>尺寸必須是 128 到 1024 之間的整數像素值。</strong>
          ，且不會產生任何內容。空白的輸入或只有空格的輸入會顯示{" "}
          <strong>請輸入文字或 URL</strong>。對任何 QR Code 來說都太大的輸入會顯示{" "}
          <strong>無法產生 QR 碼</strong>
          。除了這項檢查之外，文字會完全依照輸入的內容編碼，所以結尾的空格或換行也會成為資料的一部分。
        </P>
      </Section>

      <Section title="條碼裡放了甚麼">
        <P>
          本工具使用{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>{" "}
          函式庫，它遵循 QR Code 標準 ISO/IEC 18004。它會從 40 個 QR 版本中挑選能容納你資料的最小版本，從 21 × 21 個模組（版本 1）到 177 × 177 個模組（版本 40），並把文字拆成數字、英數字與位元組區段，讓條碼保持精簡。錯誤修正固定為等級 M，大約能還原 15% 損壞或被遮住的模組。
        </P>
        <Table
          caption="輸入範例及其所需的 QR 版本"
          head={["輸入", "版本", "模組"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          字元越少，模組就越少、越大，從遠處掃描或印得很小時也越容易掃描，所以能縮短的長 URL 請盡量縮短。
        </P>
      </Section>

      <Section title="一個 QR Code 能放多少資料">
        <Table
          caption="錯誤修正等級 M（版本 40）下的最大資料量"
          head={["內容", "上限"]}
          rows={[
            ["只有數字", "5,596 個數字"],
            ["大寫 A-Z、數字、空格與 $%*+-./:", "3,391 個字元"],
            ["其他任何文字（UTF-8 位元組）", "2,331 個位元組"],
          ]}
        />
        <P>
          英數字集合以外的任何字元（包括小寫字母）都會使用位元組模式，而非 ASCII 字元在 UTF-8 中每個都佔用超過一個位元組：
          <C>é</C> 佔 2 個位元組，所以最多只能放 1,165 個。接近這些上限的條碼非常密集，很難用手機掃描；任何要讓人掃描的條碼，內容請控制在幾百個字元以內。
        </P>
      </Section>

      <Section title="Wi-Fi、聯絡人等內容的格式">
        <P>
          QR Code 只儲存文字。當文字遵循已知的格式時，手機就會據此採取動作，而本工具會照你輸入的內容編碼，所以格式需要你自己撰寫。
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          頁面記載了大多數掃描 App 能理解的格式：
        </P>
        <Pre label="常見內容">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          在 <C>WIFI:</C> 內容中，值裡面的 <C>\</C>、<C>;</C>、<C>,</C>、<C>:</C> 與{" "}
          <C>&quot;</C>{" "}
          字元必須以反斜線跳脫，否則包含這些字元的網路名稱或密碼會被截斷。URL 中的查詢參數應該用{" "}
          <ToolLink id="url-encoder" locale="zh-Hant">
            URL 編碼／解碼器
          </ToolLink>{" "}
          進行百分比編碼，而國際化網域名稱可以用{" "}
          <ToolLink id="punycode" locale="zh-Hant">
            Punycode 編碼／解碼器
          </ToolLink>{" "}
          寫成 ASCII 形式。
        </P>
      </Section>

      <Section title="尺寸、邊界與列印">
        <List>
          <Item>
            <strong>像素尺寸。</strong>
            下載的 PNG 會剛好是你設定的尺寸。每個模組都分配到相同的整數像素，所以不會有模組模糊或比相鄰模組更寬，剩下的像素則會加寬白色邊框。例如，256 像素的{" "}
            <C>https://example.com</C>{" "}
            每個模組是 7 像素，上方與左側有 40 像素的邊框，下方與右側則是 41 像素。1024 像素下的 5,596 個數字，每個模組是 5 像素。
          </Item>
          <Item>
            <strong>資料對這個尺寸來說太密集。</strong>
            條碼的每個模組至少需要一個像素，再加上邊框。如果放不下，工具會顯示像{" "}
            <strong>
              此文字需要至少 185 像素的尺寸，才能讓每個模組佔滿一個像素。請增大尺寸或縮短文字。
            </strong>
            這樣的訊息（128 像素下的 5,596 個數字），而不是產生更大的檔案。
          </Item>
          <Item>
            <strong>靜區。</strong>依照 ISO/IEC 18004 的要求，工具會在每一側加上至少 4
            個模組寬的白色邊框。把條碼放在深色或雜亂的背景上時，請讓這圈邊框保持白色。
          </Item>
          <Item>
            <strong>對比。</strong>請讓條碼維持淺底深碼。反轉或低對比的顏色在某些掃描器上會失敗。
          </Item>
          <Item>
            <strong>靜態內容。</strong>
            資料就存在圖片本身。沒有轉址、掃描計數或到期時間，印出來的條碼之後也無法修改，所以列印前請先用手機測試。
          </Item>
        </List>
      </Section>

      <Section title="預設保護隱私">
        <P>
          QR Code 是在你的瀏覽器中繪製的，PNG 也是在那裡以 data URL 的形式建立。你的文字不會傳送到伺服器，也不會被儲存，所以你可以編碼 Wi-Fi 密碼，而不必讓它經過第三方服務。若要把圖片嵌入 HTML 或 CSS，
          <ToolLink id="image-base64" locale="zh-Hant">
            圖片轉 Base64
          </ToolLink>{" "}
          可以把下載的 PNG 轉成 data URI。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何為 URL 製作 QR Code？",
      answer:
        "把完整的 URL（包括 https://）貼到「文字或 URL」，選擇尺寸，再按「產生 QR 碼」。接著按「下載 QR 碼」把它儲存為 PNG。",
    },
    {
      question: "如何建立 Wi-Fi 的 QR Code？",
      answer:
        "輸入像 WIFI:T:WPA;S:YourNetwork;P:YourPassword;; 這樣的內容並產生條碼。名稱或密碼中的反斜線、分號、逗號、冒號或雙引號都要用反斜線跳脫。",
    },
    {
      question: "QR Code 會過期嗎？",
      answer:
        "不會。內容就儲存在圖片本身，沒有任何轉址或追蹤服務，所以只要內容有效，條碼就能使用。印出來之後也無法再編輯。",
    },
    {
      question: "一個 QR Code 能放多少文字？",
      answer:
        "以本工具使用的錯誤修正等級（M）來說，最多可放 5,596 個數字、3,391 個大寫英數字元，或 2,331 個位元組的其他文字。更長的輸入會顯示「無法產生 QR 碼」。",
    },
    {
      question: "我的資料會被傳送到任何地方嗎？",
      answer: "不會。QR Code 是在你的瀏覽器中產生的，文字不會被上傳或儲存。",
    },
  ],
};
