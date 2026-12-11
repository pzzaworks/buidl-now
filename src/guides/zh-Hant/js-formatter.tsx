import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "JavaScript 格式化與壓縮工具",
  features: [
    "以 Prettier 的預設風格格式化 JavaScript、TypeScript 與 JSX",
    "以 Terser 壓縮 JavaScript：移除註解與空白，並縮短區域名稱",
    "正確處理字串、樣板字面值、註解與不加分號的程式碼",
    "回報語法錯誤時附上行號與欄號",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化或壓縮 JavaScript">
        <P>
          選擇<strong>格式化</strong>或<strong>壓縮</strong>，把程式碼貼到
          <strong>JavaScript / TypeScript 輸入</strong>，然後按下<strong>格式化程式碼</strong>或
          <strong>壓縮程式碼</strong>。結果會顯示在附有複製按鈕的<strong>格式化後的程式碼</strong>或
          <strong>壓縮後的程式碼</strong>中。切換模式會清除結果，<strong>重設</strong>則會清除兩個欄位。
        </P>
        <Pre label="輸入">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="格式化後的程式碼">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="壓縮後的程式碼">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="格式化的運作方式">
        <P>
          格式化會以 <Ext href="https://prettier.io/">Prettier</Ext> 解析程式碼，再以 Prettier 的預設風格重新輸出：2
          個空格縮排、雙引號、敘述結尾加分號、在允許的地方加上結尾逗號，並在 80
          個字元處換行。放得進一行的程式碼會維持在一行，較長的鏈式呼叫則會被拆開：
        </P>
        <Pre label="格式化後的程式碼">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="格式化後的程式碼">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          由於程式碼會被解析，字串、樣板字面值與正規表達式中的文字除了引號風格之外都不會被改變，註解也會留在你寫的位置。省略分號的程式碼會以
          JavaScript 引擎的方式解讀，所以格式化後的版本會在正確的位置補上分號：
        </P>
        <Pre label="輸入">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="格式化後的程式碼">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript 與 JSX 也能格式化。TypeScript 解析器也能讀取一般的 JavaScript，遇到只有 Babel
          認得的語法時，例如 Flow 型別或 pipeline 運算子之類的提案，則改由 Babel 接手。
        </P>
        <Pre label="格式化後的程式碼">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="壓縮的運作方式">
        <P>
          壓縮會以預設設定執行 <Ext href="https://terser.org/">Terser</Ext>
          。它會移除註解與空白、把區域變數與參數改成簡短的名稱，並把簡單的程式碼改寫成更短的等效寫法，例如合併宣告，或把只用一次的常數內嵌。頂層宣告的名稱會被保留，所以其他腳本仍然可以呼叫它們。以{" "}
          <C>{"/*!"}</C> 開頭，或含有 <C>@license</C>、<C>@preserve</C> 或 <C>@copyright</C> 的區塊註解會被保留。
        </P>
        <Pre label="壓縮後的程式碼">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>字串與分號規則都會被遵守，所以上面那個含有 URL 又省略分號的範例，壓縮後仍是可以運作的程式碼：</P>
        <Pre label="壓縮後的程式碼">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          壓縮只接受 JavaScript。TypeScript 型別在這裡會造成語法錯誤，所以請先格式化 TypeScript，或先把它編譯成
          JavaScript，再壓縮結果。
        </P>
      </Section>

      <Section title="語法錯誤">
        <P>
          程式碼無法解析時不會顯示結果，而是顯示一則指出問題及其行號與欄號的錯誤。例如對於 <C>const x = ;</C>
          ，格式化會顯示 <C>Expression expected. (1:11)</C>，壓縮則會顯示 <C>Unexpected token: punc (;) (1:11)</C>。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>Prettier 與 Terser 都在你的瀏覽器中執行。程式碼不會被傳送到伺服器、不會被執行，也不會被儲存。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>
            ：處理 JSON，會解析並驗證它。
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="zh-Hant">
              CSS 格式化工具
            </ToolLink>{" "}
            與{" "}
            <ToolLink id="html-formatter" locale="zh-Hant">
              HTML 格式化工具
            </ToolLink>
            ：處理頁面的其餘部分。
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="zh-Hant">
              差異檢視器
            </ToolLink>
            ：比較輸出與原始程式碼。
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="zh-Hant">
              正規表達式測試器
            </ToolLink>
            ：測試程式碼中的正規表達式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何格式化壓縮過的 JavaScript？",
      answer:
        "選擇「格式化」，貼上程式碼並按下「格式化程式碼」。Prettier 會解析程式碼，並以 2 個空格縮排、雙引號與分號輸出，在 80 個字元處換行。語法錯誤會附上行號與欄號。",
    },
    {
      question: "如何壓縮 JavaScript？",
      answer:
        "選擇「壓縮」，貼上程式碼並按下「壓縮程式碼」。Terser 會移除註解與空白、縮短區域名稱，並壓縮簡單的運算式。字串與不加分號的程式碼都能正確處理。",
    },
    {
      question: "格式化工具支援 TypeScript 嗎？",
      answer:
        "格式化支援：它使用 Prettier 的 TypeScript 解析器，也能讀取 JavaScript 與 JSX。壓縮只接受 JavaScript，所以壓縮前請先把 TypeScript 編譯成 JavaScript。",
    },
    {
      question: "壓縮會重新命名變數嗎？",
      answer:
        "會，區域變數與參數會被改成簡短的名稱。頂層名稱會被保留，所以其他腳本使用的函式與變數仍能正常運作。",
    },
  ],
};
