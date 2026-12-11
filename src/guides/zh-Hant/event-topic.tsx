import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "事件 Topic 計算器（topic0）",
  features: [
    "從事件簽章或完整的 Solidity 宣告算出完整的 32 位元組 topic0 雜湊",
    "顯示實際被雜湊的規範簽章",
    "輸入時即時更新，也可按「計算」重新計算",
    "適用於任何事件，包含 tuple 與陣列參數",
    "一鍵複製 topic",
  ],
  body: (
    <>
      <Section title="計算事件 topic">
        <P>
          在<strong>事件簽章</strong>欄位中輸入事件簽章，例如 <C>Transfer(address,address,uint256)</C>
          ，或貼上合約中的宣告，例如{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>
          。輸入時，<strong>規範簽章</strong>欄位會顯示被雜湊的字串，
          <strong>事件 Topic（Topic0 - 32 位元組）</strong>欄位則顯示 topic，兩者都附有複製按鈕。
          <strong>計算</strong>會重新計算，<strong>重設</strong>會清除所有內容。
        </P>
        <P>
          無法解析的輸入會顯示錯誤，而不是 topic。只輸入像 <C>Transfer</C> 這樣的名稱會得到
          <em>
            不是有效的事件簽章。請使用 Transfer(address,address,uint256) 或 event Transfer(address indexed from,
            address indexed to, uint256 value) 這樣的格式。
          </em>
          簽章會在你的瀏覽器中以{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem 的 parseAbiItem</Ext> 解析，並以{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> 雜湊，不發出任何網路請求。
        </P>
      </Section>

      <Section title="甚麼是 topic0">
        <P>
          EVM 合約發出的每一筆 log 最多帶有四個 32 位元組的<strong>topic</strong>，以及一個
          <strong>data</strong> 欄位。對一般（非 anonymous）的 Solidity 事件來說，
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">ABI 規格</Ext>
          會把事件簽章的 Keccak-256 雜湊放在 topic0，把 <C>indexed</C> 參數放在 topic 1 到 3，其他參數則以 ABI
          編碼放在 data 中。從 <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> 轉帳 10^18 個基本單位到{" "}
          <C>0x1111111111111111111111111111111111111111</C> 的 ERC-20 轉帳長這樣：
        </P>
        <Pre label="ERC-20 Transfer 的 log">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          節點會為 topic 建立索引，所以 topic0 讓你不必讀取每一筆 log，就能查詢「所有 Transfer
          事件」。函式選擇器只保留前 4 個位元組，topic 則是完整的 32 位元組雜湊。
        </P>
        <SubSection title="Indexed 參數與 anonymous 事件">
          <List>
            <Item>
              非 anonymous 事件最多可以有三個 <C>indexed</C> 參數。<C>anonymous</C>{" "}
              事件完全沒有 topic0，可以索引四個參數，這也代表它無法依簽章篩選。
            </Item>
            <Item>
              被索引的值型別（<C>address</C>、<C>uint256</C>、<C>bool</C>、<C>bytes32</C>...）會在左側補齊到 32
              位元組後存放，如上方的 topics[1]。
            </Item>
            <Item>
              被索引的參考型別（<C>string</C>、<C>bytes</C>、陣列、struct）會以其值的 Keccak-256
              雜湊存放，所以無法從 log 讀回原始值。內容為 <C>hello</C> 的 indexed <C>string</C> 的 topic 是{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>，也就是{" "}
              <ToolLink id="keccak-hash" locale="zh-Hant">
                Keccak-256 工具
              </ToolLink>{" "}
              對這段文字算出的結果。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="常見代幣事件的 topic">
        <Table
          caption="ERC-20、ERC-721 與 ERC-1155 事件的 topic0"
          head={["事件簽章", "標準", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20 與 ERC-721 的 <C>Transfer</C> 簽章相同，因此 topic0 也相同。差別在於索引的內容：ERC-721
          會索引 token id，所以它的 Transfer log 有四個 topic 且 data 為空，而 ERC-20 的有三個 topic，金額放在
          data 中。只靠 topic0 比對到的 log，解碼前請先檢查 topic 的數量。
        </P>
      </Section>

      <Section title="ABI 雜湊的規範簽章">
        <P>
          topic0 是規範簽章的雜湊：事件名稱加上以逗號分隔的參數型別，不含 <C>event</C> 關鍵字、不含{" "}
          <C>indexed</C>、不含參數名稱，也不含空格。直接雜湊宣告原文會得到另一個沒有用的雜湊；文字{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> 的雜湊是{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>
          。因此工具會先解析輸入並重建規範簽章，所以下列輸入都會得到{" "}
          <C>Transfer(address,address,uint256)</C> 與正確的 topic <C>0xddf252ad...523b3ef</C>：
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>，因為 <C>uint</C> 會展開為 <C>uint256</C>
          </Item>
        </List>
        <P>
          行內 tuple 也會展開：<C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          會變成 <C>OrderFilled((address,uint256)[],bytes32)</C>，topic 為{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>。
        </P>
        <P>
          工具看不到你的型別定義，所以以名稱寫出的 struct，例如 <C>event Deposited(Order order)</C>，會得到
          <em>
            未知型別「Order」。請將結構體寫成其成員型別組成的元組，例如 (address,uint256)，並將列舉寫成 uint8。
          </em>
          合約型別也請寫成 <C>address</C>。<C>function</C> 或 <C>error</C>{" "}
          宣告會被拒絕，並提示改用函式選擇器工具。名稱仍然區分大小寫。
        </P>
      </Section>

      <Section title="依 topic 篩選 log">
        <P>
          使用原始 JSON-RPC 時，依位置把 topic 傳給{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>
          。<C>null</C> 可以比對任何值，地址 topic 則是補齊到 32 位元組的地址。這個篩選條件會回傳寄件者為{" "}
          <C>0xd8dA...6045</C> 的 Transfer log：
        </P>
        <Pre label="eth_getLogs 參數">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>viem 會幫你計算 topic，它的 <C>toEventSelector</C> 也接受完整的宣告，並在雜湊前先將其正規化：</P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          在 Solidity 中，非 anonymous 事件以 <C>Transfer.selector</C> 提供它的 topic，型別為 <C>bytes32</C>
          。在 ethers v6 中，<C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          會回傳相同的雜湊，但它會照原樣雜湊文字，所以需要規範形式；請從<strong>規範簽章</strong>欄位複製。
        </P>
        <P>
          若要解碼 log 的 data 中未被索引的值，請把它連同型別一起貼到{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">
            ABI 解碼器
          </ToolLink>
          。若需要函式與自訂錯誤的 4 位元組選擇器，請使用{" "}
          <ToolLink id="function-selector" locale="zh-Hant">
            函式選擇器計算器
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
      question: "以太坊 log 中的 topic0 是甚麼？",
      answer:
        "對非 anonymous 的 Solidity 事件來說，topic0 是事件規範簽章的 Keccak-256 雜湊，例如 Transfer(address,address,uint256)。它用來辨識一筆 log 屬於哪個事件，所以你可以依它篩選 log。Indexed 參數接著放在 topic 1 到 3。",
    },
    {
      question: "ERC-20 Transfer 事件的 topic 是甚麼？",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef，也就是 Transfer(address,address,uint256) 的 keccak256 雜湊。ERC-721 的 Transfer 簽章與 topic0 都相同，但它會索引 token id，所以它的 log 有四個 topic 而不是三個。",
    },
    {
      question: "為甚麼我的事件 topic 和 log 對不上？",
      answer:
        "檢查工具顯示的規範簽章。如果它和合約中的事件不同，就是某個型別寫錯了：struct 必須寫成由其成員型別組成的 tuple，合約型別則寫成 address。如果你的程式碼自己計算 topic，它必須雜湊完全相同的規範字串；event 關鍵字、indexed、參數名稱與空格都會改變雜湊。",
    },
    {
      question: "為甚麼我無法從 log 讀出 indexed string？",
      answer:
        "被索引的參考型別，例如 string、bytes、陣列與 struct，會以其值的 Keccak-256 雜湊存放，因為一個 topic 只有 32 個位元組。你可以透過雜湊已知的值來檢查 log 是否相符，但無法從 topic 還原出值。",
    },
    {
      question: "Anonymous 事件有 topic0 嗎？",
      answer:
        "沒有。Anonymous 事件不儲存其簽章雜湊，所以它所有的 topic 都是 indexed 參數，可以索引四個而不是三個。它無法依事件簽章篩選。",
    },
  ],
};
