import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "移除清單中的重複行",
  features: [
    "移除重複的行，保留第一次出現的那一行",
    "保留原本的行順序",
    "預設不區分大小寫，並提供「區分大小寫」選項",
    "顯示原始行數、不重複行數與已移除的重複項數量",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="移除重複的行">
        <P>
          把清單貼到<strong>輸入文字（每行一個項目）</strong>，然後按下
          <strong>移除重複項目</strong>。每一行就是一個項目。本工具會從上到下逐行處理，第一次看到某一行時保留它，之後的每個副本都會被捨棄。不會進行任何排序，所以結果會維持原本清單的順序。
        </P>
        <P>
          結果上方會顯示三個數字：<strong>原始行數</strong>、
          <strong>不重複行數</strong>與<strong>已移除重複項</strong>。整理好的清單會出現在<strong>輸出（已移除重複項）</strong>中，並附有複製按鈕。
          <strong>重設</strong>會清空兩個欄位。
        </P>
        <Pre label="輸入">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="輸出（預設，不區分大小寫）">{`
apple
banana
cherry
`}</Pre>
        <P>
          這裡的數字是 6 個原始行、3 個不重複行，以及已移除 3 個重複項。請注意第 3 行的{" "}
          <C>Apple</C> 被捨棄了，因為 <C>apple</C> 先出現：當兩行只有大小寫不同時，會保留先出現的那一種寫法。
        </P>
      </Section>

      <Section title="是否區分大小寫">
        <P>
          預設情況下比較會忽略大小寫，所以 <C>Apple</C>、<C>apple</C> 與{" "}
          <C>APPLE</C> 會被視為同一個項目。勾選<strong>區分大小寫</strong>就會把它們當成不同的行。變更這個選項會清除目前的結果，所以之後請再按一次按鈕。
        </P>
        <Table
          caption="同一份輸入在有無勾選「區分大小寫」時的結果"
          head={["模式", "輸出", "原始", "不重複", "已移除"]}
          rows={[
            ["預設", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["區分大小寫", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          忽略大小寫時，會在比較前對每一行使用 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>
          。這只是簡單的小寫對應，而不是完整的 Unicode 大小寫摺疊，所以少數人眼看來相同的組合仍會被視為不同：<C>Straße</C> 與{" "}
          <C>STRASSE</C> 是兩個不同的行，土耳其文的 <C>İstanbul</C> 與{" "}
          <C>istanbul</C> 也是。
        </P>
      </Section>

      <Section title="甚麼算是重複">
        <P>
          除了大小寫選項之外，兩行必須逐字元完全相同。最常見的意外狀況是空白字元：
        </P>
        <List>
          <Item>
            <strong>行首與行尾的空格都算數。</strong><C>apple</C>、
            <C>{"apple "}</C>（結尾有空格）與 <C>{" apple"}</C>（開頭有空格）是三個不同的行，所以不會移除任何東西。請先用
            <ToolLink id="whitespace-remover" locale="zh-Hant">空白字元移除器</ToolLink>整理清單並按下「修剪各行」，然後再移除重複項目。
          </Item>
          <Item>
            <strong>空白行也是行。</strong>第一個空白行會被保留，之後的空白行則會像其他重複項一樣被移除。輸入 <C>a</C>、空白、<C>b</C>、空白、<C>c</C> 會得到 <C>a</C>、空白、<C>b</C>、<C>c</C>：5 個原始行、4 個不重複行、移除 1 個。
          </Item>
          <Item>
            <strong>只比較整行。</strong>行內的逗號、Tab 與其他分隔符號都是該行的一部分。若要對以逗號分隔的清單去除重複，請先讓每行只放一個項目。
          </Item>
        </List>
      </Section>

      <Section title="用程式碼做同樣的事">
        <P>
          當清單存放在檔案或指令碼中時，下列做法和本工具一樣，會保留第一次出現的項目與原本的順序：
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> 也能移除重複項，但它同時會把行排序；而單獨使用{" "}
          <C>uniq</C> 只會移除彼此相鄰的重複項。
        </P>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          這些行是在你的瀏覽器中比較的。本工具不會拿你的文字發出任何網路請求，也不會儲存它，所以很適合處理你不想上傳的電子郵件清單、錢包位址清單或日誌行。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            清單去除重複後，可以用<ToolLink id="line-sorter" locale="zh-Hant">行排序器</ToolLink>依 A 到 Z 或 Z 到 A 排序。
          </Item>
          <Item>
            用<ToolLink id="list-comparer" locale="zh-Hant">清單比對器</ToolLink>找出只在其中一份清單中出現的項目。
          </Item>
          <Item>
            當你想知道每個項目重複了幾次，而不只是移除重複項時，請使用
            <ToolLink id="word-frequency" locale="zh-Hant">詞頻計數器</ToolLink>。
          </Item>
          <Item>
            用<ToolLink id="text-comparer" locale="zh-Hant">文字比對器</ToolLink>逐行比較兩段文字，看看哪裡有變更。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何移除清單中的重複行？",
      answer:
        "貼上每行一個項目的清單，然後按下「移除重複項目」。本工具會保留每一行第一次出現的版本，移除之後的副本，並維持原本的順序。",
    },
    {
      question: "比較會區分大小寫嗎？",
      answer:
        "預設不會：Apple 與 apple 會被視為同一行，並保留先出現的寫法。勾選「區分大小寫」，就能把只有大小寫不同的行視為不同的項目。",
    },
    {
      question: "為甚麼有些重複項沒有被移除？",
      answer:
        "兩行必須逐字元完全相同，所以行尾或行首多一個空格就會讓兩行變得不同。請先用空白字元移除器修剪各行，再重新移除重複項目。",
    },
    {
      question: "移除重複項會改變行的順序嗎？",
      answer:
        "不會。各行會維持原本的順序，只有之後出現的重複項會被移除。如果需要排序，請另外對結果進行排序。",
    },
  ],
};
