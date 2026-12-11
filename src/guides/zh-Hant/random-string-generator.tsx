import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "隨機字串產生器：權杖、Hex 與 API 金鑰",
  features: [
    "英數字、Hex、數字與自訂字元集",
    "自訂字元集可由小寫、大寫、數字與符號組合而成",
    "長度從 1 到 512 個字元，預設為 32",
    "批次產生，一次 1 到 100 個字串",
    "以 crypto.getRandomValues 均勻隨機取字元，沒有取模偏差",
  ],
  body: (
    <>
      <Section title="產生隨機字串">
        <P>
          選擇 <strong>字元類型</strong>，設定 <strong>長度（1-512）</strong> 與{" "}
          <strong>字串數量（1-100）</strong>，然後按 <strong>產生字串</strong>{" "}
          （要求不只一個時，按鈕同樣顯示 <strong>產生字串</strong>）。單一字串會顯示在一個附有複製按鈕的欄位中；多個字串則每行一個，複製按鈕會一次複製全部。
        </P>
        <P>
          長度從 32 開始。兩個欄位都只接受整數：長度為 0、欄位留空或數值超過 512 時，欄位下方會顯示{" "}
          <strong>長度必須是 1 到 512 之間的整數。</strong>，數量欄位也會以同樣方式顯示{" "}
          <strong>字串數量必須是 1 到 100 之間的整數。</strong>。只要有欄位無效，按下按鈕就不會產生任何內容，並會清除先前的輸出。
        </P>
      </Section>

      <Section title="字元集">
        <Table
          caption="字元類型、包含的字元與每個字元的熵"
          head={["字元類型", "字元", "字元池大小", "每個字元的位元數"]}
          rows={[
            ["英數字（預設）", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["數字", <C key="c">0-9</C>, "10", "3.32"],
            ["自訂，四項全部勾選", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>自訂</strong> 會在 <strong>包含字元</strong>{" "}
          下方顯示四個核取方塊：小寫、大寫和數字預設為勾選，符號則沒有。符號集是 26 個字元{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>。Hex 輸出為小寫，且不帶 <C>0x</C> 前綴。
        </P>
        <P>
          每個字元都是用{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          取得的，而且會讓某些字元出現機率較高的抽樣結果會被捨棄並重新抽取，因此字元集中每個字元的機率完全相同。這與{" "}
          <ToolLink id="password-generator" locale="zh-Hant">
            密碼產生器
          </ToolLink>{" "}
          使用的是同一個產生器。
        </P>
      </Section>

      <Section title="權杖應該多長？">
        <P>
          熵等於長度 × 每個字元的位元數。對於不能被猜中的權杖，128 位元是常見的目標，而{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          要求工作階段 ID 至少要有 64 位元。
        </P>
        <Table
          caption="常見長度與對應的熵"
          head={["設定", "熵", "典型用途"]}
          rows={[
            ["數字，6 個字元", "約 19.9 位元", "一次性驗證碼，僅限搭配速率限制使用"],
            ["Hex，32 個字元", "128 位元（16 位元組）", "請求 ID、CSRF 權杖"],
            ["英數字，22 個字元", "約 131 位元", "超過 128 位元的最短英數字字串"],
            ["英數字，32 個字元（預設）", "約 190.5 位元", "API 金鑰、工作階段權杖"],
            ["Hex，64 個字元", "256 位元（32 位元組）", "簽署密鑰、設定檔中的加密金鑰"],
          ]}
        />
        <P>
          兩個 Hex 字元構成一個位元組，所以當函式庫要求以 Hex 表示的 32 位元組密鑰時，請產生 64 個 Hex 字元。
        </P>
      </Section>

      <Section title="邊界情況">
        <List>
          <Item>
            <strong>開頭的零。</strong>數字與 Hex 字串可能以 <C>0</C>{" "}
            開頭。請以文字儲存；把 <C>000123</C> 存進整數欄位或試算表，它會變成 <C>123</C>。
          </Item>
          <Item>
            <strong>設定檔中的符號。</strong>在 shell、<C>.env</C> 檔案和 URL 中，<C>$</C>、
            <C>#</C> 和 <C>&amp;</C>{" "}
            可能會被解讀為變數、註解或分隔符號。使用英數字或 Hex 就能避免這個問題。
          </Item>
          <Item>
            <strong>空的自訂字元集。</strong>所有方塊都取消勾選時就沒有可抽取的字元，因此工具會顯示{" "}
            <strong>請至少選擇一個字元集來產生字串。</strong>，在你勾選任一方塊之前都不會產生任何內容。
          </Item>
          <Item>
            <strong>本質上並不保證唯一。</strong>隨機字串只是在實務上不重複，而且短字串重複的速度比你預期的更快。若要當作
            ID，請加上唯一性約束，或使用{" "}
            <ToolLink id="uuid-generator" locale="zh-Hant">
              UUID 產生器
            </ToolLink>{" "}
            或{" "}
            <ToolLink id="nanoid-generator" locale="zh-Hant">
              NanoID 產生器
            </ToolLink>
            。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中做同樣的事">
        <P>當腳本或部署流程需要密鑰時，請在使用它的地方產生，而不是從網頁複製：</P>
        <Pre label="Shell（OpenSSL）">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>兩者都會輸出 64 個 Hex 字元，相當於長度設為 64 的 Hex 類型。</P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          字串在你的瀏覽器中產生，不會傳送到伺服器，也不會被儲存。重新載入頁面就會捨棄它們，所以請先複製你需要的內容。若要為既有的值產生指紋而不是建立新值，請使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hant">
            雜湊／校驗和
          </ToolLink>
          工具。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何產生隨機的 API 金鑰？",
      answer:
        "選擇「英數字」，長度保持 32，然後按「產生字串」。這樣大約有 190 位元的熵。如果系統要求以 Hex 表示的 32 位元組金鑰，請選擇「Hex」並把長度設為 64。",
    },
    {
      question: "這些字串在密碼學上安全嗎？",
      answer:
        "是的。每個字元都是用 crypto.getRandomValues（瀏覽器提供的密碼學安全隨機來源）抽取，並以拒絕取樣確保字元集中每個字元出現的機率都相同。",
    },
    {
      question: "如何加入符號？",
      answer:
        "選擇「自訂」並勾選「符號」。符號集是 !@#$%^&*()_+-=[]{}|;:,.<>?，可以與小寫、大寫和數字組合使用。",
    },
    {
      question: "一次可以產生多少個字串？",
      answer: "最多 100 個，每個最長 512 個字元。它們會每行顯示一個，一個複製按鈕就能全部複製。",
    },
  ],
};
