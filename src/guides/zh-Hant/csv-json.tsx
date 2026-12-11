import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV 轉 JSON 轉換器，也能將 JSON 轉回 CSV",
  features: [
    "輸入時即時將 CSV 轉換成由物件組成的 JSON 陣列",
    "將由物件組成的 JSON 陣列轉回 CSV",
    "支援逗號、分號或 Tab 分隔符",
    "以第一列作為標題列，或自動產生 column1、column2 欄位名稱",
    "支援含有分隔符、成對引號與換行的帶引號欄位",
    "對調按鈕可反轉轉換方向",
  ],
  body: (
    <>
      <Section title="將 CSV 轉換成 JSON">
        <P>
          把 CSV 貼到 <strong>CSV</strong> 欄位，<strong>JSON</strong>{" "}
          欄位就會隨著輸入即時出現一個 JSON 陣列，每一列一個物件，並以 2 個空格縮排美化輸出。編輯 JSON
          欄位則會反向轉換。欄位上方有兩組選項：
        </P>
        <List>
          <Item>
            <strong>分隔符</strong>：<strong>逗號（,）</strong>、<strong>分號（;）</strong> 或{" "}
            <strong>Tab</strong>。它同時適用於兩個方向。
          </Item>
          <Item>
            <strong>第一列</strong>：<strong>包含標題列</strong> 會把第一行當作屬性名稱；
            <strong>無標題列</strong> 則把它當作資料，並將欄位命名為 <C>column1</C>、<C>column2</C>{" "}
            等等。
          </Item>
        </List>
        <P>
          變更選項時，會從你最後編輯的欄位重新轉換。圓形的 <strong>對調</strong>{" "}
          按鈕會反轉方向：原本在下方的欄位會移到上方作為來源並重新轉換，所以下方的欄位永遠與上方的一致。對調{" "}
          <C>{`name,note`}</C> 和 <C>{`Ada," hi, there "`}</C> 時，JSON 陣列會移到上方，下方則寫回相同的兩行
          CSV。
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV 的引號規則">
        <P>
          CSV 沒有嚴格的標準，但大多數工具都遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>
          ：含有分隔符或雙引號的欄位會以雙引號包住，而欄位內的引號要寫兩次。轉換器就是以這種方式讀寫欄位，如上方範例所示：
          <C>&quot;Turing, Alan&quot;</C> 仍是一個值，而{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> 會變成 <C>says &quot;hi&quot;</C>。
        </P>
        <P>
          分號選項適用於以逗號作為小數點的地區所匯出的試算表檔案。選擇 <strong>分號（;）</strong>{" "}
          時，小數逗號會留在值之內：
        </P>
        <Pre label="分號（;）">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="特殊情況">
        <Table
          caption="轉換器如何處理不尋常的 CSV"
          head={["輸入", "結果"]}
          rows={[
            ["每個值", <span key="s">都是字串，包括數字：<C>&quot;1815&quot;</C></span>],
            ["未加引號的值前後的空格", "會被去除"],
            ["帶引號的值內的空格", <span key="q">會保留：<C>&quot; Ada &quot;</C> 仍是 <C>&quot; Ada &quot;</C></span>],
            ["儲存格比標題列少的列", <span key="f">缺少的儲存格會變成 <C>&quot;&quot;</C></span>],
            ["儲存格比標題列多的列", <span key="m">依其位置保留在 <C>column3</C>、<C>column4</C> 等名稱下</span>],
            ["帶引號欄位內的換行", "保留在值之內"],
            ["空白行與 Windows（CRLF）換行", "空白行會被略過，CRLF 的處理方式與 LF 相同"],
            ["沒有閉合的引號", <C key="u">引號未閉合：從第 2 行開始的帶引號欄位沒有結束</C>],
            ["空白或只有空白字元的輸入", <C key="e">CSV 輸入為空</C>],
          ]}
        />
        <P>對於有自由文字欄位（例如備註或地址）的匯出檔案，換行很重要。帶引號的欄位可以跨越多行，仍然只會產生一個值：</P>
        <Pre label="帶引號的換行">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          超出標題列的儲存格不會被丟棄。在標題列 <C>a,b</C> 之下的 <C>1,2,3</C> 這一列會得到{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>
          ，因此含有未加引號分隔符的列會很顯眼，而不是悄悄遺失資料。如果某個引號開啟了欄位卻從未閉合，轉換器會停止並指出該引號開始的那一行，而不是把檔案的其餘部分當作一個值讀取。
        </P>
      </Section>

      <Section title="將 JSON 轉換成 CSV">
        <P>
          把由物件組成的 JSON 陣列貼到 JSON
          欄位。標題列會依首次出現的順序，列出任何物件中出現過的每個鍵，而沒有該鍵的物件會得到空白儲存格。含有分隔符、雙引號、換行，或兩端有空格的值會加上引號，所以把
          CSV 讀回來時會得到相同的字串。
        </P>
        <Pre label="JSON 轉 CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          巢狀的陣列和物件會以精簡的 JSON 文字寫在一個儲存格中，所以不會遺失資料；把這個 CSV 讀回來時，會得到字串形式的
          JSON 文字。不是物件的陣列項目，例如 <C>[1,&quot;two&quot;,null]</C>，會放進 <C>value</C>{" "}
          欄位，每個項目一列；而單一欄位檔案中的空值會寫成 <C>&quot;&quot;</C>
          ，以免該列被誤認為空白行。選擇 <strong>Tab</strong> 時，
          <C>{`[{"name":"Ada","born":1815}]`}</C> 會得到以 Tab 分隔的標題列 <C>name</C>、<C>born</C>{" "}
          以及資料列 <C>Ada</C>、<C>1815</C>，可以直接貼到試算表的儲存格中。
        </P>
        <P>
          不是陣列的 JSON 值會顯示 <C>JSON 必須是由物件組成的陣列</C>，空陣列會顯示{" "}
          <C>JSON 陣列為空</C>，而無效的 JSON 則會顯示瀏覽器解析器的訊息。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          解析與轉換都在你的瀏覽器中執行。本工具不會上傳或儲存資料，所以在你信任的裝置上，也適合處理含有客戶紀錄或內部數字的匯出檔案。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="zh-Hant">
              JSON 轉表格/CSV
            </ToolLink>{" "}
            是單向的轉換器，有轉換按鈕，並以逗號輸出。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>{" "}
            可以在轉換前驗證 JSON，而{" "}
            <ToolLink id="json-path" locale="zh-Hant">
              JSON Path 查找器
            </ToolLink>{" "}
            可以從較大的回應中取出陣列。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hant">
              JSON 轉 YAML
            </ToolLink>{" "}
            和{" "}
            <ToolLink id="json-toon" locale="zh-Hant">
              JSON 轉 TOON
            </ToolLink>{" "}
            能以其他格式寫出相同的紀錄。
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="zh-Hant">
              移除重複
            </ToolLink>{" "}
            和{" "}
            <ToolLink id="line-sorter" locale="zh-Hant">
              行排序器
            </ToolLink>{" "}
            可以整理一整欄的值。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 CSV 轉換成 JSON？",
      answer:
        "把 CSV 貼到 CSV 欄位。選擇「包含標題列」時，第一列會提供屬性名稱，之後的每一列都會成為 JSON 陣列中的一個物件。如果你的檔案使用其他分隔符，請選擇「分號（;）」或「Tab」。",
    },
    {
      question: "為甚麼 JSON 輸出中的數字是字串？",
      answer:
        "CSV 沒有資料型別，所以轉換器會把每個值都保留為字串，例如 \"1815\"。請在你自己的程式碼中把需要的欄位轉換成數字。",
    },
    {
      question: "如果我的 CSV 沒有標題列怎麼辦？",
      answer:
        "選擇「無標題列」。第一列就會被當作資料，屬性則命名為 column1、column2 等等，直到最寬的那一列為止。",
    },
    {
      question: "轉換器能處理值中的逗號和引號嗎？",
      answer:
        "可以。以雙引號包住的值可以包含分隔符，而其中的兩個雙引號代表一個雙引號。帶引號的值也可以跨越多行，仍然只算一個值。",
    },
    {
      question: "這裡也能把 JSON 轉換成 CSV 嗎？",
      answer:
        "可以。把由物件組成的 JSON 陣列貼到 JSON 欄位。標題列會列出任何物件中的每個鍵，缺少的值會留空，巢狀的陣列和物件會寫成 JSON 文字，並使用所選的分隔符。「對調」會把 JSON 欄位移到上方。",
    },
  ],
};
