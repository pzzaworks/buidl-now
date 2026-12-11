import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL 編碼與解碼工具（百分比編碼）",
  features: [
    "對文字進行百分比編碼，以便用於 URL 組成部分",
    "將百分比編碼的文字解碼回可讀的字元",
    "以 UTF-8 編碼帶重音的字母、中日韓文字與 emoji",
    "兩個可編輯的方塊，可雙向編碼與解碼",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="編碼或解碼 URL 組成部分">
        <P>
          在 <strong>已解碼的文字</strong> 中輸入內容，然後按下 <strong>編碼</strong>，即可填入{" "}
          <strong>URL 編碼後的文字</strong>。將編碼後的值貼到下方的方塊，然後按下{" "}
          <strong>解碼</strong>，即可在上方的方塊中得到可讀的文字。兩個方塊都可以編輯；
          <strong>重設</strong> 會清空它們。
        </P>
        <Table
          caption="URL 編碼範例"
          head={["解碼後", "編碼後"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          本工具使用 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          與{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          。它是設計來一次處理 URL 的一個部分：一個查詢參數值、一個路徑區段或一個片段（fragment）。
        </P>
      </Section>

      <Section title="百分比編碼如何運作">
        <P>
          URL 只能包含有限的 ASCII 字元，而其中一些字元，例如 <C>?</C>、<C>&amp;</C>、<C>=</C>、
          <C>/</C> 與 <C>#</C>，負責構成 URL 的結構。定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>{" "}
          的百分比編碼，會把任何其他位元組寫成 <C>%</C> 後面接兩個十六進位數字。文字會先轉成 UTF-8
          位元組，所以 <C>é</C>（2 個位元組）會變成 <C>%C3%A9</C>，而 emoji <C>😀</C>（4
          個位元組）會變成 <C>%F0%9F%98%80</C>。
        </P>
        <P>
          保持原樣的字元：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C> 與 <C>{"- _ . ! ~ * ' ( )"}</C>
          。其他所有字元都會被編碼，包括所有結構字元，這正是重點所在：像 <C>a+b=c&amp;d</C>{" "}
          這樣的值會被保留為一個參數，而不會被拆成好幾個。
        </P>
        <P>
          RFC 3986 只把 <C>- _ . ~</C> 列為永遠安全的字元。額外的五個字元 <C>{"! * ' ( )"}</C>{" "}
          在大多數地方都允許使用，但在某些 scheme 中具有保留意義。如果 API 以嚴格的 RFC 3986
          編碼簽署請求（OAuth 1.0 與 AWS Signature Version 4 就是如此），請把這五個字元也一併編碼。
        </P>
      </Section>

      <Section title="空格：%20 還是 +？">
        <P>
          本工具會把空格寫成 <C>%20</C>，並把 <C>+</C> 解碼為字面上的加號：<C>a+b%20c</C>{" "}
          會解碼為 <C>a+b c</C>。這對路徑與大多數 API 來說都是正確的。
        </P>
        <P>
          HTML 表單與 <C>URLSearchParams</C> 使用的是另一種格式，{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          ，其中空格會寫成 <C>+</C>。若要解碼從表單送出內容中複製來的查詢字串，請先把每個 <C>+</C>{" "}
          換成空格，或在程式碼中解碼：
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>編碼整個 URL。</strong>由於工具也會編碼 <C>:</C>、<C>/</C> 與 <C>?</C>，
            <C>https://example.com/a b?q=1</C> 會變成{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>
            ，這就不再是可用的連結了。請只編碼你要插入的值，再組合出 URL。
          </Item>
          <Item>
            <strong>解碼時輸入格式錯誤。</strong>像 <C>100%</C> 中單獨的 <C>%</C>、像{" "}
            <C>%E0%A4%A</C> 這樣被截斷的序列，或像舊式 Latin-1 寫法 <C>caf%E9</C> 這樣不是有效
            UTF-8 的位元組，都無法解碼。此時「已解碼的文字」方塊會被清空，而不會顯示錯誤。
          </Item>
          <Item>
            <strong>重複編碼。</strong>對已經編碼過的值再次編碼，會把 <C>%20</C> 變成{" "}
            <C>%2520</C>。如果你在 URL 中看到 <C>%25</C>，請先解碼一次，檢查它是否被編碼了兩次。
          </Item>
        </List>
      </Section>

      <Section title="預設保護隱私">
        <P>
          編碼與解碼都在你的瀏覽器中以內建的 JavaScript 函式執行。本工具不會透過網路傳送任何內容，也不會儲存任何東西，當
          URL 中含有權杖、簽署過的參數或電子郵件地址時，這一點特別重要。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="zh-Hant">HTML 編碼／解碼器</ToolLink>
            ，適用於放在 HTML 中而不是 URL 中的文字。
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hant">Base64 文字</ToolLink>
            ，適用於需要二進位安全的文字。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hant">Punycode 編碼／解碼器</ToolLink>
            ，適用於國際化網域名稱，它們使用自己的編碼方式，而不是百分比編碼。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="zh-Hant">Slug 產生器</ToolLink>
            ，適用於完全不需要編碼的易讀 URL 路徑。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何對字串進行 URL 編碼？",
      answer:
        "在「已解碼的文字」中輸入字串，然後按下「編碼」。除了字母、數字與 - _ . ! ~ * ' ( ) 之外，每個字元都會被替換成 % 加上其 UTF-8 位元組的十六進位值，所以空格會變成 %20。",
    },
    {
      question: "為甚麼解碼時 + 仍然是 +？",
      answer:
        "在百分比編碼中，+ 是字面上的加號。只有 HTML 表單編碼才會用 + 代表空格。解碼表單資料前，請先把 + 換成空格，或在程式碼中使用 URLSearchParams。",
    },
    {
      question: "應該用這個工具編碼整個 URL 嗎？",
      answer:
        "不應該。它也會編碼 : / ? & = 與 #，這會破壞 URL 的結構。請分別編碼每個參數值或路徑區段，再組合出 URL。",
    },
    {
      question: "為甚麼解碼結果是空的？",
      answer:
        "輸入不是有效的百分比編碼：% 後面沒有接兩個十六進位數字、序列被截斷，或位元組不是有效的 UTF-8。請修正輸入後再按一次「解碼」。",
    },
  ],
};
