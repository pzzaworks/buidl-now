import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "行排序器：依字母排序各行並移除重複項目",
  features: [
    "以遞增（A 到 Z）或遞減（Z 到 A）順序排序各行",
    "可選擇不區分或區分大小寫的比較",
    "移除重複的行，保留第一次出現的那一行",
    "移除空行與只有空白字元的行",
    "一鍵複製排序結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="排序一份多行清單">
        <P>
          把你的清單貼到 <strong>輸入文字（每行一個項目）</strong>，選擇 <strong>排序方式</strong>
          ，設定三個選項，然後按下 <strong>排序各行</strong>。結果會出現在 <strong>排序結果</strong>{" "}
          中，並附有複製按鈕。在你按下按鈕之前不會有任何動作，所以你可以隨意變更選項並重新排序。
          <strong>重設</strong> 會同時清除輸入和輸出。
        </P>
        <List>
          <Item>
            <strong>遞增（A → Z）</strong> 或 <strong>遞減（Z → A）</strong>{" "}
            決定排序方向。開啟頁面時預設選擇遞增。
          </Item>
          <Item>
            <strong>區分大小寫</strong>（預設關閉）決定 <C>Apple</C> 和 <C>apple</C>{" "}
            是否算作相同的文字，排序和移除重複時都適用。
          </Item>
          <Item>
            <strong>移除重複項目</strong>（預設關閉）只會保留每一行第一次出現的那一個。
          </Item>
          <Item>
            <strong>移除空行</strong>（預設開啟）會刪除空白行，以及只含有空格或 tab 的行。
          </Item>
        </List>
        <P>步驟一律依照相同的順序執行：先移除空行，再移除重複項目，最後才排序剩下的行。</P>
      </Section>

      <Section title="選項如何改變結果">
        <P>下面四個結果都來自同樣的六行，其中一行是空白的：</P>
        <Pre label="輸入">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="各種選項組合的排序結果"
          head={["選項", "排序結果"]}
          rows={[
            ["預設（遞增，不區分大小寫）", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["移除重複項目", <C key="o">Apple, banana, cherry</C>],
            ["移除重複項目 + 區分大小寫", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["移除重複項目 + 遞減（Z → A）", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>輸出是每個項目一行；表格只是為了節省空間才用逗號把它們連在一起。有幾個細節值得了解：</P>
        <List>
          <Item>
            關閉「區分大小寫」時，只有大小寫不同的行會被視為相等，所以它們會維持在輸入中的順序：
            <C>Apple</C> 在 <C>apple</C> 之前，<C>banana</C> 在 <C>Banana</C> 之前。
          </Item>
          <Item>
            移除重複項目時，會保留最先看到的拼寫。輸入中 <C>banana</C> 出現在 <C>Banana</C>{" "}
            之前，所以留下的是小寫的那一個。
          </Item>
          <Item>
            開啟「區分大小寫」時，在其他部分都相同的情況下，小寫的行會排在首字母大寫的行之前。這是字典順序，而不是一般{" "}
            <C>sort</C> 指令的 ASCII 順序，在後者中，所有大寫字母都排在所有小寫字母之前。
          </Item>
        </List>
      </Section>

      <Section title="排序順序與定序規則">
        <P>
          各行是以 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          比較，它會遵循你瀏覽器語言的定序規則。這些規則來自{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>
          ，所以帶重音符號的字母會排在它的基本字母旁邊（<C>é</C> 靠近 <C>e</C>），而不是排在 <C>z</C>{" "}
          之後。有些語言有自己的規則，例如瑞典文會把 <C>å</C> 排在 <C>z</C>{" "}
          之後，所以非英文文字的確切順序可能取決於瀏覽器的語言設定。
        </P>
      </Section>

      <Section title="常見的意外狀況">
        <List>
          <Item>
            <strong>數字會被當作文字排序。</strong>比較是逐字元進行的，所以 <C>10</C>、<C>9</C>、
            <C>100</C>、<C>2</C> 會變成 <C>10</C>、<C>100</C>、<C>2</C>、<C>9</C>
            。如果需要依數值排序，請在數字前面補零（<C>002</C>、<C>009</C>、<C>010</C>）。
          </Item>
          <Item>
            <strong>開頭的空格會被計入。</strong>各行不會被修剪，而空格排在字母之前，所以{" "}
            <C>{"  zebra"}</C> 會排在 <C>apple</C> 上面。如果縮排沒有意義，請先移除它。
          </Item>
          <Item>
            <strong>結尾的空格會讓移除重複失效。</strong><C>apple</C> 和 <C>{"apple "}</C>
            （結尾有一個空格）是不同的行，所以兩者都會被保留。
          </Item>
          <Item>
            <strong>空白行會跑到最上面。</strong>如果你關閉「移除空行」，在遞增排序中空行會排在所有內容之前：
            <C>b</C>、空白、<C>a</C> 會得到第一行為空白，接著是 <C>a</C> 和 <C>b</C>。
          </Item>
          <Item>
            <strong>空的輸入不會產生任何結果。</strong>排序空白的輸入框不會顯示任何輸出，移除空白行後變成空白的輸入也是一樣。
          </Item>
        </List>
      </Section>

      <Section title="相關文字工具">
        <List>
          <Item>
            要找出哪些行出現在一份清單中但不在另一份中，請使用{" "}
            <ToolLink id="list-comparer" locale="zh-Hant">
              清單比對器
            </ToolLink>
            。
          </Item>
          <Item>
            要查看檔案的兩個版本之間有甚麼變化，請使用{" "}
            <ToolLink id="text-comparer" locale="zh-Hant">
              文字比對器
            </ToolLink>{" "}
            或{" "}
            <ToolLink id="diff-viewer" locale="zh-Hant">
              Diff 檢視器
            </ToolLink>
            。先把兩邊都排序，可以隱藏僅僅是重新排列的變化。
          </Item>
          <Item>
            要計算文字中每個單字出現的次數，請使用{" "}
            <ToolLink id="word-frequency" locale="zh-Hant">
              詞頻計數器
            </ToolLink>
            。
          </Item>
          <Item>
            要在排序前統一大小寫，請先用{" "}
            <ToolLink id="case-converter" locale="zh-Hant">
              大小寫轉換器
            </ToolLink>{" "}
            處理這些行。
          </Item>
        </List>
      </Section>

      <Section title="預設保護隱私">
        <P>
          排序、去除重複與移除空白行全都在你的瀏覽器中進行。本工具不會把你的清單傳送到任何地方，也不會儲存它，所以只要你信任所使用的裝置，用來處理電子郵件地址、主機名稱或錢包地址的清單都沒問題。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何依字母順序排序各行？",
      answer:
        "貼上每行一個項目的文字，保持選擇「遞增（A → Z）」，然後按下「排序各行」。選擇「遞減（Z → A）」可以反向排序。結果會出現在「排序結果」中，並附有複製按鈕。",
    },
    {
      question: "如何移除重複的行？",
      answer:
        "在按下「排序各行」之前勾選「移除重複項目」。每一行第一次出現的那一個會被保留。關閉「區分大小寫」時，只有大小寫不同的行會被視為重複。",
    },
    {
      question: "為甚麼 10 會排在 2 前面？",
      answer:
        "排序器把各行當作文字逐字元比較，而字元 1 排在 2 之前。要用這個工具依數值排序數字，請在前面補零，讓它們的長度都相同。",
    },
    {
      question: "為甚麼兩行看起來一樣，卻都被保留了？",
      answer:
        "各行會完全依照原本的寫法比較，所以結尾的空格、tab 或不同種類的空格都會讓它們不同。開啟「區分大小寫」時，大小寫的差異也會讓兩行都被保留。",
    },
  ],
};
