import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 格式化工具：線上美化或壓縮 HTML",
  features: [
    "以 Prettier 格式化 HTML，每層巢狀縮排 2 個空格",
    "正確處理行內元素、pre 區塊以及內嵌的 script 與 style",
    "移除註解與瀏覽器不會呈現的空白來壓縮 HTML",
    "格式化時會回報格式錯誤標記的行號與欄位",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化或壓縮 HTML">
        <P>
          在上方選擇模式，<strong>格式化</strong> 或 <strong>壓縮</strong>，把你的標記貼到{" "}
          <strong>HTML 輸入</strong>，然後按下 <strong>格式化 HTML</strong> 或{" "}
          <strong>壓縮 HTML</strong>。結果會以 <strong>格式化後的 HTML</strong> 或{" "}
          <strong>壓縮後的 HTML</strong>{" "}
          顯示在下方，並附有複製按鈕。切換模式會清除先前的結果，而 <strong>重設</strong>{" "}
          會清空兩個欄位。
        </P>
        <P>
          格式化會用 <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          解析標記，並將子元素縮排兩個空格。像標題或清單項目這類較短的元素會保持在同一行。空元素，也就是{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML 標準
          </Ext>{" "}
          中定義為沒有結束標籤的元素（<C>meta</C>、<C>img</C>、<C>br</C>、<C>input</C>、
          <C>link</C> 等），會以 <C>{" />"}</C> 結尾，而註解會被保留：
        </P>
        <Pre label="輸入">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="格式化 HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          對同樣的輸入進行壓縮，會移除註解與標籤之間的空白，其他內容則全部保留：
        </P>
        <Pre label="壓縮 HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="格式化如何解讀你的標記">
        <P>
          由於標記會經過解析，格式化工具知道哪些元素是行內元素。含有連結與強調的文字會一起保留為一個段落，並在 80
          個字元處換行，而不會改變瀏覽器顯示空格的位置：
        </P>
        <Pre label="格式化 HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          當兩個行內元素緊貼在一起、中間沒有空格時，加入換行會多出一個看得見的空格。因此 Prettier
          會改在標籤內換行，讓 <C>{">"}</C> 移到下一行。這看起來不太尋常，但頁面的呈現與之前完全相同：
        </P>
        <Pre label="格式化 HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          <C>{"<script>"}</C> 與 <C>{"<style>"}</C> 的內容會被當作 JavaScript 與 CSS 來格式化，所以
          script 中的 <C>{"<"}</C> 是比較運算子，而不是標籤。<C>{"<pre>"}</C>{" "}
          的內容會完整保留其空白；格式化工具只會在 <C>{"<pre>"}</C> 之後加上一個換行，而瀏覽器會忽略它：
        </P>
        <Pre label="格式化 HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="格式化 HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          解析器無法讀取的標記會被回報，而不會被格式化。以 <C>{"<div><span>x</div>"}</C>{" "}
          為例，錯誤訊息以 <C>{'Unexpected closing tag "div".'}</C> 開頭，並以位置{" "}
          <C>(1:13)</C> 結尾。不過格式化工具並不是驗證器：完整的檢查請使用{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>。
        </P>
      </Section>

      <Section title="壓縮會移除甚麼">
        <P>
          壓縮會把標記讀取為標籤、文字與原始文字。它會移除註解，把文字中每一段連續的空白縮減為一個空格，並刪除緊鄰區塊層級標籤（例如{" "}
          <C>p</C>、<C>div</C>、<C>li</C> 或 <C>body</C>）的空白，以及位於 <C>head</C>{" "}
          內各元素之間的空白，因為瀏覽器不會在這些地方呈現空白。行內元素之間則會保留一個空格，讓文字不會黏在一起：
        </P>
        <Pre label="輸入">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="壓縮 HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          在標籤內，屬性之間的空白會變成一個空格，而屬性值則依原樣保留。<C>pre</C>、
          <C>textarea</C>、<C>script</C>、<C>style</C> 與 <C>title</C> 的內容會原封不動地複製，所以一個包含{" "}
          <C>a</C>、一個換行以及縮排的 <C>b</C> 的 <C>pre</C>{" "}
          區塊會完全維持原狀。內嵌的 script 與 style 不會被壓縮；如果需要，請先用{" "}
          <ToolLink id="js-formatter" locale="zh-Hant">JavaScript</ToolLink> 或{" "}
          <ToolLink id="css-formatter" locale="zh-Hant">CSS</ToolLink> 壓縮工具處理。
        </P>
        <P>
          壓縮不會檢查標記，而且它是依照標籤名稱來判斷哪些元素是行內元素。如果你的 CSS
          把行內元素變成區塊元素或反過來，或在 <C>pre</C> 以外的元素上設定了{" "}
          <C>white-space: pre</C>，請檢查輸出中的那個部分。
        </P>
      </Section>

      <Section title="何時格式化，何時壓縮">
        <P>
          要閱讀不是你寫的標記時就進行格式化：例如頁面原始碼、框架渲染出的範本、電子郵件範本，或從瀏覽器開發者工具中複製的
          HTML。在手動編輯之前，這也是快速看清哪個元素在哪裡結束的方法。
        </P>
        <P>
          當大小比可讀性更重要時就進行壓縮，例如儲存在 JSON 字串或環境變數中的 HTML
          片段。對正式環境的頁面來說，伺服器的 gzip 或 Brotli
          壓縮通常比移除空白節省更多，而建置工具也可以同時壓縮內嵌的 script 與 style。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          格式化與壓縮都在你的瀏覽器中執行。本工具不會把你的標記傳送到任何地方、不會儲存它，也沒有分享連結，所以貼上含有內部
          URL 或客戶資料的範本並不會將它公開。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          若要在頁面中以文字形式顯示 HTML，請用{" "}
          <ToolLink id="html-encoder" locale="zh-Hant">HTML 編碼／解碼器</ToolLink>{" "}
          進行跳脫。若要把 Markdown 轉成 HTML，請使用{" "}
          <ToolLink id="markdown-html" locale="zh-Hant">Markdown 轉 HTML</ToolLink>，或在{" "}
          <ToolLink id="markdown-preview" locale="zh-Hant">Markdown 預覽</ToolLink>{" "}
          中即時查看渲染結果。對於 XML 文件與 feed，
          <ToolLink id="xml-formatter" locale="zh-Hant">XML 格式化工具</ToolLink>{" "}
          也會檢查輸入是否格式正確。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上美化 HTML？",
      answer:
        "選擇「格式化」，將 HTML 貼到輸入欄位，然後按下「格式化 HTML」。Prettier 會依每層巢狀縮排兩個空格，讓行內元素與其文字保持在一起，並格式化內嵌的 script 與 style，你可以直接複製結果。",
    },
    {
      question: "HTML 格式化工具會驗證我的 HTML 嗎？",
      answer:
        "格式化會回報它無法解析的標記，例如不相符的結束標籤，並附上行號與欄位。它不是完整的驗證器；完整驗證請使用 W3C Nu HTML Checker。壓縮則不會檢查標記。",
    },
    {
      question: "HTML 壓縮會移除甚麼？",
      answer:
        "註解、緊鄰區塊層級標籤以及位於 head 內各元素之間的空白、標籤內多餘的空格，以及文字中重複的空白（會變成單一空格）。屬性值，以及 pre、textarea、script 與 style 的內容都會保留。",
    },
    {
      question: "壓縮 HTML 會破壞我的頁面嗎？",
      answer:
        "它會保留瀏覽器預設會呈現的空白：行內元素之間的一個空格，以及 pre 與 textarea 內的所有內容。只有改變元素 display 或 white-space 的 CSS，才可能讓被移除的空格產生影響。",
    },
    {
      question: "我的 HTML 會被傳送到伺服器嗎？",
      answer:
        "不會。格式化與壓縮都在你的瀏覽器中進行，本工具不會上傳或儲存標記。",
    },
  ],
};
