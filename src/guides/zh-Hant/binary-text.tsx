import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiBinaryTable } from "@/guides/en/binary-text";

const bitsByChar = new Map(asciiBinaryTable);
const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{bitsByChar.get(upper)}</C>,
    lower,
    <C key="lower">{bitsByChar.get(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{bitsByChar.get(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "二進位解碼器：將二進位轉成文字，或將文字轉成二進位",
  features: [
    "將二進位（8 位元一組）解碼為文字",
    "將文字編碼為以空格分隔的 8 位元二進位",
    "支援 UTF-8，可處理帶重音符號的字母、中日韓文字與表情符號",
    "解碼時空格與換行可有可無",
    "針對無效數字、不完整位元組與無效 UTF-8 提供清楚的錯誤訊息",
  ],
  body: (
    <>
      <Section title="解碼二進位或編碼文字">
        <P>
          選擇模式、貼上輸入內容，再按下按鈕。<strong>解碼</strong>會把一串 0 與 1 轉成文字：
          <C>01001000 01101001</C> 會變成 <C>Hi</C>。<strong>編碼</strong>則反過來，把文字的每個位元組寫成
          8 位二進位數字，並以單一空格分隔。
        </P>
        <P>
          解碼時會忽略空格、Tab 與換行，所以 <C>0100100001101001</C> 和分成好幾行的位元傾印會得到相同的解碼結果。文字一律以
          UTF-8 處理，因此不只純 ASCII，帶重音符號的字母、中文、日文或韓文字元以及表情符號都能雙向轉換。轉換在你的瀏覽器中執行，工具不會傳送或儲存你的輸入內容。
        </P>
      </Section>

      <Section title="二進位轉文字的原理">
        <P>
          電腦以位元組儲存文字，而一個位元組是 8 個位元。解碼分成三個步驟：把位元每 8 個分成一組，將每組讀成 0 到 255
          之間的數字，再把這串位元組當作 UTF-8 文字解碼。對純 ASCII 來說，每個字元剛好是一個位元組：
        </P>
        <Table
          caption="解碼 01001000 01101001"
          head={["二進位", "十進位", "十六進位", "字元"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          ASCII 以外的字元在 UTF-8 中需要兩到四個位元組。每個位元組開頭的幾個位元說明它屬於哪個位置：<C>0xxxxxxx</C>{" "}
          是單一位元組的字元，<C>110xxxxx</C>、<C>1110xxxx</C> 與 <C>11110xxx</C>{" "}
          分別是兩位元組、三位元組或四位元組字元的開頭，<C>10xxxxxx</C>{" "}
          則標示延續位元組。這就是編碼器輸出的組數可能比文字的字元數還多的原因：
        </P>
        <Table
          caption="幾個字元的 UTF-8 位元組"
          head={["字元", "碼位", "位元組數", "二進位"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı（土耳其文無點 i）", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          位元組的編排方式定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629 第 3 節</Ext>。
          編碼只是反向操作：先取得 UTF-8 位元組，再把每個位元組補足成 8 位二進位數字。
        </P>
      </Section>

      <Section title="可能看到的錯誤">
        <P>當輸入無法成為文字時，解碼器會停下來並顯示訊息，而不是用猜的：</P>
        <List>
          <Item>
            <strong>無效的二進位字串。只允許 0 和 1。</strong>輸入中含有 0、1 或空白以外的內容，例如{" "}
            <C>2</C>、把零打成 <C>O</C>，或位元組之間的逗號。空白輸入也會出現同樣的訊息。
          </Item>
          <Item>
            <strong>二進位字串長度必須是 8 的倍數。</strong>位元數無法切成完整的位元組。最常見的原因是開頭的零被漏掉：
            <C>1001000 01101001</C> 只有 15 個位元，因為 <C>H</C> 少了第一個 <C>0</C>。請把每組補回 8 位數字。
          </Item>
          <Item>
            <strong>這些位元組不是有效的 UTF-8 文字。</strong>位元可以組成完整的位元組，但無法以 UTF-8
            解碼，例如單獨的 <C>11101001</C>（三位元組字元的開頭位元組，後面卻沒有接續）、多出來的延續位元組如{" "}
            <C>10000000</C>，或被截斷的表情符號。請檢查是否少了或多了某個位元組。
          </Item>
        </List>
      </Section>

      <Section title="ASCII 二進位對照表（A-Z、a-z、0-9）">
        <P>
          大寫字母以 <C>010</C> 開頭，小寫字母以 <C>011</C> 開頭，數字則是 <C>0011</C>{" "}
          後面接上以四個位元表示的該數字。大寫與小寫只差一個位元（值為 32）。
        </P>
        <Table
          caption="A-Z、a-z 與 0-9 的二進位碼"
          head={["字元", "二進位", "字元", "二進位", "數字", "二進位"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="相關的編碼方式">
        <P>
          同樣的位元組也能用其他表示法寫出。需要每個位元組兩位十六進位數字時，請用{" "}
          <ToolLink id="hex-text" locale="zh-Hant">
            十六進位轉文字工具
          </ToolLink>
          ；需要精簡且能安全以文字傳輸的格式時，請用{" "}
          <ToolLink id="base64-text" locale="zh-Hant">
            Base64 編碼與解碼器
          </ToolLink>
          。如果這些位元代表的是數字而不是文字，可以用進位轉換器{" "}
          <ToolLink id="number-base" locale="zh-Hant">
            把二進位數字轉成十進位或十六進位
          </ToolLink>
          。想用點和劃代替位元的話，試試{" "}
          <ToolLink id="morse-code" locale="zh-Hant">
            摩斯電碼翻譯器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把二進位轉成文字？",
      answer:
        "選擇「解碼」，貼上位元後按下「解碼」。工具會移除空白，把位元切成 8 位元的位元組並以 UTF-8 解碼，所以 01001000 01101001 會變成 Hi。",
    },
    {
      question: "01001000 01101001 是甚麼意思？",
      answer:
        "它是單字 Hi。01001000 是 72，也就是 H 的 ASCII 碼；01101001 是 105，是 i 的碼。",
    },
    {
      question: "為甚麼二進位必須是 8 位元的倍數？",
      answer:
        "文字以位元組儲存，每個位元組是 8 個位元，所以解碼器需要完整的位元組。如果位元數對不上，通常是某一組漏掉了開頭的零：把它補回 8 位數字即可。",
    },
    {
      question: "如何把文字轉成二進位？",
      answer:
        "選擇「編碼」，輸入或貼上文字後按下「編碼」。每個 UTF-8 位元組會寫成 8 位二進位數字，並以空格分隔，所以 A 會變成 01000001。",
    },
    {
      question: "二進位轉文字支援 UTF-8 字元嗎？",
      answer:
        "支援。編碼使用 UTF-8，所以 é 會變成 11000011 10101001，中 會變成三個位元組，解碼時也會以 UTF-8 讀回。不是有效 UTF-8 的位元組會產生錯誤，而不是輸出亂碼。",
    },
  ],
};
