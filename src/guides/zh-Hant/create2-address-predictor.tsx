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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 地址計算器",
  features: [
    "根據 deployer、salt 與 init code 計算 CREATE2 合約地址（EIP-1014）",
    "可輸入 init code 或預先算好的 init code hash",
    "Salt 可為 32 位元組十六進位值，或補齊到 32 位元組的十進位數",
    "編號的計算步驟：init code hash、85 位元組的打包輸入、keccak256 與最後 20 位元組",
    "結果採用 EIP-55 校驗碼格式",
    "在 salt 0 到 99,999 之間搜尋 vanity 前綴",
  ],
  body: (
    <>
      <Section title="計算 CREATE2 地址">
        <P>
          輸入三個值，然後按下 <strong>計算位址</strong>。<strong>deployer</strong> 是執行{" "}
          <C>CREATE2</C> 的合約，通常是 factory，而不是發送交易的錢包。<strong>salt</strong> 是 32
          位元組的十六進位值（<C>0x</C> 加上 64 位數字）或十進位數，工具會在左側補齊到 32 位元組，等同於{" "}
          <C>bytes32(uint256(n))</C>。第三個輸入是 <strong>init code</strong>
          （建立 bytecode）；如果你勾選了 <strong>我已經有 init code hash（較快）</strong>，則輸入它的 keccak256
          雜湊。
        </P>
        <P>
          結果是以{" "}
          <ToolLink id="address-checksum" locale="zh-Hant">
            位址校驗和
          </ToolLink>{" "}
          （EIP-55）格式表示的預測地址，後面接著每個中間值的編號清單：init code hash、deployer、補齊後的
          salt、85 位元組的打包輸入、它的 keccak256 雜湊，以及最後 20 位元組。你可以用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具親手檢查每個步驟。計算在你的瀏覽器中執行，不會發出任何網路請求；工具不會傳送或儲存你的輸入。
        </P>
      </Section>

      <Section title="CREATE2 地址的計算方式">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> 將地址定義為：
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="逐位元組拆解公式">
          <Table
            head={["部分", "位元組", "說明"]}
            rows={[
              [<C key="c">0xff</C>, "1", "固定的前綴"],
              ["address", "20", "deployer（執行 CREATE2 的合約）"],
              ["salt", "32", "deployer 自選的任意 32 位元組值"],
              [<C key="c">keccak256(init_code)</C>, "32", "建立 bytecode 的雜湊"],
              ["雜湊的總長度", "85", "keccak256 產生 32 位元組；地址是最後 20 位元組"],
            ]}
          />
          <P>
            EIP 的範例 4，deployer 為 <C>0x00000000000000000000000000000000deadbeef</C>，salt 為{" "}
            <C>3405691582</C>（以十進位輸入，會變成 <C>0x...cafebabe</C>），init code 為{" "}
            <C>0xdeadbeef</C>，展示了工具印出的每個步驟：
          </P>
          <Pre label="計算步驟">{`
Init code hash    0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt              0x00000000000000000000000000000000000000000000000000000000cafebabe
打包（85 B）      0xff 00000000000000000000000000000000deadbeef
                     00000000000000000000000000000000000000000000000000000000cafebabe
                     d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256         0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
取最後 20 位元組  0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code 與 init code hash">
          <P>
            Init code 是建立 bytecode：constructor 邏輯加上它回傳的執行階段程式碼，並在結尾附加 ABI 編碼的
            constructor 參數。它不是部署後你在區塊瀏覽器上看到的執行階段 bytecode。如果腳本或函式庫已經給了你{" "}
            <C>keccak256(initCode)</C>，請改為貼上這個雜湊；結果完全相同，還能省去貼上一長串 bytecode 的麻煩。
          </P>
        </SubSection>
        <SubSection title="為甚麼是 0xff">
          <P>
            CREATE 雜湊的是 <C>[sender, nonce]</C> 的 RLP 編碼。EIP-1014 說明，<C>0xff</C>{" "}
            只可能出現在長達好幾 PB 的資料的 RLP 編碼開頭，所以 CREATE2 的輸入永遠不會和 CREATE
            的輸入碰撞，這兩種機制也不可能產生相同的地址。
          </P>
        </SubSection>
      </Section>

      <Section title="實際範例：驗證 EIP-1014 測試向量">
        <P>把任何一列貼到工具中進行比較。這些是 EIP 中的範例 0、1 和 2，工具回傳的正是這些地址：</P>
        <Table head={["#", "Deployer", "Salt", "Init code", "地址"]} rows={vectorRows} />
        <P>
          每個輸入都會單獨影響結果。第 0 列和第 1 列只有 deployer 不同，第 1 列和第 2 列只有 salt 不同。EIP
          的範例 3 保留第 0 列的 deployer 和 salt，但使用 init code <C>0xdeadbeef</C>，地址就變成了{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>。
        </P>
      </Section>

      <Section title="CREATE 與 CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "地址來源",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>，取最後 20 位元組
              </>,
              <>
                <C>0xff</C>、deployer、salt 與 <C>keccak256(init_code)</C>
              </>,
            ],
            ["是否取決於部署順序", "是，透過 nonce", "否"],
            ["部署前是否可得知", "只有在你知道未來的 nonce 時", "是，僅憑輸入即可"],
            ["相同輸入是否得到相同地址", "否，nonce 只會增加", "是；但該地址已有程式碼時部署會失敗"],
          ]}
        />
        <P>本頁只計算 CREATE2 地址；不會計算以 nonce 為基礎的 CREATE 地址。</P>
      </Section>

      <Section title="導致地址錯誤的常見錯誤">
        <List>
          <Item>
            <strong>把你的錢包當成 deployer。</strong>當 factory 進行部署時，放進雜湊的是 factory
            的地址，而不是簽署交易的地址。
          </Item>
          <Item>
            <strong>用執行階段 bytecode 代替建立程式碼。</strong>請使用編譯器的 <C>bytecode</C>{" "}
            輸出，而不是 <C>deployedBytecode</C> 或從鏈上讀取的程式碼。
          </Item>
          <Item>
            <strong>缺少 constructor 參數。</strong>它們是 init code 的一部分，所以請用{" "}
            <ToolLink id="abi-encoder" locale="zh-Hant">
              ABI 編碼／解碼器
            </ToolLink>{" "}
            對 constructor 參數進行 ABI 編碼，再附加到 bytecode 後面。不同的參數會得到不同的地址。
          </Item>
          <Item>
            <strong>Salt 不是 32 位元組。</strong>
            <C>0x1234</C> 會被拒絕；請以十進位輸入數字，或自行補齊到 64 位十六進位數。注意{" "}
            <C>0x00...01</C>（在左側補齊）和 <C>0x01...00</C> 是不同的 salt。
          </Item>
          <Item>
            <strong>以為地址在每條鏈上都相同。</strong>只有在相同的 factory 存在於相同的地址，而且 init code
            逐位元組完全相同（相同的編譯器設定、相同的 constructor 參數）時，地址才會相同。
          </Item>
          <Item>
            <strong>擁有自己 VM 的鏈。</strong>在 ZKsync Era 上，為 EraVM 編譯的合約會以不同的公式取得地址（它還會雜湊{" "}
            <C>zksyncCreate2</C> 前綴與 constructor 輸入），詳見{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync 文件
            </Ext>
            。本工具只實作 Ethereum 的公式。
          </Item>
        </List>
        <P>
          非常大的 init code 也可能根本無法部署；你可以用{" "}
          <ToolLink id="contract-size-calculator" locale="zh-Hant">
            合約大小計算器
          </ToolLink>{" "}
          對照 24 KB 上限檢查合約大小。
        </P>
      </Section>

      <Section title="確定性部署 factory">
        <P>
          由於 deployer 是雜湊的一部分，要在多條鏈上取得相同的地址，每條鏈上都需要在相同地址部署相同的
          factory。常見的 factory 有兩個：
        </P>
        <List>
          <Item>
            位於 <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C> 的{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>
            。它的 calldata 是 32 位元組的 salt 後面接著 init code。它是 Foundry 預設的{" "}
            <C>create2_deployer</C>：進行廣播的 <C>forge script</C> 會透過它執行{" "}
            <C>new Contract{"{salt: ...}"}()</C>，而 <C>cast create2</C> 在你沒有傳入{" "}
            <C>--deployer</C> 時也會使用它。
          </Item>
          <Item>
            位於 <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C> 的{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> singleton factory，提供{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>。這個 EIP 的狀態是 Stagnant。
          </Item>
        </List>
        <P>在依賴其中任何一個之前，請先確認目標鏈上的該地址確實有程式碼。本工具不會查詢鏈上資料，也不會部署任何東西。</P>
      </Section>

      <Section title="用 salt 搜尋找出 vanity 地址">
        <P>
          切換到 <strong>靚號模式</strong>，輸入 deployer、init code（或它的雜湊）以及一個十六進位前綴，然後按下{" "}
          <strong>尋找靚號 Salt</strong>。工具會在你的瀏覽器中依序嘗試 salt 0、1、2，一直到
          99,999，並在第一個以該前綴開頭的地址停下（不分大小寫）。相符的 salt 會顯示出來並複製到 salt
          欄位，讓你可以切換回去查看完整的計算過程。以 deterministic deployment proxy 作為 deployer、init code 為{" "}
          <C>0x00</C>、前綴為 <C>cafe</C> 時，它會找到 salt 22486（<C>0x...57d6</C>）以及{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>。
        </P>
        <P>
          每多一個十六進位字元，找到相符結果的機率就降為 1/16：4 個字元的前綴平均需要嘗試 65,536 次，5
          個字元則需要 1,048,576 次。在 100,000 個 salt 中，3 個字元的前綴幾乎一定找得到，4 個字元的前綴大約有
          78% 的機會，5 個字元的前綴則約 9%。只會比對前綴。若要比對較長的模式或後綴，請使用專門的多執行緒或 GPU salt
          挖掘工具，例如下方的 <C>cast create2</C>。
        </P>
      </Section>

      <Section title="在程式碼中計算">
        <P>在 Solidity 中，factory 可以預測自己的部署（與工具顯示的程式碼相同）：</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext> 時，傳入{" "}
          <C>bytecode</C> 或 <C>bytecodeHash</C> 其中之一：
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          使用 Foundry 時，<C>cast compute-address</C> 接受 <C>--salt</C> 加上 <C>--init-code</C> 或{" "}
          <C>--init-code-hash</C>，而 <C>cast create2</C> 可以用 <C>--starts-with</C>、
          <C>--ends-with</C> 或 <C>--matching</C> 挖掘 salt：
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          想找更多類似的計算器，請參考{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            所有 Web3 開發者工具
          </PageLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何計算 CREATE2 合約地址？",
      answer:
        "把 0xff、20 位元組的 deployer 地址、32 位元組的 salt 以及 init code 的 keccak256 串接起來（85 位元組），用 keccak256 雜湊，然後保留最後 20 位元組。上方的計算器會根據 deployer、salt 與 init code（或它的雜湊）完成這個計算，並列出每個中間值。",
    },
    {
      question: "CREATE 和 CREATE2 有甚麼不同？",
      answer:
        "CREATE 由發送者與它的 nonce 推導出地址，所以取決於之前已部署了多少個合約。CREATE2 使用 deployer、salt 與 init code hash，所以地址在部署前就能得知，而且每次使用相同的輸入都會得到相同的地址。",
    },
    {
      question: "constructor 參數會改變 CREATE2 地址嗎？",
      answer:
        "會。ABI 編碼的 constructor 參數會附加在建立 bytecode 之後，而整段 init code 都會被雜湊。只要改變一個參數，init code hash 就會改變，地址也隨之改變。",
    },
    {
      question: "CREATE2 地址在每條鏈上都相同嗎？",
      answer:
        "只有在每條鏈上都於相同地址部署了相同的 factory，而且 init code 逐位元組完全相同時才會相同。擁有自己 VM 的鏈（例如 ZKsync Era 上的 EraVM 合約）使用不同的推導方式，所以那裡的地址會不同。",
    },
    {
      question: "CREATE2 中的 salt 是甚麼？必須多長？",
      answer:
        "salt 是由 deployer 選擇的 32 位元組值，讓同一個 factory 可以把相同的程式碼放在許多不同的地址。它必須剛好是 32 位元組；本工具也接受十進位數，並在左側補齊，所以 1 會變成 0x00...01。",
    },
    {
      question: "可以用 CREATE2 取得 vanity 合約地址嗎？",
      answer:
        "可以，方法是不斷嘗試 salt，直到地址符合你想要的模式。工具的靚號模式會針對十六進位前綴嘗試 salt 0 到 99,999，這對 3 個字元的前綴已經足夠，對 4 個字元也常常足夠。每多一個字元就需要多 16 倍的嘗試次數，所以較長的前綴需要專門的 salt 挖掘工具。",
    },
  ],
};
