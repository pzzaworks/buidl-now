import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["全大寫", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["全大寫", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["全小寫", "0xde709f2102306220921060314715629080e2fb77"],
  ["全小寫", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["大小寫混合", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["大小寫混合", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["大小寫混合", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["大小寫混合", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 地址校驗和轉換器",
  features: [
    "把任何有效的 Ethereum 地址轉換成 EIP-55 大小寫混合的校驗和形式",
    "告訴你貼上的地址是否本來就已帶有正確的校驗和",
    "標示出校驗和錯誤的大小寫混合地址，這是輸入錯誤的跡象",
    "接受小寫、大寫與大小寫混合的輸入，並去除前後的空格",
    "拒絕不是 0x 加上 40 個 hex 字元的輸入",
    "校驗和結果附有複製按鈕",
    "在瀏覽器中以 viem 的 getAddress 執行，不發出網路請求",
  ],
  body: (
    <>
      <Section title="為 Ethereum 地址加上校驗和">
        <P>
          把地址貼到 <strong>以太坊位址</strong>，然後按{" "}
          <strong>轉換為校驗和格式</strong>。工具會以下列四種訊息之一回應：
        </P>
        <List>
          <Item>
            <strong>已是正確的校驗和格式（EIP-55）</strong>：你貼上的內容逐字元與校驗和形式完全相同。
          </Item>
          <Item>
            <strong>已轉換為校驗和格式（EIP-55）</strong>：你貼上的是全小寫或全大寫的地址，不帶任何校驗和。校驗和形式會出現在{" "}
            <strong>校驗和位址（EIP-55）</strong>，並附有複製按鈕。
          </Item>
          <Item>
            <strong>校驗和無效：大小寫與 EIP-55 不符</strong>：你貼上的是大小寫混合的地址，但它的大小寫不是 EIP-55 形式。工具仍會顯示你所輸入字元的 EIP-55 形式，並附上警告，提醒你使用前先確認該地址。
          </Item>
          <Item>
            <strong>無效的以太坊位址</strong>：輸入不是 <C>0x</C> 後面接著剛好 40 個 hex 字元。
          </Item>
        </List>
        <P>
          地址前後的空格與換行會被去除。除此之外，輸入必須是小寫的 <C>0x</C>{" "}
          後面接著 40 個 hex 字元：缺少前綴、大寫的 <C>0X</C>、被截斷的地址，或是像{" "}
          <C>vitalik.eth</C> 這樣的 ENS 名稱，都會顯示 <strong>無效的以太坊位址</strong>。編輯欄位會清除先前的結果，
          <strong>重設</strong> 則會清空所有內容。
        </P>
      </Section>

      <Section title="解讀結果：沒有校驗和與校驗和錯誤">
        <P>
          下面三個輸入都是同樣的 20 個位元組，而且都會顯示{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> 作為 EIP-55 形式。區分它們的是訊息：
        </P>
        <Table
          head={["輸入", "訊息"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "已轉換為校驗和格式（EIP-55）"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "已轉換為校驗和格式（EIP-55）"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "校驗和無效：大小寫與 EIP-55 不符"],
          ]}
        />
        <P>
          前兩個完全不帶校驗和，所以轉換它們是正常的情況。依照 EIP-55，它們是有效的，只是沒有受到保護。第三個是大小寫混合，但最後一個字母的大小寫被反轉了，這正是校驗和要抓出的問題：這個地址可能有輸入錯誤，或曾被手動修改過。在你從原始來源確認之前，不要把資金轉到這個地址，也不要把警告下方顯示的 EIP-55 形式當成修正結果複製使用，因為它只是把你輸入的字元重新調整大小寫而已。
        </P>
      </Section>

      <Section title="EIP-55 的運作方式">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext>{" "}
          把校驗和藏在十六進位地址的字母大小寫中，因此地址長度不變，也能與忽略大小寫的軟體保持相容：
        </P>
        <List ordered>
          <Item>把 40 個 hex 字元寫成小寫，不含 <C>0x</C>。</Item>
          <Item>用 Keccak-256 對這段文字（ASCII 字元，而不是那 20 個位元組）計算雜湊。</Item>
          <Item>
            對每個位置，如果地址字元是 <C>a</C> 到 <C>f</C>{" "}
            的字母，而雜湊在同一位置的 nibble 是 8 或以上，就把該字母寫成大寫。數字永遠不會改變。
          </Item>
        </List>
        <P>以 EIP 的測試向量 <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> 為例：</P>
        <Pre label="前 10 個字元">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          平均而言，一個地址有 15 個字母，也就是 15 個檢查位元。EIP 估計打錯的地址仍能通過檢查的機率是 0.0247%。由於只有字母帶有檢查資訊，如果某個地址的雜湊剛好讓所有字母都是小寫或都是大寫，它的校驗和仍然是正確的；EIP 本身的測試向量就包含這類情況，而本工具會把它們全部回報為已帶有正確校驗和：
        </P>
        <Table head={["類型", "EIP-55 測試向量"]} rows={vectors} />
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>把小寫當成錯誤。</strong>全小寫的地址是有效的，只是沒有校驗和保護它。轉換之後，下一個複製它的人就能得到這層保護。
          </Item>
          <Item>
            <strong>以為大小寫是地址的一部分。</strong>校驗和不會改變鏈上的任何東西。
            <C>0x5aaeb6...</C> 和 <C>0x5aAeb6...</C> 是同一個帳戶。
          </Item>
          <Item>
            <strong>把寫死的地址貼進 Solidity。</strong>編譯器會拒絕不是校驗和形式的地址字面值，所以請先在這裡轉換。
          </Item>
          <Item>
            <strong>用錯驗證用的函式庫呼叫。</strong>在 viem 中，
            <C>isAddress</C> 預設為嚴格模式，遇到錯誤的大小寫混合校驗和會回傳 false，而{" "}
            <C>getAddress</C> 則會默默回傳修正後的形式。本工具會把你的輸入與 <C>getAddress</C>{" "}
            的結果比對，並標示出不一致之處。ethers v6 的 <C>getAddress</C>{" "}
            遇到校驗和錯誤的大小寫混合輸入時會拋出錯誤。
          </Item>
          <Item>
            <strong>特定鏈的校驗和。</strong>少數網路使用{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>，它會把 chain id 混入雜湊中。本工具只計算一般的 EIP-55。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="隱私與相關工具">
        <P>
          轉換在你的瀏覽器中以 viem 的 <C>getAddress</C>{" "}
          執行。本工具不會發出任何網路請求，也不會儲存你貼上的內容，所以它從不檢查地址是否存在或是否持有資金。
        </P>
        <P>
          要自己計算 Keccak-256 雜湊，請使用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具。要取得某個私鑰對應的地址，請使用{" "}
          <ToolLink id="private-key-to-address" locale="zh-Hant">
            私鑰轉位址
          </ToolLink>
          ；要把 ENS 名稱轉成地址，請使用{" "}
          <ToolLink id="ens-resolver" locale="zh-Hant">
            ENS 名稱解析器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 EIP-55 校驗和地址？",
      answer:
        "它是以大小寫混合方式書寫的 Ethereum 地址，每個字母的大小寫都編碼了校驗和。當小寫地址的 Keccak-256 雜湊中對應的 nibble 為 8 或以上時，該字母就寫成大寫。錢包用它在轉帳前抓出輸入錯誤。",
    },
    {
      question: "要如何檢查 Ethereum 地址的校驗和是否有效？",
      answer:
        "把它貼到工具中並按「轉換為校驗和格式」。「已是正確的校驗和格式」代表大小寫正確。「校驗和無效」代表大小寫混合的地址大小寫錯誤，請向它的來源確認。「已轉換為校驗和格式」代表輸入是全小寫或全大寫，沒有可以檢查的校驗和。",
    },
    {
      question: "小寫的 Ethereum 地址有效嗎？",
      answer:
        "有效。小寫形式與校驗和形式指向同一個帳戶。小寫只是不帶校驗和，所以其中的輸入錯誤無法被偵測出來。本工具會把它轉換成校驗和形式。",
    },
    {
      question: "為甚麼我的地址顯示為無效？",
      answer:
        "本工具需要小寫的 0x 前綴，後面接著剛好 40 個 hex 字元。地址前後的空格會被去除，但缺少前綴或使用大寫 0X 前綴、縮短的地址或 ENS 名稱都會被拒絕。",
    },
  ],
};
