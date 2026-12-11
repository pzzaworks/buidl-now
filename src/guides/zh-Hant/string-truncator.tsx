import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "字串截斷器：以省略符號縮短文字",
  features: [
    "把文字截斷到最大長度，長度包含省略符號",
    "省略符號可放在結尾、中間或開頭",
    "可選擇遵守字詞邊界，避免把字詞切成兩半",
    "可自訂省略符號字元，例如 …",
    "即時顯示輸入與輸出長度，表情符號算作一個字元",
    "一鍵複製結果",
  ],
  body: (
    <>
      <Section title="截斷字串">
        <P>
          把文字貼到<strong>文字輸入</strong>，並設定<strong>最大長度</strong>（預設為 50）。輸入時結果就會出現在
          <strong>截斷後的文字</strong>中，選項上方的一行會以字元數顯示輸入長度與輸出長度。本來就沒有超過長度的文字會原封不動地傳回。
        </P>
        <P>其他設定：</P>
        <List>
          <Item>
            <strong>省略符號字元</strong>：標示截斷處的符號，預設為 <C>...</C>。你可以改用單一字元 <C>…</C>
            （U+2026）來省下兩個字元，或使用任何其他標記。欄位空白時會改用 <C>...</C>。
          </Item>
          <Item>
            <strong>省略符號位置</strong>：<strong>結尾</strong>保留開頭，<strong>開頭</strong>保留結尾，
            <strong>中間</strong>則保留頭尾兩端。
          </Item>
          <Item>
            <strong>遵守字詞邊界（避免切斷字詞）</strong>預設開啟，會把截斷點移到空格處，讓字詞不會被切開。
          </Item>
        </List>
        <P>
          省略符號會計入長度上限，所以最大長度設為 20 時，結果永遠最多 20 個字元，包含標記在內。
          <strong>重設</strong>會清除文字並還原所有預設值。
        </P>
      </Section>

      <Section title="結尾、中間與開頭的比較">
        <P>
          下列每一列都把 <C>The quick brown fox jumps over the lazy dog</C>（43 個字元）縮短到最大長度
          20，並使用預設的 <C>...</C>：
        </P>
        <Table
          caption="依位置與字詞邊界設定的截斷結果"
          head={["位置", "字詞邊界", "結果", "長度"]}
          rows={[
            ["結尾", "開啟", <C key="r">The quick brown...</C>, "18"],
            ["結尾", "關閉", <C key="r">The quick brown f...</C>, "20"],
            ["中間", "開啟或關閉", <C key="r">The quick...lazy dog</C>, "20"],
            ["開頭", "開啟", <C key="r">...the lazy dog</C>, "15"],
            ["開頭", "關閉", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          開啟字詞邊界時，結果可能比上限短：工具寧可放棄幾個字元，也不要留下懸空的 <C>f...</C>
          。只有在附近有空格時它才會移動截斷點。在結尾模式中，最後一個空格必須位於上限前 30%
          之後；否則字詞就會在上限處被切斷，所以一個非常長的單字或 URL 仍然會被截斷。
        </P>
        <P>
          以 <C>…</C> 作為省略符號時，結尾模式的結果會變成 <C>The quick brown…</C>，共 16 個字元。
        </P>
      </Section>

      <Section title="各位置的使用時機">
        <List>
          <Item>
            <strong>結尾</strong>適用於標題、預覽、meta description 與表格儲存格，這些情況的意義都在開頭。
          </Item>
          <Item>
            <strong>中間</strong>適用於頭尾兩端都重要的識別碼，例如檔案路徑、交易雜湊與錢包地址。
          </Item>
          <Item>
            <strong>開頭</strong>適用於結尾最重要的值，例如長路徑或 log 行的尾段。
          </Item>
        </List>
        <P>
          一個 42 個字元的以太坊地址，從中間縮短到 13 個字元時，會保留 <C>0x</C> 前綴加上後面三個字元，以及最後五個字元：
        </P>
        <Pre label="地址，以及最大長度 13 的中間截斷">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          顯示縮短的地址時，請保留完整的值供複製，並在轉出資金之前比對比可見部分更多的字元。仿冒地址就是刻意做成前幾個與最後幾個字元相同的。
        </P>
      </Section>

      <Section title="邊界情況">
        <List>
          <Item>
            <strong>表情符號與帶重音符號的字母算作一個字元。</strong>長度是以你看到的字元計算（字素叢集，透過{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>{" "}
            找出），而不是 UTF-16 碼元，所以 <C>Hi 😀😀😀 there</C> 會顯示為 12
            個字元，截斷點也永遠不會落在表情符號內部。在最大長度 7、結尾模式且關閉字詞邊界時，它會變成 <C>Hi 😀...</C>
            。由多個碼位組成的家庭表情符號，例如 <C>👨‍👩‍👧</C>，也算作一個字元，並會整個保留或整個捨棄：
            <C>👨‍👩‍👧 family photo</C> 在最大長度 6 時會得到 <C>👨‍👩‍👧 f...</C>。
          </Item>
          <Item>
            <strong>結果永遠不會超過最大長度。</strong>當上限不比省略符號長時，就沒有空間放文字，所以省略符號本身會被裁切到上限，就像
            CSS 的 <C>text-overflow</C> 一樣：最大長度 2 會得到 <C>..</C>，3 會得到 <C>...</C>
            。在中間模式中，多出的奇數字元會放在開頭，所以最大長度 4 會得到 <C>T...</C>，5 會得到 <C>T...g</C>。
          </Item>
          <Item>
            <strong>最大長度為 0 或空白時代表 50。</strong>欄位會改用預設值，而不是產生空字串。
          </Item>
          <Item>
            <strong>位元組上限是另一回事。</strong>資料庫欄位、SMS 分段與某些 API 限制的是位元組而不是字元。在
            UTF-8 中，帶重音符號的字母佔 2 個位元組，表情符號佔 4 個，所以 50 個字元的字串可能遠超過 50 個位元組。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼與 CSS 中截斷">
        <P>如果只是為了顯示，CSS 可以在不改變文字的情況下加上省略符號：</P>
        <Pre label="CSS（單行）">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          請參考{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            MDN 上的 text-overflow
          </Ext>
          。當長度上限是資料本身的一部分時，例如頁面標題、通知或有最大長度的欄位，就應該截斷字串本身。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>截斷會在你輸入時於瀏覽器中執行。工具不會傳送或儲存你的文字。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            選擇上限之前，先{" "}
            <ToolLink id="text-analyzer" locale="zh-Hant">
              計算字元、字詞與行數
            </ToolLink>
            。
          </Item>
          <Item>
            從標題{" "}
            <ToolLink id="slug-generator" locale="zh-Hant">
              產生 URL slug
            </ToolLink>
            。
          </Item>
          <Item>
            先{" "}
            <ToolLink id="whitespace-remover" locale="zh-Hant">
              合併多餘的空白
            </ToolLink>
            ，避免空格佔用長度上限。
          </Item>
          <Item>
            縮短以太坊地址以供顯示之前，先{" "}
            <ToolLink id="address-checksum" locale="zh-Hant">
              檢查它的 checksum
            </ToolLink>
            。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "省略符號會計入最大長度嗎？",
      answer:
        "會。最大長度設為 20 並使用預設的三點省略符號時，最多保留 17 個字元的文字，所以結果永遠不會超過 20 個字元。如果上限不比省略符號長，省略符號本身會被縮短以符合上限。",
    },
    {
      question: "如何截斷而不把字詞切成兩半？",
      answer:
        "保持「遵守字詞邊界」開啟。截斷點會往回移到最近的空格，所以結果可能比上限短幾個字元。The quick brown fox jumps over the lazy dog 以 20 個字元截斷時會變成 The quick brown...，而不是 The quick brown f...",
    },
    {
      question: "如何從中間縮短錢包地址或雜湊？",
      answer:
        "把省略符號位置選為「中間」，並設定想要的長度。以太坊地址在最大長度 13 時，會變成前五個與後五個字元，中間以 ... 相連，例如 0x71C...8976F。",
    },
    {
      question: "表情符號與帶重音符號的字母如何計算？",
      answer:
        "各算作一個字元。工具計算的是字素叢集，也就是你看到的字元，所以表情符號、國旗或帶有組合重音符號的字母都只算一次，也永遠不會被切成兩半。JavaScript 的 String length 計算的則是 UTF-16 碼元，對表情符號會得到較大的數字。",
    },
  ],
};
