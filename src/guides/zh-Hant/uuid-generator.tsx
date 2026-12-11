import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID 產生器：線上產生隨機 v4 UUID",
  features: [
    "產生隨機的第 4 版 UUID",
    "批次產生，一次 1 到 100 個 UUID",
    "透過 crypto.randomUUID() 取得密碼學安全的隨機性",
    "每行一個 UUID，一鍵複製全部",
  ],
  body: (
    <>
      <Section title="產生 UUID">
        <P>
          輸入你需要的 UUID 數量（1 到 100），然後按下 <strong>產生 UUID</strong>。一個 UUID
          會顯示在單一欄位中；多個則每行一個，可以直接貼到程式碼、測試資料、seed 檔案或資料庫資料列中。複製按鈕會複製整份清單。超過
          100 的數字會被限制為 100，而 0 或空白欄位會產生一個 UUID。
        </P>
        <P>
          每個值都是來自瀏覽器{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          的隨機第 4 版 UUID，它取自密碼學安全的亂數產生器。UUID 是在你的瀏覽器中建立的，本工具不會傳送或儲存它們。
        </P>
      </Section>

      <Section title="v4 UUID 的樣子">
        <P>
          UUID 是 128 位元，寫成分為五組（8-4-4-4-12）的 32 個十六進位數字，加上連字號共 36 個字元。在第 4 版 UUID
          中，只有兩個位置是固定的：
        </P>
        <Pre label="結構">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="v4 UUID 的組成部分"
          head={["部分", "範例中的值", "意義"]}
          rows={[
            ["第 3 組的第一個數字", <C key="v">4</C>, "第 4 版：隨機"],
            ["第 4 組的第一個數字", <C key="y">a</C>, "variant 位元為 10，所以這個數字一定是 8、9、a 或 b"],
            ["其餘 30 個數字以及 y 的低 2 位元", "隨機十六進位", "122 個隨機位元"],
          ]}
        />
        <P>
          128 位元減去 4 個版本位元，再減去 2 個 variant 位元，剩下 122 個隨機位元。這兩個欄位都定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>，它在 2024 年取代了 RFC 4122。
        </P>
      </Section>

      <Section title="兩個 UUID 會重複嗎？">
        <P>
          理論上會，實際上不會。有 2<sup>122</sup> 個可能的值（約 5.32 × 10<sup>36</sup>
          ），根據生日界限，你大約需要產生該數量平方根那麼多的 UUID，才可能出現重複：
        </P>
        <Pre label="生日界限">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          也就是大約 271 京個 v4 UUID 才有 50% 的機率出現一次碰撞，相當於每秒產生十億個 UUID、持續約 86 年。即使產生
          103 兆個 UUID，發生任何碰撞的機率也只有大約十億分之一。
        </P>
        <P>
          這些數字的前提是使用良好的隨機來源。像 <C>Math.random()</C>{" "}
          這樣較弱的產生器可能很快就會重複，這也是本工具使用 <C>crypto.randomUUID()</C> 的原因。
        </P>
      </Section>

      <Section title="作為資料庫鍵值的 UUID v4、v7 與 v1">
        <Table
          caption="UUID 各版本比較"
          head={["版本", "組成", "是否依時間排序", "需要注意"]}
          rows={[
            ["v4", "122 個隨機位元", "否", "隨機插入會分散在整個 B-tree 索引中"],
            ["v7", "48 位元的 Unix 毫秒時間，接著是隨機位元", "是", "會透露 ID 的建立時間"],
            ["v1", "60 位元時間戳記、clock sequence 與節點 ID", "以文字形式排序時不會", "節點 ID 通常是 MAC 位址"],
          ]}
        />
        <P>
          對於不能透露任何資訊的 ID，v4 是安全的預設選擇。不過，在 B-tree 索引（PostgreSQL、MySQL
          InnoDB）中作為主鍵時，每個新的隨機值都會落在隨機的頁面上，在大型資料表中會造成頁面分裂和快取未命中。第 7
          版以時間戳記開頭，所以新的 ID 會彼此相鄰地落在索引的尾端，同時在多台機器之間仍保持唯一。RFC 9562
          建議新系統使用 v7，而不是 v1 和 v6。PostgreSQL 18 內建 <C>uuidv7()</C> 函式，Python 3.14 也新增了{" "}
          <C>uuid.uuid7()</C>。本工具只產生 v4。
        </P>
      </Section>

      <Section title="UUID、GUID 與 Nano ID">
        <P>
          GUID（globally unique identifier，全域唯一識別碼）是 Microsoft 對同一種 128 位元值的稱呼，RFC 9562
          也提到 UUID 又稱為 GUID。Microsoft 的工具常以大寫或加上大括號的形式印出 GUID，而 Windows 的{" "}
          <C>GUID</C> 結構會以 little-endian 位元組順序儲存前三組，但文字形式識別的是同一個值。
        </P>
        <P>
          當 36 個字元對 URL 或短碼來說太長時，請使用{" "}
          <ToolLink id="nanoid-generator" locale="zh-Hant">
            NanoID 產生器
          </ToolLink>{" "}
          產生較短、URL 安全的 ID：預設的 Nano ID 有 21 個字元，取自 64 個符號的字母表，相當於 126
          個隨機位元。如果要為內容建立指紋而不是為它命名，請使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hant">
            雜湊／校驗和
          </ToolLink>{" "}
          工具。
        </P>
      </Section>

      <Section title="在程式碼中產生 UUID">
        <Pre label="JavaScript / TypeScript（瀏覽器、Node.js 19+）">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          在瀏覽器中，<C>crypto.randomUUID()</C> 需要安全環境（HTTPS 或 localhost）。較舊的 Node.js
          版本是從 <C>node:crypto</C> 匯出它。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何線上產生 UUID？",
      answer: "將數量保持為 1，按下「產生 UUID」，然後複製產生的值。這個 UUID 是在你的瀏覽器中建立的隨機第 4 版值。",
    },
    {
      question: "UUID v4 的值是唯一的嗎？",
      answer:
        "不保證，但發生碰撞的可能性極低。v4 UUID 有 122 個隨機位元，只要隨機來源是密碼學安全的，你大約需要 271 京個 UUID 才有 50% 的機率出現一次重複。",
    },
    {
      question: "UUID v4 和 v7 有甚麼不同？",
      answer:
        "除了版本和 variant 位元之外，v4 完全是隨機的。v7 以 48 位元的 Unix 毫秒時間戳記開頭，所以 v7 ID 會依建立時間排序，作為資料庫鍵值時索引效果更好，但會透露它們的建立時間。",
    },
    {
      question: "UUID 和 GUID 一樣嗎？",
      answer:
        "一樣。GUID 是 Microsoft 對同一種 128 位元識別碼的稱呼。Microsoft 的工具可能會以大寫或加上大括號的形式顯示它，但值是相同的。",
    },
    {
      question: "可以批次產生 UUID 嗎？",
      answer:
        "可以。把數量設為 1 到 100 之間的任何數字，然後按下「產生 UUID」。它們會每行一個顯示，而複製按鈕會複製整份清單。",
    },
    {
      question: "v4 UUID 可以安全地用作秘密權杖嗎？",
      answer:
        "不能作為你唯一的保護。crypto.randomUUID() 產生的值很難猜測，但 RFC 9562 警告不要假設 UUID 難以猜測，也不要把它們當作安全憑證使用。對於 session 權杖或 API 金鑰，請使用專門的隨機權杖產生器，並把權杖當作秘密看待。",
    },
  ],
};
