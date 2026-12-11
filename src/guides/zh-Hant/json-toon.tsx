import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "適用於 LLM 提示詞的 JSON 轉 TOON 轉換器",
  features: [
    "依照 TOON 規格，在輸入時即時將 JSON 轉換為 TOON",
    "鍵相同的物件陣列會寫成一個標頭加上多列資料",
    "可將任何 TOON 文件轉回 JSON，並檢查長度與資料列",
    "保留鍵的順序，並讓 \"007\" 這類加上引號的值維持為字串",
    "對調按鈕可把輸出變成輸入，並反向轉換",
  ],
  body: (
    <>
      <Section title="將 JSON 轉換為 TOON">
        <P>
          把 JSON 貼到 <strong>JSON</strong> 欄位，下方的 <strong>TOON</strong>{" "}
          欄位就會隨著輸入即時填入。反過來也可以：在下方欄位輸入 TOON，JSON 就會被重建，並以 2
          個空格縮排美化輸出。圓形的 <strong>對調</strong> 按鈕會切換方向：TOON
          會移到上方成為輸入，而下方的 JSON 則會從這段 TOON 重新轉換。欄位下方的{" "}
          <strong>關於 TOON 格式</strong> 概述了這個格式背後的概念。
        </P>
        <P>
          最大的節省來自所有物件都有相同鍵的物件陣列。TOON 不會在每個物件中重複每個鍵，而是只宣告一次鍵，接著每個物件一列值：
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> 是資料列的數量，<C>{`{id,name,role}`}</C> 列出欄位。上面的 JSON 即使壓縮後也有 84
          個字元；TOON 版本則是 50 個。token 並不等於字元，但對語言模型來說，JSON
          重複的鍵、引號與大括號在每一列都會耗用 token，而這正是 TOON 移除的部分。
        </P>
      </Section>

      <Section title="TOON 是甚麼">
        <P>
          TOON（Token-Oriented Object Notation）是 JSON 資料模型的一種文字編碼，用來把結構化資料傳給大型語言模型。它結合了類似
          YAML 的物件縮排，以及類似 CSV 的均勻陣列資料列。這個格式記載於{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON 規格</Ext>
          中，而本工具使用其參考實作{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>{" "}
          進行轉換，該實作遵循規格的 4.4 版。
        </P>
        <P>
          節省的程度取決於資料的形狀。鍵相同的扁平記錄所組成的長陣列縮減最多。深度巢狀的物件，或每個項目鍵都不同的陣列則獲益不多，對這些資料來說，單純壓縮過的
          JSON 可能同樣精簡。
        </P>
      </Section>

      <Section title="JSON 如何變成 TOON">
        <P>
          每個值的形式取決於它的形狀，這是規格的要求。鍵會保持它們在 JSON 中的順序，而表格的欄位則依照第一個物件的鍵順序：
        </P>
        <Pre label="頂層陣列">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON 形狀與本工具寫出的 TOON"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]:，接著是 - a: 1 與 - b: 2`}</C>],
          ]}
        />
        <P>
          巢狀物件會像 YAML 一樣縮排 2 個空格。物件鍵各不相同的陣列會變成清單，每個元素一個{" "}
          <C>- </C> 項目，第一個欄位寫在破折號那一行：
        </P>
        <Pre label="鍵各不相同的物件">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          還有兩種表格形式可以為結構化記錄節省空間。當某一欄的值都是鍵相同的物件時，這些鍵會放進標頭，資料列則保持扁平。值都是均勻物件的物件會變成有鍵的表格，以{" "}
          <C>[2:]</C> 中的冒號標示，每一列開頭是該項目的鍵：
        </P>
        <Pre label="巢狀欄位與有鍵的資料列">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            只有在字串可能被解讀成其他東西時才會加上引號：空字串、看起來像數字的字串、
            <C>true</C>、<C>false</C> 或 <C>null</C>，含有逗號、冒號、引號、方括號或大括號的字串，以及以{" "}
            <C>-</C> 或 <C>#</C> 開頭的字串。所以{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> 會得到資料列{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> 與 <C>&quot;008&quot;,&quot;&quot;</C>，而{" "}
            <C>{`{"flag":"true"}`}</C> 會得到 <C>flag: &quot;true&quot;</C>。
          </Item>
          <Item>
            依照規格的要求，空的 JSON 物件會得到空的 TOON 文件。
          </Item>
        </List>
      </Section>

      <Section title="將 TOON 轉回 JSON">
        <P>
          TOON 欄位可以讀取任何 TOON 文件：像 <C>name: Ada</C>{" "}
          這樣的鍵值行、巢狀物件、行內陣列、清單以及兩種表格形式。未加引號的數字、<C>true</C>、
          <C>false</C> 與 <C>null</C> 會變成對應的 JSON 型別；其他所有內容都維持為字串。
        </P>
        <Pre label="TOON 轉 JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            加上引號的值維持為字串，開頭為 0 的數字也是：資料列{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> 與 <C>008,</C> 會得到{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> 與 <C>{`{"id": "008", "note": ""}`}</C>。
          </Item>
          <Item>
            讀取器是嚴格模式，這是規格預設的要求。資料列依賴 2 個空格的縮排，而且會檢查宣告的長度與資料列寬度。
          </Item>
        </List>
        <Table
          caption="會失敗的 TOON 輸入及其訊息"
          head={["輸入", "訊息"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: 但只有 2 列</C>,
              <C key="m">無法解析 TOON：Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x 位於 users[2]{"{id,name}"}: 之下</C>,
              <C key="m">無法解析 TOON：Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada 接著 name: Bob</C>,
              <C key="m">無法解析 TOON：Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="預設保護隱私">
        <P>
          轉換在你的瀏覽器中執行，不會發出任何網路請求，所以你為提示詞準備的資料不會被傳送到任何地方，直到你自己把它貼進模型為止。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>{" "}
            可以驗證與壓縮 JSON，作為與 TOON 比較的基準。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hant">CSV 轉 JSON</ToolLink>{" "}
            可以把試算表匯出的資料轉成 TOON 壓縮效果最好的物件陣列。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hant">JSON 轉 YAML</ToolLink>{" "}
            是處理巢狀資料時以縮排為基礎的替代方案。
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="zh-Hant">文字分析器</ToolLink>{" "}
            可以計算結果中的字元數與字數。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOON 是甚麼？",
      answer:
        "TOON（Token-Oriented Object Notation）是一種用於語言模型提示詞的精簡 JSON 資料文字編碼。它會把鍵相同的物件陣列寫成一個列出欄位的標頭，例如 users[2]{id,name,role}:，後面每個物件接一列以逗號分隔的值。",
    },
    {
      question: "TOON 比 JSON 小多少？",
      answer:
        "這取決於資料。由鍵完全相同的扁平物件組成的大型陣列縮減最多，因為鍵只會寫一次。在本頁的範例中，84 個字元的壓縮 JSON 變成了 50 個字元的 TOON。巢狀或不規則的資料則節省得少很多。",
    },
    {
      question: "可以把 TOON 轉回 JSON 嗎？",
      answer:
        "可以。在 TOON 欄位中輸入或貼上 TOON，JSON 就會出現在它上方。讀取器以嚴格模式遵循 TOON 規格，所以資料列數量錯誤、某一列儲存格太多或鍵重複時，都會顯示附有行號的錯誤。",
    },
    {
      question: "輸出與其他 TOON 解析器相容嗎？",
      answer:
        "相容。本工具使用 TOON 規格 4.4 版的參考實作，所以輸出採用標準的標頭形式、保留鍵的順序，並將由單純值組成的陣列寫在同一行，例如 tags[2]: math,poetry。",
    },
  ],
};
