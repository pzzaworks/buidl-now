import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum 產生器：以段落、句子或字詞產生假文",
  features: [
    "以段落、句子或字詞產生假文",
    "可選擇產生的數量，從 1 到 100",
    "可選擇以經典開頭 Lorem ipsum dolor sit amet 起始",
    "一鍵複製產生的文字",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="產生假文">
        <P>
          設定 <strong>數量</strong>，選擇 <strong>類型</strong>（<strong>段落</strong>、
          <strong>句子</strong> 或 <strong>字詞</strong>），然後按下{" "}
          <strong>產生 Lorem Ipsum</strong>。結果會出現在附有複製按鈕的{" "}
          <strong>產生的文字</strong> 中。頁面開啟時預設選擇 3 個段落，並勾選了{" "}
          <strong>以「Lorem ipsum dolor sit amet」開頭</strong>{" "}
          選項，所以按一下就能得到三個以熟悉方式開頭的段落。
        </P>
        <P>
          每按一次都會產生新的文字。字詞是從經典段落的詞彙中隨機挑選的（62 個拉丁文字詞，例如{" "}
          <C>dolor</C>、<C>tempor</C> 與 <C>exercitation</C>），所以輸出看起來像 Lorem
          Ipsum，但不會逐字重複原始段落。
        </P>
      </Section>

      <Section title="段落、句子與字詞">
        <Table
          caption="每種類型產生的內容"
          head={["類型", "數量的意義", "輸出的形式"]}
          rows={[
            [
              "段落",
              "段落數",
              "每段 3 到 6 個句子，段落之間以空行分隔",
            ],
            [
              "句子",
              "句子數",
              "每句 5 到 14 個字詞，第一個字詞首字母大寫，以句點結尾，句子之間以空格連接",
            ],
            [
              "字詞",
              "字詞數",
              "以空格分隔的字詞，第一個字詞首字母大寫，結尾加上句點",
            ],
          ]}
        />
        <P>
          隨機產生的句子不含逗號，而且同一個字詞可能連續出現兩次。這對檢查版面來說沒有問題，但也表示仔細看時，這些文字不會像真正的文章。
        </P>
      </Section>

      <Section title="經典開頭">
        <P>
          勾選 <strong>以「Lorem ipsum dolor sit amet」開頭</strong>{" "}
          時，輸出會以這個廣為人知的第一句話開頭。你會得到多少內容取決於類型：
        </P>
        <List>
          <Item>
            <strong>句子</strong>：第一句一定是{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C>，其餘的則是隨機產生。數量為 1
            時就剛好是這一句。
          </Item>
          <Item>
            <strong>段落</strong>：第一段以同一句話開頭，後面接著三個隨機句子。之後的段落則完全隨機。
          </Item>
          <Item>
            <strong>字詞</strong>：前五個字詞來自開頭，並依數量截斷，所以 3 個字詞會得到{" "}
            <C>Lorem ipsum dolor.</C>，5 個字詞會得到{" "}
            <C>Lorem ipsum dolor sit amet.</C>。從 6 個字詞開始，隨機字詞會接在原句的逗號之後：
          </Item>
        </List>
        <Pre label="字詞，數量 7（最後兩個字詞是隨機的）">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          取消勾選這個選項，就會得到從第一個字詞開始就是隨機的文字，當同一頁面上有好幾個假文區塊、不希望它們都以相同方式開頭時很有用。
        </P>
      </Section>

      <Section title="數量限制">
        <P>
          數量必須是 1 到 100 之間的整數。欄位留白、<C>0</C>、負數、像 <C>2.5</C>{" "}
          這樣的小數，或手動輸入大於 100 的數字，都會在欄位下方顯示{" "}
          <strong>請輸入 1 到 100 之間的整數。</strong>，而且不會產生任何文字。若需要超過 100
          個段落，請產生兩次再合併結果。
        </P>
      </Section>

      <Section title="Lorem Ipsum 的由來">
        <P>
          Lorem Ipsum 是取自西塞羅《<em>De finibus bonorum et malorum</em>》（西元前 45
          年）的打亂拉丁文。它在 1960 年代透過 Letraset 轉印紙作為填充文字流傳開來，之後又進入桌面排版軟體，至今仍是許多設計工具的預設假文。由於它無法閱讀，人們會把注意力放在字體排印與版面上，而不是內容。歷史與原始段落請參考{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Wikipedia 上的 Lorem ipsum 條目</Ext>。
        </P>
        <P>
          假文有其限制。真正的文案通常會更長或更短，某些語言會使用較長的字詞，而且還會包含標題、清單與連結。上線前請替換掉所有假文：在正式頁面上遺留
          Lorem Ipsum 是常見的錯誤，而螢幕閱讀器會把它當成無意義的內容唸出來。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="text-analyzer" locale="zh-Hant">文字分析器</ToolLink>{" "}
            檢查假文或真實文案的長度、字數與閱讀時間。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="string-truncator" locale="zh-Hant">字串截斷器</ToolLink>{" "}
            將文字截斷為固定的字元數。
          </Item>
          <Item>
            若需要隨機識別碼或測試字串而不是文章，請使用{" "}
            <ToolLink id="random-string-generator" locale="zh-Hant">隨機字串產生器</ToolLink>。
          </Item>
          <Item>
            將文字放進 Markdown 草稿，並用{" "}
            <ToolLink id="markdown-preview" locale="zh-Hant">Markdown 預覽</ToolLink> 檢查結果。
          </Item>
        </List>
      </Section>

      <Section title="預設保護隱私">
        <P>
          文字是在你的瀏覽器中以 JavaScript 的 <C>Math.random()</C>{" "}
          產生的。沒有任何內容會被傳送到伺服器或被儲存。<C>Math.random()</C>{" "}
          用來產生填充文字沒有問題，但不適合用於任何機密用途，例如密碼或金鑰。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何產生 Lorem Ipsum 文字？",
      answer:
        "輸入數量，選擇「段落」、「句子」或「字詞」，然後按下「產生 Lorem Ipsum」。文字會出現在附有複製按鈕的「產生的文字」中。再按一次按鈕就能得到新的隨機版本。",
    },
    {
      question: "產生的段落有多長？",
      answer:
        "每個隨機段落有 3 到 6 個句子，每個句子有 5 到 14 個字詞。帶有經典開頭的第一段有 4 個句子：Lorem ipsum dolor sit amet, consectetur adipiscing elit. 後面接著三個隨機句子。",
    },
    {
      question: "可以取得不以 Lorem ipsum 開頭的文字嗎？",
      answer:
        "可以。在產生之前取消勾選以「Lorem ipsum dolor sit amet」開頭的選項，輸出就會從第一個字詞開始隨機產生。",
    },
    {
      question: "Lorem Ipsum 是甚麼意思？",
      answer:
        "它是取自西塞羅《De finibus bonorum et malorum》的打亂拉丁文，寫於西元前 45 年。大多數字詞是拉丁文，有些被截短，而產生的文字沒有任何意義，這正是重點：讀者會專注於版面，而不是內容。",
    },
  ],
};
