import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML 轉 JSON，以及 JSON 轉回 TOML",
  features: [
    "輸入時即時把 TOML 轉成 JSON，以 2 個空格縮排",
    "輸入時即時把 JSON 轉成 TOML，支援表與表陣列",
    "TOML 1.0 剖析，包含混合型別陣列、本地時間與 64 位元整數",
    "剖析錯誤會引用出錯的那一行，並在問題處下方標上插入符號",
    "交換按鈕可互換兩個欄位的內容",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="TOML 與 JSON 雙向轉換">
        <P>
          把 TOML 貼到 <strong>TOML</strong> 欄位，下方的 <strong>JSON</strong> 欄位就會在你輸入時自動填入，並以 2 個空格縮排。反過來也行：編輯 JSON，TOML 就會被重新寫出。圓形的<strong>交換</strong>按鈕會互換兩邊的文字，但不會進行轉換。當你正在輸入的文字無法剖析時，錯誤訊息會出現在兩個欄位之間，另一邊則保留上一次成功的結果。
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          每個 <C>[table]</C> 標頭都會變成巢狀的 JSON 物件，而像{" "}
          <C>{"{ version = \"1.0\" }"}</C> 這樣的行內表也會變成物件。以重複的 <C>[[servers]]</C> 標頭寫成的表陣列，會變成由物件組成的 JSON 陣列。
        </P>
      </Section>

      <Section title="JSON 轉 TOML">
        <P>
          簡單的值會先寫出，接著每個巢狀物件各成為一個 <C>[section]</C>，而由物件組成的陣列則會變成 <C>[[array]]</C> 區塊：
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          數字會以單純的數字寫出，所以 <C>8080</C> 仍然是 <C>8080</C>。TOML 沒有 null，所以 JSON 中任何位置的 <C>null</C> 都會讓轉換停止，並顯示指出它的訊息，例如 <C>TOML 沒有 null 值。請刪除 servers[0].ip 或為其指定值。</C>{" "}
          請移除該鍵，或為它指定一個值，例如空字串。
        </P>
      </Section>

      <Section title="TOML 型別如何對應到 JSON">
        <P>
          TOML 的型別比 JSON 多，所以有些值在輸出時會改變形式。剖析器是{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>，它實作了{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>，包括像 <C>{`a = [1, "x"]`}</C> 這樣混合型別的陣列。
        </P>
        <Table
          caption="TOML 值與本工具產生的 JSON"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          日期與時間會變成保留原本形式的字串：帶時差的日期時間會保留其時差，本地日期時間、日期與時間則維持本地形式，並加上毫秒。
          <C>inf</C> 與 <C>nan</C> 沒有對應的 JSON 形式，會輸出為 <C>null</C>。
        </P>
        <P>
          TOML 整數是 64 位元的，所以像 <C>-9223372036854775808</C> 這樣的值會以完整的每一位數寫入 JSON。許多 JSON 讀取器，包括 JavaScript 的{" "}
          <C>JSON.parse</C>，都會把大於 2^53 的整數四捨五入，所以請用能保留大整數的剖析器讀取這類值，或把它們當成文字處理。
        </P>
      </Section>

      <Section title="錯誤與邊界情況">
        <P>
          TOML 錯誤會先說明問題，再引用出錯處附近的幾行並附上行號，並在該欄下方標上插入符號：
        </P>
        <Pre label="TOML 錯誤">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          重複定義同一個鍵，例如 <C>a = 1</C> 之後又寫 <C>a = 2</C>，會得到{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>。
        </P>
        <List>
          <Item>
            <strong>最上層。</strong>TOML 文件一定是一個表，所以 JSON 必須是物件。<C>[1,2]</C> 會得到{" "}
            <C>TOML 文件是一個表，因此 JSON 必須是物件。</C>
          </Item>
          <Item>
            <strong>看起來是整數的浮點數。</strong><C>{`{"n":1.0}`}</C> 會變成整數 <C>n = 1</C>，因為 JSON 不會保留 1.0 與 1 之間的差別。
          </Item>
          <Item>
            <strong>點分隔的鍵。</strong><C>a.b.c = 1</C> 會展開為巢狀物件：
            <C>{`{"a": {"b": {"c": 1}}}`}</C>。
          </Item>
        </List>
        <P>
          無效的 JSON 會顯示瀏覽器自身剖析器的訊息，例如{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>。
          <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>可以幫你找出出錯的位置。
        </P>
      </Section>

      <Section title="TOML 會出現在哪裡">
        <P>
          Rust 的 <C>Cargo.toml</C>、Python 的 <C>pyproject.toml</C>、Foundry 的{" "}
          <C>foundry.toml</C>，以及 Hugo 與 Netlify 的設定檔都是 TOML。把它轉成 JSON，可以快速看出它真正的結構、確認像 <C>a.b.c = 1</C>{" "}
          這樣的點分隔鍵會展開成甚麼，或把這些值餵給只能讀取 JSON 的指令碼。若是 YAML 設定檔，請使用
          <ToolLink id="json-yaml" locale="zh-Hant">JSON 轉 YAML</ToolLink>，或用
          <ToolLink id="yaml-validator" locale="zh-Hant">YAML 驗證器</ToolLink>檢查語法。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          剖析與轉換都在你的瀏覽器中執行。本工具不會透過網路傳送任何東西，也不會保留任何東西，所以含有主機名稱或金鑰的設定檔都會留在你的裝置上。在把設定檔貼到任何你無法掌控的地方之前，請先移除其中真正的機密資訊。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 TOML 轉換為 JSON？",
      answer:
        "把 TOML 貼到 TOML 欄位。JSON 會在你輸入時出現在下方，表會成為巢狀物件，表陣列則會成為由物件組成的陣列。",
    },
    {
      question: "轉換器支援哪個 TOML 版本？",
      answer:
        "TOML 1.0。像 [1, \"x\"] 這樣混合型別的陣列、像 07:32:00 這樣的本地時間，以及 64 位元整數都能讀取，而且大於 2^53 的整數在 JSON 中會保留每一位數。",
    },
    {
      question: "把 JSON 轉換為 TOML 時，null 值會怎麼處理？",
      answer:
        "TOML 沒有 null，所以轉換會停止，並顯示指出第一個 null 的訊息，例如 servers[0].ip。移除該鍵或為它指定一個值後，TOML 就會出現。",
    },
    {
      question: "TOML 日期是如何轉換為 JSON 的？",
      answer:
        "它們會變成保留原本形式的字串。像 1979-05-27T00:32:00-07:00 這樣帶時差的日期時間會得到 1979-05-27T00:32:00.000-07:00，而單純的日期則維持 1979-05-27。",
    },
    {
      question: "我的設定檔會被傳送到伺服器嗎？",
      answer: "不會。轉換在你的瀏覽器中執行，本工具不會上傳或儲存你的輸入。",
    },
  ],
};
