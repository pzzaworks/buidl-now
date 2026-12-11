import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "智慧合約大小計算器（EIP-170 24 KB 上限）",
  features: [
    "計算十六進位 bytecode 的位元組大小，可帶或不帶 0x 前綴",
    "顯示佔 EIP-170 24,576 位元組上限的比例與剩餘位元組",
    "三種狀態等級，接近上限時提供最佳化提示",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="測量合約的 bytecode 大小">
        <P>
          把十六進位內容貼到 <strong>合約位元組碼（Hex）</strong>，然後按下{" "}
          <strong>計算大小</strong>。工具會去掉開頭的 <C>0x</C>
          ，檢查其餘部分是否為偶數位數的十六進位，並把每兩個十六進位數字算作一個位元組。你會得到以位元組和 KB
          表示的大小、相對於 24,576 位元組上限的進度條、<strong>目前大小</strong>，以及{" "}
          <strong>剩餘</strong> 位元組數。
        </P>
        <P>舉一個可以驗證的小例子，ERC-1167 minimal proxy 的執行階段程式碼是 45 位元組：</P>
        <Pre label="輸入與結果">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

合約大小在安全範圍內
45 位元組（0.04 KB）   大小上限進度 0.2%   剩餘 24531 位元組
`}</Pre>
        <P>
          所有計算都在你的瀏覽器中完成。你的 bytecode 不會傳送到任何地方，也不會被儲存。本工具只測量編譯後的
          bytecode；它不會從 Solidity 原始碼估算大小，因為實際大小取決於編譯器版本、optimizer，以及每一個繼承的合約和函式庫。
        </P>
      </Section>

      <Section title="EIP-170 上限與計入的內容">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext> 自 Spurious Dragon 分叉起在
          Ethereum 上生效，當建立合約時回傳的程式碼超過 <C>0x6000</C> 位元組（也就是
          24,576）時，建立就會失敗。這段回傳的程式碼就是執行階段程式碼，也就是最終存放在合約地址上的位元組。剛好 24,576
          位元組的合約仍然可以部署；多一個位元組就不行。
        </P>
        <P>
          執行 constructor 的建立程式碼（initcode）自 Shanghai 起有自己更大的上限：
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> 將它限制在程式碼上限的兩倍，也就是
          49,152 位元組。本工具只會和 24,576 比較，所以請貼上執行階段程式碼，才能得到有意義的答案：
        </P>
        <Table
          caption="在哪裡找到執行階段 bytecode"
          head={["來源", "欄位或指令"]}
          rows={[
            ["Hardhat artifact", <C key="h">deployedBytecode</C>],
            ["Foundry artifact（out/<File>.sol/<Contract>.json）", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["已部署的合約", <><C>eth_getCode</C>，或使用 Foundry 的 <C>cast code</C></>],
          ]}
        />
        <P>
          artifact 中的 <C>bytecode</C> 欄位是建立程式碼。它比執行階段程式碼更長，因為它還包含 constructor
          和一份執行階段程式碼的副本，所以測量它會高估 EIP-170 所檢查的大小。附加在執行階段程式碼結尾的 Solidity
          metadata（說明見{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity 文件</Ext>
          ）屬於已部署程式碼的一部分，也會計入上限。
        </P>
      </Section>

      <Section title="狀態等級的設定方式">
        <Table
          caption="計算器使用的狀態門檻"
          head={["位元組大小", "顯示的狀態"]}
          rows={[
            ["低於 20,480", "合約大小在安全範圍內"],
            ["20,480 到 24,576", "合約已接近大小上限 - 建議進行最佳化"],
            ["24,577 以上", "合約超出 24KB 上限，部署將會失敗！"],
          ]}
        />
        <P>
          上限是包含在內的，所以紅色狀態代表合約無法部署：24,576 位元組會顯示黃色狀態，並顯示 100.0% 與剩餘 0
          位元組，而 24,577 位元組是第一個以紅色顯示的大小。超出安全範圍時，工具還會列出最佳化提示與簡短的程式碼範例，其中包括一段
          Hardhat 程式碼片段，它會從 artifact 讀取 <C>deployedBytecode</C>，並在長度除以二之前先去掉{" "}
          <C>0x</C>。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>十六進位內容中有空格或換行。</strong>只有開頭和結尾的空白會被去除；其他空白都會回傳{" "}
            <C>位元組碼必須是有效的十六進位</C>。
          </Item>
          <Item>
            <strong>尚未連結的函式庫。</strong>仍帶有 <C>__$...$__</C> 連結佔位符的 bytecode
            不是十六進位，也會得到相同的錯誤。請先連結函式庫，或把佔位符換成相同長度的 20 位元組地址。
          </Item>
          <Item>
            <strong>複製不完整。</strong>奇數位數的十六進位，例如 <C>0x123</C>，會被拒絕並顯示{" "}
            <C>位元組碼的十六進位位數為奇數</C>，因為 bytecode 可能缺少了一部分。
          </Item>
          <Item>
            <strong>相信本機測試的結果。</strong>開發網路可以解除這個上限，例如 Hardhat 的{" "}
            <C>allowUnlimitedContractSize</C> 選項或 Anvil 的 <C>--disable-code-size-limit</C>
            。在那裡能部署的合約，在公開鏈上仍然可能失敗。
          </Item>
        </List>
      </Section>

      <Section title="降到上限以下">
        <P>
          啟用 optimizer 並設定較低的 <C>runs</C> 值，會偏好較小的程式碼，而不是較便宜的呼叫。以自訂 error 取代{" "}
          <C>require</C> 字串，可以把字串從 bytecode 中移除。把程式碼移到外部函式庫函式或獨立的合約（例如放在
          proxy 後面或作為 facet），可以把大小分散到多次部署。每次修改後都要重新測量；使用 Foundry 時，
          <C>forge build --sizes</C> 會印出專案中每個合約的執行階段與 initcode 大小。
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          要查看兩次建置之間哪些位元組改變了，你可以用{" "}
          <ToolLink id="bytecode-differ" locale="zh-Hant">
            位元組碼差異比對器
          </ToolLink>{" "}
          比較兩段 bytecode。如果你把合約拆分到 proxy 後面，請用{" "}
          <ToolLink id="delegatecall-analyzer" locale="zh-Hant">
            Delegatecall 儲存分析器
          </ToolLink>{" "}
          檢查 proxy 與實作的 storage 佈局，並用{" "}
          <ToolLink id="proxy-implementation-checker" locale="zh-Hant">
            代理實作檢查器
          </ToolLink>{" "}
          找出已部署 proxy 的實作，以測量實際執行的程式碼。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 上智慧合約的最大大小是多少？",
      answer:
        "執行階段程式碼為 24,576 位元組（0x6000），由 EIP-170 規定。剛好 24,576 位元組的合約可以部署；更長的則會導致建立失敗。自 Shanghai 起，EIP-3860 也將建立程式碼（initcode）限制在 49,152 位元組。",
    },
    {
      question: "我應該貼上 bytecode 還是 deployedBytecode？",
      answer:
        "請貼上執行階段程式碼：Hardhat artifact 中的 deployedBytecode、Foundry artifact 中的 deployedBytecode.object，或已部署合約的 eth_getCode 結果。bytecode 欄位是建立程式碼，其中還包含 constructor，所以會高估 EIP-170 所檢查的大小。",
    },
    {
      question: "計算器如何計算位元組？",
      answer:
        "它會去掉開頭的 0x，檢查其餘部分是否為偶數位數的十六進位，然後把十六進位數字的數量除以二。結果會和 24,576 位元組比較，以得出百分比與剩餘位元組。",
    },
    {
      question: "它能從 Solidity 原始碼估算大小嗎？",
      answer:
        "不能。編譯後程式碼的大小取決於編譯器版本、optimizer 設定、import 與繼承，所以任何根據原始碼行數的估算都會造成誤導。請編譯合約並貼上它的執行階段 bytecode，或在 Foundry 中執行 forge build --sizes。",
    },
    {
      question: "如何縮小我的合約大小？",
      answer:
        "啟用 optimizer 並設定較低的 runs 值，以自訂 error 取代 revert 字串，移除未使用的程式碼，並把邏輯移到外部函式庫或 proxy 後面的獨立合約。每次修改後都要重新測量。",
    },
  ],
};
