import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "空白字元移除器：修剪、合併或刪除空格",
  features: [
    "修剪每一行開頭與結尾的空白字元",
    "移除所有空白字元，包括 tab 與換行",
    "正規化：合併連續的空白字元並刪除空行",
    "支援 tab 與不換行空格",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="清理空白字元的三種方式">
        <P>
          把你的文字貼到 <strong>輸入文字</strong>{" "}
          中，然後按下三個按鈕的其中一個。每個按鈕都是從你的原始輸入開始處理，所以你可以依序試用並比較結果。結果會出現在{" "}
          <strong>輸出</strong> 中並附有複製按鈕；<strong>重設</strong> 會清除所有內容。
        </P>
        <Table
          caption="每個按鈕的作用"
          head={["按鈕", "改變的內容", "保留的內容"]}
          rows={[
            [
              <strong key="b">修剪各行</strong>,
              "移除每一行開頭和結尾的空格與 tab",
              "換行、空行，以及行內的間距",
            ],
            [
              <strong key="b">全部移除</strong>,
              "刪除每一個空白字元：空格、tab 和換行",
              "只保留可見字元，並全部連在一起",
            ],
            [
              <strong key="b">正規化</strong>,
              "修剪每一行，將任何連續的空白字元變成一個空格，並移除空行",
              "每個非空的輸入行對應一行，以單一空格分隔",
            ],
          ]}
        />
      </Section>

      <Section title="各模式的範例">
        <P>
          下面的輸入在單字之間有連續四個空格、行尾空格、一個空行，以及第三行開頭和中間各有一個
          tab。為了讓看不見的字元顯現出來，<C>·</C> 代表空格，<C>→</C> 代表 tab：
        </P>
        <Pre label="輸入">{visible(whitespaceExample.input)}</Pre>
        <Pre label="修剪各行">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="全部移除">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="正規化">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          「修剪各行」沒有動到那四個空格和行內的 tab，也保留了空行。「正規化」把兩者都換成單一空格，並刪除了空行。「全部移除」則把所有內容連成一個字。
        </P>
      </Section>

      <Section title="哪些字元算是空白字元">
        <P>
          本工具使用 JavaScript 本身的定義：行的兩端使用 <C>trim()</C>，其他部分則使用 <C>\s</C>{" "}
          正規表達式類別。兩者都涵蓋空格、tab、換行（line feed）、歸位（carriage return）、換頁（form
          feed）、垂直 tab、不換行空格（U+00A0），以及其他 Unicode 空格分隔字元。完整清單請參閱{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript 空白字元表</Ext>{" "}
          以及{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN 的字元類別頁面
          </Ext>
          。
        </P>
        <P>
          從網頁或文書處理器複製的文字比對不上，常見的原因就是不換行空格：它們看起來像一般空格，但其實是不同的字元。三種模式都會把它們當作空白字元，所以「正規化」會把連續兩個不換行空格變成一個一般空格。
        </P>
        <P>
          零寬空格（U+200B）在 JavaScript 中<strong>不是</strong>
          空白字元，每種模式都會把它原封不動地保留。如果某個值在清理後仍然比對不上，很可能就是這類看不見的字元造成的；
          <ToolLink id="unicode-escape" locale="zh-Hant">
            Unicode 跳脫編碼器
          </ToolLink>{" "}
          可以讓它顯示為 <C>​</C>。
        </P>
      </Section>

      <Section title="何時使用哪一種">
        <List>
          <Item>
            <strong>修剪各行</strong>
            ：適用於複製時帶有多餘縮排或行尾空格的清單與設定值，而且行的結構必須保持原樣。
          </Item>
          <Item>
            <strong>正規化</strong>：適用於一般文章和複製的段落：雙空格、tab 和空白行都會消失，但單字之間仍保持分隔。
          </Item>
          <Item>
            <strong>全部移除</strong>：適用於永遠不該包含空白字元的值，例如十六進位字串、Base64
            資料，或被拆成多行的錢包地址。不要用在句子上，因為單字會全部連在一起。
          </Item>
        </List>
        <P>
          沒有任何模式會聰明地處理程式碼縮排：「正規化」和「修剪各行」都會移除開頭的縮排，這會破壞 Python 或
          YAML。程式碼請改用格式化工具。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>三種操作都在你的瀏覽器中執行。本工具不會用你的文字發出任何網路請求，也不會儲存它。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            修剪之後用{" "}
            <ToolLink id="remove-duplicates" locale="zh-Hant">
              移除重複
            </ToolLink>{" "}
            刪除重複的行，讓只差在行尾空格的行合併成一行。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="text-analyzer" locale="zh-Hant">
              文字分析器
            </ToolLink>{" "}
            在清理前後計算字元數和單字數。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="slug-generator" locale="zh-Hant">
              Slug 產生器
            </ToolLink>{" "}
            把標題轉成 URL slug，它也會取代空格。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="case-converter" locale="zh-Hant">
              大小寫轉換器
            </ToolLink>{" "}
            改變清理後文字的大小寫。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何移除單字之間多餘的空格？",
      answer: "貼上文字並按下「正規化」。每一段連續的空格或 tab 都會變成單一空格，每一行都會被修剪，空行也會被移除。",
    },
    {
      question: "如何移除包括換行在內的所有空白字元？",
      answer:
        "按下「全部移除」。它會刪除每一個空白字元，包括空格、tab、換行和不換行空格，並把其餘內容連成一行。",
    },
    {
      question: "「修剪各行」會移除空行嗎？",
      answer: "不會。「修剪各行」只會移除每一行開頭和結尾的空白字元，並保留空行。「正規化」才會移除空行。",
    },
    {
      question: "為甚麼清理後我的文字中仍然有看不見的字元？",
      answer:
        "它很可能是零寬空格（U+200B）或類似的格式字元。JavaScript 不把這些字元算作空白字元，所以沒有任何模式會移除它們。",
    },
  ],
};
