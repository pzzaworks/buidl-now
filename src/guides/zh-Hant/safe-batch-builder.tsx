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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe 批次交易建構器",
  features: [
    "任意數量的交易，每筆包含 to 位址、以 wei 計的 value 與 hex calldata",
    "以網路選單選擇 chainId，或輸入任何自訂鏈 ID",
    "Safe Transaction Builder 格式的批次檔案，附上與該應用程式寫入的相同 meta.checksum",
    "下載為 .json 檔案並拖放到 Transaction Builder，或複製 JSON",
    "產生前檢查每個位址、value 與 calldata",
  ],
  body: (
    <>
      <Section title="建立 Safe 交易批次">
        <P>
          選擇你的 Safe 所在的 <strong>網路</strong>（或選擇 <strong>其他（輸入鏈 ID）</strong>{" "}
          來輸入 <strong>鏈 ID</strong>）。每張卡片代表一筆交易：填寫 <strong>接收方位址</strong>、
          <strong>數值（以 Wei 計）</strong> 與 <strong>資料（Hex）</strong>，再按{" "}
          <strong>+ 新增交易</strong> 新增下一筆（卡片超過一張時，<strong>移除</strong>{" "}
          可以刪除卡片）。按下 <strong>產生批次</strong> 即可取得 <strong>批次 JSON 輸出</strong>。
        </P>
        <P>
          輸出是給 Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          應用程式使用的批次檔案。Transaction Builder 匯入的是檔案，而不是貼上的文字：按{" "}
          <strong>下載 JSON 檔案</strong> 把它存成 <C>safe-batch-1.json</C>
          （數字是鏈 ID），在你的 Safe 中打開 Transaction Builder，然後把檔案拖放到上面，或點擊它的拖放區域來選擇檔案。接著 Safe 會把所有交易提案為一筆多簽交易，擁有者只需簽署一次。只要批次中有任何一個呼叫 revert，整個批次就會 revert。
        </P>
        <P>
          本工具在你的瀏覽器中執行，不會發出任何網路請求。它不會連接你的 Safe 或錢包，也不會檢查 calldata 是否真的做了你想做的事。
        </P>
      </Section>

      <Section title="計算範例：在一個批次中送出 ETH 與 USDC">
        <P>
          網路為 Ethereum（鏈 ID 1）。交易 1 送出 0.01 ETH（<C>10000000000000000</C>{" "}
          wei），data 為空。交易 2 以 value <C>0</C> 呼叫主網 USDC，calldata 為{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>
          ，也就是 1 USDC，因為 USDC 有 6 位小數。兩個收款方都是公開的 Hardhat/Anvil 測試帳戶。
        </P>
        <Pre label="批次 JSON 輸出">{exampleJson}</Pre>
        <P>
          calldata 是 selector <C>0xa9059cbb</C>，後面接著收款方與金額，各自補齊到 32 個位元組。
          <C>createdAt</C> 是你按下 <strong>產生批次</strong>{" "}
          的時間點（以毫秒計），所以每次產生時 checksum 都會改變。
        </P>
      </Section>

      <Section title="批次檔案格式">
        <Table
          head={["欄位", "工具寫入的內容", "說明"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "批次檔案格式版本"],
            [<C key="f">chainId</C>, "所選的網路，以字串表示", "十進位鏈 ID"],
            [<C key="f">createdAt</C>, "目前時間（毫秒）", "僅供參考"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "此格式所依循的 Transaction Builder 版本"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "工具不知道你的 Safe 或擁有者"],
            [<C key="f">meta.checksum</C>, "批次的 keccak256", "見下文"],
            [<C key="f">transactions[].to</C>, "你輸入的位址，原樣保留", "校驗格式或全小寫"],
            [<C key="f">transactions[].value</C>, "你輸入的 value，以字串表示", "wei，整數"],
            [<C key="f">transactions[].data</C>, "你的 calldata", <>單純轉帳為 <C>0x</C></>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "工具不接受 ABI"],
          ]}
        />
        <P>
          沒有 <C>operation</C> 欄位：這個格式本來就沒有，Transaction Builder 會把每個項目都提案為一般呼叫。
        </P>
        <SubSection title="Checksum">
          <P>
            匯入時，Transaction Builder 會重新計算 <C>meta.checksum</C>
            ，當它缺少或不相符時，會警告批次中含有被變更的屬性。本工具的計算方式與該應用程式的{" "}
            <C>checksum.ts</C> 完全相同：把不含 <C>meta.checksum</C>、且 <C>meta.name</C> 設為{" "}
            <C>null</C> 的批次，以排序後的鍵序列化，checksum 就是該字串的 keccak256 雜湊。測試套件會以該應用程式自身測試中的 checksum 測試資料來檢查這個實作。由於{" "}
            <C>meta.name</C> 不列入計算，你可以在檔案中重新命名批次而不會觸發警告；變更任何其他值都會觸發警告。
          </P>
        </SubSection>
        <SubSection title="選擇正確的網路">
          <P>
            Transaction Builder 會比較 <C>chainId</C>{" "}
            與目前開啟的 Safe 所在的網路，兩者不同時會警告批次來自其他鏈。清單涵蓋了像 <C>10</C>（OP Mainnet）、
            <C>137</C>（Polygon）、<C>8453</C>（Base）、<C>42161</C>（Arbitrum One）與{" "}
            <C>11155111</C>（Sepolia）這樣的網路；其他任何鏈 ID 都可以用正整數的形式輸入。
          </P>
        </SubSection>
      </Section>

      <Section title="驗證與常見錯誤">
        <Table
          head={["訊息", "原因"]}
          rows={[
            ["所有交易都必須有 'to' 位址", "某張卡片的接收方位址是空的。"],
            [<C key="m">無效的位址：0x1234</C>, "不是 0x 加上 40 個 hex 字元，或是大小寫混合但校驗碼錯誤的位址。"],
            [<C key="m">無效的數值：0.5</C>, "value 不是以 wei 計的整數（1e18、-1 或 1,000 也一樣）。"],
            [<C key="m">資料必須是 0x 後接偶數個十六進位數字：0xzz</C>, "calldata 不是 hex、缺少 0x，或長度為奇數。"],
            [<C key="m">鏈 ID 無效：0。請輸入正整數，例如 11155111</C>, "自訂鏈 ID 是空的、為零，或不是整數。"],
          ]}
        />
        <List>
          <Item>
            <strong>以 ETH 而不是 wei 填寫 value。</strong>value 的單位是 wei。
            <ToolLink id="eth-unit-converter" locale="zh-Hant">
              ETH 單位轉換器
            </ToolLink>{" "}
            會把 0.01 ETH 轉成 <C>10000000000000000</C>。
          </Item>
          <Item>
            <strong>代幣金額沒有考慮小數位數。</strong>代幣金額要放在 calldata 裡，並以代幣的最小單位表示：1 USDC 是{" "}
            <C>1000000</C>，1 DAI 是 <C>1000000000000000000</C>。
            <ToolLink id="token-decimals-converter" locale="zh-Hant">
              代幣小數位轉換器
            </ToolLink>{" "}
            可以幫你換算。
          </Item>
          <Item>
            <strong>calldata 是有效的 hex 但內容錯誤。</strong>工具檢查的是格式，而不是含義。請用{" "}
            <ToolLink id="function-selector" locale="zh-Hant">
              函式選擇器
            </ToolLink>{" "}
            加上{" "}
            <ToolLink id="abi-encoder" locale="zh-Hant">
              以 ABI 編碼
            </ToolLink>{" "}
            的參數來建立 calldata，再用{" "}
            <ToolLink id="method-id-finder" locale="zh-Hant">
              Method ID 查找器
            </ToolLink>{" "}
            檢查。
          </Item>
          <Item>
            <strong>把 ETH 送到代幣合約。</strong>代幣轉帳的 value 是 <C>0</C>
            ；ETH value 只應放在需要收到 ETH 的交易上。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中建立相同的批次">
        <P>viem 可以建立工具在 data 欄位中所預期的 calldata：</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          在 Safe App 中，Safe Apps SDK 的 <C>sdk.txs.send({"{ txs }"})</C>{" "}
          會把這樣的陣列提案為一個批次；這也正是 Transaction Builder 在匯入後所呼叫的方法。若是帶有延遲的治理流程，請參考{" "}
          <ToolLink id="timelock-transaction-builder" locale="zh-Hant">
            Timelock 交易建構器
          </ToolLink>
          。更多工具請見{" "}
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
      question: "如何把批次匯入 Safe Transaction Builder？",
      answer:
        "選擇你的 Safe 所在的網路，產生批次後按「下載 JSON 檔案」。在你的 Safe 中打開 Transaction Builder 應用程式，把檔案拖放到上面，或點擊拖放區域來選擇檔案。檢查列出的交易，然後建立批次並讓擁有者簽署。",
    },
    {
      question: "為甚麼 Transaction Builder 會警告屬性被變更或來自其他鏈？",
      answer:
        "屬性被變更的警告代表 meta.checksum 與檔案不相符，這會發生在檔案產生後又被編輯的情況（重新命名 meta.name 是例外）。當 chainId 與 Safe 所在的網路不同時，會出現鏈的警告；請以正確的網路重新產生。",
    },
    {
      question: "value 的單位是 ETH 還是 wei？",
      answer:
        "wei，以十進位字串寫成的整數。0.01 ETH 是 10000000000000000。代幣金額不在這裡設定：它們是 calldata 的一部分，以代幣的最小單位表示。",
    },
    {
      question: "可以用 Transaction Builder 進行 DelegateCall 嗎？",
      answer:
        "不行。它的批次檔案格式沒有 operation 欄位，每個項目都會被提案為一般呼叫，所以本工具沒有 DelegateCall 選項。delegatecall 會以 Safe 自己的 storage 執行程式碼，並可能變更它的擁有者；只有在搭配經過審計的合約與專為此設計的流程時才使用。",
    },
    {
      question: "如果 Safe 批次中有一筆交易失敗會怎樣？",
      answer:
        "批次是透過 Safe 的 MultiSend 執行的，只要其中任何一筆失敗，所有交易都會 revert。批次中的任何內容都不會生效，但執行者仍需支付 gas。",
    },
  ],
};
