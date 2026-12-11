import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method ID 查詢：從 4-byte 選擇器找出函式簽章",
  features: [
    "在新分頁中於 4byte.directory 查詢 4-byte method ID",
    "接受含或不含 0x 或 0X 前綴、任意大小寫的 ID",
    "搜尋前會檢查 ID 是否剛好為 8 個 hex 字元",
    "一鍵搜尋 ERC-20 transfer、approve 與 transferFrom 範例",
  ],
  body: (
    <>
      <Section title="查詢 4-byte method ID">
        <P>
          把 method ID 貼到 <strong>Method ID（4 位元組）</strong> 欄位，然後按{" "}
          <strong>在 4byte.directory 上搜尋</strong>。瀏覽器會開啟新分頁，顯示該 ID 在{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext>{" "}
          上的搜尋結果，列出大家為它登錄過的函式簽章。本工具本身不會抓取或顯示結果；結果在開啟的那個頁面上。
        </P>
        <P>
          ID 可以含或不含 <C>0x</C> 或 <C>0X</C>{" "}
          前綴，大小寫皆可，前後的空格也會被去除。本工具一律以小寫形式搜尋，所以{" "}
          <C>0xa9059cbb</C>、<C>a9059cbb</C> 和 <C>0XA9059CBB</C> 都會開啟{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>。
          <strong>常見範例</strong> 下方的按鈕會在欄位中填入 ERC-20 的 <C>transfer</C>、
          <C>approve</C> 或 <C>transferFrom</C> ID，並立即執行同樣的搜尋。
          <strong>重設</strong> 會清除欄位以及任何錯誤。
        </P>
        <SubSection title="輸入錯誤">
          <Table
            caption="工具會拒絕的輸入"
            head={["輸入", "訊息"]}
            rows={[
              ["空白欄位", "請輸入 method ID"],
              [<C key="i">0xa9059cb</C>, "無效的 method ID 格式。必須為 4 位元組（8 個十六進位字元）"],
              ["完整的 calldata（超過 8 個 hex 字元）", "無效的 method ID 格式。必須為 4 位元組（8 個十六進位字元）"],
              [<C key="i">0x0xa9059cbb</C>, "同樣的訊息：只會移除一個前綴"],
              [<C key="i">transfer(address,uint256)</C>, "同樣的訊息：這個方向請改用函式選擇器工具"],
            ]}
          />
          <P>
            如果你複製了整筆交易的 input data，請只保留前 10 個字元（<C>0x</C> 加上 8 個 hex 數字）。
          </P>
        </SubSection>
      </Section>

      <Section title="會傳送甚麼、傳送給誰">
        <P>
          你輸入的過程中，沒有任何資料會離開這個頁面。當你按下搜尋或某個範例時，你的瀏覽器會開啟網址中帶有 method ID 的 4byte.directory，因此該網站會收到這個 ID，並像其他任何頁面載入一樣看到你的造訪。頁面上的其他內容都不會被包含在內。
        </P>
      </Section>

      <Section title="Method ID 從何而來">
        <P>
          Method ID，也就是函式選擇器，是合約呼叫 calldata 的前 4 個位元組。依照{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 規格
          </Ext>{" "}
          的定義，它是函式標準簽章經 Keccak-256 雜湊後的開頭部分。雜湊無法逆轉，所以要找出某個 ID 對應的簽章，就得到一個收集了他人已雜湊過的簽章的資料庫中查詢。以下是你最常看到的 ID：
        </P>
        <Table
          caption="常見的 ERC-20 method ID"
          head={["Method ID", "簽章"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          區塊瀏覽器會顯示交易的 input data；如果你手上的是原始的已簽署交易，
          <ToolLink id="transaction-decoder" locale="zh-Hant">
            交易解碼器
          </ToolLink>{" "}
          可以取出它的 data 欄位。
        </P>
      </Section>

      <Section title="解讀結果：碰撞與偽造的項目">
        <P>
          4byte.directory 是由使用者提交的公開資料庫，而 4 個位元組只能表示約 43 億個值。因此一個 ID 可能對應多個簽章：
          <C>burn(uint256)</C> 和 <C>collate_propagate_storage(bytes16)</C> 的雜湊都是{" "}
          <C>0x42966c68</C>。簽章也可能被刻意構造成與某個已知 ID 相符，讓呼叫看起來無害。請把結果視為候選，然後加以確認：
        </P>
        <List ordered>
          <Item>
            用{" "}
            <ToolLink id="function-selector" locale="zh-Hant">
              函式選擇器
            </ToolLink>{" "}
            從候選簽章重新計算 ID。
          </Item>
          <Item>
            用候選簽章的參數型別解碼引數（見下一節）。錯誤的候選通常會解碼失敗，或得到不合理的值，例如開頭帶有零位元組的位址。
          </Item>
          <Item>如果合約已在區塊瀏覽器上驗證，以它的原始碼或 ABI 為準，而不是資料庫。</Item>
        </List>
        <P>
          查無結果並不代表呼叫無效，只代表還沒有人提交那個簽章。也請確認你手上的是哪一種雜湊：revert data 以 4-byte 的錯誤選擇器開頭（試試{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hant">
            Revert 原因解碼器
          </ToolLink>
          ），而 32 位元組的 log topic 則是事件雜湊（請見{" "}
          <ToolLink id="event-topic" locale="zh-Hant">
            事件 Topic 計算器
          </ToolLink>
          ）。
        </P>
      </Section>

      <Section title="知道簽章後解碼引數">
        <P>
          Calldata 是 method ID 後面接著經 ABI 編碼的引數。以這個 <C>transfer</C> 呼叫為例：
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          移除前 4 個位元組，在剩下的部分前面加上 <C>0x</C>，然後在{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">
            ABI 編碼／解碼器
          </ToolLink>{" "}
          中以型別 <C>address,uint256</C> 解碼：
        </P>
        <Pre label="已解碼的值">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          如果你沒有移除 method ID，解碼器讀取的每個 word 都會偏移 4 個位元組，並在沒有任何錯誤的情況下回傳無意義的結果，這裡會得到位址{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> 和一個 77 位數的數字。
        </P>
        <P>
          在程式碼中，只要有 ABI，viem 的 <C>decodeFunctionData</C>{" "}
          就能一步完成比對 ID 與解碼引數：
        </P>
        <Pre label="TypeScript（viem）">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          更多用來解讀交易的工具，請見{" "}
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
      question: "如何找出 4-byte method ID 背後的函式？",
      answer:
        "把 ID（例如 0xa9059cbb）貼到工具中，然後按「在 4byte.directory 上搜尋」。新分頁會開啟資料庫中與該 ID 相符的結果，這裡是 transfer(address,uint256)。若合約有已驗證的原始碼，請再以它確認相符的結果。",
    },
    {
      question: "為甚麼一個 method ID 會有多個簽章？",
      answer:
        "Method ID 只是 Keccak-256 雜湊的 4 個位元組，所以不同的簽章可能會碰撞，而資料庫會接受任何雜湊結果與該 ID 相符的簽章，包括刻意構造來模仿已知函式的簽章。burn(uint256) 和 collate_propagate_storage(bytes16) 都會得到 0x42966c68。",
    },
    {
      question: "這個工具會把我的資料傳送到任何地方嗎？",
      answer:
        "只有在你按下搜尋或某個範例時：瀏覽器會開啟網址中帶有 method ID 的 4byte.directory，因此該網站會收到這個 ID。驗證在頁面上進行，你輸入的過程中不會傳送任何資料。",
    },
    {
      question: "如果 4byte.directory 沒有相符的結果怎麼辦？",
      answer:
        "那只是表示這個簽章還沒有被提交。請到區塊瀏覽器上找合約已驗證的原始碼或 ABI，檢查這 4 個位元組是否其實是來自 revert data 的錯誤選擇器而不是函式，或是猜測一個簽章，再用函式選擇器比對它的選擇器。",
    },
  ],
};
