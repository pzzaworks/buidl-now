import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["偽裝（Pranking）", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "為下一次呼叫設定 msg.sender（與 tx.origin），或持續到 stopPrank 為止"],
  ["餘額", "vm.deal, hoax", "設定 ETH 餘額；hoax 還會同時 prank"],
  ["時間", "vm.warp, skip, rewind", "設定或移動 block.timestamp"],
  ["區塊", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "設定 block.number、block.basefee、block.chainid、block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "為某個呼叫偽造回傳資料，或斷言某個呼叫會發生"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry cheatcode 產生器",
  features: [
    "瀏覽分為五個類別的 17 個 Foundry cheatcode 與 forge-std 輔助函式",
    "依名稱或說明搜尋",
    "每個項目都有語法、參數型別與範例程式碼片段",
    "用你自己的引數產生單行呼叫，並檢查必填欄位與字面值",
    "一鍵複製產生的程式碼行或範例",
  ],
  body: (
    <>
      <Section title="產生 cheatcode 呼叫">
        <P>
          選擇一個類別（<strong>全部</strong>、<strong>偽裝（Pranking）</strong>、<strong>餘額</strong>、
          <strong>時間</strong>、<strong>區塊</strong> 或 <strong>Mock</strong>），或在{" "}
          <strong>搜尋 cheatcode...</strong> 中輸入關鍵字，它會同時比對名稱與說明，所以搜尋{" "}
          <C>timestamp</C> 會找到 <C>vm.warp</C>、<C>skip</C> 和 <C>rewind</C>。點選一個項目即可看到它的{" "}
          <strong>語法</strong>、每個參數各一個輸入欄位，以及一個 <strong>使用範例</strong>{" "}
          區塊。填入參數後按 <strong>產生程式碼</strong>。
        </P>
        <P>
          產生器會寫出要呼叫的函式、依序填入你的值，並以 <C>);</C>{" "}
          結尾。值會照你輸入的樣子貼上，所以 Solidity 變數、單位字面值與{" "}
          <C>abi.encode</C> 呼叫都能使用。每個欄位都是必填的；空白的欄位會被回報，而不會被自動填入：
        </P>
        <Pre label="產生的程式碼">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  請填寫所有參數：account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>有兩種字面值會被改寫，讓這行程式碼能夠編譯：</P>
        <List>
          <Item>
            <C>address</C> 欄位中的十六進位位址會加上 EIP-55 校驗和，因為 Solidity 會拒絕沒有校驗和的位址字面值：40 個 <C>ab</C>{" "}
            十六進位數字會變成 <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>。校驗和不符的大小寫混合位址會被視為可能的輸入錯誤而拒絕，不是 40 位十六進位數字的{" "}
            <C>0x</C> 值也會被拒絕。
          </Item>
          <Item>
            <C>bytes</C> 欄位中的 <C>0x</C> 十六進位值會變成十六進位字串字面值，因為單獨的{" "}
            <C>0x70a08231</C> 在 Solidity 中是一個數字：<C>0x70A08231</C> 會寫成{" "}
            <C>hex&quot;70a08231&quot;</C>。十六進位位數為奇數時會產生錯誤。
          </Item>
        </List>
        <P>
          其他內容都不會被檢查，所以拼錯的變數只有在你執行 <C>forge build</C>{" "}
          時才會失敗。請把使用範例區塊放在手邊作為參考。
        </P>
      </Section>

      <Section title="這 17 個項目涵蓋了哪些內容">
        <P>
          Cheatcode 是 forge-std 的 <C>Test</C> 合約所公開的 <C>vm</C>{" "}
          實例上的函式。Foundry 會攔截對 cheatcode 位址的呼叫，並直接修改測試用的 EVM，而不是執行程式碼。完整清單請見{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry cheatcodes 參考文件</Ext>{" "}
          以及 forge-std 的{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>。
        </P>
        <Table caption="產生器中的 cheatcode 類別" head={["類別", "項目", "用途"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> 只對剛好一次外部呼叫有效；<C>vm.startPrank</C> 則持續到{" "}
          <C>vm.stopPrank</C> 為止。<C>vm.expectCall</C> 必須放在發出該呼叫的程式碼之前，而{" "}
          <C>vm.mockCall</C> 會一直有效，直到 <C>vm.clearMockedCalls</C> 或測試結束。
        </P>
      </Section>

      <Section title="Cheatcode、多載與 forge-std 輔助函式">
        <P>
          有兩個項目是其上方 cheatcode 的多載版本，產生的也是對該 cheatcode 的呼叫：
          <strong>vm.prank with origin</strong> 使用{" "}
          <C>prank(address msgSender, address txOrigin)</C> 寫出 <C>vm.prank(alice, bob);</C>，而{" "}
          <strong>vm.mockCall with value</strong> 使用{" "}
          <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C> 寫出{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>。
        </P>
        <P>
          <C>skip</C>、<C>rewind</C> 和 <C>hoax</C> 不是 cheatcode，而是 forge-std 的{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          中的輔助函式，由 <C>Test</C> 繼承，所以產生器呼叫它們時不加 <C>vm.</C> 前綴：
          <C>skip(1 days);</C>、<C>rewind(3600);</C> 和 <C>hoax(alice, 10 ether);</C>。不要自己手動加上{" "}
          <C>vm.</C>：<C>vm.hoax</C> 並不存在，而 <C>vm.skip</C> 是另一個 cheatcode{" "}
          <C>vm.skip(bool)</C>，它會把目前的測試標記為略過。
        </P>
      </Section>

      <Section title="測試中常見的錯誤">
        <List>
          <Item>
            <strong>Prank 被提早用掉。</strong><C>vm.prank</C>{" "}
            作用於下一次外部呼叫，包括你為了組出引數而呼叫的 getter。請先算好引數，或改用{" "}
            <C>vm.startPrank</C>。
          </Item>
          <Item>
            <strong>單位錯誤。</strong><C>vm.deal</C> 和 <C>vm.fee</C> 接受的是 wei。在欄位中輸入{" "}
            <C>100 ether</C> 或 <C>20 gwei</C> 比數零更清楚。
          </Item>
          <Item>
            <strong>該用 skip 卻用了 warp。</strong><C>vm.warp(86400)</C>{" "}
            會把時間戳記設為 86400，也就是接近 1970 年。要從現在往後推進，請使用 <C>skip(1 days)</C> 或{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>。要找出真實的時間戳記，請使用{" "}
            <ToolLink id="block-timestamp-converter" locale="zh-Hant">
              區塊編號 ⇔ 時間戳記
            </ToolLink>{" "}
            工具。
          </Item>
          <Item>
            <strong>Mock 資料不相符。</strong><C>vm.mockCall</C> 是以 calldata 比對的，所以請用{" "}
            <C>abi.encodeWithSelector</C> 建立它，或用{" "}
            <ToolLink id="function-selector" locale="zh-Hant">
              函式選擇器
            </ToolLink>{" "}
            工具檢查選擇器。原始引數可以用{" "}
            <ToolLink id="abi-encoder" locale="zh-Hant">
              ABI 編碼／解碼器
            </ToolLink>{" "}
            產生。
          </Item>
          <Item>
            <strong>對代幣使用 deal。</strong><C>vm.deal(address, uint256)</C> 只設定 ETH。若要設定 ERC-20 餘額，forge-std 有另一個{" "}
            <C>deal(token, to, amount)</C> 輔助函式。
          </Item>
        </List>
      </Section>

      <Section title="隱私">
        <P>
          產生器只是一份靜態清單加上一個字串組合器，在你的瀏覽器中執行。你的輸入不會被傳送到任何地方，也不會呼叫任何節點或 Foundry 實例。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank 和 vm.startPrank 有甚麼差別？",
      answer:
        "vm.prank 只為下一次外部呼叫設定 msg.sender。vm.startPrank 則會為之後的每次呼叫設定它，直到 vm.stopPrank 為止。兩者都有一個帶第二個位址參數的多載版本，可以同時設定 tx.origin。",
    },
    {
      question: "為甚麼 vm.skip 在我的測試中無法編譯？",
      answer:
        "skip(uint256) 是繼承自 Test 的 forge-std 輔助函式，呼叫時不加 vm. 前綴。vm.skip 是另一個接受 bool 的 cheatcode，會把測試標記為略過。rewind 和 hoax 也是一樣，它們沒有 vm. 版本。產生器寫出這三者時都不加 vm.。",
    },
    {
      question: "在 Foundry 中要如何同時設定 msg.sender 和 tx.origin？",
      answer:
        "單次呼叫用 vm.prank(sender, origin)，多次呼叫用 vm.startPrank(sender, origin)。產生器中的「vm.prank with origin」項目會產生單次呼叫的版本。",
    },
    {
      question: "要如何 mock 一個會送出 ETH 的呼叫？",
      answer:
        "使用四個引數的多載 vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)。它只會比對帶有該確切金額的呼叫。產生器中的「vm.mockCall with value」項目會產生它。",
    },
    {
      question: "產生器會檢查我的引數嗎？",
      answer:
        "部分會。每個欄位都是必填的，十六進位位址會加上校驗和（大小寫混合但校驗和錯誤的會被拒絕），而 bytes 參數的 0x 十六進位值會變成 hex\"...\" 字面值。其他值會照你輸入的樣子貼上，所以第一個檢查變數名稱與運算式的會是編譯器。",
    },
  ],
};
