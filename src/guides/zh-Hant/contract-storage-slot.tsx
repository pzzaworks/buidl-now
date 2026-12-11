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

export const guide: ToolGuide = {
  heading: "Solidity Storage Slot 計算器",
  features: [
    "計算 mapping 值的儲存槽：keccak256(h(k) . p)",
    "Mapping 鍵類型：address、uintN、intN、bytes1 到 bytes32、bool、string 與 bytes",
    "支援任意層數的巢狀 mapping，並顯示每個鍵之後的槽",
    "動態陣列元素，32 位元組以內的元素支援打包",
    "佔用多個槽的陣列元素（64 或 96 位元組）",
    "基準槽可以是十進位數字，或上一次計算得到的 0x 結果",
  ],
  body: (
    <>
      <Section title="計算 mapping 的儲存槽">
        <P>
          在<strong>映射</strong>模式中，輸入 mapping 本身的槽編號、選擇鍵類型並輸入鍵，再按下
          <strong>計算</strong>。結果就是存放該值的 32 位元組槽。若是巢狀 mapping，每多一層就按一次
          <strong>新增巢狀鍵</strong>；工具會顯示每個鍵之後的槽，最後顯示最終的槽。在
          <strong>動態陣列</strong>模式中，輸入陣列的槽、元素索引與元素大小（位元組），即可取得該元素所在的槽，以及它在該槽內的位元組偏移。
        </P>
        <P>
          計算在你的瀏覽器中執行，不發出任何網路請求，工具也不會傳送或儲存你的輸入內容。它同樣不會讀取鏈上資料：若要查看槽中的值，請依照下方說明使用{" "}
          <C>eth_getStorageAt</C>。
        </P>
      </Section>

      <Section title="Solidity 如何配置儲存空間">
        <P>
          合約儲存空間是一個從 32 位元組槽編號對應到 32 位元組字組的映射。狀態變數依宣告順序從 0
          開始分配槽（被繼承的合約優先）。以下規則出自{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 儲存配置文件
          </Ext>
          ：
        </P>
        <List>
          <Item>槽中的第一個項目以低位對齊方式存放（位於右端）。</Item>
          <Item>值類型只使用它需要的位元組數。</Item>
          <Item>如果某個值放不進槽中剩餘的空間，就會移到下一個槽。</Item>
          <Item>Struct 與陣列資料一律從新的槽開始，緊接在它們之後的項目也一樣。</Item>
          <Item>Mapping 與動態陣列在自己的位置只佔一個槽，但內容存放在由該槽計算出的雜湊槽中。</Item>
        </List>
        <SubSection title="找出變數的基準槽">
          <P>
            能不手算就不要手算。使用 Foundry 時，<C>forge inspect MyContract storageLayout</C>{" "}
            會列出每個變數的槽、位元組偏移與類型。使用 solc 時，在標準 JSON 的 <C>outputSelection</C>{" "}
            中要求 <C>storageLayout</C>。兩者讀取的是同一份編譯器輸出，也涵蓋被繼承的變數。
          </P>
        </SubSection>
        <SubSection title="小型值的打包">
          <P>
            WETH9 依序宣告 <C>string name</C>、<C>string symbol</C>、<C>uint8 decimals</C>，接著是{" "}
            <C>mapping balanceOf</C> 與 <C>mapping allowance</C>。每個字串都佔滿一個槽，所以{" "}
            <C>decimals</C> 單獨位於槽 2（該字組以 <C>0x12</C> 結尾，也就是 18），而 <C>balanceOf</C>{" "}
            是槽 3。兩個相鄰宣告的 <C>uint128</C> 變數會共用一個槽，第一個位於低位的 16 個位元組。
          </P>
        </SubSection>
      </Section>

      <Section title="Mapping 槽公式">
        <P>
          對於位於槽 <C>p</C> 的 mapping，文件指出鍵 <C>k</C> 的值位於：
        </P>
        <Pre label="Solidity 文件">{`keccak256(h(k) . p)`}</Pre>
        <P>
          其中 <C>.</C> 表示串接，<C>p</C> 以 32 位元組表示。對值類型來說，<C>h</C>{" "}
          會依照鍵在記憶體中的存放方式把它補足到 32 位元組：地址與無號整數在左側補零，負整數做符號延伸，
          <C>bytesN</C> 在右側補齊，<C>bool</C> 表示為 0 或 1。在 Solidity 中就是{" "}
          <C>keccak256(abi.encode(key, slot))</C>。值類型的鍵不要使用 <C>abi.encodePacked</C>
          ：它不會補齊，所以雜湊的是不同的位元組。
        </P>
        <SubSection title="Address 與 uint 鍵">
          <P>
            對於位於槽 0 的 <C>mapping(address =&gt; uint256) balances</C> 與鍵{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>，槽是{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>。同一個鍵在 WETH9 的{" "}
            <C>balanceOf</C>（槽 3）中則位於{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>。<C>uint</C>{" "}
            鍵可以用十進位或十六進位輸入；<C>0x01</C> 與 <C>1</C> 會得到相同的槽。
          </P>
        </SubSection>
        <SubSection title="string 與 bytes 鍵（不補齊）">
          <P>
            對於 <C>string</C> 與 <C>bytes</C> 鍵，<C>h(k)</C>{" "}
            是不補齊、也不含長度的原始資料，所以雜湊輸入是鍵的位元組後面接上 32 位元組的槽。對於位於槽 1 的{" "}
            <C>mapping(string =&gt; uint256)</C>，鍵 <C>alice</C> 位於{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>。選擇 <C>string</C>{" "}
            鍵類型並照原樣輸入文字；若是 0x 十六進位資料，則選擇 <C>bytes</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="巢狀 mapping">
        <P>
          巢狀 mapping 會對每個鍵各套用一次公式，從最外層開始：第一個鍵算出的槽會成為第二個鍵的 <C>p</C>
          。文件的範例在槽 0 宣告 <C>uint x</C>，在槽 1 宣告{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C>，其中{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>。把槽設為 1、第一個鍵設為 <C>uint</C> 4
          ，再新增一個巢狀 <C>uint</C> 鍵 9，工具會顯示：
        </P>
        <Table
          head={["步驟", "槽"]}
          rows={[
            [<>鍵 1 之後：<C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>鍵 2 之後：<C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C>（+1）</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          工具回傳的是 struct 的第一個槽。Struct 成員從那裡開始依照打包規則排列：<C>a</C> 與 <C>b</C>{" "}
          共用第一個槽，所以 <C>c</C> 在下一個槽。成員的槽偏移需要你自己加上。
          <C>mapping(address =&gt; mapping(address =&gt; uint256)) allowance</C>{" "}
          也是同樣的方式，只是有兩個 address 鍵：先 owner，再 spender。
        </P>
      </Section>

      <Section title="動態陣列、bytes 與 string">
        <P>
          位於槽 <C>p</C> 的動態陣列把長度存在 <C>p</C>。它的資料從 <C>keccak256(p)</C>{" "}
          開始，並像靜態陣列一樣排列：元素一個接一個，元素為 16 位元組以內時會共用槽。對於位於槽 2 的{" "}
          <C>uint256[]</C>，資料起點是{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C>，元素 5 位於{" "}
          <C>...5ad3</C>（起點 + 5）。
        </P>
        <Table
          head={["元素大小", "每槽數量", "範例：位於槽 2 的陣列中索引 40"]}
          rows={[
            ["32 位元組（uint256、bytes32）", "1", "起點 + 40，偏移 0"],
            ["20 位元組（address）", "1", "起點 + 40，偏移 0"],
            ["16 位元組（uint128）", "2", "起點 + 20，偏移 0"],
            ["1 位元組（uint8、bool）", "32", "起點 + 1，偏移 8"],
            ["64 位元組（佔 2 個槽的 struct）", "每 2 個槽 1 個元素", "起點 + 80，偏移 0"],
          ]}
        />
        <P>
          偏移是從槽的右端（低位）開始以位元組計算，所以偏移 8 的 <C>uint8</C>{" "}
          是從右數來第九個位元組。在工具中選擇元素大小；若是 struct，佔滿兩個或三個完整槽的 struct 請使用 64 或 96。
        </P>
        <P>
          這裡會說明 <C>bytes</C> 與 <C>string</C> 狀態變數，但工具不會計算它們。在 31
          位元組以內時，資料靠左存放在變數自己的槽中，最低位的位元組存放 <C>length * 2</C>。WETH9 的槽 0 存放{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>：也就是文字{" "}
          <C>Wrapped Ether</C> 與 <C>0x1a</C>（13 * 2）。從 32 位元組起，槽中存放 <C>length * 2 + 1</C>
          ，資料則從 <C>keccak256(p)</C> 開始，所以最低位元可以區分短格式與長格式。
        </P>
      </Section>

      <Section title="用 eth_getStorageAt 讀取值">
        <P>取得槽之後，任何節點都會回傳原始的 32 位元組字組。使用 viem（工具產生的程式碼片段）：</P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry 在命令列上也有相同的步驟：<C>cast index</C> 計算 mapping 的槽，<C>cast storage</C>{" "}
          讀取它。在測試中，<C>vm.store(target, slot, value)</C>{" "}
          會直接寫入某個槽，例如讓某個帳戶擁有代幣餘額；你可以{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="zh-Hant">
            產生 vm.store 作弊碼
          </ToolLink>
          。
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          若要手動驗證某個雜湊步驟，請用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具計算鍵的位元組後面接上 32 位元組槽的雜湊。
        </P>
      </Section>

      <Section title="可升級合約：固定槽與命名空間槽">
        <P>
          Proxy 與它的實作合約共用同一個儲存空間，所以 proxy 會把自己的資料放在遠離槽 0 的雜湊槽中。
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> 把實作合約地址放在{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>，也就是{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>。你可以{" "}
          <ToolLink id="proxy-implementation-checker" locale="zh-Hant">
            讀取已部署 proxy 的 EIP-1967 槽
          </ToolLink>
          ，也可以在升級前{" "}
          <ToolLink id="delegatecall-analyzer" locale="zh-Hant">
            檢查儲存配置相容性
          </ToolLink>
          。
        </P>
        <P>
          較新的模式會把整組變數移離槽 0：ERC-7201 命名空間儲存（<C>cast index-erc7201 &lt;id&gt;</C>{" "}
          可計算其基準槽），以及 Solidity 的 <C>layout at</C> 指定子，例如{" "}
          <C>contract C is A, B layout at 42</C>，它會平移合約狀態變數的槽。這個工具不計算 ERC-7201
          槽；取得基準槽後，你可以在這裡以十六進位輸入，並由它計算 mapping 與陣列的槽。更多工具請參考{" "}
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
      question: "如何在 Solidity 中計算 mapping 的儲存槽？",
      answer:
        "取 mapping 本身的槽 p 與鍵 k，把鍵補足到 32 位元組（string 或 bytes 鍵除外），再計算雜湊：keccak256(abi.encode(k, p))。對於位於槽 0 的 mapping(address => uint256) 與鍵 0xd8dA...6045，結果是 0xfca351f4...4a33。上方的計算器支援所有鍵類型。",
    },
    {
      question: "巢狀 mapping 是怎麼儲存的？",
      answer:
        "每一層都對上一層的槽套用 mapping 公式，從最外層的鍵開始：data[a][b] 位於 keccak256(b . keccak256(a . p))。在工具中每一層新增一個巢狀鍵，它就會顯示每個鍵之後的槽。",
    },
    {
      question: "動態陣列的元素存放在哪裡？",
      answer:
        "陣列的槽 p 存放它的長度，元素從 keccak256(p) 開始。uint256[] 的第 i 個元素位於 keccak256(p) + i；較小的元素會共用槽，所以 32 個 uint8 值可以放進一個槽。動態陣列模式會回傳槽與位元組偏移。",
    },
    {
      question: "如何找出某個狀態變數使用哪個槽？",
      answer:
        "問編譯器：forge inspect MyContract storageLayout，或 solc 標準 JSON 的 storageLayout 輸出，都會列出每個變數的槽與偏移。簡單的合約可以手算，但遇到繼承與打包時很容易算錯。",
    },
    {
      question: "如何用 eth_getStorageAt 讀取 mapping 的值？",
      answer:
        "先算出槽，再以合約地址、槽與區塊標籤呼叫 eth_getStorageAt，或使用 viem 的 getStorageAt 或 cast storage。結果是原始的 32 位元組字組，所以打包的值必須依偏移與大小切出來。",
    },
    {
      question: "為甚麼我算出的儲存槽是錯的？",
      answer:
        "常見原因包括基準槽錯誤（繼承或打包）、值類型的鍵用了 abi.encodePacked 而不是 abi.encode、鍵類型選錯，或讀取的是 proxy 的實作合約而不是 proxy 本身。如果值位於 struct 內，也請確認你有加上 struct 成員的偏移。",
    },
  ],
};
