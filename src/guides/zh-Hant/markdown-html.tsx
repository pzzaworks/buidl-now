import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown 轉 HTML 轉換器，也能將 HTML 轉回 Markdown",
  features: [
    "輸入時即時將 Markdown 轉成 HTML，支援 GitHub Flavored Markdown 表格與刪除線",
    "輸入時即時將 HTML 轉成 Markdown，使用 ATX 標題與圍欄程式碼區塊",
    "由 Markdown 產生的 HTML 會經過清理：指令碼、事件處理屬性和 javascript: 連結都會被移除",
    "交換按鈕可對調兩個欄位的內容",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="雙向轉換 Markdown 與 HTML">
        <P>
          頁面上有兩個欄位，上方是 <strong>Markdown</strong>，下方是 <strong>HTML</strong>
          。在任一欄位中輸入或貼上內容，另一個欄位就會在每次按鍵時重新改寫，所以沒有轉換按鈕。兩者之間的圓形{" "}
          <strong>交換</strong>{" "}
          按鈕會原封不動地對調兩段文字，不會重新轉換；當你想把結果移到另一個欄位並從那裡繼續編輯時，它很好用。
        </P>
        <P>
          清除一個欄位也會同時清除另一個，所以絕不會顯示已經不相符的結果。如果解析器擲出錯誤，另一個欄位會被清空，訊息則會顯示在兩個欄位之間的紅色方框中。
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="它讀取的是哪種 Markdown 風格">
        <P>
          Markdown 轉 HTML 使用 <Ext href="https://marked.js.org/">marked</Ext>{" "}
          解析器的預設設定，它遵循 <Ext href="https://spec.commonmark.org/">CommonMark</Ext>，再加上{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> 擴充功能。實際上這代表：
        </P>
        <List>
          <Item>
            管線表格會變成帶有 <C>{"<thead>"}</C> 和 <C>{"<tbody>"}</C> 的 <C>{"<table>"}</C>。
          </Item>
          <Item>
            <C>~~old~~ new</C> 會變成 <C>{"<p><del>old</del> new</p>"}</C>。
          </Item>
          <Item>
            帶有語言的圍欄，例如 <C>```js</C>，會在 <C>{"<code>"}</C> 元素上加入{" "}
            <C>class=&quot;language-js&quot;</C>，可以直接交給語法上色工具使用。
          </Item>
          <Item>
            段落中的單一換行在 HTML 中會保留為換行字元，而不會變成 <C>{"<br>"}</C>：分成兩行的{" "}
            <C>line one</C> 和 <C>line two</C> 仍會留在同一個 <C>{"<p>"}</C>{" "}
            中。要斷行的話，請在行尾加上兩個空格或一個反斜線，或空一行。
          </Item>
        </List>
      </Section>

      <Section title="HTML 轉 Markdown">
        <P>
          反向轉換使用 <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>，設定為輸出{" "}
          <C>#</C> 風格的標題、圍欄程式碼區塊，並以 <C>*</C> 表示強調。清單使用 <C>*</C>{" "}
          加上三個空格，所有 Markdown 轉譯器都能接受。
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          在 Markdown 中具有特殊意義的字元出現在一般文字中時會被跳脫：
          <C>{"<p>Use * and _ literally</p>"}</C> 會變成 <C>Use \* and \_ literally</C>。
        </P>
      </Section>

      <Section title="來回轉換時會遺失的內容">
        <P>
          Markdown 的功能比 HTML 少，所以把 HTML 轉成 Markdown 時，任何沒有 Markdown
          對應寫法的內容都會遺失。以下案例直接取自轉換器的結果：
        </P>
        <Table
          caption="轉成 Markdown 時會改變的 HTML"
          head={["HTML 輸入", "Markdown 輸出", "原因"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "每個儲存格各自成為一個段落",
              "這裡使用的 HTML 轉 Markdown 規則不包含表格",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "粗體和斜體會保留，刪除線會被捨棄",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "沒有 Markdown 形式的標籤只會保留其中的文字",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "script 和 style 區塊屬於程式碼，所以會被完全排除",
            ],
          ]}
        />
      </Section>

      <Section title="Markdown 中的原始 HTML 會經過清理">
        <P>
          Markdown 允許原始 HTML，而解析器會依照 CommonMark 的要求將它原樣輸出。由於 HTML
          欄位的內容是要貼到網頁中使用的，產生的 HTML 在顯示前會先經過{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>{" "}
          處理，欄位下方的註記也會說明這一點。指令碼、<C>iframe</C> 元素、<C>onerror</C>{" "}
          這類事件處理屬性，以及 <C>javascript:</C> 連結目標都會被移除；<C>{"<kbd>"}</C>、
          <C>{"<details>"}</C> 和 <C>{"<img>"}</C> 這類無害的標籤則會保留。
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          只含有 <C>{"<script>alert(1)</script>"}</C> 的 Markdown 欄位會得到空白的 HTML
          欄位。清理也會將標記正規化：屬性值一律加上引號，而解析器跳脫過的 <C>&quot;</C>{" "}
          這類字元，在 HTML 允許的地方會寫成一般字元。你自己在 HTML
          欄位中輸入或貼上的內容不會經過清理，因為那段文字只會被轉換成 Markdown。
        </P>
      </Section>

      <Section title="常見用途">
        <List>
          <Item>把 README 或變更日誌的項目轉成 HTML，用於網站、電子報或 CMS 欄位。</Item>
          <Item>把 CMS 或富文字編輯器中的頁面轉成 Markdown，放進文件儲存庫。</Item>
          <Item>檢查一段 Markdown 會如何被解析，例如清單或程式碼圍欄是否能被辨識。</Item>
        </List>
        <P>
          要查看轉譯後的結果而不是 HTML 原始碼，請使用{" "}
          <ToolLink id="markdown-preview" locale="zh-Hant">
            Markdown 預覽
          </ToolLink>
          。要為產生的 HTML 加上縮排，請把它貼到{" "}
          <ToolLink id="html-formatter" locale="zh-Hant">
            HTML 格式化工具
          </ToolLink>
          ；要在網頁上以純文字顯示 HTML，請用{" "}
          <ToolLink id="html-encoder" locale="zh-Hant">
            HTML 編碼／解碼器
          </ToolLink>{" "}
          將它跳脫。要從頭開始寫 README 嗎？{" "}
          <ToolLink id="readme-generator" locale="zh-Hant">
            README 產生器
          </ToolLink>{" "}
          會幫你建立 Markdown。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          兩個轉換器都是在你的瀏覽器中執行的 JavaScript
          函式庫。本工具不會用你的文字發出任何網路請求，也不會儲存它，所以草稿、內部文件和尚未發表的文章都會留在你的裝置上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Markdown 轉換成 HTML？",
      answer:
        "把 Markdown 貼到 Markdown 欄位。HTML 會隨著輸入即時出現在 HTML 欄位中，採用 CommonMark 規則，再加上 GitHub Flavored Markdown 的表格與刪除線。",
    },
    {
      question: "可以把 HTML 轉回 Markdown 嗎？",
      answer:
        "可以。把 HTML 貼到 HTML 欄位，Markdown 欄位就會隨著輸入即時改寫，使用 # 標題、圍欄程式碼區塊，並以 * 表示強調和清單項目。",
    },
    {
      question: "為甚麼轉成 Markdown 時我的 HTML 表格不見了？",
      answer:
        "這裡使用的 HTML 轉 Markdown 規則不支援表格，所以每個儲存格的文字都會各自成為一個段落。刪除線和 span 這類樣式標籤也會被捨棄，只保留其中的文字。",
    },
    {
      question: "轉換器會移除 Markdown 中的 script 標籤嗎？",
      answer:
        "會。由 Markdown 產生的 HTML 會以 DOMPurify 清理，所以 script 標籤、iframe、onerror 這類事件處理屬性，以及 javascript: 連結都會被移除。kbd、details 和 img 這類無害的 HTML 則會保留。",
    },
    {
      question: "我的文字會被上傳到任何地方嗎？",
      answer: "不會。兩種轉換都在你的瀏覽器中執行，本工具不會傳送或儲存你的輸入。",
    },
  ],
};
