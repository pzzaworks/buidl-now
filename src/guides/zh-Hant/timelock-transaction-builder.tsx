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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Timelock 交易建構器",
  features: [
    "支援 Compound Timelock（queueTransaction）與 OpenZeppelin TimelockController（schedule）",
    "根據函式簽章與以逗號分隔的參數，對目標呼叫進行 ABI 編碼",
    "產生可直接送往 timelock 合約的 queue／schedule 與 execute calldata",
    "ETA 可設定安全餘裕，並以 Unix 時間戳記與當地時間顯示",
    "以 ETH 輸入的 Value 會轉換成 wei；每個輸入都會經過驗證，並顯示清楚的錯誤訊息",
  ],
  body: (
    <>
      <Section title="建立 timelock 的 queue 與 execute calldata">
        <P>
          選擇 <strong>時間鎖類型</strong>，然後填入 <strong>目標合約位址</strong>{" "}
          （timelock 將要呼叫的合約）、<strong>函式簽章</strong>（例如{" "}
          <C>transfer(address,uint256)</C>）、<strong>參數（以逗號分隔）</strong>、
          <strong>數值（ETH）</strong>，以及 <strong>延遲（天）</strong> 和{" "}
          <strong>延遲（小時）</strong> 中的延遲時間，然後按 <strong>產生 Timelock 資料</strong>。工具會顯示：
        </P>
        <List>
          <Item>
            <strong>函式 Calldata</strong>：選擇器加上 ABI 編碼後的參數，也就是 timelock 將對目標發出的呼叫。
          </Item>
          <Item>
            以 JSON 呈現的 queue（或 schedule）與 execute 函式的引數，以及以 ABI 編碼的相同呼叫：
            <strong>queueTransaction Calldata</strong> 和{" "}
            <strong>executeTransaction Calldata</strong>（或 <strong>schedule Calldata</strong>{" "}
            和 <strong>execute Calldata</strong>）。把它們送到 timelock 位址，例如從 Safe 或 governor 提案送出。
          </Item>
          <Item>以 Unix 時間戳記，以及你瀏覽器的語系與時區顯示的最早執行時間。</Item>
        </List>
        <P>
          所有內容都在你的瀏覽器中以 viem 計算，本工具不會發出任何網路請求。它不會連接錢包，也不會在鏈上送出任何東西。無效的輸入會在結果上方顯示訊息，而不會產生輸出。
        </P>
      </Section>

      <Section title="參數語法">
        <P>
          簽章可以包含參數名稱與開頭的 <C>function</C> 關鍵字；
          <C>function transfer(address to, uint256 amount)</C> 會在計算選擇器之前被正規化為{" "}
          <C>transfer(address,uint256)</C>。參數以逗號分隔，順序與簽章相同：
        </P>
        <Table
          head={["型別", "寫法", "範例"]}
          rows={[
            [<C key="t">address</C>, "0x 加上 40 個 hex 字元；大小寫混合時必須是有效的校驗碼", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "十進位或 0x 十六進位，不可使用指數或分隔符號；以 bigint 精確保存", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> 或 <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x 十六進位，長度為偶數；bytesN 必須剛好是 N 個位元組", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "一般文字；若包含逗號則加上雙引號", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "中括號", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "小括號", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>數值（ETH）</strong> 是像 <C>0.5</C> 這樣的一般十進位數字，會被轉換成 wei（
          <C>500000000000000000</C>）；<C>1,5</C>、<C>1e3</C>、負數以及超過 18 位小數的值都會被拒絕。延遲欄位接受整數的天數與小時數。
        </P>
      </Section>

      <Section title="Compound 式 Timelock 的運作方式">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          （許多 Governor Alpha 與 Governor Bravo 分叉也使用它）只允許它的{" "}
          <C>admin</C>（通常是 governor 合約）將呼叫排入佇列，並在之後執行：
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["規則", "Compound Timelock 中的值"]}
          rows={[
            ["Queue：eta 至少必須是", <C key="v">block.timestamp + delay</C>],
            ["Execute：不得早於", <C key="v">eta</C>],
            ["Execute：不得晚於", <><C>eta + GRACE_PERIOD</C>（14 天），否則呼叫會過期失效</>],
            ["允許的延遲", "MINIMUM_DELAY 2 天到 MAXIMUM_DELAY 30 天"],
          ]}
        />
        <P>
          執行時必須使用與排入佇列時完全相同的五個引數，因為 timelock 是用 <C>txHash</C>{" "}
          查找它們的。這就是 queue 與 execute 的 JSON 完全相同的原因。execute 呼叫也必須附帶{" "}
          <C>value</C> wei，因為 timelock 會把它轉送出去。
        </P>
        <SubSection title="簽章與 data">
          <P>
            當簽章不是空的時候，timelock 會以{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C> 組出呼叫。因此{" "}
            <C>data</C> 只能包含 ABI 編碼後的引數；如果 <C>data</C> 中也有選擇器，它就會出現兩次。工具會把{" "}
            <strong>data 參數（編碼後的參數）</strong> 填入 <C>data</C>，並把標準形式的簽章填入{" "}
            <C>signature</C>。
          </P>
        </SubSection>
        <SubSection title="ETA 安全餘裕">
          <P>
            ETA 是目前時間加上延遲，再加上 <strong>ETA 安全餘裕（分鐘）</strong>{" "}
            （預設為 10 分鐘）。沒有餘裕的話，queue 交易會在 ETA 計算完成數秒後才被打包上鏈，並以{" "}
            <C>Estimated execution block must satisfy delay.</C> revert。如果 queue 交易需要先收集多簽簽章或通過治理投票，請調高餘裕；設為{" "}
            <C>0</C> 則會得到剛好是現在加上延遲的時間。
          </P>
        </SubSection>
      </Section>

      <Section title="實際範例：將一筆代幣轉帳排入佇列">
        <P>
          時間鎖類型選 <strong>Compound Timelock</strong>，目標為主網 USDC（
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>），簽章為{" "}
          <C>transfer(address,uint256)</C>，參數為{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C>（轉 1 USDC 到一個公開的測試位址），value 為{" "}
          <C>0</C>，延遲 2 天，並使用預設的 10 分鐘餘裕。在 Unix 時間 <C>1767225600</C>{" "}
          產生時，ETA 為 <C>1767399000</C>（172,800 秒加上 600），工具會給出：
        </P>
        <Pre label="函式 Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="排隊交易資料">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C> 就是去掉選擇器 <C>0xa9059cbb</C> 的函式 calldata。工具也會編碼對 timelock 的呼叫，它以{" "}
          <C>queueTransaction</C> 的選擇器 <C>0x3a66f901</C> 開頭：
        </P>
        <Pre label="queueTransaction Calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin 的 TimelockController</Ext>{" "}
          的運作方式不同：<C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          接受完整的 calldata（包含選擇器）以及以秒為單位的相對 <C>delay</C>，合約會從 schedule 交易所在的區塊開始計算就緒時間，因此不需要安全餘裕。
          <C>execute(target, value, payload, predecessor, salt)</C> 會重複相同的值。
          <strong>Predecessor（bytes32）</strong> 和 <strong>Salt（bytes32）</strong>{" "}
          預設為零。它沒有寬限期：就緒的操作在被執行或取消之前都可以執行。
        </P>
        <P>
          同一筆轉帳若使用類型 <strong>OpenZeppelin TimelockController</strong>，會得到{" "}
          <strong>就緒時間戳記（Unix）</strong> 為 <C>1767398400</C>，以及：
        </P>
        <Pre label="schedule 交易資料">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>schedule Calldata</strong> 以 <C>0x01d5062a</C> 開頭，
          <strong>execute Calldata</strong> 則以 <C>0x134008d3</C> 開頭。
        </P>
      </Section>

      <Section title="驗證訊息">
        <Table
          head={["訊息", "原因"]}
          rows={[
            ["無效的目標位址", "目標不是有效的位址（或校驗碼錯誤）。"],
            [<C key="m">簽章需要 2 個參數，但提供了 1 個</C>, "參數數量與簽章不符。"],
            [<C key="m">第 2 個參數（uint256）無效：1e6</C>, "某個值不符合它的型別；整數請完整寫出。"],
            [<C key="m">數值（ETH）必須是非負十進位數字，最多 18 位小數，例如 0.5</C>, <>例如 <C>1,5</C> 或 <C>1e3</C>。</>],
            ["延遲的天數與小時數必須是非負整數", <>例如 <C>1.5</C> 天；請把多出的 12 填到小時欄位。</>],
            ["延遲時間必須大於 0", "兩個延遲欄位都是空的或為零。"],
          ]}
        />
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>選錯 timelock 類型。</strong>Compound 的 <C>data</C> 不含選擇器，它的{" "}
            <C>eta</C> 是絕對時間；TimelockController 的 <C>data</C> 是完整的 calldata，它的{" "}
            <C>delay</C> 是相對值。兩者混用會讓呼叫失敗或做出其他事情。
          </Item>
          <Item>
            <strong>延遲低於合約的最小值。</strong>請先讀取 <C>delay()</C>（Compound）或{" "}
            <C>getMinDelay()</C>（TimelockController）；較短的延遲會 revert。
          </Item>
          <Item>
            <strong>餘裕太小。</strong>如果 queue 交易要等一個小時才收齊多簽簽章，10 分鐘的餘裕就不夠。ETA 在你按下{" "}
            <strong>產生 Timelock 資料</strong> 的那一刻就固定了。
          </Item>
          <Item>
            <strong>把當地時間誤當成 UTC。</strong>人類可讀的時間使用你瀏覽器的時區；上鏈的是 Unix 時間戳記。
            <ToolLink id="epoch-converter" locale="zh-Hant">
              Epoch 時間戳記轉換器
            </ToolLink>{" "}
            會以 UTC 顯示它。
          </Item>
          <Item>
            <strong>太晚執行（Compound）。</strong>超過 <C>eta</C>{" "}
            加上 14 天寬限期之後，呼叫就無法再執行，必須重新排入佇列。
          </Item>
        </List>
        <P>
          要檢查 calldata，可以用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">
            ABI 編碼／解碼器
          </ToolLink>{" "}
          解碼，或用{" "}
          <ToolLink id="function-selector" locale="zh-Hant">
            函式選擇器
          </ToolLink>{" "}
          工具查詢選擇器。如果 Safe 多簽是 timelock 的 admin 或 proposer，
          <ToolLink id="safe-batch-builder" locale="zh-Hant">
            Safe 批次交易建構器
          </ToolLink>{" "}
          可以把 queue calldata 轉成 Transaction Builder 檔案。更多工具請見{" "}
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
      question: "timelock 的 ETA 是如何計算的？",
      answer:
        "對 Compound 式的 Timelock 而言，ETA 是一個 Unix 時間戳記：目前時間加上 timelock 的延遲，再加上安全餘裕（本工具預設為 10 分鐘）。合約會拒絕 eta 早於 block.timestamp 加上 delay 的 queue 呼叫，而呼叫可以從 eta 開始執行，直到 eta 加上 14 天的寬限期為止。OpenZeppelin 的 TimelockController 則接受相對的延遲，所以沒有 ETA 引數。",
    },
    {
      question: "queueTransaction 的 data 欄位要放甚麼？",
      answer:
        "設定了簽章時，只放 ABI 編碼後的引數：Timelock 會自己在前面加上 bytes4(keccak256(signature))，所以 data 中如果有選擇器就會出現兩次。工具會把它顯示為「data 參數（編碼後的參數）」，並用於 queue 與 execute 的 calldata。",
    },
    {
      question: "為甚麼 queueTransaction 會以「Estimated execution block must satisfy delay」revert？",
      answer:
        "eta 小於目前區塊時間戳記加上 timelock 的延遲，通常是因為 queue 交易比預期更晚被打包上鏈。請用更大的 ETA 安全餘裕重新產生。",
    },
    {
      question: "這個工具可以用於 OpenZeppelin TimelockController 嗎？",
      answer:
        "可以。選擇 OpenZeppelin TimelockController：data 會變成完整的 calldata，延遲以秒為單位傳入，predecessor 與 salt 預設為零，工具會編碼 schedule 與 execute 呼叫。",
    },
  ],
};
