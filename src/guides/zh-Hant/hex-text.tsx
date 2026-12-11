import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文字轉十六進位與十六進位轉文字工具",
  features: [
    "將文字編碼為小寫十六進位的 UTF-8 位元組，每個位元組兩位數",
    "將十六進位解碼回 UTF-8 文字，無效輸入會顯示清楚的錯誤訊息",
    "接受 0x 或 0X 前綴，以及位元組之間的空格或換行",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="將文字轉為十六進位，再轉回來">
        <P>
          選擇 <strong>編碼（文字 → Hex）</strong> 或 <strong>解碼（Hex → 文字）</strong>
          ，貼上輸入內容，然後按 <strong>編碼為 Hex</strong> 或 <strong>解碼為文字</strong>
          。結果會顯示在下方，並附有複製按鈕。切換模式會清除結果，<strong>重設</strong>{" "}
          則會清空兩個方塊。
        </P>
        <Table
          caption="十六進位轉換範例"
          head={["模式", "輸入", "結果"]}
          rows={[
            ["編碼", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["編碼", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["解碼", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["解碼", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["解碼", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          編碼輸出為小寫，沒有分隔符號，也沒有 <C>0x</C>{" "}
          前綴。解碼時會先移除空格、tab 與換行，所以依位元組分組或分行的十六進位傾印也能以相同方式解碼，開頭的 <C>0x</C> 或{" "}
          <C>0X</C> 也能接受。
        </P>
      </Section>

      <Section title="十六進位編碼的運作方式">
        <P>
          十六進位是以 16 為基數：使用數字 <C>0-9</C> 與字母 <C>a-f</C>。一個十六進位數字可容納 4 位元，所以兩個數字就能表示一個位元組，範圍從 <C>00</C> 到{" "}
          <C>ff</C>。在 ASCII 中每個字元都是一個位元組：<C>H</C> 是 72，十六進位為 <C>48</C>；
          <C>e</C> 是 101，十六進位為 <C>65</C>。把這些位元組依序寫出來，<C>Hello</C> 就會得到{" "}
          <C>48656c6c6f</C>。空格是 <C>20</C>，換行字元（line feed）是 <C>0a</C>。
        </P>
        <P>
          完整的對照請見{" "}
          <ToolLink id="ascii-table" locale="zh-Hant">
            ASCII 表
          </ToolLink>
          ，而 <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>{" "}
          則是供網路使用的原始 ASCII 標準。
        </P>
      </Section>

      <Section title="重音字母、其他文字系統與 emoji">
        <P>
          文字在寫成十六進位之前會先轉為 UTF-8 位元組，所以輸出結果與 <C>xxd</C>、Node.js 和 viem 一致。ASCII 字元維持一個位元組；其他字元則佔兩到四個位元組，解碼時會把位元組以 UTF-8 讀回：
        </P>
        <Table
          caption="非 ASCII 字元的 UTF-8 十六進位"
          head={["文字", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="解碼器會拒絕的輸入">
        <P>在以下情況，解碼會顯示錯誤訊息，並讓結果保持空白：</P>
        <List>
          <Item>
            十六進位的位數是奇數，例如 <C>48656c6c6</C>，通常是少了開頭的零，或是複製時被截斷；
          </Item>
          <Item>
            含有十六進位數字、空白與開頭的 <C>0x</C> 或 <C>0X</C> 以外的任何字元，例如{" "}
            <C>48:65</C> 中的冒號，或 <C>4G</C> 中的 <C>G</C>；
          </Item>
          <Item>
            位元組不是有效的 UTF-8 文字，例如 <C>e9</C>（Latin-1 中的 <C>é</C>）或{" "}
            <C>d83d</C>（UTF-16 emoji 的一半）。
          </Item>
        </List>
      </Section>

      <Section title="Web3 中的十六進位字串">
        <P>
          Ethereum 工具會把位元組寫成帶 <C>0x</C>{" "}
          前綴的十六進位，所以簡短的文字常以十六進位的形式出現在 calldata、事件資料、storage slot 與{" "}
          <C>bytes32</C> 值中。把 <C>0x48656c6c6f</C> 貼到這裡會顯示 <C>Hello</C>。在 Solidity 中，
          <C>bytes(&quot;Hello&quot;)</C> 就是同一個 <C>0x48656c6c6f</C>。
        </P>
        <P>
          <C>bytes32</C> 值會在右側以零位元組補齊，這些位元組會解碼成看不見的 NUL 字元；請先去掉結尾的{" "}
          <C>00</C> 組。在程式碼中，請使用支援 UTF-8 的輔助函式：
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert 訊息是經過 ABI 編碼的，並不是單純的十六進位文字；請用{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hant">
            Revert 原因解碼器
          </ToolLink>{" "}
          來解碼。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>轉換在你的瀏覽器中執行。本工具不會透過網路傳送任何資料，也不會儲存任何內容。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="zh-Hant">
              二進位轉文字
            </ToolLink>{" "}
            以 0 和 1 呈現相同的位元組，並支援 UTF-8。
          </Item>
          <Item>
            <ToolLink id="number-base" locale="zh-Hant">
              數字進制轉換器
            </ToolLink>
            ，用來在十六進位、十進位與二進位之間轉換單一數字。
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hant">
              Base64 編碼器
            </ToolLink>
            ，以更精簡的文字編碼來表示位元組。
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="zh-Hant">
              Keccak-256 雜湊
            </ToolLink>
            ，用來雜湊文字或十六進位輸入。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把十六進位轉成文字？",
      answer:
        "選擇「解碼（Hex → 文字）」，貼上十六進位後按「解碼為文字」。空格、換行與開頭的 0x 都能接受，所以 0x48656c6c6f 和 48 65 6c 6c 6f 都會解碼為 Hello。",
    },
    {
      question: "Hello 的十六進位是甚麼？",
      answer: "48656c6c6f。每個 ASCII 字元是一個位元組，寫成兩個十六進位數字：48 65 6c 6c 6f。",
    },
    {
      question: "它能處理重音字母和 emoji 嗎？",
      answer:
        "可以。文字會編碼為 UTF-8 位元組，所以 é 會變成 c3a9，€ 會變成 e282ac，😀 會變成 f09f9880，與 xxd、Node.js 和 viem 相同。解碼時會把位元組以 UTF-8 讀回。",
    },
    {
      question: "為甚麼解碼會顯示錯誤？",
      answer:
        "輸入的十六進位位數是奇數、含有 0-9、a-f、空白與開頭的 0x 以外的字元，或是位元組不是有效的 UTF-8 文字。按鈕下方的訊息會說明是哪一種情況。",
    },
  ],
};
