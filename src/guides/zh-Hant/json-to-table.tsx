import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON 轉 CSV：把 JSON 陣列轉成表格",
  features: [
    "把由物件組成的 JSON 陣列轉成以逗號分隔的 CSV",
    "標題列由任一物件中出現過的所有鍵組成",
    "缺少的鍵與 null 值會寫成空白儲存格",
    "包含逗號、雙引號或換行的值會加上引號並跳脫",
    "巢狀陣列與物件會寫成 JSON 文字，單純的值則放在 value 欄",
    "輸入無效時顯示 JSON 解析器的錯誤訊息",
    "一鍵複製 CSV",
  ],
  body: (
    <>
      <Section title="把 JSON 陣列轉成 CSV">
        <P>
          把由物件組成的 JSON 陣列貼到 <strong>JSON 陣列</strong>，再按{" "}
          <strong>轉換為 CSV</strong>。每個物件會變成一列，每個鍵會變成一欄。結果會出現在{" "}
          <strong>CSV 輸出</strong>{" "}
          中並附有複製按鈕，可以直接貼到試算表、資料庫匯入或工單中。<strong>重設</strong>{" "}
          會清空兩個欄位。
        </P>
        <P>
          標題列是所有物件的鍵的聯集，依照它們第一次出現的順序排列。缺少某個鍵的物件會在那一欄得到一個空白儲存格，所以結構不同的紀錄仍然能夠對齊：
        </P>
        <Pre label="JSON 陣列">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV 輸出">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada 沒有 <C>field</C>，Alan 沒有 <C>languages</C>，所以兩列各有一個空白儲存格。值{" "}
          <C>English, French</C> 含有逗號，因此會以雙引號包住，讓它保持在同一欄。
        </P>
      </Section>

      <Section title="值的寫出方式">
        <P>
          輸出遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>{" "}
          所描述的常見 CSV 慣例：欄位以逗號分隔；含有逗號、雙引號、換行或頭尾有空格的欄位會以雙引號包住；這類欄位中的雙引號會重複寫兩次。標題名稱也遵循同樣的規則。各列之間以單一換行字元（LF）分隔。
        </P>
        <Table
          caption="JSON 值在 CSV 輸出中的呈現方式"
          head={["JSON 值", "CSV 儲存格"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "空白儲存格"],
            ["物件中缺少的鍵", "空白儲存格"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">加上引號，換行保留在引號內</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          數字與布林值會寫成文字，所以由試算表在你匯入檔案時決定如何解讀它們。字串除非需要，否則寫出時不會加上外層引號。
        </P>
      </Section>

      <Section title="錯誤與邊界情況">
        <List>
          <Item>
            <strong>不是陣列。</strong>像 <C>{`{"name":"Ada"}`}</C> 這樣的單一物件會顯示{" "}
            <C>輸入必須是 JSON 陣列</C>。用方括號把它包起來，就能得到只有一列的表格。
          </Item>
          <Item>
            <strong>空陣列。</strong><C>[]</C> 會顯示 <C>陣列是空的</C>
            ，因為沒有任何一列可以用來建立標題。
          </Item>
          <Item>
            <strong>無效的 JSON。</strong>工具會顯示瀏覽器本身的解析器訊息。對於{" "}
            <C>{`[{"name": "Ada",}]`}</C>，Chromium 系瀏覽器會回報{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>
            。如果原因不明顯，請先用{" "}
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>{" "}
            檢查一遍。
          </Item>
          <Item>
            <strong>巢狀物件與陣列。</strong>
            本工具不會把巢狀資料拆成額外的欄位。每個巢狀值都會以精簡的 JSON 文字寫在它的儲存格中，所以不會遺失任何內容，程式也能把它解析回來。若要讓某個巢狀欄位成為獨立的一欄，請先用{" "}
            <ToolLink id="json-path" locale="zh-Hant">
              JSON Path 查找器
            </ToolLink>{" "}
            把它取出來。
          </Item>
          <Item>
            <strong>值中的換行。</strong>
            含有換行的字串會加上引號，所以當試算表或 CSV 解析器讀取檔案時，換行會保留在同一個儲存格內。
          </Item>
          <Item>
            <strong>鍵中的逗號。</strong>標題名稱會像值一樣加上引號，所以{" "}
            <C>{`[{"city, country":"London, UK"}]`}</C> 會得到標題{" "}
            <C>&quot;city, country&quot;</C> 與資料列 <C>&quot;London, UK&quot;</C>。
          </Item>
          <Item>
            <strong>單純值的陣列。</strong>像 <C>[1,2,3]</C> 這樣的陣列會得到單一的{" "}
            <C>value</C> 欄，每個項目一列。在像 <C>{`[{"name":"Ada"},"Alan"]`}</C>{" "}
            這樣的混合陣列中，物件會填入各自的欄位，單純的值則放進 <C>value</C> 欄：
            <C>name,value</C>，接著是 <C>Ada,</C> 與 <C>,Alan</C>。
          </Item>
        </List>
        <Pre label="巢狀值、引號與換行">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="單純值的陣列">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="在試算表中開啟 CSV">
        <P>
          輸出一律以逗號分隔。在以逗號作為小數點的地區（例如歐洲大部分地區），Excel 直接開啟{" "}
          <C>.csv</C>{" "}
          檔案時會預期使用分號。這種情況下請使用匯入對話框（資料、從文字/CSV）並選擇逗號作為分隔符號，或用{" "}
          <ToolLink id="csv-json" locale="zh-Hant">
            CSV 轉 JSON
          </ToolLink>{" "}
          轉換，它可以從同一份 JSON 輸出以分號或 Tab 分隔的結果。
        </P>
        <P>當你貼上或匯入文字時，Google Sheets 與 LibreOffice 會自動偵測逗號。</P>
      </Section>

      <Section title="在你的瀏覽器中執行">
        <P>
          解析與轉換都在你的瀏覽器中以內建的 <C>JSON.parse</C>{" "}
          進行。本工具不會用你的資料發出任何網路請求，也不會儲存它，所以只要是在你信任的裝置上，用來處理包含客戶紀錄或內部欄位的匯出資料都沒問題。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hant">
              CSV 轉 JSON
            </ToolLink>{" "}
            可雙向轉換，並讓你選擇逗號、分號或 Tab。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>{" "}
            會在你轉換之前驗證並美化輸入。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hant">
              JSON 轉 YAML
            </ToolLink>{" "}
            和{" "}
            <ToolLink id="json-toon" locale="zh-Hant">
              JSON 轉 TOON
            </ToolLink>{" "}
            會把同樣的資料轉成其他文字格式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 JSON 轉成 CSV？",
      answer:
        "把由物件組成的 JSON 陣列貼到「JSON 陣列」欄位，再按「轉換為 CSV」。每個物件會變成一列，任一物件中出現過的每個鍵都會變成一欄。從「CSV 輸出」複製結果。",
    },
    {
      question: "為甚麼工具顯示「輸入必須是 JSON 陣列」？",
      answer:
        "輸入可以解析為 JSON，但不是陣列，通常是單一物件。用方括號把它包起來，例如 [{\"name\":\"Ada\"}]，或先從較大的回應中取出陣列。",
    },
    {
      question: "巢狀物件與陣列會怎麼處理？",
      answer:
        "它們會以精簡的 JSON 文字寫在同一個儲存格中，例如 {\"x\":1}，並加上引號、內部的引號會重複寫兩次。不會遺失任何內容，但它們不會被拆成獨立的欄位；如果你需要讓巢狀欄位成為獨立的欄，請先把它們取出來。",
    },
    {
      question: "如果我的物件有不同的鍵怎麼辦？",
      answer:
        "標題包含任一物件中出現過的每個鍵，依照第一次出現的順序排列。缺少某個鍵的列會在那一欄得到空白儲存格，null 值也會寫成空白儲存格。",
    },
  ],
};
