import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Nano ID 產生器：簡短、URL 安全的唯一 ID",
  features: [
    "以 64 個字元的 URL 安全字母表產生 Nano ID",
    "長度 1 到 128 個字元，預設 21",
    "批次產生，一次 1 到 100 個 ID",
    "針對所選長度即時顯示碰撞估算",
    "透過 crypto.getRandomValues 取得密碼學安全的隨機性",
    "每行一個 ID，一鍵複製全部",
  ],
  body: (
    <>
      <Section title="產生 Nano ID">
        <P>
          設定<strong>長度（1-128）</strong>與<strong>ID 數量（1-100）</strong>，然後按下
          <strong>產生 Nanoid</strong>（要求超過一個 ID 時，按鈕上的文字同樣是<strong>產生 Nanoid</strong>
          ）。只產生一個 ID 時會顯示在單一欄位中；產生多個時則每行一個，複製按鈕會複製整份清單。
        </P>
        <P>
          兩個欄位都只接受整數。長度為 0、空白欄位、小數或大於 128 的值，都會在欄位下方顯示
          <strong>長度必須是 1 到 128 之間的整數。</strong>，數量欄位也會以同樣方式顯示
          <strong>ID 數量必須是 1 到 100 之間的整數。</strong>。欄位無效時，按下按鈕不會產生任何東西，並會清除先前的輸出。
        </P>
      </Section>

      <Section title="字母表與隨機性">
        <P>
          每個字元都來自 <Ext href="https://github.com/ai/nanoid">nanoid</Ext> 函式庫預設使用的同一組 64
          個符號字母表：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>_</C> 與 <C>-</C>。這就是{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext> 中的 base64url
          字元集，而且全部屬於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>{" "}
          的非保留字元，所以 ID 可以直接放進 URL 路徑或查詢字串，不需要百分比編碼。
        </P>
        <P>
          工具使用自己的精簡實作，而不是載入這個套件。它以{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          填滿一個位元組陣列，並保留每個位元組的低 6 位元。由於 256 剛好是 64
          的倍數，每個字元出現的機率都相同，沒有取模偏差。每個字元剛好帶有 6 個位元，所以 21 個字元的 ID 有 126
          個隨機位元。
        </P>
      </Section>

      <Section title="ID 應該多長？">
        <P>
          關鍵在於你會產生多少個 ID 之後才會有兩個撞在一起。工具會在<strong>長度</strong>
          欄位下方，根據字母表大小與長度，顯示你輸入之長度的答案。預設的 21 個字元會顯示：
        </P>
        <Pre label="長度 21 的碰撞估算">{`
產生約 1.3 × 10¹⁸ 個 ID 時，發生碰撞的機率為 1%。以每秒 100 萬個 ID 的速度，需要 4.14萬 年。
`}</Pre>
        <P>
          它使用與{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID 碰撞計算器</Ext>{" "}
          相同的生日界限公式：至少發生一次碰撞的機率達到 1% 所需的 ID 數量，等於 2 × 2<sup>bits</sup> × ln(1 /
          0.99) 的平方根。估算值會隨你變更長度而更新：
        </P>
        <Table
          caption="Nano ID 長度、隨機位元數與工具的碰撞估算"
          head={["長度", "隨機位元數", "發生一次碰撞的機率達 1% 所需的 ID 數", "以每秒 100 萬個 ID 計算所需時間"]}
          rows={[
            ["8", "48", "238萬", "2 秒"],
            ["10", "60", "1.52億", "3 分鐘"],
            ["12", "72", "97.4億", "3 小時"],
            ["16", "96", "39.9兆", "1.26 年"],
            ["21（預設）", "126", "1.3 × 10¹⁸", "4.14萬 年"],
            ["32", "192", "1.1 × 10²⁸", "356兆 年"],
          ]}
        />
        <P>
          短 ID 很快就會碰撞：8 個字元看起來很隨機，但產生幾百萬個 ID 後碰撞機率就達到
          1%，所以當作資料庫鍵的短 ID 需要唯一性限制，並在衝突時重試。上面連結的計算器也能設定其他字母表與產生速率。
        </P>
      </Section>

      <Section title="需要注意的地方">
        <List>
          <Item>
            <strong>
              ID 可能以 <C>-</C> 或 <C>_</C> 開頭。
            </strong>
            像 <C>-abc…</C> 這樣的 ID 傳給命令列工具時可能被當作選項，所以請加上引號，或把它放在 <C>--</C> 之後。
          </Item>
          <Item>
            <strong>區分大小寫。</strong><C>aBc</C> 與 <C>abc</C>{" "}
            是不同的 ID。不區分大小寫的欄位定序或檔案系統會把它們視為相同，悄悄減少可能的值的數量。
          </Item>
          <Item>
            <strong>選取單字。</strong>許多編輯器與終端機在連按兩下選取時會停在 <C>-</C>
            ，所以你可能只複製到半個 ID。請使用複製按鈕。
          </Item>
          <Item>
            <strong>無法排序。</strong>Nano ID 是隨機的，所以無法看出建立順序，而且和 UUID v4 一樣，會讓插入分散在
            B-tree 索引各處。
          </Item>
        </List>
      </Section>

      <Section title="Nano ID 與 UUID 比較">
        <P>
          UUID v4 含連字號共 36 個字元，帶有 122 個隨機位元。預設的 Nano ID 是 21 個字元，帶有 126
          個隨機位元，因為每個字元能容納 6 個位元，而十六進位數字只有 4 個。當資料庫欄位、API 或函式庫要求 UUID
          格式時，請選 UUID；當值會出現在 URL、檔名或任何人會閱讀的地方時，請選 Nano ID。
          <ToolLink id="uuid-generator" locale="zh-Hant">
            UUID 產生器
          </ToolLink>{" "}
          可以產生 v4 UUID，
          <ToolLink id="random-string-generator" locale="zh-Hant">
            隨機字串產生器
          </ToolLink>{" "}
          則支援其他字母表，例如十六進位或純數字。
        </P>
        <Pre label="JavaScript (nanoid 套件)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="預設保護隱私">
        <P>
          ID 在你的瀏覽器中產生。工具不會把它們傳送到任何地方，也不會儲存它們，重新載入頁面後就會消失，所以請先複製你需要的內容。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 Nano ID？",
      answer:
        "由 URL 安全字元組成的簡短隨機 ID：A-Z、a-z、0-9、底線與連字號。預設長度是 21 個字元，帶有 126 個隨機位元。",
    },
    {
      question: "Nano ID 比 UUID 短嗎？",
      answer:
        "是的。預設的 Nano ID 是 21 個字元，含連字號的 UUID 則是 36 個字元，而且 Nano ID 的隨機性還稍微多一點：126 位元，UUID v4 則是 122 位元。",
    },
    {
      question: "Nano ID 碰撞的可能性有多高？",
      answer:
        "在預設的 21 個字元下，大約需要 1.3 × 10¹⁸ 個 ID，發生一次碰撞的機率才會達到 1%，以每秒 100 萬個 ID 計算需要 4.14 萬年。較短的 ID 會快得多：8 個字元時，大約 238 萬個 ID 就會達到同樣 1% 的機率。工具會在「長度」欄位下方，針對你輸入的任何長度顯示這個估算。",
    },
    {
      question: "Nano ID 可以用在 URL 中嗎？",
      answer: "可以。每個字元都屬於 RFC 3986 的非保留字元，所以 ID 放在路徑或查詢字串中都不需要百分比編碼。",
    },
    {
      question: "可以一次產生多個 Nano ID 嗎？",
      answer:
        "可以。把「ID 數量」設為 1 到 100 之間的任意值，再按下「產生 Nanoid」。ID 會每行一個列出，一個複製按鈕就能全部複製。",
    },
  ],
};
