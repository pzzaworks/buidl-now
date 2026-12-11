import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity 函式選擇器計算器",
  features: [
    "從簽章或完整的 Solidity 宣告計算 4 位元組函式選擇器",
    "顯示實際被雜湊的規範簽章",
    "隨輸入即時更新，並提供「轉換」按鈕重新計算",
    "針對無法剖析的輸入與結構體名稱提供清楚的錯誤訊息",
    "適用於自訂錯誤簽章，因為它們使用相同的公式",
    "支援元組（結構體）與陣列參數型別",
    "一鍵複製選擇器",
  ],
  body: (
    <>
      <Section title="計算函式選擇器">
        <P>
          在<strong>函式</strong>欄位中輸入像 <C>transfer(address,uint256)</C> 這樣的函式簽章，或貼上像{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>{" "}
          這樣的完整宣告。輸入的同時，<strong>規範簽章</strong>欄位會顯示實際被雜湊的字串，這裡是{" "}
          <C>transfer(address,uint256)</C>，而<strong>函式選擇器（4 位元組編碼）</strong>欄位則顯示選擇器{" "}
          <C>0xa9059cbb</C>。兩者都有複製按鈕。<strong>轉換</strong>會重新計算目前的輸入，
          <strong>重設</strong>則會清除所有內容。
        </P>
        <P>
          無法剖析的輸入會顯示錯誤，而不是選擇器。只輸入像{" "}
          <C>transfer</C> 這樣的名稱會得到{" "}
          <em>
            不是有效的函式簽章。請使用 transfer(address,uint256) 或 function transfer(address to,
            uint256 amount) 這樣的格式。
          </em>{" "}
          簽章會在你的瀏覽器中以{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem 的 parseAbiItem</Ext> 剖析，並以{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> 雜湊；不會有任何資料透過網路傳送。
        </P>
      </Section>

      <Section title="選擇器的計算方式">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 規格
          </Ext>{" "}
          把選擇器定義為函式規範簽章的 Keccak-256 雜湊的前 4 個位元組。規範簽章由函式名稱與括號內的參數型別清單組成，型別之間以逗號分隔，且不含空格。回傳型別不屬於簽章的一部分。
        </P>
        <Pre label="選擇器">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>以下是本工具計算出的常見 ERC-20 與 ERC-721 函式選擇器：</P>
        <Table
          caption="常見的函式選擇器"
          head={["簽章", "選擇器"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          同樣的公式也能算出自訂錯誤的選擇器：<C>InsufficientBalance(uint256,uint256)</C>{" "}
          是 <C>0xcf479181</C>，而{" "}
          <C>require(cond, &quot;message&quot;)</C> 所使用的內建 <C>Error(string)</C> 則是 <C>0x08c379a0</C>。事件則不同：它們的 topic 是完整的 32 位元組雜湊，可以用
          <ToolLink id="event-topic" locale="zh-Hant">事件 Topic 計算器</ToolLink>取得。
        </P>
      </Section>

      <Section title="宣告會被轉換成規範簽章">
        <P>
          把宣告當成原始文字直接雜湊，會得到一個看似有效但其實錯誤的選擇器：欄位本身的預留位置文字{" "}
          <C>function ownerOf(uint256 tokenId)</C> 雜湊後是{" "}
          <C>0xa761a7bb</C>，而不是 ERC-721 的 <C>0x6352211e</C>。因此本工具會先剖析你輸入的內容，重新建立規範簽章後再進行雜湊。下面每一個輸入都會得到正確的選擇器：
        </P>
        <Table
          caption="輸入、規範簽章與本工具傳回的選擇器"
          head={["輸入", "規範簽章", "選擇器"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="剖析器會做與不會做的事">
          <List>
            <Item>
              它會移除 <C>function</C> 或 <C>error</C> 關鍵字、參數名稱、
              <C>memory</C>/<C>calldata</C>、<C>payable</C>、可見性、可變性、
              <C>returns (...)</C>、空格以及結尾的分號。沒有關鍵字時，輸入會被當作函式讀取。
            </Item>
            <Item>
              它會把 <C>uint</C> 展開為 <C>uint256</C>，<C>int</C> 展開為 <C>int256</C>。
            </Item>
            <Item>
              行內元組可以正常運作：<C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              會變成 <C>batch((address,address,uint256,bytes)[])</C>，選擇器為 <C>0xc16ae7a4</C>。
            </Item>
            <Item>
              它看不到你的型別定義。以名稱寫出的結構體，例如{" "}
              <C>function deposit(Order order)</C>，會得到{" "}
              <em>
                未知型別「Order」。請將結構體寫成其成員型別組成的元組，例如 (address,uint256)，並將列舉寫成 uint8。
              </em>{" "}
              同樣地，合約與介面型別請寫成 <C>address</C>，使用者定義的值型別請寫成其底層型別。
            </Item>
            <Item>
              事件會被拒絕，因為它們的 topic 是完整的 32 位元組雜湊；建構函式、
              <C>fallback</C> 與 <C>receive</C> 也會被拒絕，因為它們沒有選擇器。
            </Item>
            <Item>
              名稱仍然區分大小寫：<C>Transfer(address,uint256)</C> 是 <C>0x69ca02dd</C>，
              而不是 <C>0xa9059cbb</C>。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="calldata 中的選擇器">
        <P>
          合約呼叫的 calldata 由選擇器加上 ABI 編碼的引數組成。以{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C> 為例，用
          <ToolLink id="abi-encoder" locale="zh-Hant">ABI 編碼／解碼器</ToolLink>（型別為{" "}
          <C>address,uint256</C>）編碼的引數會接在 <C>0xa9059cbb</C> 後面：
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          反過來，要從未知 calldata 的前 4 個位元組找出簽章，就需要一個已知簽章的資料庫，因為雜湊無法反推。
          <ToolLink id="method-id-finder" locale="zh-Hant">智慧合約方法 ID 查找器</ToolLink>會在
          4byte.directory 上開啟這項搜尋。
        </P>
        <SubSection title="碰撞">
          <P>
            4 個位元組大約只有 43 億種可能的值，所以不同的簽章可能共用同一個選擇器。<C>burn(uint256)</C> 與 <C>collate_propagate_storage(bytes16)</C> 都會得到{" "}
            <C>0x42966c68</C>。編譯器不允許同一個合約中有兩個選擇器相同的函式，但代理合約與其實作合約是分開編譯的：如果代理合約的某個函式與實作合約的某個函式共用選擇器，原本要給實作合約的呼叫就會落到代理合約上。撰寫或稽核代理合約時，請比對兩邊的選擇器。
          </P>
        </SubSection>
      </Section>

      <Section title="在程式碼中計算選擇器">
        <P>
          viem 的 <C>toFunctionSelector</C> 也會先剖析輸入，所以和本工具一樣，它接受完整的函式宣告並將其正規化：
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          在 ethers v6 中，<C>id(signature).slice(0, 10)</C> 會照原樣雜湊文字，所以需要規範形式；請從<strong>規範簽章</strong>欄位複製。在 Solidity 中，可以使用函式的 <C>.selector</C> 成員，或雜湊簽章字串：
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          若要雜湊其他字串或原始位元組，請使用
          <ToolLink id="keccak-hash" locale="zh-Hant">Keccak-256 雜湊</ToolLink>工具。若要辨識 revert 資料開頭的選擇器，請使用
          <ToolLink id="revert-reason-decoder" locale="zh-Hant">Revert 原因解碼器</ToolLink>。更多合約工具請見
          <PageLink href="/?category=web3" locale="zh-Hant">Web3 開發者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity 函式選擇器是如何計算的？",
      answer:
        "取得規範簽章，也就是函式名稱加上參數型別，不含空格與參數名稱，例如 transfer(address,uint256)。用 Keccak-256 雜湊它，並保留前 4 個位元組。transfer(address,uint256) 的結果是 0xa9059cbb。",
    },
    {
      question: "為甚麼我的選擇器和交易中的不一樣？",
      answer:
        "被雜湊的簽章幾乎都不是規範形式。當文字被原樣雜湊時，參數名稱、function 關鍵字、空格，或用 uint 而非 uint256，都會改變雜湊值。本工具會剖析宣告並顯示它所雜湊的規範簽章，請拿它和你的程式碼所雜湊的內容比對。結構體必須寫成其成員型別組成的元組，因為本工具看不到它的定義。",
    },
    {
      question: "回傳型別是函式選擇器的一部分嗎？",
      answer:
        "不是。選擇器只涵蓋函式名稱與參數型別。可見性、狀態可變性與 returns 子句都不包含在內，所以改變函式的回傳內容並不會改變它的選擇器。",
    },
    {
      question: "兩個函式可能有相同的選擇器嗎？",
      answer:
        "可能，4 個位元組會發生碰撞：burn(uint256) 與 collate_propagate_storage(bytes16) 的選擇器都是 0x42966c68。Solidity 會拒絕同一個合約內的衝突，但代理合約與其實作合約之間可能發生衝突，這就是代理模式要檢查這一點的原因。",
    },
    {
      question: "自訂錯誤使用相同的選擇器公式嗎？",
      answer:
        "是的。自訂錯誤的選擇器是其規範簽章經 keccak256 雜湊後的前 4 個位元組，所以 InsufficientBalance(uint256,uint256) 是 0xcf479181。revert 資料以這個選擇器開頭，就像 calldata 以函式的選擇器開頭一樣。",
    },
  ],
};
