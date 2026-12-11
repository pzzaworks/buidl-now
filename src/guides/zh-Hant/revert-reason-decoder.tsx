import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in Traditional Chinese
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/zh-Hant.json).
const panicMeanings: Record<number, string> = {
  0x00: "編譯器插入的一般 panic",
  0x01: "以值為 false 的條件呼叫 assert",
  0x11: "在 unchecked 區塊之外發生算術溢位或下溢",
  0x12: "除以零或對零取模數",
  0x21: "將過大或負數的值轉換為 enum 型別",
  0x22: "存取編碼錯誤的儲存位元組陣列",
  0x31: "對空陣列呼叫 .pop()",
  0x32: "陣列、bytesN 或陣列切片的索引超出範圍或為負數",
  0x41: "配置過多記憶體或陣列過大",
  0x51: "呼叫了以零初始化的內部函式型別變數",
};

// Usual cause and fix for each panic code. The codes come from the tool's own
// list (panicCodes, copied from the Solidity docs), so the table and the decoder
// cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that
// list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "很少見。編譯器插入了一個沒有更具體代碼的檢查；請確認編譯器版本及其已知錯誤清單。",
  0x01: "你以 assert 斷言的不變量被破壞了。找出該 assert 以及破壞它的狀態或輸入；驗證使用者輸入請改用 require 或自訂錯誤。",
  0x11: "減法結果低於零，或加總超過了型別的最大值，例如餘額減去更大的金額，或 uint8 計數器超過 255。請在運算之前檢查金額，並以清楚的錯誤 revert。",
  0x12: "除數（例如總供給量、價格或份額數量）為零。除法之前請先檢查分母。",
  0x21: "一個超出 enum 範圍的整數被轉換為該 enum。轉換之前請先驗證這個值。",
  0x22: "storage 是在一般 Solidity 程式碼之外被寫入的，例如透過 inline assembly 或 storage 佈局衝突。",
  0x31: "對空陣列呼叫了 pop()。請先檢查長度。",
  0x32: "索引超出了陣列的結尾，常見原因是迴圈邊界差一，或索引取自輸入。請檢查 i < array.length。",
  0x41: "陣列大小取自輸入，例如以極大的 n 執行 new uint256[](n)。請限制大小。",
  0x51: "內部函式指標在被賦值之前就被呼叫了。請在呼叫之前先賦值。",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert 原因解碼器",
  features: [
    "解碼 Error(string) revert 訊息，包含非 ASCII 文字",
    "說明 Solidity Panic(uint256) 代碼的含義，例如 0x11 溢位",
    "依貼上的簽章或 JSON ABI 解碼自訂錯誤及其參數",
    "回報空的 revert data",
    "透過你自己的 RPC URL，以 eth_call 重播失敗的交易 hash",
    "顯示 selector 與原始 revert data",
  ],
  body: (
    <>
      <Section title="解碼 revert data 或失敗的交易">
        <P>解碼器有兩種模式：</P>
        <List ordered>
          <Item>
            <strong>Revert 資料（Hex）</strong>：貼上你從失敗的 <C>eth_call</C>
            、錢包錯誤或測試執行中取得的 hex，然後按 <strong>解碼 Revert 資料</strong>
            。空格與換行會被忽略。解碼在你的瀏覽器中進行，不會發出任何網路請求。
          </Item>
          <Item>
            <strong>交易雜湊</strong>：貼上失敗交易的 hash 以及該鏈的 RPC URL，然後按{" "}
            <strong>擷取並解碼</strong>。你的瀏覽器會呼叫 <C>eth_getTransactionReceipt</C>，接著呼叫{" "}
            <C>eth_getTransactionByHash</C>，並以 <C>eth_call</C> 重播交易來取得它的 revert data。這些請求會從你的瀏覽器直接送到你輸入的 RPC URL，所以該服務商會看到這個 hash。
          </Item>
        </List>
        <P>
          結果會列出錯誤名稱與它的 selector：<C>Error(string)</C> 的訊息、<C>Panic(uint256)</C>{" "}
          的代碼與含義，或是自訂錯誤。選填的 <strong>錯誤簽章或 ABI（選填）</strong>{" "}
          欄位可接受自訂錯誤簽章，每行一個（<C>error InsufficientBalance(uint256 available, uint256 required)</C>
          ），或是 JSON ABI 或 Foundry/Hardhat 建置產物，並會解碼自訂錯誤及其參數。空的 revert data 會回報為不帶原因的 revert。更多合約工具請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            Web3 工具
          </PageLink>{" "}
          分類。
        </P>
      </Section>

      <Section title="Revert data 的結構">
        <P>
          Revert data 的排列方式與 calldata 相同：前 4 個位元組是 selector，也就是錯誤簽章的 keccak256 雜湊的前 4 個位元組，其餘部分則是以 ABI 編碼的參數。以下是{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>，取自{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity 文件
          </Ext>{" "}
          的範例，拆解成各個部分：
        </P>
        <Pre label="Error(string) revert data">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          把它貼進工具，訊息會還原為 <C>Not enough Ether provided.</C>
          。解碼器會讀取長度欄位，所以非 ASCII 的訊息也能完整還原。
        </P>
        <SubSection title={'0x08c379a0：來自 require 與 revert("...") 的 Error(string)'}>
          <P>
            <C>0x08c379a0</C> 就是 <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>。Solidity 會在{" "}
            <C>require(condition, &quot;message&quot;)</C> 與 <C>revert(&quot;message&quot;)</C>{" "}
            時回傳它。看到這個 selector，就代表原因是合約作者寫下的一段純文字字串。
          </P>
        </SubSection>
        <SubSection title="0x4e487b71：來自 assert 與檢查式算術的 Panic(uint256)">
          <P>
            <C>0x4e487b71</C> 就是 <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>
            。編譯器會為失敗的 <C>assert</C>{" "}
            呼叫以及溢位、除以零、索引越界等執行期檢查插入它。唯一的參數是一個代碼。溢位看起來像這樣，並會解碼為代碼{" "}
            <C>0x11</C>：
          </P>
          <Pre label="Panic(uint256) revert data">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="其他任何 selector：自訂錯誤">
          <P>
            自 Solidity 0.8.4 起，合約可以宣告像{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> 這樣的錯誤，並以{" "}
            <C>revert InsufficientBalance(100, 250)</C> 觸發。資料會以該錯誤自己的 selector 開頭。空資料（
            <C>0x</C>）代表單純的 <C>revert()</C>、不帶訊息的 <C>require(condition)</C>
            ，或是完全沒有回傳資料的失敗。
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity panic 代碼">
        <P>以下是 Solidity 文件中的完整清單，與解碼器使用的清單相同，並附上常見原因與修正方式：</P>
        <Table
          caption="Solidity Panic(uint256) 代碼"
          head={["代碼", "含義", "常見原因與修正方式"]}
          rows={panicRows}
        />
        <P>
          自 Solidity 0.8.0 起，算術預設會進行檢查，所以 <C>0x11</C> 是你最常遇到的 panic。在 0.8.0 之前，失敗的{" "}
          <C>assert</C> 使用的是 invalid opcode，它會燒掉所有剩餘的 gas，而且不回傳任何資料。
        </P>
      </Section>

      <Section title="解碼自訂錯誤">
        <P>
          自訂錯誤的 selector 是其標準簽章的 keccak256 雜湊的前 4 個位元組；標準簽章由名稱與參數型別組成，不含參數名稱或空格。
          <C>InsufficientBalance(uint256,uint256)</C> 的 selector 是 <C>0xcf479181</C>，而{" "}
          <C>InsufficientBalance(100, 250)</C> 的 revert 是：
        </P>
        <Pre label="自訂錯誤的 revert data">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          沒有簽章時，工具只能回報「自訂錯誤」與 selector <C>0xcf479181</C>
          ；它不會查詢簽章資料庫。把{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>{" "}
          或合約的 ABI 貼到選填欄位，同一份資料就會解碼為 <C>InsufficientBalance</C>，其中{" "}
          <C>available: 100</C>、<C>required: 250</C>。
        </P>
        <P>如果你沒有 ABI：</P>
        <List>
          <Item>到區塊瀏覽器查看合約已驗證的原始碼，並複製錯誤宣告。</Item>
          <Item>
            猜一個簽章，然後{" "}
            <ToolLink id="function-selector" locale="zh-Hant">
              計算自訂錯誤的 selector
            </ToolLink>{" "}
            來確認是否相符。selector 的公式與函式相同。
          </Item>
          <Item>
            在公開的簽章資料庫中{" "}
            <ToolLink id="method-id-finder" locale="zh-Hant">
              查詢 4 位元組 selector
            </ToolLink>
            。不保證一定找得到，而且 4 個位元組可能會碰撞，所以請確認結果。
          </Item>
          <Item>
            知道參數型別之後，你也可以{" "}
            <ToolLink id="abi-encoder" locale="zh-Hant">
              以 ABI 解碼錯誤參數
            </ToolLink>
            ：去掉前 4 個位元組，再解碼其餘部分。
          </Item>
        </List>
      </Section>

      <Section title="從交易 hash 取得 revert 原因">
        <P>
          已上鏈的交易不會保留它的 revert data：收據只會記錄 <C>status: 0x0</C>
          。為了找回原因，工具會以 <C>eth_call</C> 重新執行這筆交易，使用它的 <C>from</C>、
          <C>to</C>、input、value 與 gas，並套用在它被打包的區塊之前那個區塊的狀態上，然後解碼節點回傳的錯誤。結果會顯示使用了哪個區塊的狀態。成功的交易則會照實回報。
        </P>
        <P>重播只是模擬，所以可能和實際發生的情況不同：</P>
        <List>
          <Item>
            它是在同一區塊中所有交易之前執行的。如果失敗是由該區塊中較早的交易造成的（價格變動、nonce 已被使用、餘額已被花掉），重播可能會成功。此時工具會說明重播沒有 revert。
          </Item>
          <Item>
            有些服務商的 <C>eth_call</C> 不會回傳錯誤資料，只會回傳「execution reverted」。工具會顯示服務商的訊息。
          </Item>
          <Item>舊區塊需要 archive 節點。許多 RPC 端點只保留近期的狀態，會拒絕針對較舊區塊編號的呼叫。</Item>
          <Item>gas 用完的交易會在沒有 revert data 的情況下失敗，所以沒有東西可以解碼。</Item>
        </List>
        <P>
          當重播無法重現失敗時，實際執行的 trace 會更可靠：用 <C>debug_traceTransaction</C>{" "}
          <ToolLink id="trace-visualizer" locale="zh-Hant">
            追蹤失敗的交易
          </ToolLink>
          ，查看是哪一個內部呼叫 revert 了。如果你有原始的已簽署交易，也可以{" "}
          <ToolLink id="transaction-decoder" locale="zh-Hant">
            解碼原始交易
          </ToolLink>{" "}
          來檢查它的欄位。
        </P>
      </Section>

      <Section title="在程式碼中取得 revert data">
        <P>
          在 <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>{" "}
          中，模擬呼叫並沿著錯誤鏈找到 <C>ContractFunctionRevertedError</C>。把你的自訂錯誤放進 ABI，viem 就會解碼它們；
          <C>Error(string)</C> 與 <C>Panic(uint256)</C> 則不需要列出也能被理解。
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          在 <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>{" "}
          中，失敗的呼叫會拋出 <C>CallExceptionError</C>：用 <C>isCallException(err)</C>{" "}
          檢查它，然後讀取 <C>err.data</C>（原始 revert data）、<C>err.reason</C> 與 <C>err.revert</C>
          （ethers 能解碼時的名稱、簽章與參數）。對於你自己的錯誤，
          <C>contract.interface.parseError(err.data)</C> 會回傳 <C>ErrorDescription</C>，若 ABI 中沒有相符的錯誤則回傳{" "}
          <C>null</C>。
        </P>
        <P>
          使用 <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> 時，<C>cast decode-error</C>{" "}
          可以解碼錯誤資料；用 <C>--sig</C>{" "}
          傳入簽章，否則它會嘗試本機快取與公開的簽章資料庫。<C>cast run</C>{" "}
          會在本機重播已上鏈的交易並印出它的 trace：
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何從錯誤資料解碼 revert 原因？",
      answer:
        "查看前 4 個位元組。0x08c379a0 是 Error(string)，其餘部分是以 ABI 編碼的訊息；0x4e487b71 是帶有代碼的 Panic(uint256)；其他任何值都是自訂錯誤，需要它的簽章或 ABI。把 hex 貼進上方的解碼器，就能取得訊息、panic 的含義或解碼後的自訂錯誤。",
    },
    {
      question: "0x08c379a0 代表甚麼？",
      answer:
        "它是 Error(string) 的 selector，也就是 keccak256(\"Error(string)\") 的前 4 個位元組。Solidity 會在 require(condition, \"message\") 與 revert(\"message\") 時回傳它，後面接著以 ABI 編碼的訊息：一個偏移量、一個長度以及 UTF-8 位元組。",
    },
    {
      question: "Solidity 中的 panic 代碼 0x11 是甚麼？",
      answer:
        "Panic(0x11) 代表在 unchecked 區塊之外的算術運算發生了溢位或下溢，例如從餘額中減去更大的金額。自 Solidity 0.8.0 起，算術預設會進行檢查，所以交易會 revert，而不會繞回。請檢查相關的數值，並在運算之前以清楚的錯誤 revert。",
    },
    {
      question: "如何取得失敗交易的 revert 原因？",
      answer:
        "收據不會儲存 revert data，所以必須重播交易。把 hash 與 RPC URL 貼到解碼器的交易模式：它會在前一個區塊的狀態上以 eth_call 重播呼叫並解碼結果。如果失敗取決於同一區塊中較早的交易，請改用 trace（debug_traceTransaction 或 cast run）。",
    },
    {
      question: "如何解碼 Solidity 自訂錯誤？",
      answer:
        "你需要該錯誤的簽章。把它（例如 error InsufficientBalance(uint256 available, uint256 required)）或合約 ABI 貼到選填欄位，解碼器就會顯示錯誤名稱及其參數。沒有簽章時，你只能得到 4 位元組的 selector，可以到簽章資料庫查詢，或與已驗證的原始碼比對。",
    },
    {
      question: "為甚麼「execution reverted」沒有顯示原因？",
      answer:
        "合約可能在沒有資料的情況下 revert：revert()、不帶訊息的 require(condition)、gas 用完的失敗，或舊版編譯器中的 invalid opcode。有些 RPC 服務商也會從 eth_call 回應中丟掉錯誤資料。請試試其他服務商，或追蹤交易查看是哪個呼叫失敗了。",
    },
  ],
};
