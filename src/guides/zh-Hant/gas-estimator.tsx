import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH 轉帳（21,000）", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 轉帳（65,000）", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX 兌換（150,000）", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["合約互動（200,000）", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum Gas 手續費計算器",
  features: [
    "依 gas limit、gas 價格與 ETH 價格，以 gwei、ETH 與 USD 計算交易手續費",
    "預設 gas limit 涵蓋 ETH 轉帳、ERC-20 轉帳、DEX swap、NFT 轉移與合約呼叫",
    "10、20、50 與 100 gwei 的 gas 價格預設值",
    "可選用自訂 gas limit",
    "以 bigint 精確計算，極小的 L2 手續費也不會顯示為零",
    "輸入時即時更新結果",
  ],
  body: (
    <>
      <Section title="估算交易手續費">
        <P>選擇交易類型，輸入 gas 價格與 ETH 價格，然後查看結果：</P>
        <List ordered>
          <Item>
            <strong>交易類型</strong> 會設定一個典型的 gas limit：<strong>ETH 轉帳</strong>{" "}
            21,000、<strong>ERC20 轉帳</strong> 65,000、<strong>NFT 轉移</strong> 100,000、
            <strong>DEX 兌換</strong> 150,000，以及 <strong>合約互動</strong> 200,000。
          </Item>
          <Item>
            <strong>Gas 價格（Gwei）</strong> 是每單位 gas 的價格。下方的按鈕可以填入{" "}
            <strong>低</strong>（10）、<strong>中</strong>（20）、<strong>高</strong>（50）或{" "}
            <strong>非常高</strong>（100）。
          </Item>
          <Item>
            <strong>ETH 價格（USD）</strong> 用來把手續費換算成美元。
          </Item>
          <Item>
            當你知道實際數字時（例如來自 <C>eth_estimateGas</C> 或過去的交易），
            <strong>自訂 Gas Limit（選填）</strong> 會取代預設的 limit。它的提示文字會顯示被取代的預設值，例如{" "}
            <C>預設：21,000</C>。
          </Item>
        </List>
        <P>
          <strong>Gas Limit</strong>、<strong>Gwei 總計</strong>、<strong>ETH 總計</strong> 與{" "}
          <strong>USD 總計</strong> 會隨著輸入即時更新。<strong>重設</strong> 會回到 20 gwei、$2,500、沒有自訂 limit 的 ETH 轉帳。
        </P>
        <P>
          本工具不會查詢任何資料。gas 價格與 ETH 價格都是你自己輸入的數字，起始值 20 gwei 和 $2,500 只是預設值，並非目前的網路或市場資料。計算在你的瀏覽器中執行，不會發出任何網路請求。
        </P>
      </Section>

      <Section title="手續費的計算方式">
        <Pre label="公式">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="計算範例">
          <P>使用以下範例輸入時，工具會顯示：</P>
          <Table
            head={["交易類型", "Gwei", "ETH 價格", "Gwei 總計", "ETH 總計", "USD 總計"]}
            rows={exampleRows}
          />
          <P>
            在 20 gwei 下，一筆單純的 ETH 轉帳花費 420,000 gwei，也就是 0.00042 ETH，與 ETH 的價值無關。只有美元那一欄取決於你輸入的 ETH 價格。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP-1559 下的 gas 價格">
        <P>
          自 <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>{" "}
          起，交易不再只設定單一的 gas 價格，而是設定 <C>maxFeePerGas</C> 與{" "}
          <C>maxPriorityFeePerGas</C>，實際支付的每單位 gas 價格是區塊的 base fee 加上 priority fee（小費），且永遠不會超過{" "}
          <C>maxFeePerGas</C>。base fee 會被銷毀，小費則歸區塊提議者所有。
        </P>
        <P>
          本工具只有一個 <strong>Gas 價格（Gwei）</strong>{" "}
          欄位。要估算交易的花費，請輸入 base fee 加上你打算支付的小費。要查看最多可能花多少，請輸入你的{" "}
          <C>maxFeePerGas</C>。
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org 的 gas 頁面</Ext>{" "}
          對手續費市場有更深入的說明。
        </P>
        <SubSection title="Gas limit 與實際使用的 gas">
          <P>
            你支付的是交易實際使用的 gas，而不是它的 limit；未使用的部分不會收費。limit 只是花費的上限，gas 用完的交易會 revert，但仍要支付已使用的 gas。本工具是乘上 limit 來計算，所以自訂 limit 設得寬鬆時，顯示的是上限，而不是可能的手續費。
          </P>
          <P>
            只有轉帳到無程式碼地址的單純 ETH 轉帳所用的 21,000 gas 是固定的。其他預設值都是粗略的典型值：實際的 ERC-20 轉帳、swap 或 NFT 轉移會依合約、路由與 storage 狀態而用得更多或更少。寫入原本為零的 storage slot（例如第一次轉帳給新的持有者）會比更新已有值的 slot 花費更多。
          </P>
        </SubSection>
      </Section>

      <Section title="精確度與限制">
        <List>
          <Item>
            <strong>每個總計都來自以 wei 計算的精確手續費。</strong>工具以 <C>bigint</C>{" "}
            wei 把 gas limit 乘上 gas 價格，就像 viem 的 <C>parseGwei</C>{" "}
            一樣，只有在格式化數字顯示時才會四捨五入。因此 ETH 與 USD 總計永遠描述同一筆金額：在 0.5 gwei 下，一筆轉帳顯示 <C>0.0000105</C>{" "}
            ETH，以 $2,500 計算是 $0.02625，顯示為 <C>$0.03</C>。
          </Item>
          <Item>
            <strong>ETH 總計是精確值。</strong>它會顯示到 wei 的每一位數，所以 L2 上常見的極低 gas 價格也不會被捨去：0.1 gwei 的轉帳是 2,100 gwei，顯示為{" "}
            <C>0.0000021</C> ETH；0.001 gwei 時則顯示 <C>0.000000021</C> ETH。
          </Item>
          <Item>
            <strong>USD 總計四捨五入到分，低於一分時則保留 3 位有效數字。</strong>0.1 gwei 的轉帳在 $2,000 下顯示 <C>$0.0042</C>{" "}
            而不是 $0.00，0.001 gwei 的轉帳在 $2,500 下顯示 <C>$0.0000525</C>。一分以上的金額會以四捨五入取到小數點後兩位。
          </Item>
          <Item>
            <strong>Gwei 總計保留所有小數</strong>，並依你瀏覽器的數字格式加上千分位分隔符：0.123456 gwei × 21,000 在英文格式下顯示{" "}
            <C>2,592.576</C>。小數超過 9 位的 gas 價格會四捨五入到最接近的 wei，與{" "}
            <C>parseGwei</C> 的做法相同。
          </Item>
          <Item>
            <strong>自訂 gas limit 只接受整數。</strong>小數部分會被截掉（
            <C>21000.9</C> 會當成 21,000），空白、零或負值則會改用預設值。
          </Item>
          <Item>
            <strong>空白的價格視為零。</strong>清空 gas 價格或 ETH 價格時，總計會是 0 而不是錯誤。負數或格式錯誤的價格也視為零。
          </Item>
          <Item>
            <strong>不包含 L1 資料費用。</strong>Optimism、Arbitrum 或 Base 等 rollup 除了 L2 執行的 gas 之外，還會收取把交易資料發布到 Ethereum 的費用。本工具只計算 gas 乘以 gas 價格。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中取得實際數值">
        <P>
          要取得精確的估算，請向節點查詢呼叫所需的 gas 以及目前建議的手續費。使用{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>：
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          使用 Foundry 時，<C>cast gas-price</C> 與 <C>cast base-fee</C> 可以讀取目前的價格，
          <C>cast estimate</C> 則會回傳一次呼叫會用掉的 gas。把這些數字貼進工具，就能換算成 ETH 與 USD。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hant">
              ETH 單位轉換器
            </ToolLink>{" "}
            在 wei、gwei 與 ETH 之間換算 gas 價格或手續費。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="transaction-decoder" locale="zh-Hant">
              交易解碼器
            </ToolLink>{" "}
            讀取已簽署交易中的 gas limit 與手續費欄位。
          </Item>
        </List>
        <P>
          更多工具請見{" "}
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
      question: "Ethereum 交易手續費是怎麼計算的？",
      answer:
        "把交易使用的 gas 乘上每單位 gas 的價格。在 20 gwei 下，一筆 21,000 gas 的單純 ETH 轉帳花費 420,000 gwei，也就是 0.00042 ETH。在 EIP-1559 下，每單位 gas 的價格是 base fee 加上 priority fee。",
    },
    {
      question: "一筆 ETH 轉帳會用掉多少 gas？",
      answer:
        "轉帳到無程式碼地址的單純 ETH 轉帳恰好使用 21,000 gas。轉帳到合約、ERC-20 轉帳與 swap 會用得更多，實際數量取決於合約。",
    },
    {
      question: "這個 gas 估算器使用即時的 gas 價格或 ETH 價格嗎？",
      answer:
        "不會。gas 價格和 ETH 價格都由你自己輸入；預設的 20 gwei 和 2,500 USD 只是起始值。本工具不會發出任何網路請求。",
    },
    {
      question: "我需要支付整個 gas limit 嗎？",
      answer:
        "不需要。你支付的是實際使用的 gas，limit 中剩下的部分不會收費。如果交易的 gas 用完，它會 revert，但仍要支付已消耗的 gas。",
    },
  ],
};
