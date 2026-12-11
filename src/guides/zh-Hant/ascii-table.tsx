import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "C 語言中的字串結束符號"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tab 定位字元"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Linux 與 macOS 的換行字元"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "在 Windows 與 HTTP 標頭中與 LF 搭配使用（CR LF）"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "終端機色彩與游標控制序列的開頭"],
  ["127", "0x7F", "DEL", "", "刪除"],
];

export const guide: ToolGuide = {
  heading: "ASCII 表：十進位、十六進位、八進位與二進位代碼",
  features: [
    "全部 128 個 ASCII 字元，附十進位、十六進位、八進位與 8 位元二進位值",
    "33 個控制字元的名稱與縮寫",
    "以十進位、十六進位、字元或說明搜尋",
    "依十進位範圍篩選",
    "只顯示可列印字元或只顯示控制字元",
  ],
  body: (
    <>
      <Section title="查詢字元代碼">
        <P>
          這張表列出全部 128 個 ASCII 字元，每列一個，欄位為{" "}
          <strong>十進位</strong>、<strong>十六進位</strong>、<strong>八進位</strong>、<strong>二進位</strong>、
          <strong>字元</strong> 與 <strong>說明</strong>。你可以用三種方式縮小範圍，而且可以互相搭配：
        </P>
        <List>
          <Item>
            <strong>搜尋</strong>會比對十進位值、十六進位值、字元本身以及控制字元的名稱，不分大小寫。帶有前綴的十六進位、八進位與二進位值（例如 <C>0x41</C>）會以精確比對的方式查詢。
          </Item>
          <Item>
            <strong>依範圍篩選（十進位）</strong>會保留從起始到結束（含兩端）的列。48 到 57 就會得到十個數字。
          </Item>
          <Item>
            <strong>全部 (128)</strong>、<strong>可列印 (95)</strong> 與{" "}
            <strong>控制 (33)</strong> 用來切換字元群組。<strong>重設</strong>會清除所有篩選條件。
          </Item>
        </List>
        <P>搜尋 <C>65</C> 會傳回兩列，因為 65 既是十進位值，也是十六進位值：</P>
        <Table
          caption="搜尋 65 的結果"
          head={["十進位", "十六進位", "八進位", "二進位", "字元", "說明"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "字元「A」"],
            ["101", "0x65", "145", "01100101", "e", "字元「e」"],
          ]}
        />
      </Section>

      <Section title="搜尋技巧">
        <List>
          <Item>
            <strong>帶前綴的數字會精確比對。</strong><C>0x41</C> 或 <C>\x41</C>（十六進位）、
            <C>0o101</C>（八進位）與 <C>0b1000001</C>（二進位）都只會傳回 65 那一列，也就是{" "}
            <C>A</C>。
          </Item>
          <Item>
            <strong>不帶前綴的數字會在十進位或十六進位欄的任何位置比對。</strong><C>41</C> 會同時找到 41（<C>)</C>）與 0x41（<C>A</C>）。
          </Item>
          <Item>
            <strong>單一字元會找到該字元。</strong><C>a</C>（或加上引號的{" "}
            <C>&apos;a&apos;</C>）會傳回 <C>A</C> 與 <C>a</C>，因為搜尋不分大小寫。單一數字也會比對到十進位值等於它的代碼：<C>5</C> 會傳回 ENQ（5）以及數字 <C>5</C>（53）。
          </Item>
          <Item>
            <strong>以名稱搜尋控制字元。</strong><C>LF</C> 會找到換行字元（10），
            <C>del</C> 會找到 127，而 <C>esc</C> 會同時找到 ESC（27）與 DLE（16），因為 DLE 的名稱是 Data Link Escape。可列印字元列上的「字元「X」」標籤不會被搜尋，所以像 <C>character</C> 這樣的詞找不到任何結果。
          </Item>
          <Item>
            <strong>查詢字串前後的空格會被忽略。</strong>貼上 <C> 65 </C> 的效果與 <C>65</C> 相同。
          </Item>
          <Item>
            <strong>起始必須小於結束。</strong>像 90 到 65 這樣的範圍不會顯示任何列。
          </Item>
        </List>
      </Section>

      <Section title="ASCII 的編排方式">
        <P>
          ASCII 是 7 位元的編碼：共 128 個值，從 0 到 127，標準化為 ANSI X3.4，並在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> 中描述其網路用途。本工具以 8 位數字顯示二進位欄，因為這個值存放在一個位元組中，最高位元為 0。
        </P>
        <Table
          caption="ASCII 範圍"
          head={["範圍（十進位）", "Hex", "內容"]}
          rows={[
            ["0-31 與 127", "0x00-0x1F, 0x7F", "控制字元（33 個）"],
            ["32", "0x20", "空格，在字元欄中顯示為 ␣"],
            ["48-57", "0x30-0x39", "數字 0-9"],
            ["65-90", "0x41-0x5A", "大寫 A-Z"],
            ["97-122", "0x61-0x7A", "小寫 a-z"],
            ["33-126 中的其餘部分", "", "標點符號與符號"],
          ]}
        />
        <P>這種編排有幾個實用的特性：</P>
        <List>
          <Item>
            大寫字母與其小寫形式相差 32（<C>0x20</C>，只差一個位元）：
            <C>A</C> 是 65，<C>a</C> 是 97，所以翻轉那個位元就能切換大小寫。
          </Item>
          <Item>
            數字字元的值等於其代碼減 48：<C>7</C> 是 55。
          </Item>
          <Item>
            可列印群組（32 到 126）包含空格。控制群組是 0 到 31 再加上 127（DEL），所以它有 33 個項目。
          </Item>
        </List>
      </Section>

      <Section title="你會遇到的控制字元">
        <Table
          caption="常見的控制字元"
          head={["Dec", "Hex", "名稱", "跳脫序列", "出現場合"]}
          rows={controlRows}
        />
        <P>
          換行字元是最常見的麻煩來源：在 Windows 上寫入的檔案，每行結尾是 CR LF（13 10），而 Unix 工具只預期 LF。行尾多出一個 <C>\r</C> 就會讓 shell 指令碼與字串比較出錯。
          <ToolLink id="hex-text" locale="zh-Hant">Hex 編碼／解碼器</ToolLink>會顯示文字的原始位元組，讓你找出 <C>0d 0a</C> 這樣的組合。
        </P>
      </Section>

      <Section title="在程式碼中使用 ASCII">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="超過 127 的值">
        <P>
          這張表停在 127，因為 ASCII 本身就只到 127。128 到 255 的值不屬於 ASCII：所謂的延伸 ASCII 表其實是各自獨立的字碼頁，例如 ISO-8859-1 或 Windows 1252，彼此之間並不一致。現今的文字幾乎都使用{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>，它完整保留 0 到 127 與 ASCII 相同，並把其他所有字元編碼為兩到四個位元組，每個位元組都大於等於 128。因此任何 ASCII 檔案同時也是有效的 UTF-8。
        </P>
        <P>
          非 ASCII 字元請使用{" "}
          <ToolLink id="unicode-escape" locale="zh-Hant">Unicode 跳脫編碼器</ToolLink>；要轉換整個字串，請使用
          <ToolLink id="binary-text" locale="zh-Hant">二進位編碼／解碼器</ToolLink>；要轉換任意進位的單一數值，則使用
          <ToolLink id="number-base" locale="zh-Hant">數字進制轉換器</ToolLink>。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          這張表在你的瀏覽器中產生，搜尋也從不離開這個頁面。你輸入的任何內容都不會傳送到伺服器。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "A 的 ASCII 代碼是多少？",
      answer:
        "大寫 A 的十進位是 65、十六進位是 0x41、八進位是 101、二進位是 01000001。小寫 a 是 97（0x61），剛好多 32，所有字母都是如此。",
    },
    {
      question: "ASCII 共有多少個字元？",
      answer:
        "128 個，編號從 0 到 127。其中 95 個是可列印字元（32 到 126，包含空格），33 個是控制字元（0 到 31，再加上代表 DEL 的 127）。",
    },
    {
      question: "LF 和 CR 有甚麼差別？",
      answer:
        "LF（line feed，換行，10，\\n）在 Linux 與 macOS 上用來結束一行。CR（carriage return，歸位，13，\\r）在 Windows 以及 HTTP 等協定中與 LF 搭配，組成 CR LF 使用。兩者混用是指令碼出錯與文字比較失敗的常見原因。",
    },
    {
      question: "如何用十六進位代碼查詢字元？",
      answer:
        "輸入帶前綴的代碼，例如 0x41 或 \\x41，表格就會只顯示那一列（65，A）。不帶前綴時，41 會在十進位與十六進位欄的任何位置比對，所以會同時傳回 41 與 0x41。八進位（0o101）與二進位（0b1000001）前綴的用法也一樣。",
    },
    {
      question: "有包含延伸 ASCII（128 到 255）嗎？",
      answer:
        "沒有。ASCII 只定義了 0 到 127。超過的值屬於其他編碼，例如 ISO-8859-1、Windows 1252 或 UTF-8，而且在每種編碼中代表不同的字元，所以表格不會列出它們。",
    },
  ],
};
