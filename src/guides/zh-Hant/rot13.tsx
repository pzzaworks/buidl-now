import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 解碼與編碼工具",
  features: [
    "解碼 ROT13 文字",
    "以 ROT13 編碼文字",
    "保留大小寫",
    "數字、標點符號、空格與換行維持不變",
    "一鍵複製結果",
  ],
  body: (
    <>
      <Section title="解碼或編碼 ROT13">
        <P>
          貼上你的文字並按 <strong>轉換（ROT13）</strong>。同一個按鈕既能解碼也能編碼，因為套用兩次 ROT13 就會得到原本的文字：
          <C>Uryyb</C> 會變成 <C>Hello</C>，而 <C>Hello</C> 會變成 <C>Uryyb</C>。
        </P>
        <P>
          只有 A-Z 與 a-z 這 26 個拉丁字母會移動。每個字母都會位移 13 位，並保留原本的大小寫。數字、標點符號、空格與換行都會留在原處，帶重音的字母與其他文字系統也一樣：
          <C>café</C> 會變成 <C>pnsé</C>。轉換在你的瀏覽器中執行；本工具不會傳送或儲存你的文字。
        </P>
      </Section>

      <Section title="ROT13 的運作方式">
        <P>
          ROT13 的意思是「旋轉 13 位」。把字母表寫成一個圓圈，再把每個字母替換成往後數 13 步的那個字母。由於字母表有 26 個字母，13 正好是半圈，所以 A 與 N 互換、B 與 O 互換，依此類推：
        </P>
        <Table
          caption="ROT13 替換表"
          head={["字母", "變成", "字母", "變成"]}
          rows={alphabetRows}
        />
        <P>
          小寫字母依照同一張表。計算範例：<C>Hello, World!</C> 會變成 <C>Uryyb, Jbeyq!</C>
          。H 移到 U，e 移到 r，兩個 l 都移到 y，o 移到 b，而逗號、空格與驚嘆號則原封不動地複製過去。
        </P>
      </Section>

      <Section title="如何辨認 ROT13 文字">
        <P>ROT13 會保留字詞長度、間距與標點符號，所以英文文字看起來仍然像句子，只是拼法很奇怪。可以留意以下線索：</P>
        <List>
          <Item>
            反覆出現的短字：<C>gur</C>（the）、<C>naq</C>（and）、<C>vf</C>（is）、<C>bs</C>
            （of）、<C>gb</C>（to）。像 <C>Gur dhvpx oebja sbk</C> 這樣的一行會解碼為{" "}
            <C>The quick brown fox</C>。
          </Item>
          <Item>
            名稱本身被編碼：<C>EBG13</C> 就是 ROT13。
          </Item>
          <Item>數字與符號合乎常理，字母卻看不懂，例如難以閱讀的字詞周圍有日期、價格或 URL 結構。</Item>
          <Item>
            出現在奇怪位置的重複字母：英文的「ll」會變成 <C>yy</C>，「ee」會變成 <C>rr</C>。
          </Item>
        </List>
        <P>如果不確定，就轉換一次。真正的 ROT13 會立刻變成可讀的文字；其他內容則仍是一團亂碼。</P>
      </Section>

      <Section title="ROT13、凱撒密碼與 ROT47 的比較">
        <P>
          ROT13 是位移固定為 13 的凱撒密碼。一般的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">凱撒密碼</Ext>{" "}
          可以使用 1 到 25 之間的任何位移，解碼時則需要反向的位移。只有 13 是它自己的反運算，這也是這裡只需要一個按鈕的原因。
        </P>
        <P>
          ROT47 會把從 <C>!</C>（33）到 <C>~</C>（126）的 94 個可列印 ASCII 字元旋轉 47 位，所以數字與標點符號也會改變。ROT5 只把數字 0-9 旋轉 5 位，ROT18 則把用於字母的 ROT13 與用於數字的 ROT5 結合起來。本工具只做 ROT13：數字與符號會保持原樣。
        </P>
      </Section>

      <Section title="ROT13 是加密嗎？">
        <P>
          不是。它沒有金鑰，任何人一步就能還原，所以 ROT13 完全不具保密性。它只能讓文字不被隨意一瞥看穿，而這正是它的用途：Usenet 上的劇透與笑點、謎題與地理尋寶的提示，以及 CTF 競賽中的暖身題。
        </P>
        <P>
          要保護資料，請使用經過審查的函式庫所提供的真正加密。要在不儲存資料的情況下為資料建立指紋或進行比對，請使用雜湊，例如透過{" "}
          <ToolLink id="hash-generator" locale="zh-Hant">
            雜湊產生器
          </ToolLink>
          。想要其他好玩的編碼，可以試試{" "}
          <ToolLink id="morse-code" locale="zh-Hant">
            Morse 電碼翻譯器
          </ToolLink>{" "}
          或{" "}
          <ToolLink id="binary-text" locale="zh-Hant">
            二進位解碼器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="範例">
        <Table
          caption="ROT13 範例"
          head={["情境", "輸入", "輸出"]}
          rows={[
            ["簡單文字", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["含數字與符號", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["轉換兩次會回到原文", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解碼 ROT13？",
      answer:
        "貼上 ROT13 文字並按「轉換（ROT13）」。解碼與編碼是同一個操作，所以輸出就是原本的文字，例如 Uryyb, Jbeyq! 會變成 Hello, World!。",
    },
    {
      question: "為甚麼兩次 ROT13 加密會互相抵銷？",
      answer:
        "字母表有 26 個字母，而 ROT13 位移 13，所以兩次位移加起來是 26，剛好繞一整圈回到起始字母。這讓 ROT13 成為自己的反運算。",
    },
    {
      question: "ROT13 和凱撒密碼有甚麼差別？",
      answer:
        "ROT13 是位移固定為 13 的凱撒密碼。凱撒密碼可以使用任何位移，而只有位移 13 能用與編碼相同的步驟來解碼。",
    },
    {
      question: "如何辨認 ROT13 文字？",
      answer:
        "留意字詞長度與標點符號都正常、拼法卻很奇怪的文字，以及 gur（the）、naq（and）和 vf（is）這類常見字。轉換一次就能確定：真正的 ROT13 會變成可讀的文字。",
    },
    {
      question: "ROT13 安全嗎？",
      answer:
        "不安全。它沒有金鑰，任何人都能立刻還原。可以用它來隱藏劇透或謎題答案，但絕不要用來保護密碼或私人資料。",
    },
    {
      question: "甚麼是 ROT47？",
      answer:
        "ROT47 會把從 ! 到 ~ 的全部 94 個可列印 ASCII 字元旋轉 47 位，所以除了字母之外，數字與符號也會改變。本工具只套用 ROT13，數字與符號會保持不變。",
    },
  ],
};
