import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown 預覽：邊輸入邊查看算繪結果",
  features: [
    "每次按鍵都會更新的即時預覽",
    "CommonMark 語法，另支援表格、刪除線與工作清單",
    "直接寫出的 URL 會自動轉成連結",
    "單一換行會保留為換行",
    "允許原始 HTML，並在算繪前經過清理",
    "產生的 HTML 輸出，附複製按鈕",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="即時預覽 Markdown">
        <P>
          在 <strong>Markdown 輸入</strong> 中輸入或貼上 Markdown。<strong>即時預覽</strong>{" "}
          面板會隨著輸入即時算繪，不需要按任何按鈕，下方的 <strong>產生的 HTML</strong>{" "}
          欄位則會顯示預覽背後的 HTML，可以直接複製到網頁、CMS 或電子郵件範本中。輸入為空時，預覽會改為顯示一段簡短的提示訊息。
        </P>
        <Pre label="Markdown 輸入">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="產生的 HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          除了基本語法之外，還發生了三件事：單一換行變成了 <C>{"<br>"}</C>，直接寫出的 URL 變成了連結，而{" "}
          <C>~~one~~</C> 變成了加上刪除線的文字。
        </P>
      </Section>

      <Section title="支援哪些 Markdown">
        <P>
          本工具以 <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>{" "}
          進行算繪，它遵循 <Ext href="https://spec.commonmark.org/">CommonMark 規格</Ext>，並加入了{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>{" "}
          的表格與刪除線。本工具在此之上再加入 GFM 工作清單。以下四個 markdown-it 選項是開啟的：
        </P>
        <Table
          caption="算繪選項與其效果"
          head={["選項", "效果", "範例"]}
          rows={[
            ["Line breaks", "段落中的單一換行會變成 <br>", "兩行仍維持兩行"],
            ["Linkify", "直接寫出的 URL 會變成連結", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "直引號會變成彎引號，(c) 會變成 ©，... 會變成 …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "輸入中的原始 HTML 標籤會在清理後算繪出來", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          標題、強調、連結、圖片、引言區塊、有序與無序清單、行內程式碼、圍欄式程式碼區塊、水平線以及管線表格都能算繪。指定了語言的圍欄區塊（例如{" "}
          <C>```js</C>）會在它的 <C>code</C> 元素上加上 <C>class=&quot;language-js&quot;</C>
          ，讓你自己網站上的語法上色工具可以接手處理；預覽本身不會替程式碼上色。
        </P>
      </Section>

      <Section title="工作清單">
        <P>
          以 <C>[ ]</C> 或 <C>[x]</C>（或 <C>[X]</C>）加上一個空格開頭的清單項目會變成核取方塊，就像在 GitHub 上一樣。這些核取方塊是停用的，所以它們會顯示 Markdown 中寫明的狀態，無法在預覽中勾選。同一個清單中沒有標記的項目會保留原本的項目符號。
        </P>
        <Pre label="Markdown 輸入">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="產生的 HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          這些 class 名稱與 GitHub 使用的相同，所以為 GitHub 風格工作清單撰寫的樣式表也能套用在複製出去的 HTML 上。標記必須位於項目的最前面，而且後面要接一個空格：
          <C>- [ ]x</C> 會維持為一般的清單項目，文字為 <C>[ ]x</C>。工作清單在有序、巢狀與鬆散清單中也都能使用。
        </P>
      </Section>

      <Section title="與 GitHub 的差異">
        <P>預覽結果接近 GitHub，但並不完全相同，這在推送 README 之前檢查時很重要：</P>
        <Table
          caption="預覽與 GitHub 不同之處"
          head={["輸入", "本預覽", "GitHub README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "沒有註腳；帶有定義的 [^1] 會算繪成連結", "編號註腳"],
            ["單一換行", "<br> 換行", "一個空格；兩行會接在一起"],
            [<C key="i">{'"quotes"'}</C>, "彎引號", "直引號"],
          ]}
        />
        <P>
          GitHub 在 issue 與 pull request 留言中確實會把單一換行轉成 <C>{"<br>"}</C>
          ，所以在這些地方預覽結果是一致的。若是 README 檔案，而你需要 GitHub 也會顯示的強制換行，請在行尾加上兩個空格或一個反斜線。
        </P>
      </Section>

      <Section title="原始 HTML 與安全性">
        <P>
          Markdown 允許原始 HTML，所以貼上的 README 可能含有標籤。在顯示任何內容之前，算繪出的 HTML 都會先經過{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>
          ，由它移除腳本與事件處理器屬性。markdown-it 也會拒絕為 <C>javascript:</C>{" "}
          URL 建立連結，並把它們保留為純文字：
        </P>
        <Pre label="Markdown 輸入">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="產生的 HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          「產生的 HTML」就是這個清理過的版本。如果你把它貼到其他網站，那個網站仍應清理所有非由它自己撰寫的內容。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          算繪在你的瀏覽器中進行；Markdown 不會被上傳或儲存。唯一的例外來自內容本身：像{" "}
          <C>![logo](https://example.com/logo.png)</C>{" "}
          這樣的圖片，會由你的瀏覽器從該位址載入，以便在預覽中顯示，就像網頁上的任何圖片一樣。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          若要把 Markdown 轉成 HTML 而不需要即時預覽，請使用{" "}
          <ToolLink id="markdown-html" locale="zh-Hant">
            Markdown 轉 HTML
          </ToolLink>
          。用{" "}
          <ToolLink id="readme-generator" locale="zh-Hant">
            README 產生器
          </ToolLink>{" "}
          建立專案 README，再到這裡預覽。用{" "}
          <ToolLink id="html-formatter" locale="zh-Hant">
            HTML 格式化工具
          </ToolLink>{" "}
          整理產生的標記，或用{" "}
          <ToolLink id="ascii-table" locale="zh-Hant">
            ASCII 表格產生器
          </ToolLink>{" "}
          從資料建立 Markdown 表格。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上預覽 Markdown？",
      answer:
        "在輸入欄位中輸入或貼上 Markdown。「即時預覽」會隨著輸入更新，下方的「產生的 HTML」欄位則會顯示可以複製的 HTML。",
    },
    {
      question: "預覽支援 GitHub Flavored Markdown 嗎？",
      answer:
        "大致支援。表格、刪除線、工作清單核取方塊與自動連結都能算繪。註腳則不支援，而且單一換行會變成換行，GitHub 在留言中會這樣做，但在 README 檔案中不會。",
    },
    {
      question: "可以在 Markdown 中使用 HTML 嗎？",
      answer:
        "可以。原始 HTML 標籤會被算繪，但輸出會先經過清理，所以腳本、事件處理器屬性與 javascript: 連結會被移除或保留為文字。",
    },
    {
      question: "為甚麼我的引號在 HTML 中看起來不一樣？",
      answer:
        "typographer 選項是開啟的，所以直引號會變成彎引號，(c) 和 ... 這類序列會變成 © 和 …。GitHub 不會這樣做。",
    },
    {
      question: "我的 Markdown 會被送到伺服器嗎？",
      answer:
        "不會。它在你的瀏覽器中算繪，也不會被儲存。Markdown 中引用的圖片會從它們的 URL 載入，以便預覽顯示。",
    },
  ],
};
