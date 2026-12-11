import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML 驗證器：檢查 YAML 並以 JSON 檢視",
  features: [
    "檢查 YAML 1.2，並以 JSON 顯示解析結果",
    "支援 mapping、清單、由 mapping 組成的清單以及流式集合",
    "字面與摺疊區塊字串（| 與 >）",
    "錨點、別名與 << 合併鍵",
    "以 --- 分隔的多份文件會以 JSON 陣列顯示",
    "重複的鍵與語法錯誤會附上行號與欄號回報",
    "一鍵複製 JSON",
  ],
  body: (
    <>
      <Section title="驗證 YAML">
        <P>
          把 YAML 貼到 <strong>YAML 輸入</strong>，然後按 <strong>驗證 YAML</strong>。綠色的{" "}
          <strong>有效的 YAML</strong> 橫幅代表文字已成功解析，結果會以{" "}
          <strong>解析為 JSON</strong> 的形式顯示在下方，以 2 個空格縮排，可以直接複製。紅色的{" "}
          <strong>無效的 YAML</strong>{" "}
          橫幅則會附上一則指出行號與欄號的訊息，以及問題周圍的幾行內容。<strong>重設</strong>{" "}
          會清除所有內容。
        </P>
        <Pre label="YAML 輸入">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="解析為 JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          查看 JSON 是確認 YAML 是否如你所想的最快方法：這裡的 <C>8080</C> 變成了數字，
          <C>true</C> 變成了布林值，<C>~</C> 變成了 null，而縮排讓 <C>host</C>、<C>port</C> 與{" "}
          <C>debug</C> 成為 <C>server</C> 的子項目。
        </P>
      </Section>

      <Section title="驗證器能理解的內容">
        <P>
          本工具以 js-yaml 進行解析，它完整實作了{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 規格</Ext>，使用核心 schema 並加上{" "}
          <C>&lt;&lt;</C> 合併鍵。這涵蓋了 Kubernetes manifest、GitHub Actions workflow 與 Docker Compose 檔案所使用的功能：
        </P>
        <List>
          <Item>
            <strong>清單</strong>：<C>hobbies:</C> 後面接著 <C>{"  - reading"}</C> 與{" "}
            <C>{"  - coding"}</C>，會得到 <C>{`"hobbies": ["reading", "coding"]`}</C>
            。由 mapping 組成的清單、頂層清單，以及與其鍵位於相同縮排層級的清單也都能處理。
          </Item>
          <Item>
            <strong>流式集合</strong>：<C>tags: [a, b]</C> 會得到陣列，
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> 則會得到物件。
          </Item>
          <Item>
            <strong>註解</strong>：從空格後的 <C>#</C> 到行尾的所有內容都會被略過，所以{" "}
            <C>port: 8080 # comment</C> 會得到數字 <C>8080</C>。
          </Item>
          <Item>
            <strong>區塊字串</strong>：<C>|</C> 會保留換行，<C>&gt;</C> 則會把多行摺疊成一行，所以在{" "}
            <C>line one</C> 與 <C>line two</C> 兩行上使用 <C>&gt;</C>，會得到{" "}
            <C>&quot;line one line two\n&quot;</C>。
          </Item>
          <Item>
            <strong>錨點與合併鍵</strong>：<C>&lt;&lt;: *base</C> 會複製以 <C>&amp;base</C>{" "}
            標記為錨點的 mapping 中的鍵，而寫在它旁邊的鍵會優先採用。
          </Item>
          <Item>
            <strong>多份文件</strong>：<C>---</C> 這一行會開始一份新文件。單一文件會顯示為它的 JSON 值；
            <C>a: 1</C>、<C>---</C>、<C>b: 2</C> 則會顯示為 <C>{`[{"a": 1}, {"b": 2}]`}</C>
            ，並附上說明 <C>共 2 份文件，以 JSON 陣列顯示</C>。
          </Item>
        </List>
        <P>
          任何 YAML 值都是有效的文件，所以像 <C>just text</C> 這樣的一般句子也是有效的，會被解析為字串{" "}
          <C>&quot;just text&quot;</C>。
        </P>
      </Section>

      <Section title="錯誤訊息">
        <P>
          錯誤來自解析器，會附上從 1 開始計算的行號與欄號，接著是問題周圍的幾行內容，並在確切位置下方標上插入符號（^）。以{" "}
          <C>a: 1</C> 後面接著 <C>a: 2</C> 為例：
        </P>
        <Pre label="無效的 YAML">{`第 2 行第 1 欄：duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="常見錯誤訊息與其原因"
          head={["輸入", "訊息"]}
          rows={[
            [
              <>
                <C>a: 1</C>，接著 <C>a: 2</C>
              </>,
              <C key="m">第 2 行第 1 欄：duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">第 1 行第 5 欄：bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>、<C>{"  b: 1"}</C>，接著 <C>{" c: 2"}</C>
              </>,
              <C key="m">第 3 行第 2 欄：bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">第 2 行第 1 欄：unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">第 2 行第 1 欄：unexpected end of the stream within a double quoted scalar</C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">第 1 行第 12 欄：unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          重複的鍵會被拒絕，因為 YAML 規格禁止這種情況；許多解析器則會默默保留最後一個值，這會掩蓋長設定檔中的錯誤。如果訊息指向輸入結尾之後的位置（例如單行檔案的第 2 行），代表解析器讀到結尾時還有東西沒有關閉，通常是括號或引號。
        </P>
      </Section>

      <Section title="需要留意的型別意外">
        <P>
          YAML 會依照值的外觀猜測型別，而 JSON 輸出會讓這些猜測一目了然。沒有加引號、看起來像數字的值會變成數字，這常讓那些其實是文字的值出問題：
        </P>
        <Table
          caption="會改變型別的值"
          head={["YAML", "解析結果", "修正方式"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          <C>yes</C>、<C>no</C>、<C>on</C> 與 <C>off</C> 這類字在這裡會維持為字串，與 YAML 1.2 相同，像{" "}
          <C>2024-01-01</C> 這樣的日期也會維持為字串。較舊的 YAML 1.1{" "}
          解析器（在某些工具中仍很常見）會把它們讀成布林值與日期，所以如果檔案會在不同工具之間共用，請為它們加上引號。只有包住整個值的引號才會被移除：
          <C>title: &quot;It&apos;s fine&quot;</C> 會得到 <C>&quot;It&apos;s fine&quot;</C>。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          解析在你的瀏覽器中執行。YAML 不會被上傳或儲存，所以含有主機名稱、連接埠或憑證的設定都會留在你的電腦上。即便如此，在任何地方貼上設定之前，仍請先移除真正的機密。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hant">
              JSON 轉 YAML 轉換器
            </ToolLink>
            ，邊輸入邊雙向轉換。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>
            ，驗證並格式化 JSON 輸出。
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="zh-Hant">
              TOML 轉 JSON 轉換器
            </ToolLink>
            ，用於 TOML 設定檔。
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hant">
              XML 格式化工具
            </ToolLink>
            ，用於 XML 設定。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hant">
              文字比對器
            </ToolLink>
            ，比較兩個版本的設定。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上驗證 YAML？",
      answer:
        "貼上 YAML 並按「驗證 YAML」。若能成功解析，工具會顯示「有效的 YAML」以及以 JSON 呈現的結果；否則會顯示「無效的 YAML」，並附上問題所在的行號與欄號以及周圍的幾行內容。",
    },
    {
      question: "驗證器支援 YAML 清單嗎？",
      answer:
        "支援。使用破折號的區塊清單、由 mapping 組成的清單、頂層清單，以及像 [a, b] 這樣的流式清單，都會被解析並顯示為 JSON 陣列。",
    },
    {
      question: "它能抓出重複的鍵嗎？",
      answer:
        "可以。同一個 mapping 中重複出現的鍵會被回報為 duplicated mapping key，並附上行號與欄號，因為 YAML 規格不允許這種情況。",
    },
    {
      question: "為甚麼我的版本號從 1.10 變成了 1.1？",
      answer:
        "沒有加引號的 1.10 看起來像數字，所以會被解析為數字 1.1。請為那些其實是文字的值加上引號，例如版本號、郵遞區號與十六進位字串。",
    },
    {
      question: "可以驗證含有多份 YAML 文件的檔案嗎？",
      answer:
        "可以。以 --- 分隔的文件都會被解析，結果會顯示為 JSON 陣列，每份文件對應一個項目。",
    },
  ],
};
