import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "密碼產生器：線上產生高強度隨機密碼",
  features: [
    "長度可設定為 4 到 128 個字元，預設為 16",
    "小寫、大寫、數字與符號，每一種都可以開關",
    "以 crypto.getRandomValues 產生均勻分布的隨機字元，沒有取模偏差",
    "一鍵複製密碼",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="產生高強度密碼">
        <P>
          設定 <strong>密碼長度（4-128）</strong>，選擇 <strong>字元類型</strong>，然後按下{" "}
          <strong>產生密碼</strong>。結果會顯示在 <strong>產生的密碼</strong>{" "}
          下方，並附有複製按鈕。每按一次就會產生新的密碼。
        </P>
        <P>
          長度預設為 16。任何小於 4 的值（包括 0）都會被提高到 4，任何大於 128 的值都會被降到
          128，而欄位留白時則會回到 16。如果取消勾選全部四種字元類型，就沒有字元可供抽取，因此不會顯示任何密碼。
        </P>
        <Table
          caption="字元類型與其數量"
          head={["選項", "字元", "數量"]}
          rows={[
            ["小寫（a-z）", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["大寫（A-Z）", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["數字（0-9）", <C key="c">0123456789</C>, "10"],
            ["符號（!@#$%^&*...）", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["全部四種（預設）", "", "88"],
          ]}
        />
      </Section>

      <Section title="字元是如何挑選的">
        <P>
          選取的類型會合併成一個字元池，每個位置都以{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          從中獨立抽取，這是瀏覽器提供的密碼學安全隨機來源。對隨機的 32 位元數字直接做{" "}
          <C>value % 88</C>{" "}
          會讓某些字元出現的機率稍微高一點，所以落在最上方不完整區間的抽取結果會被捨棄並重新抽取（拒絕取樣）。字元池中的每個字元被選中的機率都完全相同。
        </P>
        <P>
          由於每個位置都是獨立的，工具不會強制每種類型至少出現一個字元。從全部 88 個字元中取 16
          個時，大約每 7 個密碼就有 1 個（14.5%）不含數字。如果網站堅持要有數字或符號，而結果中沒有，請再產生一個。
        </P>
      </Section>

      <Section title="密碼應該多長？">
        <P>
          隨機密碼的強度就是它以位元計算的熵：長度 × log₂(字元池大小)。從 88 個字元的字元池中取出的每個字元約增加
          6.46 位元，單一數字則只有 3.32 位元，而每多一個位元，暴力破解所需的猜測次數就會加倍。
        </P>
        <Table
          caption="依長度與字元池計算的熵（位元）"
          head={["長度", "小寫（26）", "小寫 + 數字（36）", "字母 + 數字（62）", "全部四種（88）"]}
          rows={entropyRows}
        />
        <P>
          長度比多樣性更重要：16 個小寫字母（75 位元）勝過從全部四種類型中取 8 個字元（52
          位元）。預設從全部四種類型中取 16 個字元，約有 103
          位元。如果網站不接受符號，多加兩個字元就能彌補：18 個字母與數字約有 107
          位元。這些數字只適用於隨機產生的密碼；你自己想出來的密碼，熵會遠低於其長度所暗示的程度。
        </P>
        <P>
          NIST 的{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext>{" "}
          也指向相同的方向。它要求服務在密碼是唯一驗證因素時至少要求 15 個字元（有第二因素時為 8
          個），至少接受 64 個字元，取消像「一個大寫字母和一個符號」這類組成規則，停止強制定期更換密碼，並允許使用密碼管理器與貼上。
        </P>
      </Section>

      <Section title="會造成麻煩的符號">
        <P>
          符號集中不含引號、反斜線、反引號、斜線或空格，避免了最嚴重的跳脫問題。不過當密碼被用在登入表單以外的地方時，其中有幾個字元仍需要留意：
        </P>
        <List>
          <Item>
            <C>$</C> 在雙引號包住的 shell 字串中會被展開，所以在命令列上請用單引號包住這個值。
          </Item>
          <Item>
            當值沒有加上引號時，<C>#</C> 在 shell 腳本與許多 <C>.env</C> 解析器中會開始一段註解。
          </Item>
          <Item>
            <C>@</C>、<C>:</C>、<C>?</C>、<C>#</C> 與 <C>&amp;</C> 在 URL 中有特殊意義，所以放在像{" "}
            <C>postgres://user:pass@host</C> 這樣的連線字串中的密碼必須經過百分比編碼。
            <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink> 可以幫你完成。
          </Item>
        </List>
        <P>
          對於只存在於設定檔中的機器密鑰，通常更簡單的做法是取消勾選符號並增加長度，或是使用{" "}
          <ToolLink id="random-string-generator" locale="zh-Hant">隨機字串產生器</ToolLink>{" "}
          的 Hex 或 Alphanumeric 字元集。
        </P>
      </Section>

      <Section title="線上密碼產生器安全嗎？">
        <P>
          這取決於隨機性從哪裡來，以及結果會到哪裡去。這裡的隨機性來自 <C>crypto.getRandomValues</C>
          ，而不是並非為機密用途設計的 <C>Math.random</C>
          。密碼是在你的瀏覽器中產生的；工具不會把它傳送到伺服器或儲存它，所以如果你沒有複製就關閉頁面，它就消失了。請直接把它貼到密碼管理器中，而不是貼到筆記、聊天或截圖裡。
        </P>
        <List>
          <Item>每個帳戶都使用不同的密碼，這樣一次外洩就只會影響一個帳戶。</Item>
          <Item>只要服務有提供，就開啟雙重驗證。</Item>
          <Item>在有理由時才更換密碼，例如有通報的資料外洩事件，而不是依照固定排程更換。</Item>
        </List>
        <P>
          密碼不是錢包備份。若要為加密貨幣錢包建立復原片語，請使用{" "}
          <ToolLink id="mnemonic-generator" locale="zh-Hant">助記詞產生器／驗證器</ToolLink>
          ；若要為文字產生指紋而不是保護帳戶，請使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hant">雜湊／校驗和</ToolLink> 工具。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "我的密碼應該多長？",
      answer:
        "當密碼是保護帳戶的唯一措施時，至少要 15 個字元，這是 NIST SP 800-63B-4 要求服務設定的最低長度。這裡的預設值是從全部四種類型中取 16 個字元，約有 103 位元的熵。使用密碼管理器時，設定 20 個或更多字元也不會增加任何負擔。",
    },
    {
      question: "每個產生的密碼都會包含數字和符號嗎？",
      answer:
        "不一定。每個字元都是從你選擇的字元池中獨立抽取的，所以 16 個字元的密碼中大約每 7 個就有 1 個不含數字。如果網站要求一定要有，請重新產生。",
    },
    {
      question: "這個密碼產生器安全嗎？",
      answer:
        "隨機性來自瀏覽器的密碼學產生器 crypto.getRandomValues，並使用拒絕取樣讓每個字元出現的機率都相同。密碼是在你的瀏覽器中產生的，不會被傳送到任何地方，也不會被儲存。",
    },
    {
      question: "我應該加入符號嗎？",
      answer:
        "符號會增加每個字元的熵，但增加長度的效果更大。如果網站或設定檔在處理符號時會出問題，請取消勾選符號並多加兩個字元：18 個字母與數字約有 107 位元，比含符號的 16 個字元還多。",
    },
    {
      question: "我產生的密碼會被儲存嗎？",
      answer:
        "不會。工具只會把密碼保留在頁面上，不會傳送或儲存它。重新載入或關閉頁面就會遺失，所以請先把它複製到你的密碼管理器中。",
    },
  ],
};
