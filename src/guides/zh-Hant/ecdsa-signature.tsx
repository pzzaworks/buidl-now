import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0（偶數）/ 1（奇數）", "personal_sign、EIP-712，以及 Solidity 的 ecrecover 所預期的值"],
  ["00 / 01", "0 / 1", "0（偶數）/ 1（奇數）", "原始 Y 奇偶性，見於型別化交易（EIP-2930、EIP-1559）"],
  ["25 / 26", "37 / 38", "0（鏈 ID：1）/ 1（鏈 ID：1）", "鏈 1 上的 EIP-155 傳統交易"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA 簽章解析器：拆分 r、s 與 v",
  features: [
    "將 65 位元組的 Ethereum 簽章拆分為 r、s 與 v",
    "v 為 27/28 與 0/1 時顯示 Y 奇偶性，v 為 35 以上的 EIP-155 值時顯示 chain id",
    "其他任何 v 值都標示為無效，而不是去猜測 chain id",
    "將 64 位元組的 EIP-2098 精簡簽章解碼為 r、s、v 與 Y 奇偶性",
    "針對高 s（EIP-2）簽章發出警告，並顯示等效的低 s 簽章",
    "0x 前綴可省略，前後空白會被忽略",
    "邊輸入邊解析，不發出任何網路請求",
  ],
  body: (
    <>
      <Section title="將簽章拆分為 r、s 與 v">
        <P>
          把簽章貼到 <strong>簽章（hex 字串）</strong>。工具會在你輸入時即時解析（<strong>解析</strong>{" "}
          按鈕會再執行一次相同的步驟），並顯示四個欄位：<strong>組成元素：r</strong>、
          <strong>組成元素：s</strong> 與 <strong>組成元素：v</strong>（皆以 hex 表示），以及{" "}
          <strong>Y 奇偶性</strong>。<strong>重設</strong> 會清除所有內容。
        </P>
        <P>
          以下是用示範私鑰 <C>{demoKey}</C>（位址 <C>{demoAddress}</C>）以 <C>personal_sign</C>{" "}
          簽署 <C>Hello World!</C> 的結果。像這樣的私鑰是極易猜到的示範金鑰：任何人都能用它們簽章，所以絕對不要把資金轉到它們的位址。
        </P>
        <Pre label="輸入">{signature}</Pre>
        <Pre label="輸出">{`
組成元素：r  ${r}
組成元素：s  ${s}
組成元素：v  0x1c (28)
Y 奇偶性     1（奇數）
`}</Pre>
        <P>
          <C>0x</C> 前綴可以省略，前後的空格與換行會被忽略。大寫的 <C>0X</C> 或任何非 hex 字元會顯示{" "}
          <C>無效的 hex 字串</C>；長度不是 128 或 130 個 hex 字元時會顯示{" "}
          <C>簽章必須是 64 或 65 位元組（128 或 130 個 hex 字元）</C>。工具會檢查 r 與 s 是否介於 1 和 n - 1 之間，並標示高 s，但不會檢查這個簽章屬於哪一則訊息。
        </P>
      </Section>

      <Section title="r、s 與 v 是甚麼">
        <P>
          Ethereum 使用{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 曲線上的 ECDSA 進行簽章。簽署者選出一個一次性的數字 k，計算點 k·G，並取它的 x 座標（mod n）作為{" "}
          <strong>r</strong>。<strong>s</strong> 把 r 與訊息雜湊和私鑰綁在一起。兩者各為 32 個位元組。只看 r 和 s 的話，有兩把公鑰都可能產生這個簽章；
          <strong>v</strong> 則指出是哪一把，方法是記錄 k·G 的 y 座標是偶數還是奇數（即 Y 奇偶性）。正因如此，<C>ecrecover</C>{" "}
          才能從雜湊與簽章還原出位址。
        </P>
        <P>65 位元組的格式依序是 r、s，再加上一個 v 位元組。v 位元組有三種形式：</P>
        <Table head={["v 位元組", "十進位", "顯示的 Y 奇偶性", "常見場合"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> 為傳統交易規定{" "}
          <C>v = chainId × 2 + 35 + yParity</C>，所以只有 35 以上的 v 才帶有 chain id：
          <C>chainId = (v - 35) &gt;&gt; 1</C>，而 Y 奇偶性是 <C>v - 35</C>{" "}
          的最低位元。單一位元組最多只能容納到 chain id 110（v = 255），所以大多數網路的 EIP-155 值永遠不會出現在 65 位元組的簽章中。其他任何 v（2 到 26，以及 29 到 34）都不是有效的還原值。工具會把 Y 奇偶性 顯示為{" "}
          <C>未知（無效的 v）</C>，並在 v = 29 時警告：{" "}
          <C>
            v = 29 不是有效的還原值。應為 27 或 28、0 或 1，或不小於 35 的 EIP-155 值（chainId × 2 + 35 + Y 奇偶性）。
          </C>{" "}
          訊息簽章中出現這樣的 v，通常代表簽章已損毀或組裝錯誤。
        </P>
      </Section>

      <Section title="64 位元組精簡簽章（EIP-2098）">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> 把 Y 奇偶性存放在 s 的最高位元，藉此省去 v 位元組；在標準（低 s）簽章中，這個位元永遠是 0。第二組 32 位元組因此稱為{" "}
          <C>yParityAndS</C>。請勿把它和 v 為 0 或 1 的情況混淆：那是帶有原始 Y 奇偶性的 65 位元組簽章，而不是精簡簽章。範例簽章的精簡形式是 r 後面接上：
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          工具會把 64 位元組的輸入當成 EIP-2098 解碼。第二個字組的最高位元是 Y 奇偶性，清除它就得到 s：這裡第一個 hex 數字 <C>d</C> 變成 <C>5</C>，所以{" "}
          <strong>組成元素：s</strong> 顯示 <C>{s}</C>，<strong>組成元素：v</strong> 顯示{" "}
          <C>0x1c (28)</C>（27 + Y 奇偶性，因為精簡簽章不儲存 v），<strong>Y 奇偶性</strong> 則顯示{" "}
          <C>1（奇數）</C>：與 65 位元組簽章的值完全相同。欄位上方的說明會再列出原始的 <C>yParityAndS</C> 字組。
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="低 s 與可延展性">
        <P>
          每一個有效簽章 (r, s) 都有另一個孿生簽章 (r, n − s)，奇偶性相反，卻能還原出相同的位址。自{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext> 起，交易必須使用較低的值，即 s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>，而 OpenZeppelin 的{" "}
          <C>ECDSA</C> 等函式庫會拒絕高 s。單純的 <C>ecrecover</C> 則不會。
        </P>
        <P>
          工具會標示高 s。範例簽章翻轉後的孿生簽章 <C>{highS}</C>，會顯示 s 為{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>、v 為{" "}
          <C>0x1b (27)</C>、Y 奇偶性 為 <C>0（偶數）</C>，並附上警告{" "}
          <C>
            高 s：s 大於 n/2。EIP-2 在交易中拒絕這種形式，OpenZeppelin 的 ECDSA 等函式庫也會拒絕。其低 s 孿生簽章（n - s，Y 奇偶性相反）可還原出相同的簽署者。
          </C>{" "}
          欄位下方的 <strong>正規化的低 s 簽章</strong> 會以與輸入相同的格式顯示這個孿生簽章，在這個例子中就是原本的簽章。v 位元組會在其原本的形式內翻轉：27 與 28 互換，0 與 1 互換，EIP-155 的 v 則加減一。若 v 無效，奇偶性就無從得知，因此只會顯示警告。
        </P>
      </Section>

      <Section title="常見錯誤與相關工具">
        <List>
          <Item>
            <strong>把 0/1 傳給 ecrecover。</strong>Solidity 的 <C>ecrecover</C> 預期的是 27 或 28；請先把原始 Y 奇偶性加上 27。
          </Item>
          <Item>
            <strong>位元組順序錯誤。</strong>Ethereum 的 65 位元組排列是 r、s、v。有些 API 會把三者作為獨立欄位回傳，而 Bitcoin 風格的訊息簽章則把還原位元組放在最前面；貼上之前請先依 r、s、v 的順序重組位元組。
          </Item>
          <Item>
            <strong>在錯誤的位置切分。</strong>在 <C>0x</C> 之後，r 是第 1 到 64 個 hex 字元，s 是第 65 到 128 個，v 是第 129 到 130 個。任何位置多出一個位元組都會讓所有欄位錯位，這也是工具拒絕其他長度的原因。
          </Item>
          <Item>
            <strong>以為解析器會驗證簽章。</strong>解析只是拆分位元組。要確認是誰簽署了訊息，請使用{" "}
            <ToolLink id="signature-verifier" locale="zh-Hant">
              簽章驗證器
            </ToolLink>
            ；要計算 EIP-712 摘要，請使用{" "}
            <ToolLink id="eip712-hasher" locale="zh-Hant">
              EIP-712 訊息雜湊計算器
            </ToolLink>
            。
          </Item>
        </List>
        <P>
          本工具在你的瀏覽器中執行，不會發出任何網路請求。簽章是公開資料，不會洩漏私鑰，所以在這裡解析是安全的。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Ethereum 簽章拆分為 r、s 與 v？",
      answer:
        "取 65 位元組的 hex 簽章：r 是前 32 個位元組，s 是接下來的 32 個位元組，v 是最後一個位元組。把它貼進工具，就會顯示這三個部分以及 Y 奇偶性。在 viem 中，parseSignature 也能做到同樣的事。",
    },
    {
      question: "v = 27/28 和 v = 0/1 有甚麼差別？",
      answer:
        "兩者編碼的是同一個 Y 奇偶性位元。27 和 28 是 personal_sign、EIP-712 與 Solidity 的 ecrecover 所用的慣例；0 和 1 則是型別化交易使用的原始奇偶性。加上或減去 27 即可互相轉換。",
    },
    {
      question: "甚麼是 EIP-2098 精簡簽章？",
      answer:
        "一種 64 位元組的簽章，把 Y 奇偶性存放在 s 的最高位元，而不是使用獨立的 v 位元組。工具會將它解碼：最高位元是 Y 奇偶性，清除它就得到 s，v 則顯示為 27 加上奇偶性。65 位元組簽章中 v 為 0 或 1 時是原始 Y 奇偶性，並不是 EIP-2098。",
    },
    {
      question: "這個工具會檢查高 s 或無效的簽章嗎？",
      answer:
        "部分會。當 s 大於 n/2（EIP-2 所禁止）時會發出警告並顯示等效的低 s 簽章，也會標示超出 1 到 n - 1 範圍的 r 或 s，以及不是 0、1、27、28 或 35 以上的 v。它不會檢查簽章是否對應任何訊息；這部分請使用簽章驗證器。",
    },
  ],
};
