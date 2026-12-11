import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Delegatecall 儲存槽衝突分析器",
  features: [
    "依照 Solidity 的打包規則，為狀態變數分配槽與偏移",
    "計算 mapping、陣列、struct、enum、string 與合約型別的大小",
    "略過不佔用槽的 constant、immutable 與 transient 變數",
    "標示 proxy 與 implementation 中共用同一段儲存空間的不同變數",
    "標示同一位置上變數之間的型別不符",
    "偵測 __gap 陣列並回報它保留了多少個槽",
    "提供安全、警告或危險的判定結果與建議",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="檢查 proxy 與其 implementation 是否有槽衝突">
        <P>
          把 proxy 的狀態變數貼到<strong>代理合約原始碼（或 ABI）</strong>，把 implementation
          的狀態變數貼到<strong>實作合約原始碼（或 ABI）</strong>，然後按下
          <strong>分析儲存佈局</strong>。結果會顯示<strong>安全性分數</strong>、找到的衝突、列出每個已辨識變數之槽、偏移與大小的
          <strong>儲存佈局比較</strong>，以及一份建議清單。
        </P>
        <P>這項分析是在你的瀏覽器中執行的文字解析器。原始碼不會被編譯、不會傳送到任何地方，也不會被儲存。</P>
      </Section>

      <Section title="為甚麼 delegatecall 會共用儲存空間">
        <P>
          <C>delegatecall</C> 會以呼叫者的儲存空間執行另一個合約的程式碼，並沿用呼叫者的 <C>msg.sender</C> 與{" "}
          <C>msg.value</C>。Proxy 用它在 proxy 自己的狀態上執行 implementation
          的程式碼。儲存空間是以槽編號定址，而不是以變數名稱：不論 proxy 自己在槽 0 放了甚麼，implementation
          的第一個變數都位於 proxy 的槽 0。每個變數分配到哪個槽，由{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 儲存配置規則
          </Ext>{" "}
          決定。
        </P>
        <P>
          早期的 proxy 把 implementation 地址宣告成一般變數，所以它位於槽 0，並被 implementation
          覆寫。這正是工具要檢查的情況：
        </P>
        <Pre label="輸入">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="結果">{`
安全性分數：危險
儲存衝突（3）
槽 0  高  槽 0 發生儲存衝突：_implementation（代理）與 _value（實作）衝突
槽 1  高  槽 1 發生儲存衝突：_owner（代理）與 _admin（實作）衝突
槽 0  中  槽 0 型別不符：_implementation（address）與 _value（uint256）
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          解決了這個問題，做法是把 proxy 自己的資料移到遠離 0 的偽隨機槽。標準的 EIP-1967 proxy
          不宣告任何一般狀態變數，所以 proxy 欄位可以是空的 <C>contract Proxy {"{}"}</C>。這時，含有{" "}
          <C>uint256 public total;</C> 與 <C>uint256[50] private __gap;</C> 的 implementation 會得到
          <strong>安全</strong>，並顯示「偵測到儲存間隙：保留了 50 個槽供未來變數使用」。
        </P>
      </Section>

      <Section title="判定結果的依據">
        <Table
          caption="各安全性分數背後的條件"
          head={["安全性分數", "條件"]}
          rows={[
            ["危險", "Proxy 變數與另一個不同的 implementation 變數共用儲存空間中的位元組（高）"],
            ["警告", "只有同一位置上變數之間的型別不符（中）"],
            ["安全", "沒有衝突"],
          ]}
        />
        <P>
          兩邊宣告的同一個變數，若名稱與型別相同，且位於相同的槽與偏移，就是共用的儲存空間而不是衝突，所以兩個完全相同的佈局會得到
          <strong>安全</strong>。缺少 <C>__gap</C> 不會改變判定結果，只會多出一條建議你加上它的建議。
        </P>
      </Section>

      <Section title="槽的分配方式">
        <P>
          工具會依序讀取你貼上之合約的狀態變數，並遵循{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 儲存配置規則
          </Ext>
          。不論有沒有可見性關鍵字，宣告都會被計入；函式內的區域變數、註解與字串內容則不會。
        </P>
        <List>
          <Item>
            值型別依宣告順序打包：<C>bool</C> 與 enum 佔 1 個位元組，<C>address</C> 以及合約或介面型別佔 20
            個，<C>uintN</C> 佔 N/8 個，<C>bytesN</C> 佔 N 個，使用者自訂值型別則與其底層型別大小相同。放不進目前槽剩餘空間的變數會從下一個槽開始，所以{" "}
            <C>uint128 a; uint128 b;</C> 共用槽 0，偏移分別是 0 與 16。
          </Item>
          <Item>
            Mapping、動態陣列、<C>string</C> 與 <C>bytes</C> 各佔一個完整的槽。
          </Item>
          <Item>
            Struct 與固定長度陣列從新的槽開始並佔用完整的槽，緊接在它們之後的變數也從新的槽開始。因此，位於槽 2 的{" "}
            <C>bool public paused;</C> 之後的 <C>uint256[49] private __gap</C> 會從槽 3
            開始，並回報「偵測到儲存間隙：保留了 49 個槽供未來變數使用」。
          </Item>
          <Item>
            <C>constant</C>、<C>immutable</C> 與 <C>transient</C> 變數不佔用儲存槽，因此不會列出。
          </Item>
        </List>
        <P>
          對於它能辨識的宣告，槽的結果與 solc 回報的佈局一致。請把 struct、enum 與{" "}
          <C>type ... is ...</C>{" "}
          定義和變數一起貼上，這樣才能知道它們的大小；貼上內容中沒有定義的型別名稱會被當作合約或介面型別（20
          個位元組）。由於不會追蹤 import，請依繼承順序先貼上基礎合約。
        </P>
        <P>
          無法算出大小的宣告，例如來自函式庫的 struct（像 <C>Checkpoints.Trace224 private _history;</C>
          ）、函式型別變數，或長度不是數字也不是貼上內容中常數的陣列，會在佈局下方列為「未能配置：_history。此處無法確定它們的大小，因此其後的槽位可能不正確。」ABI
          不含任何儲存資訊，所以貼上 ABI 時，那一邊會顯示「無儲存變數」。
        </P>
        <P>
          若需要權威的佈局，請問編譯器：Foundry 的 <C>forge inspect MyContract storageLayout</C>
          ，或 solc 的 <C>storageLayout</C> 輸出選項，都會列出每個變數的槽、偏移與型別。
        </P>
      </Section>

      <Section title="Implementation 版本之間的升級">
        <P>
          你也可以把某個 implementation 版本貼到 proxy 欄位，把下一個版本貼到 implementation
          欄位。留在原位的變數是共用的，所以完全相同的佈局會得到<strong>安全</strong>
          。插入在既有變數之前的變數會讓它們位移：在 <C>address public owner;</C> 與{" "}
          <C>uint256 public total;</C> 上方加入 <C>uint256 public fee;</C> 時，工具會回報
          <strong>危險</strong>，並顯示「槽 0 發生儲存衝突：owner（代理）與
          fee（實作）衝突」。在同一位置改名的變數也會被回報為衝突，所以請手動檢查這類情況。
        </P>
        <P>升級時的規則如下：</P>
        <List>
          <Item>維持每個既有變數的順序與型別不變；</Item>
          <Item>新變數只能加在既有變數之後，或從 gap 中取用；</Item>
          <Item>加入變數時，依它使用的槽數縮小 <C>__gap</C>，讓後面的變數維持原本的槽。</Item>
        </List>
        <P>
          OpenZeppelin 的{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            可升級合約撰寫指南
          </Ext>{" "}
          說明了這些規則，它的 upgrades 外掛也會比對不同版本之間編譯後的佈局。較新的合約常以{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>{" "}
          命名空間儲存完全避開依序排列的佈局。若要計算特定變數或 mapping 項目的位置，請使用{" "}
          <ToolLink id="contract-storage-slot" locale="zh-Hant">
            儲存槽計算器
          </ToolLink>
          。若要查看已部署的 proxy 指向哪個 implementation，請使用{" "}
          <ToolLink id="proxy-implementation-checker" locale="zh-Hant">
            proxy implementation 檢查器
          </ToolLink>
          ，並在升級後{" "}
          <ToolLink id="bytecode-differ" locale="zh-Hant">
            比較新舊 implementation 的 bytecode
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Proxy 合約中的儲存槽衝突是甚麼？",
      answer:
        "Proxy 以 delegatecall 執行 implementation 的程式碼，所以兩者都使用 proxy 的儲存空間。如果 proxy 把自己的變數放在 implementation 也使用的槽中，其中一方的寫入就會覆蓋另一方。EIP-1967 把 proxy 的資料放在偽隨機槽中來避免這種情況。",
    },
    {
      question: "Delegatecall 分析器會檢查甚麼？",
      answer:
        "它會讀取兩份貼上之原始碼的狀態變數，依照 Solidity 的配置規則分配槽與偏移，並回報共用儲存空間的不同變數、同一位置上的型別不符，以及 implementation 是否有 __gap 陣列。",
    },
    {
      question: "可以用它比較 implementation 的兩個版本嗎？",
      answer:
        "可以，適合做初步檢查。把舊版本貼到 proxy 欄位，新版本貼到 implementation 欄位：名稱、型別與位置都不變的變數是共用的，不會被標示，而插入或重新排序的變數則會顯示為衝突。改名的變數也會被標示，而且被繼承的合約必須一併貼上，所以請再用 forge inspect 或 OpenZeppelin upgrades 外掛確認。",
    },
    {
      question: "為甚麼有些變數沒有出現在結果中？",
      answer:
        "constant、immutable 與 transient 變數不使用儲存槽，所以是刻意略過的。大小未知的宣告，例如來自函式庫的 struct，會被列為未能配置。工具不會追蹤被繼承的合約，所以請先貼上基礎合約。",
    },
    {
      question: "甚麼是 storage gap？",
      answer:
        "位於基礎合約末端的固定長度陣列，例如 uint256[50] private __gap。它會保留一些槽，讓後續版本可以新增變數，而不會讓繼承它的合約之儲存空間位移；新增了多少個槽，就把 gap 縮小多少個槽。",
    },
  ],
};
