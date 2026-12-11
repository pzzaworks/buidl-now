import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 格式化與壓縮工具",
  features: [
    "以 Prettier 格式化 CSS：每行一個宣告，巢狀區塊會縮排",
    "移除註解與 CSS 會忽略的空白來壓縮 CSS",
    "字串、url() 值以及有意義的選擇器空格都完整保留",
    "格式化時會回報語法錯誤，並附上行號與欄號",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化或壓縮 CSS">
        <P>
          在上方選擇 <strong>格式化</strong> 或 <strong>壓縮</strong>，把樣式表貼到{" "}
          <strong>CSS 輸入</strong>，再按下方與模式同名的按鈕。結果會出現在{" "}
          <strong>格式化後的 CSS</strong> 或 <strong>壓縮後的 CSS</strong>{" "}
          中，並附有複製按鈕。切換模式會清除結果，而 <strong>重設</strong> 會清空兩個欄位。
        </P>
        <Pre label="CSS 輸入">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="格式化後的 CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="格式化的運作方式">
        <P>
          格式化會用 <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          解析樣式表並重新輸出：選擇器清單中的每個選擇器各佔一行，每個宣告各佔一行，冒號後面加一個空格並以分號結尾，而每多一層巢狀就多縮排兩個空格。這也包括{" "}
          <C>@media</C> 與 <C>@supports</C> 內的規則，以及原生的 CSS 巢狀語法：
        </P>
        <Pre label="格式化後的 CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="格式化後的 CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          註解會保留。字串與 <C>url()</C> 值會照原樣保留，所以 <C>{`content: "a;b"`}</C>{" "}
          或 data URL 中的分號都會留在原位：
        </P>
        <Pre label="格式化後的 CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          由於樣式表會被解析，無效的 CSS 會被回報而不是被格式化：<C>{".a { color: red"}</C>{" "}
          會顯示 <C>CssSyntaxError: Unclosed block (1:1)</C>。
        </P>
      </Section>

      <Section title="壓縮會移除甚麼">
        <P>
          壓縮會逐個 token 讀取樣式表。它會刪除註解（包括以 <C>{"/*!"}</C>{" "}
          標示的授權註解）、換行與縮排，並移除 <C>{"{"}</C>、<C>{"}"}</C>、<C>;</C>、<C>,</C>、
          <C>{">"}</C> 與 <C>~</C> 前後的空白、<C>:</C> 與 <C>(</C> 之後的空白，以及 <C>)</C>{" "}
          與 <C>!</C> 之前的空白。其他連續的空白會變成單一空格，所以像 <C>4px 8px</C>{" "}
          這樣的值，以及 <C>calc()</C> 在 <C>+</C> 和 <C>-</C> 前後需要的空格，都會保留它們的分隔符號。
        </P>
        <Pre label="CSS 輸入">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="壓縮後的 CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          字串、<C>url()</C> 值與跳脫字元都會原封不動地複製。冒號前面的空格會保留，因為在選擇器中它是後代組合器：
          <C>.list :first-child</C>（<C>.list</C> 內任何的第一個子元素）和{" "}
          <C>.list:first-child</C> 並不相同。
        </P>
        <Pre label="壓縮後的 CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          壓縮不會檢查語法，也不會改寫值：顏色、單位、零以及規則的最後一個分號都會照原樣保留，重複的規則也不會合併。像{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> 或{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext>{" "}
          這類建置工具會做得更多，通常也能省下更多空間。伺服器還會在此之上以 gzip 或 Brotli 壓縮 CSS，這能有效縮減重複的空白，所以壓縮最重要的場合是行內樣式以及有大小限制的環境。
        </P>
      </Section>

      <Section title="CSS 空白的運作方式">
        <P>
          在字串之外，CSS 會把任何連續的空格、Tab 與換行都視為單一空格，而在大括號、分號與逗號前後，空白是可有可無的。這就是為甚麼兩種模式都能自由改變排版而不改變意義。例外是後代組合器（選擇器中的空格本身就是一個運算子），以及{" "}
          <C>calc()</C> 中的 <C>+</C> 與 <C>-</C> 運算子，它們前後都需要空格。相關規則記載於{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>格式化與壓縮都在你的瀏覽器中執行。本工具不會透過網路傳送任何資料，也不會儲存任何內容。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="html-formatter" locale="zh-Hant">
              HTML 格式化工具
            </ToolLink>{" "}
            和{" "}
            <ToolLink id="js-formatter" locale="zh-Hant">
              JavaScript/TypeScript 格式化工具
            </ToolLink>{" "}
            處理頁面的其他部分。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="color-converter" locale="zh-Hant">
              顏色轉換器
            </ToolLink>{" "}
            處理 HEX、RGB 與 HSL 值。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="box-shadow-generator" locale="zh-Hant">
              Box Shadow 產生器
            </ToolLink>
            、
            <ToolLink id="gradient-generator" locale="zh-Hant">
              漸層產生器
            </ToolLink>{" "}
            和{" "}
            <ToolLink id="border-radius-generator" locale="zh-Hant">
              Border Radius 產生器
            </ToolLink>{" "}
            以視覺化方式撰寫宣告。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上格式化 CSS？",
      answer:
        "選擇「格式化」，貼上 CSS，再按「格式化」。Prettier 會把每個宣告放在各自的一行，以 2 個空格縮排巢狀區塊，並照原樣保留註解、字串與 url() 值。",
    },
    {
      question: "如何壓縮 CSS？",
      answer:
        "選擇「壓縮」，貼上 CSS，再按「壓縮」。註解、換行以及 CSS 會忽略的空白都會被移除，而字串、url() 值以及後代選擇器的空格都會保留。",
    },
    {
      question: "格式化工具會驗證我的 CSS 嗎？",
      answer:
        "格式化會：它會解析樣式表，並顯示語法錯誤（例如未關閉的區塊）以及錯誤所在的行號與欄號。壓縮則不會檢查語法。",
    },
    {
      question: "壓縮會弄壞我的 CSS 嗎？",
      answer:
        "它的設計就是不會。它只會移除 CSS 會忽略的註解與空白，並保留字串、url() 值、虛擬類別前面的後代組合器，以及 calc() 需要的空格。",
    },
  ],
};
