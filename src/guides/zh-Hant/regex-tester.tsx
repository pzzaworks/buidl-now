import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "正規表達式測試器：線上測試 JavaScript 正規表達式",
  features: [
    "以瀏覽器本身的 JavaScript 正規表達式引擎，對文字測試 pattern",
    "支援 g、i、m、s、u 等 JavaScript 支援的 flag",
    "列出每個相符項及其位置與擷取群組",
    "pattern 或 flag 無效時顯示引擎的錯誤訊息",
    "以文字形式複製所有相符項",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="測試正規表達式">
        <P>
          在<strong>正規表達式模式</strong>中輸入不含前後斜線的 pattern，設定<strong>旗標</strong>
          （預設為 <C>g</C>），並把文字貼到<strong>測試字串</strong>
          。只要三個欄位中任何一個有變動，不論是輸入、貼上還是刪除，結果都會立即更新。
        </P>
        <P>
          在<strong>相符項</strong>底下會顯示數量，並為每個相符項列出一筆：相符的文字、它的<strong>位置</strong>
          （在測試字串中從 0 起算的字元索引），以及 pattern 含有擷取群組時，以 <C>$1</C>、<C>$2</C>{" "}
          等表示的<strong>群組</strong>。沒有任何相符時，會顯示<strong>找不到相符項</strong>。
        </P>
        <Pre label="Pattern、flag 與測試字串">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="相符項 (2)">{`
相符 1: "alice@example.com"
位置： 0
群組： $1="alice", $2="example"
相符 2: "bob@test.com"
位置： 19
群組： $1="bob", $2="test"
`}</Pre>
        <P>數量旁邊的複製按鈕會把整份清單放到剪貼簿，每行一個相符項：</P>
        <Pre label="複製的文字">{`
相符 1: "alice@example.com" (位置： 0) [群組： $1="alice", $2="example"]
相符 2: "bob@test.com" (位置： 19) [群組： $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flag">
        <P>
          Pattern 以 JavaScript 的 <C>RegExp</C> 編譯，所以語法與 flag 都和{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            JavaScript 正規表達式
          </Ext>{" "}
          相同，定義於{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">ECMAScript 規格</Ext>
          。在這裡能用的 pattern，在 Node.js 與瀏覽器程式碼中的行為也完全一樣。
        </P>
        <Table
          caption="正規表達式 flag 及其效果，附上這個工具的結果"
          head={["Flag", "效果", "範例"]}
          rows={[
            [
              <C key="f">g</C>,
              "找出每個相符項。沒有它時只會列出第一個相符項。",
              "上面的 email pattern 加上 g 時有 2 個相符項，不加則只有 1 個。",
            ],
            [
              <C key="f">i</C>,
              "忽略大小寫。",
              <span key="e">
                <C>error</C> 搭配 <C>gi</C> 會比對到 Error、error 與 ERROR。
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> 與 <C>$</C> 在每個換行處都會比對，而不只是在開頭與結尾。
              </span>,
              <span key="e">
                對兩行文字使用 <C>^\w+</C>：<C>g</C> 時 1 個相符項，<C>gm</C> 時 2 個。
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> 也會比對換行字元。
              </span>,
              <span key="e">
                只有加上 <C>s</C> 時，<C>a.c</C> 才會找到 <C>a</C>、換行、<C>c</C>。
              </span>,
            ],
            [<C key="f">u</C>, "Unicode 模式：以碼位處理，支援 \\u{...} 跳脫與 \\p{L} 這類屬性跳脫。", "-"],
          ]}
        />
        <P>
          在支援的瀏覽器中，引擎也接受 <C>y</C>（sticky）、<C>d</C>（相符索引）與 <C>v</C>
          （較新的 Unicode sets 模式）。引擎不認得的字母會產生錯誤。
        </P>
      </Section>

      <Section title="錯誤與意外狀況">
        <Table
          caption="無效的 pattern 與 flag 及其顯示的訊息"
          head={["輸入", "訊息（Chromium、Node.js）"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>訊息來自瀏覽器，所以 Firefox 與 Safari 的措辭不同。另外還有幾件值得知道的事：</P>
        <List>
          <Item>
            <strong>具名群組會以編號顯示。</strong>對 <C>v2024-05 and 2025-11</C> 使用{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> 會列出 <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>
            ；不會顯示名稱。
          </Item>
          <Item>
            <strong>沒有參與比對的群組</strong>會標示為 <C>（未匹配）</C>：對 <C>a ab</C> 使用 <C>(a)(b)?</C>
            ，第一個相符項會得到 <C>$1=&quot;a&quot;, $2 （未匹配）</C>，第二個則得到{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C>。比對到空字串的群組會顯示為 <C>&quot;&quot;</C>
            ，所以兩種情況可以區分開來。
          </Item>
          <Item>
            <strong>只跳脫一次。</strong>請像寫在兩個斜線之間那樣輸入 pattern：<C>\d+</C>，而不是在原始碼字串中需要的雙重跳脫{" "}
            <C>\\d+</C>。
          </Item>
          <Item>
            <strong>空的相符項也會列出。</strong>可以不比對任何字元的 pattern，例如 <C>a*</C> 或 <C>^</C>
            ，也會比對字元之間的空字串。工具在每個空相符項之後會前進一個字元，就像{" "}
            <C>String.prototype.matchAll</C> 的做法，所以對 <C>baac</C> 使用 <C>a*</C> 會得到 4
            個相符項：位置 0 的 <C>&quot;&quot;</C>、位置 1 的 <C>&quot;aa&quot;</C>、位置 3 的{" "}
            <C>&quot;&quot;</C> 與位置 4 的 <C>&quot;&quot;</C>。使用 <C>u</C> 或 <C>v</C>{" "}
            時則以完整的碼位前進，所以表情符號永遠不會被拆開。
          </Item>
          <Item>
            <strong>過長的結果會設上限。</strong>數量涵蓋所有相符項，但只會列出與複製前 1,000 個，並附上說明。
          </Item>
        </List>
      </Section>

      <Section title="Web3 資料的 pattern">
        <P>
          要從 log、trace 或區塊瀏覽器頁面中快速取出十六進位值，可以使用固定長度的字元類別。
          <C>0x[0-9a-fA-F]{"{40}"}</C> 能找出 EVM 地址：
        </P>
        <Pre label="測試字串">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="相符項 (1)">{`
相符 1: "0x52908400098527886E0F7030069857D2E4169EE7"
位置： 3
`}</Pre>
        <P>
          交易雜湊與儲存槽請用 <C>{"0x[0-9a-fA-F]{64}"}</C>，函式選擇器請用 <C>{"0x[0-9a-fA-F]{8}"}</C>
          。正規表達式只檢查格式：若要驗證地址的 checksum，請使用{" "}
          <ToolLink id="address-checksum" locale="zh-Hant">
            地址 checksum 工具
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="相關工具與隱私">
        <P>
          需要 email、URL 或日期的起始 pattern 嗎？
          <ToolLink id="regex-generator" locale="zh-Hant">
            正規表達式產生器
          </ToolLink>{" "}
          會產生常見的 pattern 並附上說明。若要整理比對出的行，可以用{" "}
          <ToolLink id="line-sorter" locale="zh-Hant">
            行排序工具
          </ToolLink>{" "}
          排序並去除重複。
        </P>
        <P>
          Pattern 與測試字串由你瀏覽器中的 JavaScript 引擎計算。工具不會帶著它們發出任何網路請求，也不會儲存任何東西，所以你可以拿真實的
          log 行來測試。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "這個測試器使用哪一種正規表達式語法？",
      answer:
        "JavaScript。Pattern 以瀏覽器的 RegExp 編譯，所以語法、flag 與錯誤訊息都和瀏覽器 JavaScript 及 Node.js 相同。目前的瀏覽器都支援 lookbehind、具名群組與 Unicode 屬性跳脫。",
    },
    {
      question: "為甚麼我的正規表達式只找到第一個相符項？",
      answer: "少了 g flag。沒有 g 時只會列出第一個相符項。旗標欄位預設為 g，請確認它沒有被刪掉。",
    },
    {
      question: "如何跨多行比對？",
      answer: "加上 m，讓 ^ 與 $ 比對每一行的開頭與結尾；再加上 s，讓點號也能比對換行字元。",
    },
    {
      question: "結果中的「位置」是甚麼意思？",
      answer: "它是相符項第一個字元在測試字串中從 0 起算的索引。位置 0 就是最開頭的字元。",
    },
    {
      question: "我的測試字串會被傳送到伺服器嗎？",
      answer: "不會。比對在你的瀏覽器中以其本身的正規表達式引擎執行，工具不會傳送或儲存你輸入的內容。",
    },
  ],
};
