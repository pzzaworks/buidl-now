import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39 助記詞產生器與驗證器",
  features: [
    "產生 12、15、18、21 或 24 個字的 BIP39 助記詞",
    "熵來自 crypto.getRandomValues",
    "完整的 2048 字 BIP39 英文字表",
    "驗證字數、未知字詞與 SHA-256 校驗和",
  ],
  body: (
    <>
      <Section title="產生或驗證 BIP39 助記詞">
        <P>
          本工具有兩種模式。<strong>產生</strong>會用瀏覽器的 <C>crypto.getRandomValues</C>{" "}
          取得全新的隨機熵，並從官方的 2048 字英文字表中把它編碼成 12、15、18、21 或 24 個字的片語。<strong>驗證</strong>會檢查你貼上的片語，並明確告訴你哪裡有問題：
        </P>
        <List>
          <Item>
            <strong>字數</strong>：BIP39 只定義了 12、15、18、21 與 24 個字，所以 13 個字的片語會在其他檢查之前就被拒絕。
          </Item>
          <Item>
            <strong>未知字詞</strong>：每個字都必須在英文字表中。像 <C>yelow</C> 這樣的拼字錯誤會被直接點名回報。
          </Item>
          <Item>
            <strong>校驗和</strong>：當每個字都存在時，本工具會重新計算 SHA-256 校驗和。把{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            的最後兩個字對調後，雖然仍然全是真實存在的字，卻無法通過這項檢查。
          </Item>
        </List>
        <P>
          大小寫以及多餘的空格或換行都會被忽略。片語在你的瀏覽器中處理；本工具不會傳送或儲存它。即使如此，請把你在網頁中輸入的任何內容都視為已經外洩：這個頁面只適合用於測試錢包、開發用測試資料與學習，絕不要用於存有真實資金的助記詞。
        </P>
      </Section>

      <Section title="BIP39 的運作方式">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          會把隨機位元組轉換成人可以抄寫下來的字詞：
        </P>
        <List ordered>
          <Item>產生 ENT 位元的熵，ENT 是介於 128 與 256 之間的 32 的倍數。</Item>
          <Item>
            用 SHA-256 雜湊這些熵，取前 ENT / 32 個位元作為校驗和（128 位元的熵取 4 個位元，256 位元則取 8 個位元）。
          </Item>
          <Item>把校驗和接在熵的後面，再把結果切成每組 11 個位元。</Item>
          <Item>
            每一組都是 0 到 2047 之間的數字，也就是字表的索引：0 是{" "}
            <C>abandon</C>，2047 是 <C>zoo</C>。
          </Item>
        </List>
        <Table
          head={["字數", "熵（ENT）", "校驗和（CS）", "總位元數"]}
          rows={[
            ["12", "128 位元", "4 位元", "132"],
            ["15", "160 位元", "5 位元", "165"],
            ["18", "192 位元", "6 位元", "198"],
            ["21", "224 位元", "7 位元", "231"],
            ["24", "256 位元", "8 位元", "264"],
          ]}
        />
        <P>
          校驗和位於最後一個字中。在 12 個字的片語中，最後一個字帶有 7 位元的熵與 4 位元的校驗和，所以一旦前 11 個字確定，2048 個字中只有 2<sup>7</sup> =
          128 個能組成有效的片語。在 24 個字的片語中，最後一個字有 3 位元的熵與 8 位元的校驗和，只剩下 8 個有效的選擇。這就是為甚麼手動挑選 12 個字組成的片語幾乎一定無效，也是為甚麼全零測試向量的結尾是 <C>about</C>，而不是第十二個 <C>abandon</C>：
        </P>
        <Pre label="BIP39 測試向量">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          接著，錢包會用 PBKDF2-HMAC-SHA512 把片語延展成種子：密碼是助記詞，鹽值是字串 <C>mnemonic</C> 再加上選用的密語，函式執行 2048 次迭代，產生 512 位元（64 位元組）的種子。本頁面只處理到助記詞為止；它不會計算種子，也不接受密語。產生器的結果與參考實作的 24 組英文向量（
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ）一致，本工具的測試會逐一檢查這些向量。
        </P>
      </Section>

      <Section title="從助記詞到位址">
        <P>
          助記詞透過種子與衍生路徑轉換成位址。以太坊常用的路徑是 <C>m/44&apos;/60&apos;/0&apos;/0/0</C>：purpose 44（BIP44）、coin type 60（Ether）、帳戶 0、外部鏈 0，以及位址索引 0。撇號代表強化（hardened）衍生步驟。把最後一個數字加一，就能得到同一個錢包的下一個位址。
        </P>
        <Table
          head={["路徑", "全零測試片語對應的位址"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          若要<ToolLink id="multi-chain-address-deriver" locale="zh-Hant">從助記詞衍生位址</ToolLink>，
          請使用多鏈位址衍生器：它接受 12 或 24 個字的片語與一條路徑，並顯示 EVM 位址，這個位址在 Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche 與 Base 上都相同。它不會驗證校驗和，所以請先在這裡驗證片語；打錯但確實存在的字仍然會產生一個位址，只是屬於另一個錢包。如果你已經有原始私鑰，
          <ToolLink id="private-key-to-address" locale="zh-Hant">私鑰轉位址</ToolLink>工具可以跳過助記詞這一步。
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="助記詞的安全守則">
        <List>
          <Item>
            助記詞就是錢包本身。任何看到它的人，都能在每條鏈上轉走它所衍生的每個位址中的所有資產。
          </Item>
          <Item>
            在網站上（包括本網站）只輸入測試用的片語。真正錢包的片語請在硬體錢包或離線電腦上產生，並抄寫在紙張或金屬板上，不要存在筆記 App 或雲端文件中。
          </Item>
          <Item>
            絕不要把片語提供給客服人員、空投網站或瀏覽器彈出視窗。任何正當的服務都不會向你索取它。
          </Item>
          <Item>
            不要自己挑選字詞來編造片語。人為選擇的熵很低，而且最後一個字幾乎永遠無法通過校驗和。
          </Item>
          <Item>
            曾被貼到網頁、聊天訊息或出現在螢幕截圖中的片語，都應視為已經作廢：請把資金轉移到新的錢包。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何檢查助記詞是否有效？",
      answer:
        "把工具切換到「驗證」，貼上片語，然後按下「驗證助記詞」。它會檢查字數是否為 12、15、18、21 或 24 個字、每個字是否都在 BIP39 英文字表中，以及 SHA-256 校驗和是否相符。請只用測試片語來做這件事，絕不要用存有真實資金的片語。",
    },
    {
      question: "甚麼是 BIP39 校驗和？",
      answer:
        "它是熵經 SHA-256 雜湊後的前 ENT/32 個位元，在位元被切分成字詞之前接在熵的後面：12 個字的片語有 4 個位元，24 個字的片語有 8 個位元。錢包在匯入時會重新計算它，所以大多數拼字錯誤與字詞對調都能在你還原到錯誤的錢包之前被發現。",
    },
    {
      question: "為甚麼 12 個字的片語中只有部分最後一個字是有效的？",
      answer:
        "最後一個字帶有 7 位元的熵與 4 位元的校驗和，而校驗和取決於它之前所有的熵。前 11 個字確定後，2048 個字中只有 128 個能得到相符的校驗和。在 24 個字的片語中，最後一個字帶有 8 位元的校驗和，所以只有 8 個字符合。",
    },
    {
      question: "12 個字與 24 個字有甚麼差別？",
      answer:
        "12 個字的片語編碼 128 位元的熵加上 4 位元的校驗和，24 個字的片語則編碼 256 位元加上 8 位元的校驗和。兩者都遠遠超出現今暴力破解的能力；24 個字提供更大的安全餘裕，代價是要備份更多字詞。BIP39 也定義了 15、18 與 21 個字，本工具五種長度都能產生。",
    },
    {
      question: "如何把助記詞轉換成以太坊位址？",
      answer:
        "片語會先以 PBKDF2-HMAC-SHA512 轉換成 512 位元的種子，再沿著一條路徑衍生出 BIP32 金鑰，第一個以太坊位址通常使用 m/44'/60'/0'/0/0。本頁面不做這一步；本站的多鏈位址衍生器會用 viem 的 mnemonicToAccount 來完成。",
    },
    {
      question: "在線上輸入我的助記詞安全嗎？",
      answer:
        "不安全。本工具在你的瀏覽器中處理片語，不會傳送或儲存它，但任何網頁、瀏覽器擴充功能或你電腦上的惡意程式，仍然可能讀取你輸入的內容。線上工具請只搭配測試片語使用，真正的助記詞請保存在硬體錢包或離線環境中。",
    },
  ],
};
