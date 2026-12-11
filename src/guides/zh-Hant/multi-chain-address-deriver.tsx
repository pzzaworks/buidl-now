import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "預設；第一個位址（Hardhat 帳戶 #0）"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "第二個位址（帳戶 #1）"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "第三個位址（帳戶 #2）"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "第二個帳戶的第一個位址"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "四層的舊式結構"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "多鏈 EVM 位址衍生器",
  features: [
    "從 12、15、18、21 或 24 個單字的助記詞或私鑰衍生 EVM 位址",
    "衍生前會依照 BIP-39 英文詞表與校驗和檢查助記詞",
    "忽略助記詞中的大小寫以及多餘的空格或換行",
    "可自訂 BIP-32 衍生路徑，預設為 m/44'/60'/0'/0/0",
    "一鍵套用常見的 Ethereum 路徑",
    "顯示 Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche 與 Base 上的位址，並附有區塊瀏覽器連結",
    "遮蔽顯示的私鑰欄位",
    "在瀏覽器中執行，不發出任何網路請求",
  ],
  body: (
    <>
      <Section title="從種子片語或私鑰衍生 EVM 位址">
        <P>
          選擇 <strong>輸入類型</strong>：<strong>助記詞</strong>（預設）或{" "}
          <strong>私鑰</strong>。若是助記詞，請輸入單字，必要時修改 <strong>衍生路徑</strong>
          ；若是私鑰，請在遮蔽顯示的欄位中貼上 64 個十六進位字元，可加或不加 <C>0x</C>。接著按下{" "}
          <strong>衍生位址</strong>。
        </P>
        <P>
          在 <strong>跨鏈位址</strong> 下，工具會列出 Ethereum（chain ID 1）、BSC（56）、Polygon（137）、Arbitrum（42161）、Optimism（10）、Avalanche
          C-Chain（43114）與 Base（8453）。每張卡片都有複製按鈕與 <strong>在區塊瀏覽器上查看</strong>{" "}
          連結。在它們下方，<strong>常見衍生路徑</strong> 提供四條附有 <strong>使用</strong>{" "}
          按鈕的路徑；按鈕只會填入路徑欄位，所以請再按一次 <strong>衍生位址</strong>{" "}
          才能看到新的位址。<strong>重設並清除資料</strong> 會清除輸入與結果。
        </P>
        <P>
          七張卡片永遠顯示相同的位址。本工具只會衍生一個 Ethereum 格式的位址，並列出使用它的鏈；它不會產生
          Bitcoin、Solana、Cosmos 或其他非 EVM 的位址。帳戶在每條鏈上都相同，但餘額、nonce 與合約狀態是各自獨立的。
        </P>
      </Section>

      <Section title="使用公開測試助記詞的範例">
        <P>
          下面的助記詞是 Hardhat 與 Anvil 的預設值。它到處都公開著，任何在公開網路上傳送到它的位址的資產都會在幾秒內被拿走，所以只能用來學習與測試。
        </P>
        <Pre label="公開的測試助記詞">{testPhrase}</Pre>
        <Table head={["路徑", "位址", "說明"]} rows={pathRows} />
        <P>
          這組助記詞通過了詞表與校驗和檢查。切換到 <strong>私鑰</strong>{" "}
          並貼上帳戶 #0 的私鑰（也就是 Hardhat 與 Anvil 啟動時印出的第一把私鑰），會得到與預設路徑相同的{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>，因為那把私鑰正是透過這條路徑從助記詞衍生出來的。
        </P>
      </Section>

      <Section title="助記詞如何變成位址">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            以 PBKDF2-HMAC-SHA512、2048 輪運算，並以 <C>mnemonic</C> 加上選用的 passphrase
            作為 salt，把助記詞延展成 64 位元組的種子。
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            將種子轉成主金鑰，並沿著路徑一層一層往下走。撇號表示強化（hardened）層級。
          </Item>
          <Item>
            路徑終點的金鑰會產生位址：secp256k1 公鑰，經過 Keccak-256，取最後 20 個位元組。
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          固定了每一層的意義：<C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>
          。purpose 是 44，而在{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          登錄表中，coin type 60 代表 Ether。BSC 與 Polygon 等 EVM 網路沿用 coin type
          60，這就是為甚麼同一組助記詞在這些鏈上都會得到相同的位址。
        </P>
        <SubSection title="我的錢包使用哪一條路徑？">
          <P>
            大多數錢包，包括 MetaMask 以及 Hardhat 與 Anvil 的測試帳戶，都在最後一層計數位址：
            <C>m/44&apos;/60&apos;/0&apos;/0/i</C>。Ledger Live 則是在第三層計數帳戶：
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>。較舊的 Ledger 與 MyEtherWallet 設定使用四層結構，
            <C>m/44&apos;/60&apos;/0&apos;/i</C>。如果還原後的錢包顯示空帳戶，請先試試這些結構，再斷定助記詞有誤。
          </P>
          <P>
            這個欄位接受任何 BIP-32 路徑，包括其他的 coin type。使用{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C>（Bitcoin 的 coin type）時，工具仍然會印出 Ethereum
            位址，對測試助記詞來說是 <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>，而不是 Bitcoin 位址。
          </P>
        </SubSection>
      </Section>

      <Section title="輸入規則與錯誤訊息">
        <List>
          <Item>
            <strong>12、15、18、21 或 24 個單字。</strong>其他數量會得到例如{" "}
            <C>助記詞必須為 12、15、18、21 或 24 個單字（目前 3 個）</C>。
          </Item>
          <Item>
            <strong>大小寫與空白不影響結果。</strong>助記詞會經過 Unicode NFKD
            正規化並轉為小寫，任何連續的空格、tab 或換行都算作一個分隔符號。以大寫 T 開頭的{" "}
            <C>Test test test ... junk</C>、全部大寫的助記詞、每行一個單字，或結尾多一個空格，都會衍生出帳戶
            #0，<C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>。手機鍵盤自動把第一個單字改成大寫也不會造成影響。
          </Item>
          <Item>
            <strong>每個單字都必須在 BIP-39 英文詞表中。</strong>錯誤訊息會列出不認識的單字，所以用{" "}
            <C>junky</C> 取代 <C>junk</C> 會得到 <C>不在 BIP-39 英文詞表中：junky</C>。
          </Item>
          <Item>
            <strong>校驗和必須相符。</strong>最後一個單字帶有針對其他單字計算的幾個位元 SHA-256
            校驗和，可以抓出大多數順序顛倒或錯誤的單字。十二個 <C>test</C>{" "}
            雖然只用了有效的單字，卻無法通過校驗：{" "}
            <C>BIP-39 校驗和無效：所有單字都在詞表中，但整個短語校驗不通過。請檢查是否有拼錯、順序顛倒或缺少的單字。</C>{" "}
            仍能通過校驗和的錯字（12 個單字時約 16 分之 1 的機率）會衍生出另一個錢包，所以請將結果與你預期的位址比對。
          </Item>
          <Item>
            <strong>不支援 passphrase。</strong>以 BIP-39 passphrase（所謂的「第 25
            個單字」）保護的錢包會衍生出不同的位址，本工具無法重現。
          </Item>
          <Item>
            <strong>路徑錯誤。</strong>不以 <C>m</C> 開頭的路徑會得到{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>。私鑰模式會忽略路徑。
          </Item>
          <Item>
            <strong>私鑰錯誤。</strong>欄位留白會得到 <C>必須提供私鑰</C>，長度錯誤會得到{" "}
            <C>無效的私鑰長度（應為 64 個十六進位字元）</C>，而非十六進位字元則會得到函式庫的訊息{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>。
          </Item>
        </List>
      </Section>

      <Section title="安全與隱私">
        <P>
          本工具在你的瀏覽器中以 viem 的 <C>mnemonicToAccount</C> 與 <C>privateKeyToAccount</C>{" "}
          衍生所有內容。它不會發出任何網路請求，也不會儲存任何東西。<strong>在區塊瀏覽器上查看</strong>{" "}
          連結只有在你點擊時才會在新分頁中開啟區塊瀏覽器，並只傳送位址給它，絕不會傳送助記詞或私鑰。
        </P>
        <P>
          一組種子片語控制著每條路徑、每條鏈上的每個位址。絕對不要把存有真實資產的助記詞輸入任何你沒有稽核過的網站，包括這個網站：擴充功能與惡意軟體都能讀取頁面內容。在這裡請使用測試助記詞，真實的位址則請在硬體錢包上或離線使用函式庫衍生。曾經貼到網頁中的助記詞，都應視為已經外洩。
        </P>
        <P>
          相關工具：單一私鑰請使用{" "}
          <ToolLink id="private-key-to-address" locale="zh-Hant">私鑰轉位址</ToolLink>
          ，要檢查複製來的位址則請使用{" "}
          <ToolLink id="address-checksum" locale="zh-Hant">位址校驗和</ToolLink> 轉換器。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "我的位址在每條 EVM 鏈上都一樣嗎？",
      answer:
        "是的。Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche C-Chain 與 Base 都以相同的方式從相同的金鑰衍生位址，所以一把私鑰或一組助記詞在這些鏈上都會得到同一個位址。不過，餘額、nonce 與合約狀態在每條鏈上仍是各自獨立的。",
    },
    {
      question: "MetaMask 使用哪一條衍生路徑？",
      answer:
        "MetaMask 使用 m/44'/60'/0'/0/i，其中 i 在第一個位址是 0，第二個是 1，依此類推。這也是本工具的預設路徑。Ledger Live 則使用 m/44'/60'/i'/0/0。",
    },
    {
      question: "為甚麼我的種子片語衍生出的位址和錢包裡的不一樣？",
      answer:
        "通常是因為錢包使用了另一條衍生路徑，或設有 BIP-39 passphrase。本工具會拒絕不認識的單字與無法通過 BIP-39 校驗和的助記詞，但剛好通過校驗和的錯字仍會衍生出另一個看似有效的錢包。大小寫與空白不會造成任何差異。",
    },
    {
      question: "這個工具可以衍生 Bitcoin 或 Solana 位址嗎？",
      answer:
        "不行。它只會衍生一個 EVM 位址，並在七條 EVM 鏈上列出。修改路徑中的 coin type 仍然只會產生 Ethereum 格式的位址。",
    },
    {
      question: "在這裡輸入我的助記詞安全嗎？",
      answer:
        "本工具在你的瀏覽器中執行，不會發出任何網路請求，但存有真實資產的助記詞絕對不應該輸入到任何網站中。在這裡請使用測試助記詞，真實的位址則請在硬體錢包上或離線衍生。",
    },
  ],
};
