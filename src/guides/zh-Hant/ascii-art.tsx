import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "ASCII art 文字產生器",
  features: [
    "輸入時即時將文字轉成 ASCII art 橫幅",
    "10 種 FIGlet 字型：Standard、Banner、Doom、Big、Slant、Small、Script、Mini、Block 與 Lean",
    "純文字輸出，可複製到程式碼、README 與終端機中",
    "深色預覽面板",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="用文字製作 ASCII art">
        <P>
          在 <strong>文字輸入</strong> 中輸入一個單字或一小行文字，並在 <strong>字型樣式</strong>{" "}
          下選擇字型。圖案會隨著輸入即時出現在附有複製按鈕的 <strong>ASCII 藝術字輸出</strong>{" "}
          中，並同時顯示在 <strong>預覽</strong>{" "}
          面板裡，以深色背景搭配淺色文字，大致呈現它在終端機中的樣子。<strong>重設</strong>{" "}
          會清除文字並切換回 Standard 字型。
        </P>
        <P>
          輸出是由 <C>_</C>、<C>|</C>、<C>/</C> 與 <C>#</C>{" "}
          等一般鍵盤字元組成的純文字，所以可以貼到任何使用等寬字型顯示的地方。以下是以 Standard 字型呈現的{" "}
          <C>Hi</C>，貼在 JavaScript 註解中：
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>同一個單字以 Small 與 Mini 字型呈現，作為 shell 註解：</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="字型">
        <P>
          圖案是由{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext> 繪製的，它是{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext> 的 JavaScript 移植版本，而 FIGlet 是從 1991
          年起就用來製作文字橫幅的程式。每種字型都是一個 FIGlet 字型檔，將每個字元定義為由數列組成的小區塊，並附有相鄰字母可以如何重疊的規則。本工具使用每種字型自身的預設間距。
        </P>
        <Table
          caption="十種字型與其輸出的高度"
          head={["字型", "外觀", "Hi 的行數"]}
          rows={[
            ["Standard", "經典的 FIGlet 外觀，以 | 與 _ 繪製", "6"],
            ["Small", "Standard 的精簡版本", "5"],
            ["Mini", "兩列筆畫，是這裡最小的字型", "4"],
            ["Big", "Standard 的加高版本", "8"],
            ["Doom", "和 Big 一樣高的字母，帶有斜角轉角", "8"],
            ["Slant", "向右傾斜的斜體字母，以 / 與 _ 繪製", "6"],
            ["Banner", "以 # 字元繪製的字母", "8"],
            ["Block", "以 _| 筆畫繪製的字母", "8"],
            ["Lean", "以 _/ 筆畫繪製的傾斜字母", "8"],
            ["Script", "細長的手寫風格字母", "7"],
          ]}
        />
        <P>
          行數包含某些字型在字母上方或下方加入的空白填充列。每種字型都比純文字寬，所以在貼到每 80
          欄就會換行的終端機之前，請先確認長文字的寬度。
        </P>
      </Section>

      <Section title="無法繪製的字元">
        <P>
          FIGlet 字型涵蓋可列印的 ASCII 字元，有些還會加入少數帶重音符號的字母。字型未定義的字元會被直接略過，不會產生錯誤：
        </P>
        <List>
          <Item>
            Emoji 會消失：在 <C>Hello 😀 World</C> 中，只有兩個單字以及 emoji 周圍的空格會被繪製出來。
          </Item>
          <Item>
            ASCII 以外的符號，例如 Standard 字型中的 <C>€</C>，當它是唯一的輸入時，完全不會產生任何輸出。
          </Item>
          <Item>西里爾字母、希臘字母或中文等非拉丁文字不會被繪製。</Item>
        </List>
        <P>
          每一行圖案也都需要等寬字型才能對齊。在比例字型中，例如大多數聊天 App 與文書處理軟體，字母會散開。將圖案貼到
          README、issue 或聊天中時，請用程式碼區塊（Markdown 中的三個反引號）包起來。
        </P>
      </Section>

      <Section title="ASCII 橫幅的使用場合">
        <List>
          <Item>
            <strong>CLI 工具與伺服器</strong> 會在啟動時印出一個，附上名稱與版本。
          </Item>
          <Item>
            <strong>原始碼檔案</strong> 會在冗長的設定檔中把它當作段落標題，或作為合約或腳本開頭的署名。
          </Item>
          <Item>
            <strong>README</strong> 會把它當作不需要圖片也能顯示的文字標誌。
          </Item>
          <Item>
            <strong>日誌</strong> 會用它標示部署或測試執行的開始，方便捲動時找到。
          </Item>
        </List>
        <P>
          繪製是在你的瀏覽器中以打包進頁面的字型完成的；文字不會被傳送到任何地方。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="zh-Hant">ASCII 表參考</ToolLink>，用來查詢字元碼。
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="zh-Hant">README 產生器</ToolLink>
            ，用來在橫幅周圍建立 README 的其餘內容。
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="zh-Hant">Morse 電碼翻譯器</ToolLink> 與{" "}
            <ToolLink id="binary-text" locale="zh-Hant">二進位編碼／解碼器</ToolLink>
            ，提供其他書寫文字的方式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何用文字製作 ASCII art？",
      answer:
        "輸入你的文字，從 10 種字型中選擇一種，然後從「ASCII 藝術字輸出」複製結果。圖案會隨著輸入即時更新。",
    },
    {
      question: "甚麼是 FIGlet？",
      answer:
        "FIGlet 是 1991 年推出的程式，會使用字型檔以一般字元繪製出大型字母。本工具使用它的 JavaScript 移植版本 figlet.js，並內建 10 種 FIGlet 字型。",
    },
    {
      question: "為甚麼有些字元沒有顯示出來？",
      answer:
        "FIGlet 字型只定義了可列印的 ASCII 與少數額外字母。Emoji、大多數 ASCII 以外的符號以及非拉丁文字都會被直接略過，不會產生錯誤。",
    },
    {
      question: "為甚麼我的 ASCII art 貼上後看起來亂掉了？",
      answer:
        "ASCII art 需要等寬字型。請將它貼到程式碼區塊或終端機中；在比例字型中，各欄就無法再對齊。",
    },
  ],
};
