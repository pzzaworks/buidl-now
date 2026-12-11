import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum 交易解碼器",
  features: [
    "以 viem 的 parseTransaction 解碼已簽署或未簽署的序列化 Ethereum 交易",
    "支援 Legacy（含或不含 EIP-155 chain id）、EIP-2930、EIP-1559、EIP-4844 與 EIP-7702 封裝格式",
    "還原已簽署交易的傳送者（傳送方位址）並計算交易雜湊",
    "顯示類型、chain id、EIP-55 校驗碼格式的接收者、以 wei 和 ETH 表示的金額、calldata、nonce 與 gas limit",
    "Legacy 與 EIP-2930 以 wei 和 gwei 顯示 gas price，EIP-1559 及之後的類型以 gwei 顯示 max fee 與 priority fee，包括零手續費",
    "輸入不是有效交易時，顯示 viem 的解析錯誤",
  ],
  body: (
    <>
      <Section title="解碼原始交易">
        <P>
          把序列化交易（也就是你傳給 <C>eth_sendRawTransaction</C> 的 <C>0x</C>{" "}
          十六進位字串，或區塊瀏覽器、錢包匯出的原始交易）貼到 <strong>原始交易（Hex）</strong>，然後按下{" "}
          <strong>解碼交易</strong>。工具會在 <strong>已解碼的交易欄位</strong>{" "}
          下方顯示交易雜湊、類型、chain ID、傳送者、接收者、以 wei 和 ETH 表示的金額、calldata、nonce、gas
          limit，以及屬於該交易類型的手續費欄位。
        </P>
        <P>
          你可以用它在送出之前，檢查錢包或腳本即將廣播的內容，或讀回一筆你手上只有十六進位格式的交易。解碼是在你的瀏覽器中以{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem 的 parseTransaction</Ext>{" "}
          進行；工具不會發出任何網路請求，所以無法告訴你這筆交易是否已被打包上鏈，或是否會成功。
        </P>
        <P>
          序列化交易中沒有傳送者欄位。對於已簽署的交易，工具會從簽章還原傳送者並顯示為 <strong>傳送方位址</strong>
          ，同時顯示 <strong>交易雜湊</strong>，也就是已簽署位元組的 Keccak-256
          雜湊（見下文）。未簽署的交易兩者都沒有，所以工具會顯示{" "}
          <C>未簽署的交易：沒有簽章，就無法還原傳送者，也沒有交易雜湊。</C>
          。calldata 會以原始十六進位顯示，不會被解碼成函式呼叫。
        </P>
      </Section>

      <Section title="實際範例：EIP-155 測試交易">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 規格</Ext>{" "}
          的結尾有一個已簽署的範例：nonce 9、20 gwei 的 gas price、21,000 gas，在 chain 1 上轉 1 ETH 給{" "}
          <C>0x3535...3535</C>。
        </P>
        <Pre label="輸入">{eip155Tx}</Pre>
        <Pre label="解碼結果">{`
交易雜湊           0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
類型               legacy
鏈 ID              1
傳送方位址         0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
接收方位址         0x3535353535353535353535353535353535353535
數值（Wei）        1000000000000000000
數值（ETH）        1
資料               0x
Nonce              9
Gas Limit          21000
Gas 價格（Wei）    20000000000
Gas 價格（Gwei）   20
`}</Pre>
        <P>
          以示範私鑰 <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>
          （一把極易猜中、絕不能存放資金的示範私鑰）簽署的 0.01 ETH EIP-1559 轉帳，解碼後類型為{" "}
          <C>eip1559</C>、金額為 <C>10000000000000000</C> wei、<strong>每單位 Gas 最高費用</strong> 為{" "}
          <C>30 gwei</C>、<strong>最高優先費</strong> 為 <C>1.5 gwei</C>
          。傳送者是該示範私鑰的位址，接收者則以 EIP-55 校驗碼格式顯示：
        </P>
        <Pre label="EIP-1559 輸入">{eip1559Tx}</Pre>
        <Pre label="解碼結果（節錄）">{`
交易雜湊           0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
傳送方位址         0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
接收方位址         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="交易類型與其編碼方式">
        <P>
          Legacy 交易是一個單純的{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          列表，所以它的第一個位元組是 <C>0xc0</C> 或更高（範例以 <C>0xf8</C> 開頭）。自{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>{" "}
          起，較新的交易是一個類型位元組後面接著該類型的 RLP 酬載。工具會以 viem 使用的名稱回報類型：
        </P>
        <Table
          head={["第一個位元組", "顯示的類型", "顯示的手續費欄位", "規格"]}
          rows={[
            ["0xc0 到 0xff", <C key="t">legacy</C>, "Gas 價格（Wei）、Gas 價格（Gwei）", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas 價格（Wei）、Gas 價格（Gwei）", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "每單位 Gas 最高費用、最高優先費", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "每單位 Gas 最高費用、最高優先費", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "每單位 Gas 最高費用、最高優先費", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          只會顯示所有類型共有的欄位。access list（EIP-2930 及之後）、blob 手續費與 blob 雜湊（EIP-4844）、authorization
          list（EIP-7702），以及簽章值 <C>v</C>、<C>r</C> 和 <C>s</C>{" "}
          都會被解析，但不會顯示；簽章用於還原傳送者。
        </P>
        <SubSection title="Chain ID 與 EIP-155">
          <P>
            具類型的交易把 chain id 當作一個欄位。Legacy 交易則把它編碼在簽章的 <C>v</C> 值中：
            <C>v = chainId * 2 + 35</C> 或 <C>+ 36</C>。範例中 <C>v = 0x25</C>（37），所以是 chain 1。在
            EIP-155 之前簽署、<C>v</C> 為 27 或 28 的 legacy 交易沒有 chain
            id；它在每一條仍接受這類交易的鏈上都有效，而 <strong>鏈 ID</strong> 欄位會保持空白。
          </P>
        </SubSection>
      </Section>

      <Section title="特殊情況與錯誤">
        <List>
          <Item>
            <strong>零手續費也會顯示。</strong>viem
            會在解析後的交易中省略為零的手續費，但工具仍會顯示該類型的每個手續費欄位：為 0 的 priority fee 會顯示{" "}
            <C>0 gwei</C>，為 0 的 legacy gas price 則顯示 <C>0</C>。
          </Item>
          <Item>
            <strong>建立合約。</strong>沒有接收者的交易會部署合約：<strong>接收方位址</strong> 為空，
            <strong>資料</strong> 則包含 init code。
          </Item>
          <Item>
            <strong>校驗碼格式的接收者。</strong>接收者是以小寫編碼的，工具會以 EIP-55 校驗碼格式顯示它，與{" "}
            <ToolLink id="address-checksum" locale="zh-Hant">
              位址校驗和
            </ToolLink>{" "}
            工具相同。
          </Item>
          <Item>
            <strong>不是交易。</strong>無法解析的輸入會在 <C>錯誤:</C> 之後顯示 viem 自己的訊息。對於{" "}
            <C>0x1234</C>，訊息是 <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>
            ，因為 <C>0x12</C> 不是已知的類型位元組。被截斷的交易會列出它缺少的屬性。
          </Item>
          <Item>
            <strong>交易雜湊不是交易。</strong>區塊瀏覽器上顯示的 32 位元組雜湊無法解碼；你需要完整的序列化位元組。
          </Item>
          <Item>
            <strong>帶有 sidecar 的 blob 交易。</strong>網路格式的 EIP-4844
            交易會在已簽署的酬載之後附帶 blob、commitment 和 proof。雜湊只涵蓋已簽署的交易，所以工具會在不含 sidecar
            的情況下計算雜湊。
          </Item>
          <Item>
            <strong>無效的簽章。</strong>如果簽章值無法還原，例如 <C>r</C>{" "}
            超出曲線的階，雜湊仍會顯示，而 <strong>傳送方位址</strong> 會保持空白，並顯示{" "}
            <C>無法還原傳送者：</C> 加上原因。
          </Item>
        </List>
      </Section>

      <Section title="傳送者與雜湊的推導方式">
        <P>
          交易雜湊是序列化已簽署位元組的 keccak256。{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具在 Hex 模式下，對 EIP-155 範例會得到相同的值{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>
          。傳送者是從對未簽署酬載的簽章中還原出來的，這也是工具透過 viem 所做的事：
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          在 ethers v6 中，<C>Transaction.from(raw)</C> 會解析這些位元組，並為已簽署的交易提供{" "}
          <C>from</C> 和 <C>hash</C>。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          用{" "}
          <ToolLink id="method-id-finder" locale="zh-Hant">
            智慧合約方法 ID 查找器
          </ToolLink>{" "}
          查詢 calldata 前四個位元組背後的函式，並用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">
            ABI 編碼／解碼器
          </ToolLink>{" "}
          解碼後面的參數。用{" "}
          <ToolLink id="eth-unit-converter" locale="zh-Hant">
            ETH 單位轉換器
          </ToolLink>{" "}
          轉換 wei 和 gwei 金額。如果交易在鏈上失敗，{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hant">
            Revert 原因解碼器
          </ToolLink>{" "}
          可以說明原因。更多工具請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            Web3 開發者工具
          </PageLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解碼原始 Ethereum 交易？",
      answer:
        "把 0x 十六進位字串貼到解碼器中，然後按下「解碼交易」。它會以 viem 的 parseTransaction 解析 RLP 或具類型的封裝格式，並顯示類型、chain id、接收者、金額、calldata、nonce、gas limit 與手續費欄位；對於已簽署的交易，還會顯示傳送者與交易雜湊。在程式碼中，viem 的 parseTransaction 或 ethers 的 Transaction.from 也能做到同樣的事。",
    },
    {
      question: "解碼器怎麼知道傳送方位址？",
      answer:
        "序列化交易中沒有 from 欄位：傳送者是透過 viem 的 recoverTransactionAddress 從簽章還原的，與 ethers 的 Transaction.from(raw).from 相同。未簽署的交易沒有簽章，所以解碼器不會為它顯示傳送者或雜湊。",
    },
    {
      question: "如何判斷原始交易是哪一種交易類型？",
      answer:
        "看第一個位元組。0x01 是 EIP-2930，0x02 是 EIP-1559，0x03 是 EIP-4844，0x04 是 EIP-7702。第一個位元組為 0xc0 或更高，代表是 legacy RLP 列表。解碼器會把類型顯示為 legacy、eip2930、eip1559、eip4844 或 eip7702。",
    },
    {
      question: "如何從原始交易的十六進位取得交易雜湊？",
      answer:
        "雜湊是完整序列化已簽署交易的 keccak256。對於任何已簽署的交易，解碼器都會將它顯示為「交易雜湊」；在程式碼中，可以在 viem 中呼叫 keccak256(raw)。",
    },
    {
      question: "交易解碼器會把我的交易傳送到任何地方嗎？",
      answer:
        "不會。解析在你的瀏覽器中執行，工具不會發出任何網路請求。它也無法廣播交易，或檢查交易是否已被打包上鏈。",
    },
  ],
};
