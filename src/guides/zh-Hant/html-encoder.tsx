import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 實體編碼與解碼工具",
  features: [
    "把 & < > \" ' 與 / 跳脫成 HTML 實體",
    "把相同的實體（以及 &apos;）解碼回字元，一次解開一層",
    "兩個可編輯的欄位，可雙向編碼與解碼",
    "非 ASCII 文字維持不變",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="編碼或解碼 HTML 實體">
        <P>
          本工具有兩個欄位。在 <strong>純文字</strong> 中輸入或貼上內容，按{" "}
          <strong>編碼</strong>，<strong>HTML 編碼後的文字</strong>{" "}
          就會填入跳脫後的版本。把跳脫過的文字貼到下方欄位並按 <strong>解碼</strong>
          ，就能在上方欄位取回原本的字元。兩個欄位都可以持續編輯，所以你可以來回切換；
          <strong>重設</strong> 會清空兩者。
        </P>
        <Pre label="純文字">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML 編碼後的文字">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          把編碼後的版本貼到網頁中，會把標記以文字顯示出來，而不是建立一個連結。文件就是這樣顯示 HTML 原始碼的，範本也是這樣防止使用者輸入變成標籤。
        </P>
      </Section>

      <Section title="哪些字元會被編碼">
        <Table
          caption="編碼器會取代的字元"
          head={["字元", "實體", "為甚麼重要"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "每個實體都以它開頭，所以字面上的 & 必須最先跳脫"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "開始一個標籤"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "結束一個標籤"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "結束以雙引號包住的屬性值"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "結束以單引號包住的屬性值"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML 並不要求；為了多一層保險而跳脫，沒有壞處"],
          ]}
        />
        <P>
          其他所有字元都會原樣通過，包括帶重音的字母、符號與表情符號：<C>café © 2024 →</C>{" "}
          會完全維持原樣。對於以 UTF-8 提供的網頁來說這是正確的，而現今幾乎所有網頁都是如此。本工具不會把字元轉成像{" "}
          <C>{"&copy;"}</C> 或 <C>{"&eacute;"}</C> 這樣的具名實體。
        </P>
        <P>
          實體（也稱為字元參照）的規則記載於{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          。
        </P>
      </Section>

      <Section title="解碼能理解哪些內容">
        <P>
          解碼只會還原編碼器產生的實體，外加 <C>{"&apos;"}</C>：<C>{"&amp;"}</C>、
          <C>{"&lt;"}</C>、<C>{"&gt;"}</C>、<C>{"&quot;"}</C>、<C>{"&#39;"}</C>、
          <C>{"&#x2F;"}</C> 與 <C>{"&apos;"}</C>。所以{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> 會變成{" "}
          <C>{"<p>Fish & Chips</p>"}</C>。
        </P>
        <P>它不是完整的 HTML 實體解碼器。下列內容會維持原樣：</P>
        <List>
          <Item>
            其他具名實體，例如 <C>{"&copy;"}</C>、<C>{"&nbsp;"}</C> 或 <C>{"&eacute;"}</C>。
          </Item>
          <Item>
            以其他寫法表示的數字參照，例如 <C>{"&#60;"}</C>、<C>{"&#x27;"}</C> 或小寫的{" "}
            <C>{"&#x2f;"}</C>。
          </Item>
          <Item>
            大小寫不同的實體，例如 <C>{"&QUOT;"}</C>。
          </Item>
        </List>
        <P>
          解碼剛好移除一層跳脫，所以它是編碼的反向操作。被跳脫兩次的文字{" "}
          <C>{"&amp;lt;b&amp;gt;"}</C> 會變成 <C>{"&lt;b&gt;"}</C>；再解碼一次這個結果則會得到{" "}
          <C>{"<b>"}</C>。這讓你很容易看出一個值被跳脫了幾次。若要處理任何字元的數字參照，
          <ToolLink id="unicode-escape" locale="zh-Hant">
            Unicode 跳脫編碼器
          </ToolLink>{" "}
          在它的 HTML 模式中可以解碼 <C>{"&#x...;"}</C> 與 <C>{"&#...;"}</C> 形式。
        </P>
      </Section>

      <Section title="跳脫與 XSS">
        <P>
          當使用者輸入以標記的形式進入網頁時，就會發生跨網站指令碼攻擊（XSS）。把輸入編碼後，
          <C>{"<script>alert(1)</script>"}</C> 會變成{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>，瀏覽器會把它顯示為文字，永遠不會執行。
        </P>
        <P>
          這種跳脫保護兩個地方：標籤之間的文字，以及引號內的屬性值。它無法讓輸入在 <C>{"<script>"}</C>{" "}
          區塊、像 <C>onclick</C> 這樣的事件處理器、URL（<C>javascript:</C>{" "}
          連結根本不需要任何特殊字元）、CSS 或沒有引號的屬性中變得安全。
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          涵蓋了每種情境的規則。
        </P>
        <P>
          在應用程式的程式碼中，請優先使用框架替你做的跳脫：React、Vue、Angular、Svelte 以及大多數伺服器端範本引擎，預設都會跳脫內插的值。本工具適合用在一次性的工作上，例如在文件中撰寫 HTML 範例、為 CMS 欄位準備程式碼片段，或檢查某個值跳脫後的樣子。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>編碼與解碼都只是在你瀏覽器中進行的簡單文字取代。本工具不會透過網路傳送任何資料，也不會儲存任何內容。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hant">
              URL 編碼／解碼器
            </ToolLink>
            ，用於放在 URL 或查詢字串中的值。
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="zh-Hant">
              跳脫／還原
            </ToolLink>
            ，以反斜線序列（例如 <C>{"\\n"}</C> 與 <C>{'\\"'}</C>）跳脫與還原字串，就像字串常值中那樣。
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="zh-Hant">
              HTML 格式化工具
            </ToolLink>
            ，在跳脫之前先縮排標記。
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="zh-Hant">
              Markdown 轉 HTML
            </ToolLink>
            ，一開始就用來產生標記。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何跳脫 HTML 特殊字元？",
      answer:
        "把文字貼到「純文字」並按「編碼」。字元 & < > \" ' 與 / 會被取代為 &amp; &lt; &gt; &quot; &#39; 與 &#x2F;，其他所有內容都維持不變。",
    },
    {
      question: "如何解碼 HTML 實體？",
      answer:
        "把編碼後的文字貼到「HTML 編碼後的文字」並按「解碼」。它會解碼 &amp; &lt; &gt; &quot; &#39; &#x2F; 與 &apos;。其他具名與數字實體（例如 &copy; 或 &#60;）都會維持原樣。",
    },
    {
      question: "HTML 編碼能防止 XSS 嗎？",
      answer:
        "它能防止標籤之間的文字以及有引號的屬性值中的 XSS。在 script 區塊、事件處理器屬性、URL、CSS 或沒有引號的屬性中則不夠，這些地方各自需要自己的編碼或驗證方式。",
    },
    {
      question: "為甚麼帶重音的字母和表情符號不會被編碼？",
      answer:
        "它們在 HTML 中沒有特殊意義。在以 UTF-8 提供的網頁上，它們可以原樣出現，所以本工具只會跳脫可能改變標記的字元。",
    },
  ],
};
