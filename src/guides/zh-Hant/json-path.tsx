import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "JSON Path 查找器：用 JSONPath 擷取值",
  features: [
    "以點號與方括號表示法存取屬性",
    "陣列索引，包含從尾端計算的負索引",
    "以萬用字元選取每個元素或屬性",
    "以 .. 進行遞迴下降",
    "以 [start:end:step] 取陣列切片，以及 [0,2] 這類聯集",
    "RFC 9535 篩選運算式與函式，例如 [?@.price < 10]",
    "無效路徑會顯示清楚的錯誤，而不是空結果",
    "顯示相符數量，並以格式化的 JSON 呈現結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="從 JSON 擷取值">
        <P>
          把文件貼到<strong>JSON 資料</strong>，在<strong>路徑運算式</strong>中輸入運算式，然後按下
          <strong>擷取值</strong>。工具會回報有多少個值相符，例如<strong>找到 3 個相符項目</strong>，並在附有複製按鈕的
          <strong>擷取的值</strong>底下顯示它們。只有一個相符時會直接輸出該值；有多個時則輸出為 JSON 陣列。
          <strong>重設</strong>會清除所有內容。
        </P>
        <P>本頁的範例都使用這份文件：</P>
        <Pre label="JSON 資料">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="支援的路徑語法">
        <P>
          JSONPath 最初是 Stefan Goessner 提出的非正式提案，後來在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext> 中標準化。工具使用{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>{" "}
          計算路徑，它實作了完整的標準，包含聯集、帶步長的切片、篩選器以及標準篩選函式：
        </P>
        <Table
          caption="JSONPath 語法，以及在範例文件上的結果"
          head={["語法", "意義", "範例", "結果"]}
          rows={[
            [<C key="s">$</C>, "根節點；開頭可省略", <C key="e">$</C>, "整份文件"],
            [<C key="s">.name</C>, "一個屬性", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "以方括號表示法寫出的屬性", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "陣列元素，從 0 開始計算", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "從尾端計算的元素", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "每個元素或屬性值", <C key="e">$.store.books[*].title</C>, "3 個相符項目"],
            [<C key="s">[start:end]</C>, "切片；不含 end", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "一直取到尾端的切片", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "每隔 step 個取一個元素的切片", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "負的步長會反向走訪", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "多個選擇器的聯集", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "多個屬性的聯集", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "任意深度的該屬性", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "篩選條件為真的元素", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          當鍵名含有點號、空格或其他會讓名稱提前結束的字元時，請使用方括號表示法，例如{" "}
          <C>$[&apos;content-type&apos;]</C>。遞迴下降 <C>$..price</C> 會先列出三本書的價格，接著是腳踏車的價格。
        </P>
      </Section>

      <Section title="篩選運算式">
        <P>
          篩選器會保留條件為真的陣列元素或物件成員值。在篩選器內，<C>@</C> 代表正在測試的元素。條件可以用{" "}
          <C>==</C>、<C>!=</C>、<C>&lt;</C>、<C>&lt;=</C>、<C>&gt;</C> 與 <C>&gt;=</C> 比較，以{" "}
          <C>&amp;&amp;</C>、<C>||</C> 與 <C>!</C> 組合，也可以用括號包起來，所以較舊的{" "}
          <C>[?(@.price &lt; 10)]</C> 寫法同樣可用。
        </P>
        <Table
          caption="在範例文件上的篩選範例"
          head={["路徑", "結果"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          標準函式有 <C>length()</C>、<C>count()</C>、<C>match()</C>（整個字串必須符合正規表達式）、
          <C>search()</C>（任一部分符合即可）以及 <C>value()</C>。JavaScript 運算式不會被執行，所以路徑無法在頁面中執行程式碼。
        </P>
      </Section>

      <Section title="錯誤與空結果">
        <P>
          不符合 RFC 9535 的路徑會被拒絕，並顯示<strong>無效的路徑運算式：</strong>
          與原因，而不是默默地不回傳任何東西。用點號表示陣列索引就是一個例子；請寫成 <C>$.store.books[0]</C>{" "}
          而不是 <C>$.store.books.0</C>，後者會顯示：
        </P>
        <Pre label="錯誤">{`無效的路徑運算式：expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          <C>first()</C> 這類未知函式會得到「unknown function &apos;first&apos;」，而在需要真假值的地方使用函式，例如{" "}
          <C>[?count(@.price)]</C>，則會得到「result of count() must be compared」。
        </P>
        <P>
          JSON 是以瀏覽器的 <C>JSON.parse</C> 解析，所以無效的輸入會顯示解析器本身的訊息。例如在 Chromium
          系列的瀏覽器中，單引號會得到：
        </P>
        <Pre label="錯誤">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          如果 JSON 無法解析，請先用{" "}
          <ToolLink id="json-formatter" locale="zh-Hant">
            JSON 格式化工具
          </ToolLink>{" "}
          修正。JSON 欄位空白時會顯示<strong>請輸入 JSON 資料</strong>，路徑空白時會顯示
          <strong>請輸入路徑運算式</strong>。指向不存在內容的有效路徑，例如 <C>$.missing</C>，不算錯誤：它會顯示
          <strong>找到 0 個相符項目</strong>。屬性名稱區分大小寫，所以 <C>$.Store</C> 在範例中找不到任何東西。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          解析與路徑計算都在你的瀏覽器中執行。工具不會帶著你的 JSON 發出任何網路請求，也不會儲存它，所以含有
          token、使用者紀錄或內部識別碼的 API 回應都會留在你的裝置上。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          若要把物件陣列以列與欄呈現，請使用{" "}
          <ToolLink id="json-to-table" locale="zh-Hant">
            JSON 轉表格
          </ToolLink>
          。可以用{" "}
          <ToolLink id="json-yaml" locale="zh-Hant">
            JSON 轉 YAML
          </ToolLink>{" "}
          或{" "}
          <ToolLink id="csv-json" locale="zh-Hant">
            CSV 轉 JSON
          </ToolLink>{" "}
          轉換擷取出的資料，或用{" "}
          <ToolLink id="text-comparer" locale="zh-Hant">
            文字比較工具
          </ToolLink>{" "}
          比較兩個回應。至於合約 metadata，{" "}
          <ToolLink id="nft-metadata-validator" locale="zh-Hant">
            NFT metadata 驗證器
          </ToolLink>{" "}
          會檢查交易市場讀取的欄位。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何用 JSONPath 從 JSON 取得值？",
      answer:
        "貼上 JSON，輸入像 $.store.books[0].title 這樣的路徑，再按下「擷取值」。工具會顯示相符的數量，並以格式化的 JSON 呈現相符的值。",
    },
    {
      question: "JSONPath 中的 $.. 是甚麼意思？",
      answer:
        "兩個點代表遞迴下降：$..price 會找出文件中任意深度的每個 price 屬性。在範例文件上，它會先列出三本書的價格，接著是腳踏車的價格。",
    },
    {
      question: "這個工具支援 JSONPath 篩選運算式嗎？",
      answer:
        "支援。篩選器遵循 RFC 9535：$.store.books[?@.price < 10].title 會回傳 Dune 與 Neuromancer，較舊的括號寫法 [?(@.price < 10)] 同樣可用。可使用標準函式 length、count、match、search 與 value。無效的篩選器會顯示錯誤，而不是空結果。",
    },
    {
      question: "路徑一定要以 $ 開頭嗎？",
      answer: "不用。開頭的 $ 可以省略，所以 store.bicycle.color 與 $.store.bicycle.color 會得到相同的結果。",
    },
    {
      question: "我的 JSON 會被傳送到伺服器嗎？",
      answer: "不會。JSON 在你的瀏覽器中解析與查詢，不會被上傳或儲存。",
    },
  ],
};
