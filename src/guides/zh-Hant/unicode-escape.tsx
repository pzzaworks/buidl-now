import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode 跳脫與還原：\\u、\\U、CSS 與 HTML",
  features: [
    "把文字跳脫為 JavaScript \\uXXXX、Python \\u / \\U、CSS \\XXXX 或 HTML &#x...; 序列",
    "把同樣的四種格式解碼回文字",
    "支援 emoji 與其他超過 U+FFFF 的字元，在 JavaScript 中以代理對表示",
    "可選擇跳脫每個字元，包括 ASCII",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="跳脫或還原 Unicode 文字">
        <P>
          選擇<strong>編碼</strong>或<strong>解碼</strong>，挑選一種
          <strong>跳脫格式</strong>（<strong>JavaScript</strong>、<strong>Python</strong>、
          <strong>CSS</strong> 或 <strong>HTML</strong>），貼上你的文字，然後按下輸入欄位下方的
          <strong>編碼</strong>或<strong>解碼</strong>按鈕。格式按鈕下方的那一行會顯示所選格式的語法。結果會出現在<strong>跳脫後的輸出</strong>或<strong>已解碼的文字</strong>中，並附有複製按鈕。
        </P>
        <P>
          編碼時，可列印的 ASCII 字元（從空格到 <C>~</C>，即 U+0020 到 U+007E）會保持原樣，其他所有字元都會被跳脫，包括換行與 Tab。勾選
          <strong>編碼所有字元（包含 ASCII）</strong>即可跳脫每一個字元。
        </P>
        <Table
          caption="文字 café 😀 加上一個換行，以各種格式跳脫的結果"
          head={["格式", "跳脫後的輸出"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          勾選「編碼所有字元」時，<C>Hi!</C> 在 JavaScript 中會變成 <C>{"\\u0048\\u0069\\u0021"}</C>，在 CSS 中會變成 <C>{"\\48 \\69 \\21 "}</C>，在 HTML 中則會變成 <C>{"&#x48;&#x69;&#x21;"}</C>。
        </P>
      </Section>

      <Section title="四種格式">
        <List>
          <Item>
            <strong>JavaScript</strong>：<C>{"\\u"}</C> 加上剛好四個十六進位數字，這是{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript 字串常值
            </Ext>{" "}
            與 JSON 字串（
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>）的語法。超過 U+FFFF 的字元無法以四位數字表示，所以會寫成它的 UTF-16 代理對：😀（U+1F600）會變成 <C>{"\\ud83d\\ude00"}</C>。
          </Item>
          <Item>
            <strong>Python</strong>：基本多文種平面內的字元使用 <C>{"\\u"}</C> 加四位數字，超出的部分則使用 <C>{"\\U"}</C> 加八位數字，如{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              Python 的跳脫序列
            </Ext>
            所述。😀 會變成 <C>{"\\U0001f600"}</C>。
          </Item>
          <Item>
            <strong>CSS</strong>：一個反斜線加上一到六個十六進位數字，後面再接一個結束跳脫的空格，依據{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>。
            這個空格屬於跳脫序列的一部分，不會被顯示出來。因此在 <C>café 😀</C> 中，本工具輸出的{" "}
            <C>{"\\e9"}</C> 跳脫序列後面會接兩個空格：一個用來結束跳脫，另一個則是文字中原有的空格。
          </Item>
          <Item>
            <strong>HTML</strong>：十六進位的數值字元參照，也就是{" "}
            <C>{"&#x"}</C>、碼位與 <C>;</C>，定義於{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML 標準
            </Ext>
            。
          </Item>
        </List>
        <P>四種格式在編碼時都以小寫書寫十六進位數字，解碼時則大小寫皆可接受。</P>
      </Section>

      <Section title="解碼接受哪些內容">
        <Table
          caption="解碼範例"
          head={["格式", "跳脫後的輸入", "已解碼的文字"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          JavaScript 輸入中的代理對會被重新合併成一個字元。HTML 模式同時能讀取十六進位（<C>{"&#x48;"}</C>）與十進位（<C>{"&#105;"}</C>）參照。所選格式無法辨識的任何內容都會保持不變：
        </P>
        <List>
          <Item>
            JavaScript 的 <C>{"\\u{1F600}"}</C> 與 <C>{"\\x41"}</C> 形式，以及像 <C>{"\\n"}</C> 這樣的跳脫序列。
          </Item>
          <Item>
            Python 的具名跳脫序列，例如 <C>{"\\N{BULLET}"}</C>。
          </Item>
          <Item>
            具名的 HTML 實體，例如 <C>{"&amp;"}</C> 或 <C>{"&eacute;"}</C>；常見的實體請使用
            <ToolLink id="html-encoder" locale="zh-Hant">HTML 編碼／解碼器</ToolLink>。
          </Item>
        </List>
        <P>
          指向超過 U+10FFFF 碼位的序列，例如 CSS 跳脫序列{" "}
          <C>{"\\110000"}</C>，無法被解碼，輸出會顯示{" "}
          <C>錯誤：無效的輸入</C>。
        </P>
      </Section>

      <Section title="常見用途">
        <List>
          <Item>
            <strong>找出看不見的字元。</strong>把一個怎麼都比對不到的字串編碼，零寬度空格就會顯示為 <C>{"\\u200b"}</C>，不換行空格則會顯示為{" "}
            <C>{"\\u00a0"}</C>。
          </Item>
          <Item>
            <strong>只允許 ASCII 的原始碼檔案。</strong>有些建置工具、Java properties 檔案與較舊的系統，需要把非 ASCII 文字寫成 <C>{"\\uXXXX"}</C> 跳脫序列。
          </Item>
          <Item>
            <strong>CSS 圖示與內容。</strong>圖示字型與 <C>content</C> 屬性經常以碼位指稱字元，例如用 <C>{'content: "\\2192"'}</C> 表示 →。
          </Item>
          <Item>
            <strong>閱讀日誌與 JSON。</strong>序列化工具經常會跳脫非 ASCII 文字；把它解碼就能讀到原文。
          </Item>
        </List>
        <P>
          編碼只會跳脫可列印 ASCII 範圍以外的字元。它不會跳脫引號或反斜線，所以輸出本身並不是完整的字串常值；若需要完整的字串常值，請再搭配使用
          <ToolLink id="escape-unescape" locale="zh-Hant">跳脫／還原</ToolLink>工具。
        </P>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          跳脫與還原都在你的瀏覽器中執行。本工具不會透過網路傳送任何東西，也不會儲存任何東西。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink>：處理百分比編碼的 UTF-8 位元組。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hant">Punycode 編碼／解碼器</ToolLink>：處理國際化網域名稱。
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="zh-Hant">Hex 編碼／解碼器</ToolLink>與
            <ToolLink id="binary-text" locale="zh-Hant">二進位編碼／解碼器</ToolLink>：以位元組層級檢視文字。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把文字轉換為 \\u 跳脫序列？",
      answer:
        "選擇「編碼」與 JavaScript 格式，貼上文字，然後按下「編碼」。可列印 ASCII 範圍以外的字元會變成 \\uXXXX，例如 é 會變成 \\u00e9。",
    },
    {
      question: "emoji 在 JavaScript 中是如何跳脫的？",
      answer:
        "會寫成由兩個 \\u 跳脫序列組成的 UTF-16 代理對，因為 \\u 只接受剛好四個十六進位數字。😀（U+1F600）會變成 \\ud83d\\ude00。在 Python 中則是 \\U0001f600。",
    },
    {
      question: "如何解碼 \\u0048\\u0069？",
      answer:
        "選擇「解碼」與 JavaScript 或 Python 格式，貼上已跳脫的文字，然後按下「解碼」。\\u0048\\u0069 會解碼為 Hi。",
    },
    {
      question: "為甚麼 CSS 輸出的每個跳脫序列後面都有一個空格？",
      answer:
        "在 CSS 中，十六進位跳脫序列最多可以有六位數字，後面接的一個空格用來結束跳脫。這個空格是跳脫序列的一部分，不會顯示在頁面上。",
    },
  ],
};
