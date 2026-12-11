import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "數字進制轉換器：十進位、二進位、八進位與十六進位",
  features: [
    "在十進位、二進位、八進位與十六進位之間轉換",
    "即時轉換：四個欄位都可以編輯",
    "任何大小的整數都能得到精確結果",
    "每種進制都支援負數",
    "標示無效的數字，而不是自行猜測",
    "以大寫輸出十六進位",
    "一鍵複製每個值",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="在不同進制之間轉換數字">
        <P>
          本工具有四個相互連動的欄位：<strong>十進位（Base 10）</strong>、
          <strong>二進位（Base 2）</strong>、<strong>八進位（Base 8）</strong> 與{" "}
          <strong>十六進位（Base 16）</strong>。在任一欄位中輸入，其他三個欄位就會隨之即時更新；沒有轉換按鈕。每個欄位都有複製按鈕，而{" "}
          <strong>重設</strong> 會把四個欄位都設回 <C>0</C>。清空某個欄位也有相同效果。
        </P>
        <Table
          caption="轉換範例"
          head={["十進位", "二進位", "八進位", "十六進位"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          十六進位以大寫輸出。你正在輸入的欄位會保留你輸入的原樣，所以 <C>ff</C>{" "}
          會維持小寫，而十進位則顯示 <C>255</C>。每個欄位也接受其慣用的前綴，大小寫皆可：二進位用{" "}
          <C>0b</C>，八進位用 <C>0o</C>，十六進位用 <C>0x</C>。二進位 <C>0b1010</C> 會得到 <C>10</C>
          ，八進位 <C>0o755</C> 會得到 <C>493</C>，十六進位 <C>0x1F</C> 會得到 <C>31</C>。
        </P>
      </Section>

      <Section title="位值進制如何運作">
        <P>
          在位值系統中，每個數字都要乘以進制的次方，次方數就是它的位置，從右邊的 0
          開始計算。同一個值在每種進制中的寫法都不同：
        </P>
        <Pre label="1000 在各進制中的寫法">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          一個十六進位數字剛好是四個位元，一個八進位數字則是三個位元，這就是為甚麼十六進位是書寫位元組、位址與色彩的慣用方式，而八進位則仍存在於像{" "}
          <C>755</C> 這樣的 Unix 檔案權限中。本工具會把數字逐一讀入 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>
          ，再以 <C>BigInt.prototype.toString(radix)</C> 寫出結果。
        </P>
      </Section>

      <Section title="大數字也能保持精確">
        <P>
          由於這些值是大整數而不是浮點數，所以沒有上限，也不會四捨五入，即使超過{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>
          （2<sup>53</sup> - 1）也一樣：
        </P>
        <List>
          <Item>
            十進位 <C>9007199254740993</C> 會轉換為十六進位 <C>20000000000001</C>。
          </Item>
          <Item>
            十六進位 <C>ffffffffffffffff</C>，也就是最大的 64 位元無號值，會得到十進位{" "}
            <C>18446744073709551615</C>。
          </Item>
          <Item>
            六十四個 <C>F</C>，也就是最大的 <C>uint256</C>，會得到十進位{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>。
          </Item>
        </List>
        <P>
          這讓本工具可以放心用於 64 位元 ID、<C>uint256</C>{" "}
          值、雜湊以及以數字表示的私鑰。若是帶有小數位的代幣數量，
          <ToolLink id="eth-unit-converter" locale="zh-Hant">ETH 單位轉換器</ToolLink>{" "}
          可以處理單位換算。
        </P>
      </Section>

      <Section title="負數">
        <P>
          每個欄位都接受一個開頭的負號，而結果在四種進制中都會保留正負號。十進位 <C>-255</C>{" "}
          會顯示為二進位 <C>-11111111</C>、八進位 <C>-377</C> 與十六進位 <C>-FF</C>；二進位{" "}
          <C>-101</C> 會顯示為 <C>-5</C>。負號要放在前綴之前，例如 <C>-0x1F</C>
          。本工具顯示的是帶正負號的值，而不是二補數的位元樣式。
        </P>
      </Section>

      <Section title="無效的輸入">
        <P>
          每個字元都必須是該欄位進制中的數字。如果不是，工具會在欄位下方指出該字元，清空其他三個欄位，並保留你的文字以便修正：
        </P>
        <Table
          caption="無效輸入的訊息"
          head={["欄位", "你輸入的內容", "訊息"]}
          rows={[
            ["十進位", <C key="i">12abc</C>, <C key="m">「a」不是有效的 10 進位數字</C>],
            ["十進位", <C key="i">3.9</C>, <C key="m">「.」不是有效的 10 進位數字</C>],
            ["十進位", <C key="i">1e3</C>, <C key="m">「e」不是有效的 10 進位數字</C>],
            ["二進位", <C key="i">1012</C>, <C key="m">「2」不是有效的 2 進位數字</C>],
            ["十六進位", <C key="i">1G</C>, <C key="m">「G」不是有效的 16 進位數字</C>],
          ]}
        />
        <P>
          不支援小數與科學記號，所以 <C>3.9</C> 與 <C>1e3</C> 會被拒絕，而不是被讀成 <C>3</C> 或{" "}
          <C>1</C>。當你只輸入了負號或像 <C>0x</C> 這樣的前綴時，工具會等待你輸入數字，而不會顯示錯誤。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          所有轉換都在你的瀏覽器中執行。本工具不會透過網路傳送任何內容，也不會儲存任何東西。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用 <ToolLink id="hex-text" locale="zh-Hant">Hex 編碼／解碼器</ToolLink> 與{" "}
            <ToolLink id="binary-text" locale="zh-Hant">二進位編碼／解碼器</ToolLink>{" "}
            將文字轉成其十六進位或二進位位元組。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="chmod-calculator" locale="zh-Hant">chmod 計算器</ToolLink>{" "}
            算出像 <C>755</C> 這樣的八進位檔案模式。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="color-converter" locale="zh-Hant">顏色轉換器</ToolLink>{" "}
            將十六進位色碼轉換為 RGB 與 HSL。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何將十進位轉換為十六進位？",
      answer:
        "在「十進位（Base 10）」欄位中輸入數字。「十六進位（Base 16）」欄位會隨著輸入即時以大寫更新：255 會變成 FF，1000 會變成 3E8。",
    },
    {
      question: "可以貼上帶有 0x 前綴的十六進位值嗎？",
      answer:
        "可以。在十六進位欄位中，0x1F 會被讀成 31。二進位欄位同樣接受 0b，八進位欄位則接受 0o。前綴會保留在你輸入的欄位中，而其他欄位則顯示轉換後的值。",
    },
    {
      question: "它能處理非常大的數字嗎？",
      answer:
        "可以。轉換使用 BigInt，所以沒有大小限制，也不會四捨五入：十六進位 ffffffffffffffff 會精確得到 18446744073709551615，256 位元的值也能精確轉換。",
    },
    {
      question: "轉換器支援負數或小數嗎？",
      answer:
        "每個欄位都支援負數：開頭的負號會在所有進制中得到帶正負號的結果，所以十進位 -255 會變成十六進位 -FF，二進位 -101 會變成 -5。它不會產生二補數。不支援小數，3.9 會被回報為無效的數字。",
    },
  ],
};
