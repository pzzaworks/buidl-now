import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "正規表達式產生器：附說明的常用正規表達式",
  features: [
    "15 個現成的 pattern，從 email、URL 到 IPv4、日期與 hex 色碼",
    "根據簡短描述查找 pattern",
    "由左到右說明 pattern 的每個部分",
    "以 ^ 和 $ 錨定的 pattern，用於驗證完整的值",
    "內建測試器，每行檢查一個值",
    "一鍵複製 pattern",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="取得常見 pattern 的 regex">
        <P>
          取得 pattern 的方式有兩種。點擊 <strong>或選擇常見的模式</strong>{" "}
          下方的其中一個按鈕，或在 <strong>描述你想要比對的內容</strong> 中輸入簡短的描述，例如{" "}
          <C>email address</C>，然後按下 <strong>產生正規表達式</strong>。pattern 會出現在{" "}
          <strong>產生的正規表達式模式</strong> 中並附有複製按鈕，後面接著 <strong>模式說明</strong>{" "}
          和一個測試器。
        </P>
        <P>
          每個 pattern 都是檢查一個完整的值，例如一個表單欄位。要測試它，請在 <strong>測試字串</strong>{" "}
          中輸入範例值，每行一個，然後按下 <strong>測試模式</strong>。工具會以 global 和 multiline
          旗標執行 pattern，所以每一行都會個別檢查，並在 <strong>相符項</strong>{" "}
          下方列出每一個相符的行並加上編號。「電子郵件」pattern 套用在這四行上：
        </P>
        <Pre label="測試字串">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>會得到：</P>
        <Pre label="相符項（2）">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> 的網域中沒有句點，而最後一行在位址周圍還有其他文字，所以兩者本身都不是有效的
          email。產生的欄位是唯讀的。要修改 pattern 或嘗試其他旗標，請把它複製到{" "}
          <ToolLink id="regex-tester" locale="zh-Hant">
            正規表達式測試器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="描述是如何比對的">
        <P>
          描述並不是由語言模型解讀的。工具會把它轉成小寫、切分成單字，然後依照固定的順序尋找關鍵字；第一個命中的就勝出。關鍵字只有在作為完整單字時才算數，可以帶有複數字尾，所以{" "}
          <C>emails</C> 和 <C>phone numbers</C> 都可以，<C>zip code</C> 會得到郵遞區號 pattern，而{" "}
          <C>ip address</C> 會得到 IPv4。沒有已知關鍵字的描述，例如 <C>birthday</C> 或{" "}
          <C>tooltip text</C>，會顯示{" "}
          <strong>無法從描述產生模式。請試試選擇下方常見的模式。</strong>
        </P>
        <Table
          caption="描述關鍵字，依此順序檢查"
          head={["關鍵字", "Pattern"]}
          rows={[
            ["email, e-mail", "電子郵件"],
            ["phone, telephone", "電話（美國）"],
            ["url, link, website", "URL"],
            ["ipv6，或 ip 搭配 v6", "IPv6 位址"],
            ["ipv4, ip", "IPv4 位址"],
            ["date 搭配 iso 或 yyyy", "日期（YYYY-MM-DD）"],
            ["date", "日期（MM/DD/YYYY）"],
            ["time", "時間（24 小時制）"],
            ["hex, color", "Hex 色碼"],
            ["credit, card", "信用卡"],
            ["zip, zipcode, postal", "郵遞區號（美國）"],
            ["username, user name", "使用者名稱"],
            ["password", "密碼（強）"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML 標籤"],
          ]}
        />
      </Section>

      <Section title="這些 pattern 會比對甚麼">
        <P>
          這些 pattern 使用 JavaScript 正規表達式語法，定義於{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript 規格
          </Ext>
          ，說明則見{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN 指南
          </Ext>
          。它們檢查的是值的格式，而不是它是否存在。以下結果來自測試器，每行一個值：
        </P>
        <Table
          caption="常見 pattern、範例行與相符的行"
          head={["Pattern", "測試行", "相符項", "附註"]}
          rows={[
            ["電話（美國）", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "群組之間可用空格或連字號；不接受句點，也不接受開頭的 1"],
            ["IPv4 位址", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "每個位元組區段限制在 0-255"],
            ["IPv6 位址", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "只有第一個", "只支援完整的 8 組形式；不會比對 :: 簡寫"],
            ["日期（YYYY-MM-DD）", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "檢查月份與日期的範圍，而不是實際的日曆"],
            ["Hex 色碼", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 或 6 位數；不支援 4 或 8 位數的 alpha 形式"],
            ["使用者名稱", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 到 16 個字元，以字母開頭"],
            ["密碼（強）", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "需要一個小寫字母、一個大寫字母、一個數字，以及 @$!%*?& 其中一個"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "主機名稱中需要有句點；允許連接埠、路徑、查詢字串與片段"],
            ["郵遞區號（美國）", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 位數，可選擇加上 -1234 後綴"],
          ]}
        />
        <P>
          表格中的 <C>/</C> 用來分隔測試文字的各行。信用卡 pattern 接受任何以四位一組、用空格或連字號分隔的 16
          位數字，不會執行 Luhn 校驗。時間（24 小時制）接受 <C>HH:MM</C>，秒數可選；Slug
          則接受以單一連字號連接的小寫字母和數字。
        </P>
      </Section>

      <Section title="為了驗證而錨定">
        <P>
          每個 pattern 都以 <C>^</C> 開頭、以 <C>$</C>{" "}
          結尾，所以只有在整個值都符合時才會接受。這正是表單驗證所需要的：IPv4 pattern 接受{" "}
          <C>10.0.0.1</C>，但不接受 <C>host 10.0.0.1 is up</C>，後者會得到{" "}
          <strong>找不到相符項</strong>。錨點也讓「密碼（強）」中的先行斷言只檢查正在測試的那一個值，所以即使下一行接著更強的密碼，
          <C>password</C> 仍然會被拒絕。
        </P>
        <P>
          要在較長的文字（例如日誌檔）中搜尋值，請移除開頭的 <C>^</C> 和結尾的 <C>$</C>，然後在{" "}
          <ToolLink id="regex-tester" locale="zh-Hant">
            正規表達式測試器
          </ToolLink>{" "}
          中以 global 旗標執行。
        </P>
      </Section>

      <Section title="解讀說明">
        <P>
          說明會由左到右走訪 pattern，每個語法結構一行。字面字元（包括 <C>\.</C>{" "}
          這類跳脫字元）會連同它們比對的文字一起顯示，而群組內的各行會縮排在群組下方。以 email pattern 為例，它會顯示：
        </P>
        <Pre label="模式說明">{`
^ - 字串/行的開頭
[...] - 字元類別：符合 a-zA-Z0-9._%+- 中的任意一個
+ - 前一個元素的一個或多個
@ - 按字面比對「@」
[...] - 字元類別：符合 a-zA-Z0-9.- 中的任意一個
+ - 前一個元素的一個或多個
\\. - 按字面比對「.」
[...] - 字元類別：符合 a-zA-Z 中的任意一個
{n,} - 2 次或更多出現
$ - 字串/行的結尾
`}</Pre>
        <P>
          <C>+</C> 或 <C>{"{n}"}</C> 這類量詞會套用到它正上方的那一行。非捕獲群組 <C>(?:...)</C>{" "}
          會被標示出來，例如在郵遞區號 pattern 中，<C>(?:-\d{"{4}"})?</C>{" "}
          會列為一個非捕獲群組，其中包含一個字面連字號和剛好 4 個數字，後面接著「? - 前一個元素的零個或一個（可選）」。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          pattern 查找與測試都在你的瀏覽器中以內建的 <C>RegExp</C>{" "}
          引擎執行。測試字串不會傳送到任何地方，也不會被儲存，所以你可以在自己的裝置上用真實的日誌行或地址進行測試。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          在{" "}
          <ToolLink id="regex-tester" locale="zh-Hant">
            正規表達式測試器
          </ToolLink>{" "}
          中測試任何帶有旗標和捕獲群組的 pattern。用{" "}
          <ToolLink id="slug-generator" locale="zh-Hant">
            Slug 產生器
          </ToolLink>{" "}
          製作 URL slug，用{" "}
          <ToolLink id="password-generator" locale="zh-Hant">
            密碼產生器
          </ToolLink>{" "}
          建立強密碼，並在{" "}
          <ToolLink id="ip-calculator" locale="zh-Hant">
            IP 位址計算器
          </ToolLink>{" "}
          中處理 IPv4 pattern 找到的位址。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何產生 email 位址的 regex？",
      answer:
        "點擊「電子郵件」按鈕，或輸入 email address 並按下「產生正規表達式」。工具會顯示 pattern、說明以及一個測試器，讓你在複製之前先用自己的文字檢查它。",
    },
    {
      question: "為甚麼測試器在一個句子中找不到任何東西？",
      answer:
        "這些 pattern 以 ^ 和 $ 錨定，所以測試文字的每一行都必須剛好是一個值，例如一個表單欄位。要在較長的文字中找出值，請移除 ^ 和 $，並以 global 旗標使用正規表達式測試器。",
    },
    {
      question: "我可以用一般英文描述任何 pattern 嗎？",
      answer:
        "不行。描述會和一份固定的關鍵字清單比對，例如 email、phone、url、date、time、hex、zip 和 slug。每個關鍵字都必須作為完整單字出現，所以 zip code 會找到郵遞區號 pattern，而不是 IPv4。沒有已知關鍵字的描述會顯示錯誤，你可以改為選擇一個常見的 pattern。",
    },
    {
      question: "產生的 pattern 是完整的驗證器嗎？",
      answer:
        "不是。它們檢查的是值的格式。日期 pattern 接受 2024-02-31，信用卡 pattern 不會執行 Luhn 校驗，而 IPv6 pattern 只會比對完整的 8 組形式。",
    },
    {
      question: "我的測試文字會被傳送到伺服器嗎？",
      answer: "不會。比對在你的瀏覽器中執行，文字不會被上傳或儲存。",
    },
  ],
};
