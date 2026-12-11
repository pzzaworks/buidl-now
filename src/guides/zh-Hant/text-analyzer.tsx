import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文字分析器：字數、字元數與閱讀時間",
  features: [
    "含空白與不含空白的字元數",
    "行數與段落數",
    "總字詞數與不重複字詞數",
    "平均字詞長度與平均句子長度",
    "類符/形符比（詞彙多樣性）",
    "可計算任何語言的字詞，包括重音字母與不以空格分隔的文字",
    "最長與最短的字詞",
    "以每分鐘 200 字計算的閱讀時間",
    "前 15 名的字母與數字頻率",
    "隨輸入即時更新，在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="分析一段文字">
        <P>
          在<strong>輸入要分析的文字</strong>中輸入或貼上內容。只要有任何文字，統計資料就會立即出現在方塊下方，並隨每次按鍵更新；不需要按任何按鈕。統計資料分成三個區塊：
        </P>
        <List>
          <Item>
            <strong>基本計數</strong>：字元數、字元數（不含空格）、行數與段落數。
          </Item>
          <Item>
            <strong>字詞統計</strong>：總字詞數、不重複字詞數、平均字詞長度、類符/形符比、最長字詞、最短字詞、平均句子長度與閱讀時間。
          </Item>
          <Item>
            <strong>字元頻率分布</strong>：最常見的 15 個字母與數字，每個都附有長條、出現次數，以及在所有字母與數字中所佔的比例。
          </Item>
        </List>
        <P>以下是本工具針對一段兩個段落的短文所回報的結果：</P>
        <Pre label="輸入要分析的文字">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="範例文字的統計資料"
          head={["指標", "值"]}
          rows={[
            ["字元數", "81"],
            ["字元數（不含空格）", "66"],
            ["行數", "3"],
            ["段落數", "2"],
            ["總字詞數", "15"],
            ["不重複字詞數", "12"],
            ["平均字詞長度", "4.20"],
            ["類符/形符比", "80.0%"],
            ["最長字詞", "paragraph（9 字元）"],
            ["最短字詞", "a（1 字元）"],
            ["平均句子長度", "5.0 字詞"],
            ["閱讀時間", "1 分鐘"],
            ["最常見的字母", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="每個數字的計算方式">
        <Table
          caption="計數規則"
          head={["指標", "規則"]}
          rows={[
            ["字元數", "你所看到的每個字元，包括空格與換行；一個 emoji 算 1 個"],
            ["字元數（不含空格）", "字元數減去空格、Tab 與換行"],
            ["行數", "換行數加一，所以結尾的換行會多出一個空白行"],
            ["段落數", "以至少一個空白行分隔的區塊"],
            ["字詞", "Unicode 字詞切分：任何文字系統中的字母與數字，字詞內的撇號、連字號與小數點會保留在字詞中"],
            ["不重複字詞數", "不同的字詞，忽略大小寫：The 與 the 算同一個字詞"],
            ["句子", "Unicode 句子切分，所以 3.14、e.g. 以及 Mr. 與 Dr. 等稱謂都不會結束一個句子"],
            ["閱讀時間", "總字詞數除以 200，無條件進位到整數分鐘"],
            ["字元頻率", "任何文字系統中的字母與數字，統一大小寫，取前 15 名"],
          ]}
        />
        <P>
          <strong>類符/形符比</strong>是不重複字詞數（類符）除以總字詞數（形符），以百分比表示。它是{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">詞彙多樣性</Ext>的簡單衡量方式，與{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">詞彙密度</Ext>不同，後者計算的是實詞（名詞、動詞、形容詞）佔所有字詞的比例。文字越長，這個比值就越低，因為常用字詞會重複出現：同一個字詞重複 201 次會得到 0.5%。請只在長度相近的文字之間比較它。
        </P>
      </Section>

      <Section title="任何語言的字詞、句子與字元">
        <P>
          字詞與句子是透過{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          ，以瀏覽器用於選取字詞與換行的{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 文字切分</Ext>{" "}
          規則找出的。字元也以同樣的方式計算，也就是讀者所看到的字元。以下是一些範例：
        </P>
        <Table
          caption="常見輸入的計算方式"
          head={["輸入", "結果", "原因"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "總字詞數 2，最長字詞 e-mail", "字詞內的撇號與連字號會讓它保持完整"],
            [<C key="i">café</C>, "總字詞數 1，最長字詞 café（4 字元）", "重音字母也是字母，無論是以預組字元輸入，還是加上組合用重音符號"],
            [<C key="i">Привет мир</C>, "總字詞數 2，閱讀時間 1 分鐘", "任何文字系統都算數"],
            [<C key="i">你好世界，我是学生</C>, "總字詞數 4", "中文、日文與泰文即使沒有空格也會被切分成字詞"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "總字詞數 5，平均句子長度 5.0 字詞", "小數點或縮寫不會結束一個句子"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "總字詞數 7，平均句子長度 3.5 字詞", "Mr. 與 Dr. 等稱謂不會結束一個句子"],
            [<C key="i">😀 👍🏽</C>, "字元數 3，字元數（不含空格）2", "一個 emoji，即使帶有膚色，也算一個字元"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "行數 3", "結尾的換行會開始第三行"],
          ]}
        />
        <P>
          由於字元是依照畫面上呈現的樣子計算，所以數字可能低於 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          或 HTML 的 <C>maxlength</C> 上限，它們計算的是 UTF-16 程式碼單元，一個 emoji 會佔 2 個以上。句子偵測認得常見的英文縮寫；不常見的縮寫後面若接大寫字母，仍可能被當成新句子的開頭。
        </P>
      </Section>

      <Section title="閱讀時間">
        <P>
          閱讀時間以每分鐘 200 字計算，且一律無條件進位，所以 1 到 200 個字詞會顯示{" "}
          <strong>1 分鐘</strong>，201 個字詞則顯示 <strong>2 分鐘</strong>。沒有可計算字詞的文字會顯示 <strong>0 分鐘</strong>。成年英文讀者閱讀非小說類文字的速度通常略快於每分鐘 200 字，所以請把這個數字當成部落格文章或 README 的保守估計，而不是實際量測值。
        </P>
      </Section>

      <Section title="相關文字工具">
        <List>
          <Item>
            若要取得每個字詞出現次數的完整表格，請使用{" "}
            <ToolLink id="word-frequency" locale="zh-Hant">詞頻計數器</ToolLink>。
          </Item>
          <Item>
            若要把文字截斷到指定的字元上限，請使用
            <ToolLink id="string-truncator" locale="zh-Hant">字串截斷器</ToolLink>。
          </Item>
          <Item>
            若要排序清單或去除重複，請使用
            <ToolLink id="line-sorter" locale="zh-Hant">行排序器</ToolLink>。
          </Item>
          <Item>
            若要用已知長度的範例文字填滿版面，請使用{" "}
            <ToolLink id="lorem-ipsum" locale="zh-Hant">Lorem Ipsum 產生器</ToolLink>。
          </Item>
          <Item>
            若要比較兩份草稿，請使用<ToolLink id="text-comparer" locale="zh-Hant">文字比對器</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          所有計算都在你輸入時於瀏覽器中進行。本工具不會拿你的文字發出任何網路請求，也不會儲存它，所以草稿、合約與內部文件都會留在你的裝置上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何計算一段文字的字數與字元數？",
      answer:
        "把文字貼到「輸入要分析的文字」。字元數、字元數（不含空格）、行數、段落數與總字詞數會立即出現在方塊下方，並在你編輯時隨之更新。",
    },
    {
      question: "閱讀時間是如何計算的？",
      answer:
        "總字詞數會除以每分鐘 200 字，再無條件進位到整數分鐘，所以任何 1 到 200 個字詞的文字都只需 1 分鐘讀完。",
    },
    {
      question: "甚麼是類符/形符比？",
      answer:
        "它是不重複字詞數除以總字詞數，以百分比表示，用來衡量詞彙的多樣性。文字越長，這個比值就越低，所以請只在長度相近的文字之間比較它。",
    },
    {
      question: "為甚麼我的字數和文書處理軟體算出來的不一樣？",
      answer:
        "本工具使用 Unicode 字詞切分，而不是以空格切分，所以單獨存在的標點符號、破折號與符號都不算字詞，而 don't 與 e-mail 則各算一個字詞。中文與日文會被切分成詞典中的詞，而有些文書處理軟體則會把每個字都算成一個字詞。",
    },
    {
      question: "emoji 是如何計算的？",
      answer:
        "每個算一個字元。本工具計算的是你看到的字元（字素叢集），所以一個 emoji、一面旗幟或一個帶膚色的 emoji 都只算一次，即使 JavaScript 的 String length 會把它算成兩個以上。",
    },
  ],
};
