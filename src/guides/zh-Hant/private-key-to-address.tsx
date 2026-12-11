import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "私鑰轉 Ethereum 位址",
  features: [
    "從 secp256k1 私鑰衍生出帶校驗碼的 Ethereum 位址",
    "接受 64 個 hex 字元，可含或不含 0x 前綴",
    "私鑰欄位會遮蔽顯示",
    "以 crypto.getRandomValues 產生隨機的 32 位元組私鑰",
    "說明格式無效與超出範圍的私鑰",
    "在瀏覽器中執行，不發出任何網路請求",
  ],
  body: (
    <>
      <Section title="取得私鑰的位址">
        <P>
          把私鑰貼到 <strong>私鑰（hex）</strong>，然後按 <strong>轉換為位址</strong>
          。位址會以 EIP-55 校驗碼格式顯示在 <strong>公開位址</strong>{" "}
          中，並附有複製按鈕。私鑰欄位是密碼欄位，所以私鑰在畫面上會被遮蔽。
        </P>
        <P>
          <strong>隨機產生</strong> 會以瀏覽器 <C>crypto.getRandomValues</C>{" "}
          產生的 32 個隨機位元組填入欄位。它不會自動轉換：請按 <strong>轉換為位址</strong>{" "}
          查看位址。<strong>重設</strong> 會清除私鑰與結果。
        </P>
        <P>
          可以用示範私鑰 1 來試試看，它是最小的有效私鑰。這是一個極容易被猜到的示範私鑰：任何人都能用它簽章，送到它位址的資金也會在幾秒內被機器人清空，所以絕對不能用它存放資金。請只拿它來學習和測試。
        </P>
        <Pre label="示範私鑰 1（切勿轉入資金）">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="位址是如何衍生的">
        <P>
          Ethereum 私鑰是一個 256 位元的數字 <C>k</C>，且 <C>1 ≤ k &lt; n</C>，其中 <C>n</C> 是{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>{" "}
          曲線的階（SEC 2）。位址透過三個步驟得出：
        </P>
        <List ordered>
          <Item>
            <strong>公鑰。</strong>把曲線的生成點乘以 <C>k</C>。結果是一個點 (x, y)，通常以未壓縮形式寫成{" "}
            <C>0x04</C> 後面接著 32 位元組的 x 與 32 位元組的 y。
          </Item>
          <Item>
            <strong>雜湊。</strong>對 x 與 y 的 64 個位元組（不含 <C>0x04</C>{" "}
            前綴）計算 Keccak-256。
          </Item>
          <Item>
            <strong>位址。</strong>保留雜湊的最後 20 個位元組，並以{" "}
            <ToolLink id="address-checksum" locale="zh-Hant">
              EIP-55 校驗碼
            </ToolLink>{" "}
            格式寫出。
          </Item>
        </List>
        <Pre label="私鑰 1 的逐步推導">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          當 <C>k = 1</C> 時，公鑰就是生成點本身，這也是為甚麼它的 x 座標{" "}
          <C>79be667e...</C> 會出現在 secp256k1 規格中。
        </P>
        <P>
          每個步驟都是單向的。你可以從私鑰得到位址，卻無法反推回去：位址既不會透露公鑰（直到帳戶簽署了某些東西為止），也不會透露私鑰。本工具使用 viem 的{" "}
          <C>privateKeyToAddress</C> 完成全部三個步驟。
        </P>
      </Section>

      <Section title="工具接受的輸入與顯示的錯誤">
        <Table
          head={["輸入", "結果"]}
          rows={[
            ["64 個 hex 字元，可含或不含 0x，數字可為小寫或大寫", "位址"],
            ["空白欄位", <C key="e">錯誤: 請輸入私鑰</C>],
            [
              "長度錯誤、含有非 hex 字元、大寫的 0X 前綴或開頭有空格",
              <C key="e">錯誤: 無效的私鑰格式。必須為 64 個十六進位字元（含或不含 0x 前綴）</C>,
            ],
            ["零，或大於等於曲線階 n 的數字", "函式庫的範圍錯誤，見下方"],
          ]}
        />
        <P>
          並不是每個 64 字元的 hex 字串都是私鑰。全為零，或是從 <C>n</C> 到{" "}
          <C>0xff...ff</C> 之間的任何值，都會被底層的 secp256k1 函式庫以錯誤拒絕，這個錯誤會以十進位印出 n：
        </P>
        <Pre label="私鑰 0x00...00">{`
錯誤: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          以十六進位表示，n 是{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>。隨機的 32 位元組值落在範圍之外的機率約為 2
          <sup>128</sup> 分之一，所以實務上只有手動構造的值才會遇到這個錯誤。
        </P>
        <SubSection title="工具不接受的輸入">
          <P>
            本工具只接受原始私鑰。助記詞需要先經過 BIP-32 衍生；這種情況請使用{" "}
            <ToolLink id="multi-chain-address-deriver" locale="zh-Hant">
              多鏈位址衍生器
            </ToolLink>
            。加密的 keystore JSON 檔案、Bitcoin WIF 私鑰和擴展私鑰（<C>xprv</C>
            ）都不支援，而且本工具只顯示位址，不顯示公鑰。
          </P>
        </SubSection>
      </Section>

      <Section title="私鑰安全">
        <List>
          <Item>持有私鑰的人就能在每條 EVM 鏈上控制該帳戶。沒有重設機制，也沒有客服專線。</Item>
          <Item>
            切勿把持有真實資金的私鑰貼到任何你沒有稽核過的網站，包括這個網站。本工具在你的瀏覽器中執行且不傳送任何資料，但瀏覽器擴充功能、剪貼簿管理工具和惡意軟體都可能讀取你貼上的內容。
          </Item>
          <Item>
            對於真實的私鑰，請離線衍生位址：在你信任的電腦上，用 viem 這類函式庫在程式碼中處理，並從環境變數讀取私鑰，而不是寫在原始碼裡。
          </Item>
          <Item>
            輸入到網頁、聊天訊息、截圖或 git commit 中的私鑰，都應視為已外洩：請把資金轉移到新帳戶。
          </Item>
          <Item>
            <strong>隨機產生</strong>{" "}
            產生的私鑰適合用於測試帳戶，但它們只存在於這個頁面中；不會有任何地方保存它們。
          </Item>
        </List>
        <Pre label="TypeScript（viem）">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="隱私與相關工具">
        <P>
          衍生過程完全在你的瀏覽器中執行。本工具不發出任何網路請求、不儲存私鑰，也不會在任何鏈上查詢該位址。
        </P>
        <P>
          若要用測試帳戶簽署與驗證訊息，請參考{" "}
          <ToolLink id="signature-verifier" locale="zh-Hant">
            簽章驗證器
          </ToolLink>
          。若要建立測試用的助記詞，請使用{" "}
          <ToolLink id="mnemonic-generator" locale="zh-Hant">
            助記詞產生器／驗證器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何從私鑰取得 Ethereum 位址？",
      answer:
        "計算私鑰的 secp256k1 公鑰，用 Keccak-256 對它的 64 個位元組做雜湊，並保留最後 20 個位元組。當你貼上 64 字元的 hex 私鑰並按「轉換為位址」時，本工具就會執行這些步驟，並以 EIP-55 校驗碼格式寫出結果。",
    },
    {
      question: "把私鑰貼到這個工具安全嗎？",
      answer:
        "本工具在你的瀏覽器中執行，不發出任何網路請求，但你仍然絕對不該把持有真實資金的私鑰貼到任何你沒有稽核過的網站。請在這裡使用測試私鑰，並在受信任的電腦上用函式庫離線衍生真實的位址。",
    },
    {
      question: "為甚麼我的私鑰被拒絕？",
      answer:
        "本工具要求剛好 64 個 hex 字元，可選擇加上小寫的 0x 前綴，且不能有空格。全為零的私鑰，或大於等於 secp256k1 曲線階的值也會被拒絕，因為它們不是有效的私鑰。",
    },
    {
      question: "可以從位址反推出私鑰嗎？",
      answer:
        "不行。位址是一連串單向步驟的終點：橢圓曲線乘法與 Keccak-256 雜湊。兩者在實務上都無法逆轉。",
    },
  ],
};
