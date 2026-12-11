import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["實作", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["管理員", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["信標", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 邏輯（PROXIABLE）", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "代理合約實作位址檢查器",
  features: [
    "透過任何 EVM RPC 讀取 EIP-1967 的實作、管理員與信標槽",
    "沿著信標代理追查到其實作合約",
    "從 bytecode 偵測 ERC-1167 最小代理",
    "退而讀取舊式 EIP-1822 PROXIABLE 槽與 implementation() 函式",
    "顯示讀取過的每個 storage 槽及其原始值",
    "提供 Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 與 BNB Smart Chain 的區塊瀏覽器連結",
  ],
  body: (
    <>
      <Section title="檢查代理合約的實作">
        <P>
          貼上代理合約位址，保留或替換 RPC URL，然後按下<strong>檢查代理</strong>。
          RPC 欄位的預設值是 <C>https://eth.llamarpc.com</C>，這是一個不需要金鑰的公開以太坊主網端點。若是其他 EVM 鏈，請貼上該鏈的 RPC URL。讀取請求會從你的瀏覽器直接送到該 URL，所以 RPC 供應商會看到你檢查的位址。
        </P>
        <P>結果會顯示：</P>
        <List>
          <Item>本工具偵測到的代理類型，以及 RPC 回報的鏈 ID；</Item>
          <Item>實作位址，以及在對應槽有設定時的管理員與信標位址；</Item>
          <Item>讀取過的每個 storage 槽，附上原始的 32 位元組值；</Item>
          <Item>
            依鏈 ID 選出的 Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 與 BNB
            Smart Chain 區塊瀏覽器連結（其他鏈不提供連結）；
          </Item>
          <Item>一段讀取此代理合約實作槽的 viem 程式碼片段。</Item>
        </List>
        <P>
          其他合約工具，例如
          <ToolLink id="contract-storage-slot" locale="zh-Hant">合約儲存槽計算器</ToolLink>，請參閱
          <PageLink href="/?category=web3" locale="zh-Hant">Web3 工具</PageLink>分類。
        </P>
      </Section>

      <Section title="EIP-1967 storage 槽">
        <P>
          代理合約保有自己的狀態，並以 <C>delegatecall</C> 把每個呼叫轉發給實作合約。實作位址必須存放在代理合約自己的 storage 中，而且是實作合約的變數永遠不會用到的槽。
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> 固定了這些槽的位置，讓任何工具都能找到它們：
        </P>
        <Table
          caption="EIP-1967 與 EIP-1822 代理合約 storage 槽"
          head={["槽", "推導方式", "值"]}
          rows={slotRows}
        />
        <P>
          加上 <C>- 1</C> 是為了讓雜湊沒有已知的原像：如果直接使用{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>（結尾是 <C>...bbd</C>{" "}
          而不是 <C>...bbc</C>），理論上精心構造的 mapping 鍵就可能落在這個槽上。每個槽存放一個左側補零到 32 位元組的位址，所以位址就是最後 20 個位元組。信標槽只應在實作槽為空時使用。
        </P>
        <P>
          EIP-1967 也定義了記錄變更的事件：<C>Upgraded(address indexed
          implementation)</C>、<C>BeaconUpgraded(address indexed beacon)</C> 與{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>。本檢查器只讀取目前的狀態；若要查詢升級歷史，請用{" "}
          <C>eth_getLogs</C> 或區塊瀏覽器查詢代理合約的 <C>Upgraded</C> 日誌（topic 為{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>）。
        </P>
      </Section>

      <Section title="代理模式及其偵測方式">
        <P>檢查器會依序執行以下步驟，並在第一個符合的步驟停止：</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>：沒有程式碼代表這個位址在此鏈上不是合約。如果程式碼完全符合 ERC-1167 最小代理，就從 bytecode 中取出實作位址。
          </Item>
          <Item>EIP-1967 實作槽與管理員槽。</Item>
          <Item>
            EIP-1967 信標槽，接著呼叫信標的 <C>implementation()</C>。
          </Item>
          <Item>EIP-1822 <C>PROXIABLE</C> 槽。</Item>
          <Item>
            呼叫合約本身的 <C>implementation()</C>，適用於公開此函式的自訂代理合約。
          </Item>
        </List>
        <P>如果這些步驟都找不到位址，本工具會表示該合約看起來不像代理合約。</P>
        <SubSection title="透明代理">
          <P>
            OpenZeppelin 的 <C>TransparentUpgradeableProxy</C> 把實作位址存放在 EIP-1967 槽，把管理員存放在管理員槽。只有管理員可以升級，而且來自管理員的呼叫不會被轉發給實作合約。在 OpenZeppelin Contracts 5.x 中，代理合約會部署自己的 <C>ProxyAdmin</C> 合約，所以管理員槽存放的是該合約，而它的 <C>owner()</C> 才是能夠升級的人。
          </P>
        </SubSection>
        <SubSection title="UUPS（ERC-1967 槽、ERC-1822 舊式槽）">
          <P>
            在 UUPS 代理中，升級函式位於實作合約，而不是代理合約。OpenZeppelin 的 <C>UUPSUpgradeable</C> 把位址存放在 EIP-1967 實作槽，只在升級時把 ERC-1822 的 <C>proxiableUUID()</C> 當作相容性檢查，所以本工具會在步驟 2 找到它。根據原始{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> 草案（狀態：Stagnant）打造的舊式代理合約，會把位址存放在 <C>keccak256(&quot;PROXIABLE&quot;)</C>，由步驟 4 讀取。
          </P>
          <P>
            對於 EIP-1967 代理，本工具會根據管理員槽加上提示：有設定通常代表透明代理，空白則是 UUPS 的典型情況。這只是經驗法則，不是證明；請閱讀實作合約的程式碼，確認升級是如何授權的。
          </P>
        </SubSection>
        <SubSection title="信標代理">
          <P>
            <C>BeaconProxy</C> 存放的是信標合約的位址，並在每次呼叫時向它詢問實作位址。只要升級一次信標，所有指向它的代理合約都會跟著改變。本工具會顯示信標位址，以及其{" "}
            <C>implementation()</C> 函式所傳回的實作位址。
          </P>
        </SubSection>
        <SubSection title="最小代理（ERC-1167 複製合約）：無法升級，實作位址寫在 bytecode 中">
          <P>
            <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> 複製合約是一段 45 位元組的程式碼，實作位址直接寫在其中：
          </P>
          <Pre label="ERC-1167 runtime code">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            中間的 20 個位元組（標準中寫作 <C>bebebebe...</C>）就是實作位址。沒有任何東西能改變它們，所以複製合約無法升級，本工具也不會為它讀取任何 storage。只有完全符合這個 45 位元組格式的才會被辨識；ERC-1167 中描述的、較短的靚號位址變體會落到其他檢查步驟。
          </P>
        </SubSection>
        <SubSection title="檢查器無法偵測的項目">
          <List>
            <Item>Diamond（EIP-2535），它會把每個函式導向不同的 facet。</Item>
            <Item>
              Safe 代理，它把 singleton 位址存放在 storage 槽 0。請自行用{" "}
              <C>cast storage $PROXY 0</C> 讀取。
            </Item>
            <Item>早於 EIP-1967、使用自有槽位的舊版 OpenZeppelin 代理合約。</Item>
            <Item>升級歷史，以及實作合約的原始碼驗證。</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="自行讀取槽">
        <P>
          任何節點都會回應帶有代理合約位址、槽與區塊標籤的 <C>eth_getStorageAt</C>。請先把 <C>PROXY</C> 設為代理合約位址：
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          回應是一個 32 位元組的字組。結果為{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> 代表實作位址是 <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>：去掉 12 個零位元組，再對剩下的部分套用校驗碼格式。全零的字組代表該槽為空。使用 viem：
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> 提供了捷徑：
          <C>cast implementation</C> 讀取 EIP-1967 實作槽（加上 <C>--beacon</C> 則改為讀取信標槽），<C>cast admin</C> 讀取管理員槽，<C>cast storage</C>{" "}
          則可以讀取任何槽：
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          在裝有{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades 外掛
          </Ext>{" "}
          的 Hardhat 專案中，<C>upgrades.erc1967.getImplementationAddress(proxy)</C>、
          <C>getAdminAddress</C> 與 <C>getBeaconAddress</C> 能做同樣的事，而{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> 則會追查信標。
        </P>
      </Section>

      <Section title="為甚麼這很重要：升級風險">
        <P>
          掌控升級的人可以替換該位址背後的程式碼，包括轉移你代幣的邏輯。在你整合或授權某個代理合約之前，請先查清楚這個人是誰：
        </P>
        <List>
          <Item>
            <strong>透明代理</strong>：看管理員槽。如果它是 <C>ProxyAdmin</C> 合約，就再追查它的 <C>owner()</C>。
          </Item>
          <Item>
            <strong>UUPS</strong>：看實作合約升級函式中的檢查，通常是{" "}
            <C>owner()</C> 或某個角色。你可以從角色與 owner 函式中
            <ToolLink id="access-control-visualizer" locale="zh-Hant">查看誰能升級</ToolLink>。
          </Item>
          <Item>
            <strong>信標代理</strong>：看誰能變更信標，通常是它的 <C>owner()</C>。
          </Item>
        </List>
        <P>
          接著查看那個位址是甚麼。外部擁有帳戶（沒有程式碼）代表單一金鑰就能隨時升級。多簽錢包需要多位簽署人，而 timelock 則會加上延遲，讓使用者能在變更生效前做出反應。當你自己就是升級的一方時，你可以
          <ToolLink id="timelock-transaction-builder" locale="zh-Hant">建立具 timelock 的升級交易</ToolLink>，或用
          <ToolLink id="safe-batch-builder" locale="zh-Hant">Safe 批次交易建構器</ToolLink>為多簽錢包批次打包呼叫。
        </P>
        <P>
          在把代理合約指向新程式碼之前，請先
          <ToolLink id="delegatecall-analyzer" locale="zh-Hant">在升級前檢查 storage 配置</ToolLink>：新的實作合約必須讓既有變數保持在原本的槽中。升級之後，再用本檢查器讀取一次實作位址，並
          <ToolLink id="bytecode-differ" locale="zh-Hant">比對實作合約的 bytecode</ToolLink>，比較新舊位址之間的差異。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何找到代理合約的實作位址？",
      answer:
        "用 eth_getStorageAt 讀取 EIP-1967 實作槽 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc，並取最後 20 個位元組。上方的檢查器會做這件事，也能處理信標代理、ERC-1167 複製合約、舊式 EIP-1822 槽，以及具有 implementation() 函式的合約。",
    },
    {
      question: "甚麼是 EIP-1967 實作槽？",
      answer:
        "它是 storage 槽 bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)，也就是 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc。標準的代理合約會把其邏輯合約的位址左側補零到 32 位元組後存放在這裡。",
    },
    {
      question: "透明代理、UUPS 與信標代理有甚麼差別？",
      answer:
        "透明代理的升級函式位於代理合約本身，只有管理員能呼叫。UUPS 代理把升級函式放在實作合約中。信標代理會向另一個獨立的信標合約詢問實作位址，所以只要升級一次信標，就能同時改變許多代理合約。",
    },
    {
      question: "如何找出誰能升級代理合約？",
      answer:
        "若是透明代理，請讀取管理員槽；如果其中存放的是 ProxyAdmin 合約，就檢查它的 owner()。若是 UUPS，請檢查實作合約升級函式上的存取控制，通常是 owner() 或某個角色。若是信標代理，請檢查誰擁有信標。接著再查清楚那個位址是單一金鑰、多簽錢包，還是 timelock。",
    },
    {
      question: "為甚麼檢查器說我的合約不是代理合約？",
      answer:
        "它的所有檢查都沒有找到位址：EIP-1967 實作槽、信標槽與 EIP-1822 槽都是空的，程式碼不是 ERC-1167 複製合約，合約也沒有 implementation() 函式。它可能是一般的合約，或是本工具不會讀取的模式，例如 Diamond、Safe 代理或較舊的自訂代理合約。也請確認 RPC URL 屬於合約所在的鏈。",
    },
    {
      question: "這能在以太坊以外的鏈上使用嗎？",
      answer:
        "可以，任何 EVM 鏈都行：把預設的以太坊主網 RPC URL 換成該鏈的 RPC URL 即可。這些槽在每條鏈上都一樣。Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 與 BNB Smart Chain 會顯示區塊瀏覽器連結；在其他鏈上你會得到位址，但沒有連結。",
    },
  ],
};
