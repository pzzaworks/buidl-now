import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "代幣發行計算器：初始價格、市值與 FDV",
  features: [
    "根據總供給量與配置比例計算放入流動性池的代幣數量",
    "根據池中的 ETH 與代幣計算每個代幣的起始價格",
    "以 ETH 計算的初始市值與完全稀釋估值",
    "初始流動性部位的總價值",
    "顯示流動性池配置的代幣分配長條圖，超出 0-100% 時會發出警告",
    "可選填目標價格，並顯示以該價格建立池子所需的 ETH",
  ],
  body: (
    <>
      <Section title="規劃代幣發行的數字">
        <P>
          填寫各個欄位，然後按下 <strong>計算上線指標</strong>：
        </P>
        <List>
          <Item>
            <strong>代幣總供給量</strong>：所有將會存在的代幣。
          </Item>
          <Item>
            <strong>流動性池配置（%）</strong>：放入池中的供給比例。只要一輸入，
            <strong>代幣分配</strong> 長條圖就會顯示分配狀況，例如 <C>流動性池：30%</C> 和{" "}
            <C>剩餘：70.0%</C>。
          </Item>
          <Item>
            <strong>用於流動性的 ETH 數量</strong>：與這些代幣配對的 ETH。
          </Item>
          <Item>
            <strong>期望初始價格（每代幣 ETH）</strong>：選填，請參閱下方的說明。
          </Item>
        </List>
        <P>
          結果包括 <strong>流動性池代幣數量</strong>、<strong>每代幣實際價格（ETH）</strong>、
          <strong>初始市值（ETH）</strong>、<strong>完全稀釋估值（ETH）</strong> 和{" "}
          <strong>LP 代幣價值（ETH）</strong>
          ，後面接著所使用的公式和一份簡短的上線檢查清單。編輯欄位時結果不會自動更新；請再按一次按鈕。
          <strong>重設計算器</strong> 會清除所有內容。所有數值都以 ETH 表示：工具不會擷取 ETH
          價格，而且在你的瀏覽器中執行，不會發出任何網路請求。
        </P>
        <SubSection title="期望價格是選填的">
          <P>
            你可以讓 <strong>期望初始價格</strong>{" "}
            保持空白；結果並不依賴於它。你得到的價格永遠是 ETH 數量除以池中的代幣數量。當你輸入目標價格時，結果還會顯示{" "}
            <strong>達到期望價格所需的 ETH</strong>，以 <C>ETH = target price × tokens for pool</C>{" "}
            反推計算。例如，300,000,000 個池中代幣以 0.00000005 ETH 計價需要 <C>15.0000</C> ETH，而輸入 15
            ETH 會顯示價格 <C>0.0000000500</C>。目標價格為零或負數時會顯示{" "}
            <C>期望的初始價格必須是正數。其他結果不依賴於它。</C>，其他結果則維持不變。
          </P>
        </SubSection>
      </Section>

      <Section title="每個數字的計算方式">
        <Pre label="公式">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="實際範例">
          <Table
            head={["供給量", "池子 %", "ETH", "池中代幣", "價格（ETH）", "市值", "FDV", "LP 價值"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="結果背後的假設">
        <List>
          <Item>
            <strong>只有池中的代幣在流通。</strong>市值只計算池中的代幣，所以永遠等於你加入的
            ETH。如果團隊、銷售或空投的代幣在上線時就已解鎖，實際的流通供給量和市值會更高。
          </Item>
          <Item>
            <strong>FDV 會隨配置比例變化。</strong>FDV 等於 ETH 數量乘以 100 再除以池子的百分比：池中佔 30%
            時，它是 ETH 的 3.33 倍；佔 100% 時，它等於市值。池子佔比小，就會在流動性很少的情況下得到很高的 FDV。
          </Item>
          <Item>
            <strong>LP 價值是 ETH 的兩倍。</strong>在起始價格下，池中代幣那一側的價值與 ETH
            那一側相同。一旦開始交易，部位的價值就會隨價格變動，而 ETH 很少的池子在每筆交易中都會大幅波動。
            <ToolLink id="uniswap-price-calculator" locale="zh-Hant">
              Uniswap 價格計算器
            </ToolLink>{" "}
            可以顯示某筆交易在這些儲備量上的價格影響。
          </Item>
          <Item>
            <strong>全範圍的恆定乘積池。</strong>以 ETH ÷ 代幣計算價格的方式適用於 Uniswap V2 風格的池子。在
            V3 或 V4 池中，建立者會直接設定起始價格，而集中流動性部位不需要兩側維持這個比例。
          </Item>
        </List>
        <P>本工具只做算術。它不會告訴你某個供給量、配置比例或價格對專案來說是否合理。</P>
      </Section>

      <Section title="精確度與輸入限制">
        <List>
          <Item>
            <strong>價格有 10 位小數。</strong>非常便宜的代幣會四捨五入為零：供給量
            1,000,000,000,000、池中佔 50%、1 ETH 時，價格會顯示 <C>0.0000000000</C>，而市值（
            <C>1.00</C>）和 FDV（<C>2.00</C>）仍然正確。如需更多位數，請自行把 ETH 除以池中代幣數量。
          </Item>
          <Item>
            <strong>池中代幣數量使用你瀏覽器的數字格式</strong>，最多 3 位小數：1,000 的 33.3333% 會顯示為{" "}
            <C>333.333</C>。
          </Item>
          <Item>
            <strong>配置比例必須大於 0 且不超過 100。</strong>否則不會顯示任何結果，分配長條圖則會顯示{" "}
            <C>流動性池分配必須大於 0% 且不超過 100%。長條圖限制在 0-100%。</C>{" "}
            長條圖本身會被限制在這個範圍內，所以 101% 會繪製為 <C>流動性池：100%</C> 和{" "}
            <C>剩餘：0.0%</C>，絕不會出現負的剩餘值。供給量和 ETH 必須是正數；否則不會顯示任何結果。
          </Item>
        </List>
      </Section>

      <Section title="從規劃到建立池子">
        <P>
          在{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          風格的交易所上，誰為新的交易對加入第一筆流動性，誰就會以存入的兩種數量的比例設定它的價格。如果交易對已經存在並有儲備量，router
          則會改以現有的比例加入流動性。第一筆存款會鑄造 <C>sqrt(amount0 × amount1) - 1000</C> 個 LP 代幣；
          <C>MINIMUM_LIQUIDITY</C> 的 1,000 個單位會被永久鎖定。
        </P>
        <P>
          合約以原始整數接收代幣數量，所以 300,000,000 個 18 位小數的代幣就是 <C>300000000</C> 後面接著 18
          個零。{" "}
          <ToolLink id="token-decimals-converter" locale="zh-Hant">
            代幣小數位轉換器
          </ToolLink>{" "}
          可以做這個轉換，而{" "}
          <ToolLink id="gas-estimator" locale="zh-Hant">
            gas 價格估算器
          </ToolLink>{" "}
          可以幫你為部署和流動性交易編列 ETH 預算。
        </P>
        <P>
          想了解更多，請參考{" "}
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
      question: "流動性池中代幣的起始價格是如何設定的？",
      answer:
        "在 Uniswap V2 這類恆定乘積池中，由第一筆流動性決定：價格是存入的 ETH 除以存入的代幣數量。10 ETH 搭配 300,000,000 個代幣，每個代幣約為 0.0000000333 ETH。",
    },
    {
      question: "為甚麼初始市值永遠等於 ETH 數量？",
      answer:
        "計算器假設上線時只有池中的代幣在流通。市值是這些代幣乘以價格，而價格是 ETH 除以同樣的代幣數量，所以結果就是 ETH 數量。如果其他代幣在上線時已解鎖，實際市值會更高。",
    },
    {
      question: "這裡的市值和 FDV 有甚麼不同？",
      answer:
        "市值只計算池中的代幣；完全稀釋估值則以相同價格計算全部供給量。當供給量的 30% 在池中時，FDV 是市值的 100 / 30 倍，約為 3.33 倍。",
    },
    {
      question: "期望初始價格會改變結果嗎？",
      answer:
        "不會。它是選填的，顯示的價格永遠是 ETH 數量除以池中代幣數量。如果你輸入了期望價格，計算器還會顯示以該價格起步所需的 ETH，也就是目標價格乘以池中代幣數量：300,000,000 個池中代幣以 0.00000005 ETH 計價需要 15 ETH。",
    },
  ],
};
