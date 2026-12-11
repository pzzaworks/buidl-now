import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON 轉 YAML 轉換器，也能把 YAML 轉回 JSON",
  features: [
    "在輸入時即時將 JSON 轉換為區塊風格的 YAML",
    "將 YAML 轉回以 2 個空格縮排的 JSON",
    "雙向編輯：可以在任一欄位中輸入",
    "會替原本可能被解讀為數字、布林值、null 或日期的字串加上引號",
    "完整支援 YAML 1.2 讀取：mapping 清單、flow 風格、註解、區塊字串、錨點與合併鍵",
    "附有行號與欄位的錯誤訊息",
    "對調按鈕可切換方向並轉換",
  ],
  body: (
    <>
      <Section title="在 JSON 與 YAML 之間轉換">
        <P>
          頁面上有兩個欄位，上方是 <strong>JSON</strong>，下方是 <strong>YAML</strong>
          。在任一欄位中輸入或貼上內容，另一個欄位就會隨之即時更新。JSON 會轉成每層縮排 2 個空格的 YAML；YAML
          則會轉成以 2 個空格美化輸出的 JSON。
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          物件會變成縮排的 <C>key: value</C> 區塊，陣列則變成以 <C>- </C>{" "}
          為項目的清單。陣列中的物件會從破折號那一行開始：
        </P>
        <Pre label="物件陣列">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          兩個欄位之間的圓形按鈕 <strong>對調</strong> 會切換方向：YAML 欄位會移到上方，而下方的 JSON
          則會從這段 YAML 重新轉換。再按一次就會讓 JSON 回到上方。無論哪個方向，兩個欄位都可以編輯。
        </P>
      </Section>

      <Section title="JSON 與 YAML 簡介">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext>{" "}
          使用大括號、方括號與加上引號的字串。<Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>{" "}
          則以縮排描述相同的資料，並被設計為 JSON 的超集，所以大多數 YAML 解析器也能讀取
          JSON。區塊風格的 YAML 就是大家在設定檔中通常手寫的形式。下表列出主要元素的對應方式：
        </P>
        <Table
          caption="JSON 與本工具寫出的 YAML"
          head={["JSON", "本工具寫出的 YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="字串會保持其型別">
        <P>
          一般字串寫出時不加引號。會被 YAML 解析器解讀成其他東西，或含有 YAML
          語法的字串，會以單引號包起來，讓 YAML 被讀回時仍然是字串：
        </P>
        <Pre label="需要引號的字串">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> 不加引號就會變成數字 1，而 <C>&apos;yes&apos;</C> 與{" "}
            <C>&apos;2024-01-01&apos;</C> 加上引號，是因為許多工具仍在使用的 YAML 1.1
            解析器會把它們讀成布林值與日期。
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> 加上引號，是因為冒號後面接空格會開始一個新的 mapping。
          </Item>
          <Item>
            空字串、空陣列與空物件會寫成 <C>&apos;&apos;</C>、<C>[]</C> 與 <C>{`{}`}</C>
            ，這樣它們就不會變成 <C>null</C>。
          </Item>
        </List>
        <P>含有換行的字串會變成 literal 區塊：</P>
        <Pre label="多行字串">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          無效的 JSON 會顯示瀏覽器解析器的訊息，例如在以 Chromium 為基礎的瀏覽器中，
          <C>{`{"name": "Ada",}`}</C> 會得到{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>。
        </P>
      </Section>

      <Section title="讀取 YAML">
        <P>
          YAML 轉 JSON 的方向使用完整的 YAML 1.2 解析器（採用 core schema 的 js-yaml）。mapping
          清單、flow 集合以及值後面的註解都能正常運作：
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="區塊字串、錨點與合併鍵">
          <P>
            <C>|</C> 會保留換行，<C>&gt;</C> 則會把多行摺疊成一行，所以在 <C>one</C> 與{" "}
            <C>two</C> 兩行上方寫 <C>folded: &gt;</C> 會得到 <C>&quot;one two\n&quot;</C>，而{" "}
            <C>literal: |</C> 會得到 <C>&quot;one\ntwo\n&quot;</C>。Docker Compose 與 CI
            檔案中常見的錨點、別名與 <C>&lt;&lt;</C> 合併鍵都會被解析：
          </P>
          <Pre label="合併鍵">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="值的型別如何決定">
          <List>
            <Item>
              只有包住整個值的引號才會被移除，所以 <C>title: &quot;It&apos;s fine&quot;</C>{" "}
              會得到 <C>&quot;It&apos;s fine&quot;</C>。
            </Item>
            <Item>
              未加引號的數字就是數字：<C>version: 1.10</C> 會得到 <C>1.1</C>。若要保留原文，請加上引號寫成{" "}
              <C>&quot;1.10&quot;</C>。
            </Item>
            <Item>
              使用的是 YAML 1.2 core schema，所以 <C>yes</C>、<C>no</C>、<C>on</C> 與{" "}
              <C>off</C> 會維持為字串，像 <C>2024-01-01</C> 這樣的日期也會維持為字串，而不會被轉換成時間戳記。
            </Item>
            <Item>
              <C>.inf</C> 與 <C>.nan</C> 在 JSON 中沒有對應的值，會變成 <C>null</C>。
            </Item>
          </List>
        </SubSection>
        <SubSection title="錯誤">
          <P>
            語法錯誤會指出行號與欄位，並在下方印出出錯的那幾行。依照 YAML 規格的要求，在同一個 mapping
            中重複的鍵是錯誤：<C>a: 1</C> 後面接著 <C>a: 2</C> 會得到{" "}
            <C>第 2 行第 1 欄：duplicated mapping key</C>。JSON 欄位只能容納一個值，所以以{" "}
            <C>---</C> 分隔多份文件的檔案會得到{" "}
            <C>expected a single document in the stream, but found more</C>；
            <ToolLink id="yaml-validator" locale="zh-Hant">YAML 驗證器</ToolLink>{" "}
            則會把這類檔案讀成陣列。
          </P>
        </SubSection>
      </Section>

      <Section title="預設保護隱私">
        <P>
          兩個方向都在你的瀏覽器中執行。本工具不會拿你的輸入發出任何網路請求，也不會儲存它，所以含有主機名稱或內部設定的設定檔都會留在你的裝置上。不過，在共用電腦上把檔案貼到任何地方之前，仍請先移除
          API key 之類的機密資訊。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>{" "}
            可以驗證並美化 JSON 這一側。
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="zh-Hant">YAML 驗證器</ToolLink>{" "}
            可以檢查 YAML 檔案，包括含有多份文件的檔案。
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="zh-Hant">TOML 轉 JSON</ToolLink>{" "}
            處理另一種常見的設定檔格式。
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="zh-Hant">XML 轉 JSON</ToolLink> 與{" "}
            <ToolLink id="csv-json" locale="zh-Hant">CSV 轉 JSON</ToolLink>{" "}
            可以轉換其他格式的資料。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hant">文字比對器</ToolLink>{" "}
            會顯示兩個版本的設定之間有哪些變更。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何將 JSON 轉換為 YAML？",
      answer:
        "把 JSON 貼到 JSON 欄位。YAML 欄位會隨著輸入即時填入，以 2 個空格縮排，物件寫成 key: value 區塊，陣列寫成破折號清單。會改變型別的字串，例如 \"1.0\" 或 \"yes\"，會加上引號。",
    },
    {
      question: "可以用這個工具將 YAML 轉換為 JSON 嗎？",
      answer:
        "可以。在 YAML 欄位中輸入或貼上 YAML，或按下「對調」把它移到上方。本工具使用完整的 YAML 1.2 解析器，所以 mapping 清單、像 [a, b] 這樣的 flow 風格、註解、| 與 > 區塊字串、錨點與合併鍵都能正常運作。重複的鍵與語法錯誤會附上行號與欄位回報。",
    },
    {
      question: "為甚麼我的字串在 YAML 中被加上了引號？",
      answer:
        "不加引號的話，YAML 解析器會把它讀成其他型別或 YAML 語法：\"1.0\" 會被讀成數字，\"yes\" 在 YAML 1.1 中會被讀成布林值，\"2024-01-01\" 會被讀成日期，\"a: b\" 會被讀成巢狀 mapping。引號能讓它在 YAML 被讀回時仍然是字串。",
    },
    {
      question: "YAML 是 JSON 的超集嗎？",
      answer:
        "YAML 1.2 的設計讓有效的 JSON 同時也是有效的 YAML，所以大多數 YAML 解析器都能直接讀取 JSON。轉換成區塊風格的 YAML 主要是為了可讀性。",
    },
  ],
};
