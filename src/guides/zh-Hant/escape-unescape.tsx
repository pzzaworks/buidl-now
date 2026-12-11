import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "為 JSON 與 JavaScript 跳脫及還原字串",
  features: [
    "JSON 字串模式：輸出可被 JSON.parse 接受，單引號保持不變",
    "JavaScript 字串模式：輸出可放進 '...' 或 \"...\" 字串常值中使用",
    "反跳脫是跳脫的完全逆運算，所以每個字串都能來回轉換而不失真",
    "兩種模式都能還原 \\uXXXX，JavaScript 模式還能還原 \\xHH、\\u{...} 與 \\0",
    "遇到無效的跳脫序列時，提供附有位置的清楚錯誤訊息",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="跳脫或還原字串">
        <P>
          在上方選擇 <strong>JSON 字串</strong> 或 <strong>JavaScript 字串</strong>，把文字貼到
          <strong>輸入文字</strong>，然後按下 <strong>跳脫</strong> 把特殊字元轉成反斜線序列，或按下{" "}
          <strong>反跳脫</strong> 把這些序列轉回真正的字元。結果會顯示在<strong>輸出</strong>中，並附有複製按鈕。切換模式會清除結果；<strong>重設</strong>則會清空兩個欄位。
        </P>
        <P>
          在把文字放進帶引號的字串之前，你需要的就是跳脫：例如 JSON 測試資料中的一行日誌、JavaScript 常數中的多行訊息，或設定值中的 Windows 路徑。還原則是反過來，當你從 JSON 檔案、原始碼或日誌中複製出一個字串，想看它真正的換行樣貌時使用。
        </P>
        <Pre label="輸入文字">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="輸出（JSON 字串，跳脫）">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="輸出（JavaScript 字串，跳脫）">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          換行變成了 <C>\n</C>，Tab 變成了 <C>\t</C>，雙引號前面加上了反斜線，路徑中的單一反斜線則變成兩個。只有 JavaScript 模式會跳脫單引號：JSON 沒有 <C>\&apos;</C> 這種跳脫序列，JSON 剖析器會拒絕它。
        </P>
      </Section>

      <Section title="兩種模式">
        <Table
          caption="各模式會跳脫哪些字元"
          head={["字元", "JSON 字串", "JavaScript 字串"]}
          rows={[
            ["反斜線", <C key="j">\\</C>, <C key="s">\\</C>],
            ["雙引號", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["單引號", "不變", <C key="s">\&apos;</C>],
            ["換行、歸位、Tab", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["退格、換頁", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["垂直 Tab", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["其他控制字元，例如 U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["行分隔符號與段落分隔符號（U+2028、U+2029）", "不變", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON 模式遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>，結果與去掉外層引號的 <C>JSON.stringify</C> 相同。JavaScript 模式遵循{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>{" "}
          的字串常值規則，其輸出放在單引號或雙引號中都能使用。在兩種模式下，其他所有字元都原樣通過：<C>café 🚀 `tick`</C> 跳脫後的文字完全一樣。至於樣板字面值，反引號與 <C>{"${"}</C> 不會被跳脫。
        </P>
      </Section>

      <Section title="還原">
        <P>
          反跳脫會從左到右讀取文字一次，所以跳脫後的反斜線永遠被當作一個單位。這讓它成為跳脫的完全逆運算：<C>C:\new</C> 跳脫後是{" "}
          <C>C:\\new</C>，而還原 <C>C:\\new</C> 會得回 <C>C:\new</C>，而不是換行。輸入中真正的換行與其他未跳脫的字元都會保留。
        </P>
        <Pre label="輸入文字（反跳脫）">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="輸出">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          兩種模式都會解碼 <C>\uXXXX</C>，所以 <C>caf\u00e9</C> 會變成 <C>café</C>，代理對{" "}
          <C>\ud83d\ude80</C> 會變成 <C>🚀</C>。JavaScript 模式還接受{" "}
          <C>\xHH</C>、<C>{"\\u{...}"}</C>、<C>\v</C>、<C>\0</C> 與 <C>\&apos;</C>：
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> 會變成 <C>A é 🚀</C>。
        </P>
        <P>
          所選語法沒有定義的序列會連同位置一起回報，而不會去猜測它的意思。在 JSON 模式下，<C>\x41</C> 會顯示{" "}
          <C>第 1 個位置的跳脫序列 \x 無效。</C>，<C>{"it\\'s"}</C> 則會顯示{" "}
          <C>第 3 個位置的跳脫序列 \&apos; 無效。</C>不完整的 <C>\u00e</C>、結尾單獨的反斜線，以及 JavaScript 模式下像{" "}
          <C>\1</C> 這樣的舊式八進位跳脫序列，也都會這樣處理。
        </P>
      </Section>

      <Section title="限制">
        <List>
          <Item>
            <strong>非 ASCII 文字不會被跳脫。</strong>兩種模式都會保留重音字母與 emoji 原樣，這在 UTF-8 的 JSON 與 JavaScript 中都是合法的。若要把它們轉成{" "}
            <C>\uXXXX</C> 序列，請使用
            <ToolLink id="unicode-escape" locale="zh-Hant">Unicode 跳脫編碼器</ToolLink>。
          </Item>
          <Item>
            <strong>不適用於 HTML 或 URL。</strong>反斜線跳脫對瀏覽器來說沒有任何意義。標記語言請使用
            <ToolLink id="html-encoder" locale="zh-Hant">HTML 編碼／解碼器</ToolLink>，查詢字串則使用
            <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          若要確認含有跳脫字串的 JSON 文件是否有效，請把它貼到
          <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>。若要查看字串的原始位元組（包括看不見的字元），請用
          <ToolLink id="hex-text" locale="zh-Hant">Hex 編碼／解碼器</ToolLink>轉換；若要為傳輸而編碼整個字串，請使用
          <ToolLink id="base64-text" locale="zh-Hant">Base64 文字</ToolLink>。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          跳脫與還原都在你的瀏覽器中執行。本工具不會傳送或儲存你的文字，所以含有內部細節的日誌與設定值都會留在你的裝置上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何為 JSON 跳脫字串？",
      answer:
        "選擇「JSON 字串」，把文字貼到「輸入文字」，然後按下「跳脫」。反斜線會變成兩個，雙引號前面會加上反斜線，換行等控制字元會變成 \\n 或 \\uXXXX。單引號保持不變，所以結果可以放在 JSON 字串中使用。",
    },
    {
      question: "如何為 JavaScript 跳脫字串？",
      answer:
        "選擇「JavaScript 字串」，然後按下「跳脫」。反斜線、兩種引號與控制字元都會被跳脫，所以結果可以放在單引號或雙引號的字串常值中使用。",
    },
    {
      question: "如何把 \\n 轉成真正的換行？",
      answer:
        "貼上已跳脫的文字，然後按下「反跳脫」。每個跳脫序列都會被替換成它代表的字元，而跳脫後的反斜線後面接 n，則會維持為一個反斜線加上字母 n。",
    },
    {
      question: "為甚麼反跳脫回報跳脫序列無效？",
      answer:
        "文字中含有所選模式沒有定義的反斜線序列，例如 JSON 模式下的 \\x41 或 \\'。如果文字來自 JavaScript 原始碼，請切換到「JavaScript 字串」，或修正回報位置上的序列。",
    },
  ],
};
