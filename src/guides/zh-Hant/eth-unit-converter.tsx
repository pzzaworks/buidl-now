import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "1 個 ether"],
  ["0.01", "10000000", "10000000000000000", "一筆小額轉帳"],
  ["0.00000002", "20", "20000000000", "20 gwei 的 gas 價格"],
  ["0.000021", "21000", "21000000000000", "以 1 gwei 計算 21,000 gas，也就是一般轉帳的手續費"],
  ["0.000000000000000001", "0.000000001", "1", "最小的可能數量"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH 單位轉換器：Wei、Gwei 與 Ether",
  features: [
    "輸入時即時在 wei、gwei 與 ETH 之間雙向轉換",
    "以 bigint 值進行精確的整數運算，沒有浮點數捨入",
    "嚴格的輸入檢查：無效值與小於 1 wei 的小數都會顯示錯誤",
    "沒有上限，可達甚至超過 uint256 的最大值",
    "每個欄位都有複製按鈕，另有重設按鈕",
  ],
  body: (
    <>
      <Section title="轉換 wei、gwei 與 ETH">
        <P>
          轉換器有三個欄位：<strong>Wei</strong>、<strong>Gwei (Shannon)</strong> 與{" "}
          <strong>ETH (Ether)</strong>。在任何一個欄位輸入數量，另外兩個欄位會隨每次按鍵更新；沒有轉換按鈕。每個欄位都有複製按鈕，
          <strong>重設</strong>會把三個欄位都設回 <C>0</C>。清空任一欄位的效果也相同。
        </P>
        <P>
          運算使用 viem 的 <C>parseUnits</C>，搭配 18 與 9 位小數（也就是 <C>parseEther</C> 與{" "}
          <C>parseGwei</C> 的做法），以及 <C>formatEther</C> 與 <C>formatGwei</C>，它們處理的是以 wei
          為單位的 <C>bigint</C> 整數。輸入會先經過檢查，所以 viem
          永遠不需要捨入。無論數值多大，結果都是精確的，也不會出現浮點數誤差。所有運算都在你的瀏覽器中執行，不發出任何網路請求。
        </P>
      </Section>

      <Section title="以太坊的面額單位">
        <P>
          Wei 是 ether 的最小單位，也是協定唯一認得的單位：餘額、金額與手續費都以 wei 的整數儲存。Gwei 與 ether
          是顯示用的單位，在{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          上定義為 10 的次方：
        </P>
        <Table
          head={["單位", "換算為 wei", "換算為 ETH", "常見用途"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "交易、合約與 RPC 回應中的原始數值"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Gas 價格與手續費"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "顯示給使用者看的餘額與金額"],
          ]}
        />
        <P>
          另外還有 szabo（10^12 wei）與 finney（10^15 wei）等舊名稱，但現在很少使用，工具也只提供上面三種單位。
        </P>
        <SubSection title="常見換算">
          <P>在任一欄輸入數值，工具就會填入另外兩欄：</P>
          <Table head={["ETH", "Gwei", "Wei", "代表的意義"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="欄位接受的輸入">
        <List>
          <Item>
            <strong>一般的非負十進位數。</strong>ETH 與 Gwei 欄位接受數字與最多一個小數點，輸入過程中也接受像{" "}
            <C>1.</C> 或 <C>.5</C> 這樣尚未完成的內容。Wei 欄位只接受數字，因為沒有比 1 wei 更小的單位。
          </Item>
          <Item>
            <strong>無效的輸入會顯示錯誤。</strong>科學記號（<C>1e18</C>）、千分位分隔符號或小數逗號（
            <C>1,5</C>）、負號（<C>-0.5</C>）或開頭的空格，都會把你的文字保留在欄位中、標示為無效，並在下方顯示
            <C>請輸入非負的十進位數，只能使用數字和最多一個小數點。</C>
            在數值恢復有效之前，另外兩個欄位會被清空。在 Wei 欄位中，小數點、正負號或 <C>0x</C> 十六進位會顯示
            <C>Wei 必須是僅由數字組成的非負整數。</C>若要轉換 RPC 回應中的十六進位數值，請先用{" "}
            <ToolLink id="number-base" locale="zh-Hant">
              進位轉換器
            </ToolLink>{" "}
            把它轉成十進位。
          </Item>
          <Item>
            <strong>小數位數過多會顯示錯誤，而不是捨入。</strong>ETH 有 18 位小數，gwei 有 9 位，而且不存在比 1 wei
            更小的單位。輸入 <C>0.0000000000000000015</C> ETH（19 位小數）時，工具會顯示{" "}
            <C>小數位數過多：ETH 最多 18 位。更小的數量無法用 wei 表示。</C>
            而不是結果；<C>0.0000000005</C> gwei 則會針對 Gwei 顯示同樣的訊息，最多 9 位。viem 的{" "}
            <C>parseEther</C> 與 <C>parseGwei</C> 會悄悄把它們捨入為 2 wei 與 1 wei。結尾的零不算：
            <C>1.0000000000</C> gwei 就是 <C>1000000000</C> wei。
          </Item>
          <Item>
            <strong>沒有上限。</strong>最大的 <C>uint256</C>，也就是 2^256 - 1 wei，可以轉換成{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            ，不會遺失任何一位數字。
          </Item>
        </List>
      </Section>

      <Section title="為甚麼 wei 運算需要整數而不是浮點數">
        <P>
          JavaScript 的 <C>number</C> 是 64 位元浮點數。它只能精確表示到 2^53 - 1（<C>9007199254740991</C>
          ）為止的整數，以 wei 計算大約只有 0.009 ETH。超過這個範圍就會遺失位數：
          <C>Number(&quot;1000000000000000001&quot;)</C> 會變成 <C>1000000000000000000</C>
          。十進位小數也不精確，所以先相乘再轉換會得到錯誤的 wei 數量：
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          輸入與顯示時把數量保留為字串，其他情況則一律使用 <C>bigint</C>（在 Solidity 中則是 <C>uint256</C>
          ）。轉換器採用的正是這種做法，所以它的輸出可以放心貼到交易或測試中。
        </P>
      </Section>

      <Section title="在程式碼中轉換單位">
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext> 可以做到與工具相同的轉換：
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity 為數字常值提供了{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            ether 單位後綴
          </Ext>
          ：<C>1 ether == 1e18</C>、<C>1 gwei == 1e9</C> 與 <C>1 wei == 1</C>。<C>finney</C> 與{" "}
          <C>szabo</C> 後綴已在 Solidity 0.7.0 中移除。使用 Foundry 時，<C>cast to-wei 0.01 ether</C> 與{" "}
          <C>cast from-wei 21000000000000</C> 可以在命令列上做相同的轉換。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            ERC-20 代幣有自己的小數位數，常常不是 18（USDC 使用 6）。這類代幣請使用{" "}
            <ToolLink id="token-decimals-converter" locale="zh-Hant">
              代幣小數位數轉換器
            </ToolLink>
            。
          </Item>
          <Item>
            若要把以 gwei 計的 gas 價格換算成以 ETH 與 USD 計的手續費，請使用{" "}
            <ToolLink id="gas-estimator" locale="zh-Hant">
              Gas 價格估算器
            </ToolLink>
            。
          </Item>
          <Item>
            若要讀取原始交易中十六進位的 <C>value</C> 或 <C>gasPrice</C>，請使用{" "}
            <ToolLink id="transaction-decoder" locale="zh-Hant">
              交易解碼器
            </ToolLink>{" "}
            或{" "}
            <ToolLink id="number-base" locale="zh-Hant">
              進位轉換器
            </ToolLink>
            。
          </Item>
        </List>
        <P>
          更多工具請參考{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            所有 Web3 開發者工具
          </PageLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "1 ETH 等於多少 wei？",
      answer:
        "1 ETH 等於 10^18 wei，也就是 1,000,000,000,000,000,000 wei。Wei 是 ether 的最小單位，鏈上所有數量都以 wei 的整數儲存。",
    },
    {
      question: "1 ETH 等於多少 gwei？",
      answer:
        "1 ETH 等於 10^9 gwei，也就是 1,000,000,000 gwei，而 1 gwei 等於 10^9 wei。Gas 價格通常以 gwei 為單位報價。",
    },
    {
      question: "如果輸入的小數位數超過單位允許的範圍，會發生甚麼事？",
      answer:
        "轉換器會顯示錯誤而不是捨入，因為不存在比 1 wei 更小的單位。ETH 最多允許 18 位小數，gwei 最多 9 位，所以 0.0000000000000000015 ETH 或 0.0000000005 gwei 會被拒絕。viem 的 parseEther 與 parseGwei 則會把它們捨入為 2 wei 與 1 wei。",
    },
    {
      question: "這個轉換器可以用於 ERC-20 代幣嗎？",
      answer:
        "只適用於 18 位小數的代幣，例如 DAI 或 WETH。像 USDC（6 位小數）或 WBTC（8 位小數）這類代幣需要可以設定小數位數的轉換器，例如代幣小數位數轉換器。",
    },
  ],
};
