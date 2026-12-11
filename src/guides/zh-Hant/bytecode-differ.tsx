import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM bytecode 差異比對：比較兩個合約",
  features: [
    "逐位元組比較兩段貼上的 bytecode",
    "透過任何 EVM RPC 以 eth_getCode 擷取兩個地址的已部署程式碼",
    "相似度分數，以及並排顯示相符與不同區段的差異檢視",
    "將每段 bytecode 的 Solidity metadata 與程式碼分開顯示",
  ],
  body: (
    <>
      <Section title="比較兩段 bytecode">
        <P>
          在 <strong>直接輸入位元組碼</strong> 模式下，將一段 bytecode 貼到{" "}
          <strong>位元組碼 1（hex）</strong>，另一段貼到 <strong>位元組碼 2（hex）</strong>
          ，然後按下 <strong>比較位元組碼</strong>。在 <strong>從 RPC 擷取</strong>{" "}
          模式下，則改為輸入 <strong>RPC URL</strong> 和兩個合約地址；工具會以 <C>eth_getCode</C>{" "}
          在最新區塊讀取兩者，把結果填入兩個 bytecode 欄位，再進行比較。
        </P>
        <P>結果分為三個部分：</P>
        <List>
          <Item>
            <strong>相似度分數</strong>：100% 時顯示 <strong>位元組碼完全相同</strong>
            ，否則顯示不同區段的數量；
          </Item>
          <Item>
            兩邊各自的 <strong>中繼資料雜湊</strong>，在工具於結尾找到 Solidity metadata 時顯示；
          </Item>
          <Item>
            <strong>差異檢視</strong>
            ：將程式碼列為交替出現的相符位元組區段（綠色）與不同位元組區段（紅色），後面接著兩個 metadata 區塊（黃色）。
          </Item>
        </List>
        <P>
          直接輸入模式完全在你的瀏覽器中執行，不會傳送任何資料。擷取模式會從你的瀏覽器向你輸入的 RPC URL 發送兩個{" "}
          <C>eth_getCode</C> 請求，因此該供應商會看到這兩個地址。這個欄位沒有預設值；請貼上合約所在鏈的 RPC URL。
        </P>
      </Section>

      <Section title="分數的計算方式">
        <P>
          兩個輸入都會轉成小寫並去掉 <C>0x</C>。如果輸入的結尾是 Solidity metadata
          尾段，工具會把它切掉（後面會詳細說明），只比較它之前的程式碼。接著依照位置逐一走訪兩段程式碼的每個位元組：只有當另一段
          bytecode 在相同偏移量上有相同的位元組時，才算相符。分數是相符的位元組數除以較長那段程式碼的長度。
        </P>
        <Table
          caption="小型範例 bytecode 的分數"
          head={["兩個輸入之間的變化", "結果"]}
          rows={[
            ["程式碼相同，metadata hash 不同", "100%，位元組碼完全相同"],
            ["21 位元組的程式碼中改了一個位元組", "95.24%，偵測到 1 處差異"],
            ["在相同程式碼的結尾附近插入一個位元組", "72.73%，偵測到 1 處差異"],
            [<>兩邊都是 <C>0x</C>（沒有程式碼）</>, "0%，偵測到 0 處差異"],
          ]}
        />
        <P>
          這種比較是依位置進行，而不是對齊。插入或移除一個位元組，就會讓之後的所有內容位移，其餘的程式碼即使相同也會顯示為不同。因此，分數低代表的是「不完全相同」，而不是「大部分被改寫」。差異數量是紅色區段的數量，而不是位元組的數量。
        </P>
      </Section>

      <Section title="Solidity metadata，以及為甚麼相同的原始碼會不同">
        <P>
          Solidity 編譯器會在執行階段程式碼的結尾附加一個以 CBOR 編碼的 map，後面接著以兩個位元組表示的長度。在預設設定下，它包含合約
          metadata 檔案的 IPFS 雜湊與編譯器版本，長度為 <C>0x0033</C>（51 位元組）。{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity metadata 文件
          </Ext>{" "}
          說明了它的結構，而 <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          定義了 CBOR：
        </P>
        <Pre label="預設的 Solidity metadata 尾段">{metadataExample}</Pre>
        <P>
          metadata 檔案包含原始碼雜湊與設定，所以修改註解、檔案路徑或編譯器設定都會改變這個雜湊，而可執行的程式碼保持不變。這就是為甚麼工具會把只在這裡不同的兩個建置結果回報為相同，並分開顯示兩個雜湊。Sourcify
          把這種情況稱為{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>。
        </P>
        <P>相同原始碼的兩次部署會有不同程式碼的其他原因：</P>
        <List>
          <Item>
            <strong>Immutable 變數。</strong>在 constructor 中指派給 <C>immutable</C>{" "}
            變數的值會被寫入執行階段程式碼，所以使用不同 constructor 參數的兩次部署，會在那些偏移量上不同。
          </Item>
          <Item>
            <strong>編譯器版本與設定。</strong>不同的 solc 版本、optimizer 設定或 <C>viaIR</C>{" "}
            都會產生不同的程式碼。
          </Item>
          <Item>
            <strong>連結的函式庫。</strong>函式庫的地址是程式碼的一部分。
          </Item>
        </List>
        <P>
          constructor 參數不屬於 <C>eth_getCode</C>{" "}
          回傳的執行階段程式碼。它們是附加在部署交易中的建立程式碼（creation code）之後。
        </P>
      </Section>

      <Section title="如何找到 metadata">
        <P>
          工具會把每個輸入的最後兩個位元組讀取為其前方 CBOR
          資料塊的長度，然後切掉這麼多位元組再加上兩個長度位元組。只有在該資料塊落在輸入範圍內，而且開頭看起來像
          Solidity 的 metadata 時才會這麼做：也就是從 <C>a1</C> 到 <C>a5</C> 的 CBOR map 標頭，後面接著{" "}
          <C>ipfs</C>、<C>bzzr0</C> 或 <C>solc</C> 這類文字鍵。由於切分位置來自長度，剛好出現在程式碼中的{" "}
          <C>a264</C> 仍然被當作程式碼，而它之後的變化也會計入分數：在這種情況下，工具對 24 位元組的範例程式碼回報{" "}
          <strong>95.83%</strong> 和 <strong>偵測到 1 處差異</strong>。
        </P>
        <List>
          <Item>
            預設的 Solidity 尾段會顯示為以 <C>a2646970667358</C> 開頭的 102 個十六進位字元。
          </Item>
          <Item>
            使用 <C>bytecodeHash: &quot;none&quot;</C> 時，尾段只包含編譯器版本，並以 <C>000a</C>{" "}
            結尾；它也會被辨識出來，顯示為 <C>a164736f6c6343</C> 加上 3 位元組的版本。
          </Item>
          <Item>
            當最後兩個位元組沒有指向這樣的 map 時，就不會切掉任何內容，整個輸入都會被當作程式碼比較。這涵蓋了
            Vyper、沒有 metadata 的編譯合約，以及附加了 constructor 參數的建立程式碼。
          </Item>
          <Item>輸入不會被驗證是否為十六進位。其中的空格或換行會被當成位元組來比較。</Item>
        </List>
        <P>
          若要嚴格判斷，請比較完整的十六進位字串或它們的雜湊。使用 Foundry 時，
          <C>cast code $ADDRESS --rpc-url $RPC_URL</C> 會印出某個地址的已部署程式碼，而{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具在 hex 模式下可以把每段程式碼轉成 32 位元組的雜湊，讓你用肉眼比較。
        </P>
      </Section>

      <Section title="常見用途">
        <List>
          <Item>
            在 proxy 升級前後，用{" "}
            <ToolLink id="proxy-implementation-checker" locale="zh-Hant">
              代理實作檢查器
            </ToolLink>{" "}
            找出兩個實作，再在這裡擷取並比較它們。
          </Item>
          <Item>
            確認同一個合約已部署在兩條鏈上（用各自鏈的 RPC 擷取每個地址，再把結果貼到直接輸入模式）。
          </Item>
          <Item>
            比較本機建置與已部署的程式碼，請使用 artifact 中的 <C>deployedBytecode</C>
            ，而不是建立程式碼。
          </Item>
        </List>
        <P>
          要查看建置結果離 24 KB 部署上限有多近，請使用{" "}
          <ToolLink id="contract-size-calculator" locale="zh-Hant">
            合約大小計算器
          </ToolLink>
          。在 dispatcher 中不同的 4 位元組值通常是函式選擇器；可以用{" "}
          <ToolLink id="function-selector" locale="zh-Hant">
            函式選擇器
          </ToolLink>{" "}
          工具查詢。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "為甚麼相同的 Solidity 原始碼會產生不同的 bytecode？",
      answer:
        "編譯器會附加一個 metadata 雜湊，它會隨著註解、檔案路徑和設定而改變。在 constructor 中設定的 immutable 值、連結的函式庫地址、編譯器版本與 optimizer 設定也都會改變已部署的程式碼。",
    },
    {
      question: "這個 bytecode 比對器會忽略 metadata 嗎？",
      answer:
        "會，只要找得到。工具會從最後 2 個位元組讀取 CBOR 長度，檢查它之前的位元組是否以 Solidity metadata map 開頭，然後把該尾段顯示為 metadata，並將它排除在相似度分數之外。沒有可辨識的尾段時，整個輸入都會被當作程式碼比較。",
    },
    {
      question: "為甚麼一個小改動的相似度分數會這麼低？",
      answer:
        "位元組是依位置比較的。插入或移除單一位元組，就會讓之後的所有內容位移，所以其餘的程式碼即使沒有變更也對不上了。",
    },
    {
      question: "這個工具會把我的 bytecode 傳送到任何地方嗎？",
      answer:
        "直接輸入位元組碼模式完全在你的瀏覽器中執行。從 RPC 擷取模式會從你的瀏覽器向你輸入的 RPC URL 發送這兩個地址的 eth_getCode 請求。",
    },
  ],
};
