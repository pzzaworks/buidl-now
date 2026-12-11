import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "字串反轉：線上將文字倒過來",
  features: [
    "邊輸入邊逐字元反轉文字",
    "emoji、國旗與帶重音的字母都保持完整",
    "支援多行文字",
    "可把反轉後的文字換回輸入欄位",
    "顯示輸入的字元數與字詞數",
    "一鍵複製反轉後的文字",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="反轉任何文字">
        <P>
          在 <strong>輸入文字</strong> 中輸入或貼上內容，反轉後的版本會隨著輸入即時出現在{" "}
          <strong>反轉後的文字</strong> 中，並附有複製按鈕。不需要按任何按鈕。兩個欄位下方的{" "}
          <strong>字元數</strong> 與 <strong>字詞數</strong> 會顯示輸入的統計數字。
        </P>
        <Pre label="輸入文字 → 反轉後的文字">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          這裡 <strong>字元數</strong> 顯示 13，<strong>字詞數</strong>{" "}
          顯示 2。字詞是以空格、tab 或換行分隔的文字片段來計算，所以標點符號會算在它所緊貼的字詞裡。
        </P>
        <List>
          <Item>
            <strong>交換輸入／輸出</strong> 會把反轉後的文字複製到輸入欄位，於是它又被反轉一次。交換{" "}
            <C>stressed</C> 後，輸入欄位會變成 <C>desserts</C>，輸出則回到 <C>stressed</C>
            。沒有內容可交換時，這個按鈕會停用。
          </Item>
          <Item>
            <strong>重設</strong> 會清除輸入，連同輸出與統計數字一起清除。
          </Item>
        </List>
      </Section>

      <Section title="哪些內容會被反轉">
        <P>
          整段輸入會被當成一個字串反轉，包括空格、標點符號與換行。這表示不只每行中的字母會倒過來，行的順序也會翻轉，字詞的順序同樣會翻轉。它不會在保持每個字詞可讀的情況下只反轉字詞順序。
        </P>
        <Table
          caption="反轉文字範例"
          head={["輸入文字", "反轉後的文字", "說明"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "標點符號與空格也會移動"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "回文：字母相同，但空格落在別的位置"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "反向詞（semordnilap）：倒過來是另一個字"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "第二行跑到前面"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "以字元為單位反轉，而不是以位元組"],
          ]}
        />
        <P>
          最後一列對十六進位資料很重要。逐字元反轉 <C>0x1234</C> 會得到 <C>4321x0</C>
          ，這並不是位元組交換：位元組 <C>12 34</C> 反過來的順序是 <C>34 12</C>
          。如果你要在 big-endian 與 little-endian 之間轉換，請改以每兩位十六進位數字為一組來反轉位元組。
        </P>
      </Section>

      <Section title="Emoji 與帶重音的字母">
        <P>
          本工具反轉的是字素叢集（grapheme cluster），也就是讀者眼中視為一個字元的單位，定義於{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 文字分段</Ext>{" "}
          規則中。許多字元是以不只一個編碼單位儲存的，直接反轉原始的編碼單位會把它們拆散。保持叢集完整代表：
        </P>
        <List>
          <Item>
            <strong>Emoji 保持完整。</strong><C>a😀b</C> 會反轉為 <C>b😀a</C>
            。國旗、以連接字元組成的家庭 emoji 以及帶膚色的 emoji 都各自是一個叢集，所以{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> 會變成 <C>👍🏽 👨‍👩‍👧 🇹🇷</C>。
          </Item>
          <Item>
            <strong>重音符號留在它的字母上。</strong>如果 <C>café</C> 是以 <C>e</C>{" "}
            加上組合重音符號 U+0301 輸入的，重音符號會跟著 <C>e</C> 一起移動，結果是{" "}
            <C>éfac</C>，與預組字元 <C>é</C>（U+00E9）的結果相同。
          </Item>
          <Item>
            <strong>字元數計算的是你看到的字元。</strong>一個 emoji 算 1，所以 <C>a😀b</C>{" "}
            顯示 3，<C>🇹🇷 👨‍👩‍👧 👍🏽</C> 顯示 5（包含空格）。
          </Item>
        </List>
        <P>
          要在你自己的程式碼中做到同樣的事，請用{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          而不是 <C>split(&quot;&quot;)</C> 來切分文字：
        </P>
        <Pre label="JavaScript：以字素叢集反轉">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="反轉文字的用途">
        <List>
          <Item>檢查一個字或片語是否為回文。</Item>
          <Item>為解析器、搜尋索引與排序程式產生測試字串。</Item>
          <Item>謎題、文字遊戲與簡單的鏡像文字效果。</Item>
        </List>
        <P>反轉不是加密，也不是混淆：任何人都能用同一個工具還原它。</P>
      </Section>

      <Section title="相關文字工具">
        <P>
          想要另一種簡單的字母轉換，可以試試{" "}
          <ToolLink id="rot13" locale="zh-Hant">
            ROT13 加密
          </ToolLink>
          。要查看 emoji 或重音符號背後的編碼單位與跳脫序列，請使用{" "}
          <ToolLink id="unicode-escape" locale="zh-Hant">
            Unicode 跳脫編碼器
          </ToolLink>{" "}
          或{" "}
          <ToolLink id="hex-text" locale="zh-Hant">
            Hex 編碼器
          </ToolLink>
          。要改變大小寫，請使用{" "}
          <ToolLink id="case-converter" locale="zh-Hant">
            大小寫轉換器
          </ToolLink>
          ；要取得字詞、句子與閱讀時間的統計，請使用{" "}
          <ToolLink id="text-analyzer" locale="zh-Hant">
            文字分析器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>文字會在你輸入時於瀏覽器中反轉。本工具不會用你的輸入發出任何網路請求，也不會儲存它。</P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上反轉字串？",
      answer:
        "在「輸入文字」中輸入或貼上你的文字。反轉後的版本會立即出現在「反轉後的文字」中，並附有複製按鈕。「交換輸入／輸出」會把結果移回輸入欄位。",
    },
    {
      question: "它反轉的是字詞還是字母？",
      answer:
        "字母。整段文字會逐字元反轉，包括空格與換行，所以每個字詞中的字母以及字詞的順序都會翻轉。",
    },
    {
      question: "它能處理 emoji 和帶重音的字母嗎？",
      answer:
        "可以。本工具反轉的是字素叢集，而不是 UTF-16 編碼單位，所以 emoji、國旗、膚色與帶組合重音的字母都會保持完整。a😀b 會反轉為 b😀a，而 emoji 算作一個字元。",
    },
    {
      question: "如何檢查一個字是否為回文？",
      answer:
        "貼上後比較輸入與反轉後的文字：racecar 反轉後仍是 racecar。若是片語，請先移除空格與標點符號並統一大小寫，因為文字會完全照原樣反轉，所以 never odd or even 會變成 neve ro ddo reven。",
    },
  ],
};
