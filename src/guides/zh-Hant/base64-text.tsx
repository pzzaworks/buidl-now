import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Base64 文字編碼與解碼",
  features: [
    "將文字以 UTF-8 編碼為標準 Base64",
    "將 Base64 解碼回 UTF-8 文字，包含重音字母、中日韓文字與 emoji",
    "接受沒有填補字元、含空格或換行的 Base64",
    "針對無效 Base64 與二進位資料提供清楚的錯誤訊息",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="編碼或解碼 Base64">
        <P>
          在上方選擇 <strong>編碼</strong> 或 <strong>解碼</strong>，貼上輸入內容，再按下欄位下方同名的按鈕。結果會顯示在下方的方塊中，並附有複製按鈕。切換模式會清除結果；
          <strong>重設</strong> 則會清空兩個方塊。
        </P>
        <Table
          caption="Base64 範例"
          head={["模式", "輸入", "結果"]}
          rows={[
            ["編碼", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["解碼", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["解碼，無填補字元", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["解碼，含一個空格", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          解碼相當寬容：空格與換行會被忽略，缺少 <C>=</C>{" "}
          填補字元也能接受，所以從電子郵件或 PEM 檔案複製來、經過換行的 Base64 可以直接解碼。
        </P>
      </Section>

      <Section title="Base64 的運作方式">
        <P>
          Base64 定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>
          ，用 64 個安全字元來表示二進位資料：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C> 和{" "}
          <C>/</C>。它每次取 3 個位元組（24 位元）的輸入，寫成 4 個各 6 位元的字元。當輸入長度不是 3 的倍數時，最後一組會以一個或兩個 <C>=</C> 符號填補。
        </P>
        <P>
          因此輸出大約比輸入多出三分之一。<C>Hello, World!</C> 是 13 個位元組，會變成 20 個字元：四組完整的 3 位元組，再加上剩下的一個位元組寫成 2 個字元並補上 <C>==</C>。
        </P>
        <P>
          Base64 是一種編碼，不是加密。任何人都能解碼，所以它無法隱藏密碼、API 金鑰或個人資料。它的用途是讓位元組能透過為文字設計的管道傳遞：電子郵件附件（MIME）、data URL、JSON 欄位、HTTP Basic 驗證標頭以及 PEM 憑證。
        </P>
      </Section>

      <Section title="重音字母、其他文字系統與 emoji">
        <P>
          Base64 編碼的是位元組，所以文字必須先轉成位元組。本工具使用 UTF-8，與 JavaScript 的 TextEncoder、Python、Node.js 以及 <C>base64</C>{" "}
          指令相同，因此輸出結果與它們一致：
        </P>
        <Table
          caption="UTF-8 範例"
          head={["文字", "UTF-8 位元組數", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          解碼時會把位元組以 UTF-8 讀回，所以 <C>Y2Fmw6k=</C> 會解碼為 <C>café</C>，
          <C>8J+YgA==</C> 則解碼為 <C>😀</C>。用程式碼做同樣的轉換：
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="錯誤">
        <List>
          <Item>
            <strong>URL 安全的 Base64。</strong>base64url 變體（
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 第 5 節</Ext>
            ）用於 JWT 與許多 URL，以 <C>-</C> 和 <C>_</C> 取代 <C>+</C> 和 <C>/</C>。本工具只接受標準字母表，所以 <C>PDw_Pz8-Pg==</C> 會顯示「無效的 Base64」，而 <C>PDw/Pz8+Pg==</C> 則會解碼為{" "}
            <C>{"<<???>>"}</C>。請先替換這兩個字元，若是權杖則改用{" "}
            <ToolLink id="jwt-decoder" locale="zh-Hant">
              JWT 解碼器
            </ToolLink>
            。
          </Item>
          <Item>
            <strong>無效的字元或長度。</strong>字母表以外的字元（例如 <C>$</C>），或是長度會留下單獨一個多餘字元（例如 <C>A</C>），都會顯示同樣的「無效的 Base64」訊息。
          </Item>
          <Item>
            <strong>二進位資料。</strong>如果 Base64 裡的位元組不是 UTF-8 文字，例如 PNG 標頭（<C>iVBORw0KGgo=</C>）或 Latin-1 文字（<C>6Q==</C> 是單一位元組的 <C>é</C>），工具會告訴你這些位元組不是有效的 UTF-8 文字，而不是顯示亂碼。圖片請使用{" "}
            <ToolLink id="image-base64" locale="zh-Hant">
              圖片轉 Base64 工具
            </ToolLink>
            。
          </Item>
        </List>
      </Section>

      <Section title="預設保護隱私">
        <P>
          編碼與解碼都在你的瀏覽器中執行。本工具不會透過網路傳送任何資料，也不會儲存任何內容。Base64 經常用來包裝憑證，例如 Basic 驗證標頭，所以值得知道：只要你信任目前使用的裝置，在這裡解碼並不會讓它們外洩。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="zh-Hant">
              文字轉十六進位
            </ToolLink>{" "}
            與{" "}
            <ToolLink id="binary-text" locale="zh-Hant">
              文字轉二進位
            </ToolLink>{" "}
            會以其他表示法呈現相同的位元組。
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hant">
              URL 編碼器
            </ToolLink>
            ，用來對查詢參數值做百分比編碼。
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="zh-Hant">
              JWT 解碼器
            </ToolLink>
            ，用於由 base64url 片段組成的權杖。
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="zh-Hant">
              雜湊產生器
            </ToolLink>
            ，適合需要指紋而不是可逆編碼的情況。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解碼 Base64 字串？",
      answer:
        "選擇「解碼」，貼上 Base64 後按「解碼」。例如 SGVsbG8sIFdvcmxkIQ== 會解碼為 Hello, World!。空格、換行與缺少的填補字元都能接受。",
    },
    {
      question: "Base64 是加密嗎？",
      answer:
        "不是。Base64 是沒有金鑰的可逆編碼，任何人都能解碼，所以絕不能用來保護機密。",
    },
    {
      question: "為甚麼 Base64 結尾會有 = 或 ==？",
      answer:
        "Base64 把 3 個位元組編碼成 4 個字元。當輸入長度不是 3 的倍數時，最後一組會以一個或兩個 = 符號填補。",
    },
    {
      question: "它能處理重音字母和 emoji 嗎？",
      answer:
        "可以。文字會以 UTF-8 編碼，所以 é 會變成 w6k=，😀 會變成 8J+YgA==，與 Node.js、Python 以及 base64 指令相同。解碼時會把位元組以 UTF-8 讀回；如果不是有效的 UTF-8，工具會明確告知，而不是顯示亂碼。",
    },
    {
      question: "這個工具支援 URL 安全的 Base64 嗎？",
      answer:
        "不支援。它接受使用 + 和 / 的標準字母表。解碼 base64url 輸入前，請先把 - 換成 +、把 _ 換成 /。",
    },
  ],
};
