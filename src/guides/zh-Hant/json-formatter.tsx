import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "線上 JSON 格式化與驗證工具",
  features: [
    "以 2 個空格縮排美化 JSON",
    "將 JSON 壓縮成單行",
    "驗證 JSON 並顯示解析器的錯誤訊息",
    "數字、字串跳脫字元與鍵的順序完全依原樣保留",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化、壓縮或驗證 JSON">
        <P>
          把 JSON 貼到 <strong>JSON 輸入</strong>，按 <strong>格式化（美化）</strong>{" "}
          會以每層 2 個空格縮排，按 <strong>壓縮</strong>{" "}
          則會把它放在單一行並移除多餘的空白。兩個按鈕都會先進行驗證。有效的輸入會顯示{" "}
          <strong>有效的 JSON</strong> 與結果，並附有複製按鈕。無效的輸入會顯示{" "}
          <strong>無效的 JSON：</strong>，後面接著你瀏覽器本身的解析器訊息，讓你知道哪裡出錯、出錯在哪裡。
        </P>
        <P>
          驗證使用瀏覽器內建的 <C>JSON.parse</C>，它遵循 JSON 標準（
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>
          ）。接著輸出是從你的原始文字產生，而不是從解析後的值產生，所以數字、像 <C>é</C>{" "}
          這樣的字串跳脫字元以及鍵的順序都會完全照你寫的樣子輸出。這對大整數很重要：先解析再序列化的來回轉換會把{" "}
          <C>9007199254740993</C> 變成 <C>9007199254740992</C>。
        </P>
        <Pre label="格式化（美化）">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="常見的 JSON 錯誤與修正方式">
        <P>
          大多數無效的 JSON 來自寫成 JavaScript 物件語法，或是經過文書處理軟體處理過的文字。下方的訊息是 Chromium 系瀏覽器與 Node.js（兩者都使用 V8 引擎）針對每個範例輸出的內容。Firefox 和 Safari 的措辭不同，而且措辭也可能隨瀏覽器版本改變，但原因是一樣的。
        </P>
        <Table
          caption="常見的 JSON 錯誤、V8 訊息與修正方式"
          head={["問題", "無效的輸入", "訊息（Chromium、Node.js）", "修正方式"]}
          rows={[
            [
              "結尾多餘的逗號",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "刪除最後一個項目後面的逗號",
            ],
            [
              "單引號",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "鍵和字串都要使用雙引號",
            ],
            [
              "未加引號的鍵",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "每個鍵都要加上引號：\"name\"",
            ],
            [
              "註解",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "移除 // 和 /* */ 註解；JSON 不支援註解",
            ],
            [
              "NaN 或 undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "改用 null、數字或字串",
            ],
            [
              "智慧型引號",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "把彎引號換成直的雙引號",
            ],
            [
              "缺少逗號",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "在成員之間加上逗號",
            ],
            [
              "輸入被截斷",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "複製完整的回應，包括結尾的括號",
            ],
            [
              "多出一個右大括號",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "移除頂層值後面的內容",
            ],
          ]}
        />
        <P>
          <strong>解讀位置。</strong>position 是從零開始的字元索引，而 line 和 column 則從 1 開始計算，所以 position 29 是第 30 個字元。在編輯器中跳到那裡，並查看它前面一點的位置：例如結尾多餘的逗號，會在它後面的右大括號處被回報。舊版的 Chrome 與 Node.js 使用較簡短的形式，例如{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>。
        </P>
        <P>
          <strong>看不見的字元。</strong>以位元組順序標記（BOM）儲存的檔案會以看不見的字元 U+FEFF 開頭，
          <C>JSON.parse</C> 會以 <C>Unexpected token</C>{" "}
          加上一個看似甚麼都沒有的引號來拒絕它。請刪除第一個字元，或把檔案重新儲存為不含 BOM 的 UTF-8。
        </P>
      </Section>

      <Section title="美化與壓縮">
        <P>
          美化是給人看的：檢視 API 回應、閱讀設定檔，或是提交一個其他人會拿來做 diff 的檔案。壓縮是給機器用的：它會移除字串以外的所有空格與換行，讓 payload、測試資料和環境變數更小，並讓一個值保持在單一行。上面的範例壓縮後是 83 個字元，美化後是 113 個字元，同樣的資料多了大約 36%。巢狀越深差距越大，因為每多一層，其中的每一行都會多兩個空格。
        </P>
        <P>
          這兩種操作都只會改變 token 之間的空白。值、鍵的順序和重複的鍵都維持原樣；不會對鍵排序。
        </P>
      </Section>

      <Section title="處理 API 回應">
        <List ordered>
          <Item>在瀏覽器的開發者工具中打開 Network 分頁，選取請求並複製它的回應。</Item>
          <Item>貼到這裡並按「格式化（美化）」來閱讀它，或查看它為甚麼解析失敗。</Item>
          <Item>
            <ToolLink id="json-path" locale="zh-Hant">
              用路徑查詢 JSON
            </ToolLink>{" "}
            取出你需要的欄位，或用{" "}
            <ToolLink id="json-to-table" locale="zh-Hant">
              JSON 轉表格
            </ToolLink>{" "}
            把物件陣列以表格檢視。
          </Item>
          <Item>
            當其他系統需要其他格式時，用{" "}
            <ToolLink id="json-yaml" locale="zh-Hant">
              JSON 轉 YAML
            </ToolLink>{" "}
            或{" "}
            <ToolLink id="csv-json" locale="zh-Hant">
              CSV 轉 JSON
            </ToolLink>{" "}
            進行轉換。
          </Item>
          <Item>
            要查看兩個回應之間有甚麼改變，先把兩者都格式化，再{" "}
            <ToolLink id="text-comparer" locale="zh-Hant">
              比對兩份 JSON 文件
            </ToolLink>
            。先格式化可以讓兩者有相同的排版，這樣只會顯示真正的變更。
          </Item>
        </List>
        <P>
          要處理的是 XML？{" "}
          <ToolLink id="xml-formatter" locale="zh-Hant">
            XML 格式化工具
          </ToolLink>{" "}
          會縮排 XML 並檢查它是否格式正確。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          格式化與驗證都在你的瀏覽器中以內建的 JSON 解析器執行。本工具不會用你的輸入發出任何網路請求，不會儲存它，也沒有儲存或分享連結，所以你貼上的任何內容都不會出現在公開的 URL 上。因此只要你信任目前使用的裝置，它就適合用來處理包含權杖、內部主機名稱或客戶資料的回應。
        </P>
      </Section>

      <Section title="給 Web3 開發者的 JSON">
        <P>
          合約 ABI、編譯器產物和 NFT metadata 全都是 JSON。格式化 ABI 來找出函式或事件簽章，再用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">
            ABI 編碼器
          </ToolLink>{" "}
          編碼或解碼呼叫。對於代幣 metadata，本頁檢查的是語法，而{" "}
          <ToolLink id="nft-metadata-validator" locale="zh-Hant">
            NFT 中繼資料驗證器
          </ToolLink>{" "}
          則會檢查市集所預期的欄位，例如 name、image 和 attributes。
        </P>
        <P>
          由於輸出會照原樣保留每個數字，像 <C>uint256</C>{" "}
          的最大值或以 wei 表示的餘額這類數值，即使以 JSON 數字而非字串儲存，格式化後也能一位不差地保留下來。不過你自己的程式碼仍需小心：JavaScript 中單純的{" "}
          <C>JSON.parse</C> 會把這類數字轉成浮點數，超過 2^53 就會失去精確度。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上格式化 JSON？",
      answer:
        "把 JSON 貼到輸入欄位並按「格式化（美化）」。工具會先驗證，再以 2 個空格縮排輸出，可以直接複製。若改按「壓縮」，則會得到單行的結果。",
    },
    {
      question: "為甚麼我的 JSON 無效？",
      answer:
        "最常見的原因是結尾多餘的逗號、單引號、未加引號的鍵、註解、NaN 或 undefined 這類的值、文書處理軟體產生的智慧型引號，以及被截斷的輸入。錯誤訊息會顯示問題的位置；請查看那個字元以及它前面的字元。",
    },
    {
      question: "JSON 允許結尾逗號或註解嗎？",
      answer:
        "不允許。標準 JSON（RFC 8259）兩者都不允許，JSON.parse 也會拒絕兩者。JSON5 或 JSONC 等格式接受它們，但需要專屬的解析器。",
    },
    {
      question: "格式化和壓縮 JSON 有甚麼差別？",
      answer:
        "格式化會加上換行與縮排，讓人能讀懂結構。壓縮會移除字串以外的所有空白，讓資料盡可能小。兩者都保留相同的值。",
    },
    {
      question: "把 JSON 貼到線上格式化工具安全嗎？",
      answer:
        "使用本工具時，JSON 是在你的瀏覽器中由 JavaScript 解析與格式化的，不會傳送到伺服器或被儲存，也沒有可分享的連結。即便如此，仍請避免在共用或不受信任的電腦上貼上正在使用的機密。",
    },
    {
      question: "如何驗證 JSON？",
      answer:
        "貼上後按「格式化（美化）」或「壓縮」。有效的輸入會顯示「有效的 JSON」；無效的輸入會顯示解析器的錯誤訊息，以及問題所在的位置。這檢查的是 JSON 語法，而不是 JSON Schema。",
    },
  ],
};
