import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Uniswap V2 兌換價格與價格影響計算器",
  features: [
    "以 Uniswap V2 恆定乘積公式（x * y = k）根據池中儲備計算兌換輸出",
    "以 token0 計價的 token1 即時（中間）價格",
    "手續費與價格影響分開顯示",
    "該筆交易造成的價格變動所對應的無常損失",
    "0.01%、0.05%、0.3% 與 1% 的費率級距，全部套用 V2 公式",
  ],
  body: (
    <>
      <Section title="根據池中儲備計算兌換結果">
        <P>
          輸入池子的 <strong>Token0 儲備量</strong> 和 <strong>Token1 儲備量</strong>
          ，以及你想賣出的 <strong>輸入數量（Token0）</strong>，選擇 <strong>池費率</strong>
          （0.01%、0.05%、0.3% 或 1.0%，預設選擇 0.3%），然後按下 <strong>計算價格與輸出</strong>
          。工具會顯示：
        </P>
        <List>
          <Item>
            <strong>價格（每 Token0 的 Token1）</strong>：交易前的中間（即時）價格，即 reserve1 ÷ reserve0。
          </Item>
          <Item>
            <strong>輸出數量（Token1）</strong>：扣除手續費後兌換所得的數量。
          </Item>
          <Item>
            <strong>手續費（Token0）</strong>：池子為流動性提供者保留的輸入部分，即 amountIn × fee。
          </Item>
          <Item>
            <strong>價格影響（%）</strong>：不含手續費時，成交價格低於中間價格的幅度。
          </Item>
          <Item>
            <strong>無常損失（%）</strong>：如果價格停留在這筆交易之後的位置，流動性提供者會看到的損失。
          </Item>
        </List>
        <P>
          兌換方向永遠是從 token0 到 token1；要模擬另一個方向，請對調兩個儲備量。儲備量和數量都是以你選擇的單位表示的一般數字，通常是完整的代幣數量，而且不會從鏈上讀取任何資料。編輯輸入時結果不會自動更新，所以請再按一次按鈕。如果某個儲備量或數量為空、為零或為負數，結果會消失且不顯示任何訊息。
          <strong>重設計算器</strong> 會清除所有內容。計算在你的瀏覽器中執行，不會發出任何網路請求。
        </P>
      </Section>

      <Section title="恆定乘積公式">
        <P>
          <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> 池子在從輸入中扣除手續費後，會讓兩個儲備量的乘積{" "}
          <C>x * y = k</C> 在兌換前後保持不變。工具套用的就是同樣的規則，而且只有這條規則：
        </P>
        <Pre label="公式">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          V2 合約以整數計算輸出，並將 0.3% 的手續費寫成 997/1000：
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>
          。對於下面的池子，兩種算法都得到 197.4316 個輸出代幣。
        </P>
        <SubSection title="實際範例">
          <P>
            儲備量為 10,000 個 token0 和 20,000 個 token1 時，以 0.3% 兌換 100 個 token0 會得到價格{" "}
            <C>2.000000</C>、輸出 <C>197.431607</C> 個 token1、手續費 <C>0.300000</C> 個 token0、價格影響{" "}
            <C>0.9872</C>%，以及無常損失 <C>0.0049</C>%。沒有手續費和滑價時，100 個 token0 可以買到 200 個
            token1。短少的 2.57 個中，0.60 是手續費（以中間價格 2 計算的 0.3 個 token0），1.97
            則是沿著曲線移動造成的，這正是價格影響所衡量的：實際進入池子的 99.7 個 token0 是以 1.980257 而不是 2
            的價格買入。
          </P>
          <P>在價格影響極小的深度池中，費率級距的影響最大。將 1,000 兌換進一個 1,000,000 對 1,000,000 的池子：</P>
          <Table head={["池費率", "輸出數量", "手續費（Token0）", "價格影響（%）"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="如何解讀結果">
        <SubSection title="手續費與價格影響是分開的">
          <P>
            手續費是從輸入中收取的，顯示在 <strong>手續費（Token0）</strong>{" "}
            中。價格影響不包含它：它比較的是實際進入池子的那部分輸入的成交價格（amountOut ÷
            amountInAfterFee）與中間價格。在上面的深度池中，每個級距的價格影響都維持在 0.1% 左右，而手續費則從 0.1
            個 token0 增加到 10 個，所以較高級距的輸出較少，是手續費造成的，而不是價格變動更大。要查看相對於中間價格的總成本，請把手續費百分比加上價格影響；在較高的級距下，進入池子的數量稍微少一點，所以價格影響本身會略為下降。
          </P>
        </SubSection>
        <SubSection title="交易價格變動造成的無常損失">
          <P>
            兌換後，池子持有 reserve0 + amountIn（手續費留在池中）和 reserve1 - amountOut。工具會取這個新價格與舊價格的比率
            r，套用標準公式 <C>2 × √r / (1 + r) - 1</C>
            ，並以正百分比顯示。它代表如果價格停留在那裡，在計入任何賺取的手續費之前，相對於單純持有兩種代幣的損失。小額交易幾乎不會改變它（上面的深度池中為{" "}
            <C>0.0000</C>%），而將 1,000 兌換進一個 1,000 對 1,000 的池子，會在扣除 <C>3.000000</C>{" "}
            的手續費後得到 <C>499.248873</C>，價格影響為 <C>49.9249</C>%，價格變動之大足以造成{" "}
            <C>19.9640</C>% 的無常損失。
          </P>
        </SubSection>
      </Section>

      <Section title="只有 V2 數學，搭配 V3 費率級距">
        <P>
          這個計算器只實作 Uniswap V2 的恆定乘積數學。V2 池子一律收取 0.3%；0.01%、0.05% 和 1% 是{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>{" "}
          的費率級距，提供這些選項是為了讓你比較手續費，但它們套用的是同一個 V2 公式。V3 和 V4
          池子會把流動性集中在特定價格區間，而 V4 池子還能執行改變兌換行為的 hook。當 V3 兌換維持在目前的區間內時，池子的行為就像一個擁有較大「虛擬」儲備量的
          V2 池子，但工具無法得知這些流動性位於何處，所以對於 V3 或 V4 池子，請把結果當作粗略的估算。若需要精確報價，請呼叫池子的
          Quoter 合約或模擬這筆兌換。
        </P>
      </Section>

      <Section title="從 sqrtPriceX96 與 tick 讀取 V3 價格">
        <P>
          計算器不會讀取 V3 池子的狀態，但你常常需要先把它轉換成價格才能使用。V3 池子會儲存{" "}
          <C>sqrtPriceX96</C>（以 Q64.96 定點數表示的價格平方根）以及目前的 <C>tick</C>
          。兩者描述的都是以原始單位表示、以 token0 計價的 token1，所以還需要套用代幣的小數位數：
        </P>
        <Pre label="公式">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          範例：在 USDC/WETH 池子中，token0 是 USDC（6 位小數），因為它的地址排序較前，而 token1 是 WETH（18
          位小數）。在每 WETH 2,000 USDC 的範例價格下：
        </P>
        <Pre label="範例價格下的 USDC/WETH">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          每個 tick 代表價格 0.01% 的一步，而由於 USDC 是 token0，tick 越高代表 WETH
          的美元價格越低。要把計算器用在這類池子上，請先把數量轉換成完整的代幣數量，例如使用{" "}
          <ToolLink id="token-decimals-converter" locale="zh-Hant">
            代幣小數位轉換器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>代幣順序。</strong>在鏈上，token0
            是地址較小的那個代幣，而不是介面中列在前面的那個。請把每個儲備量放在正確的欄位，否則價格會顛倒。
          </Item>
          <Item>
            <strong>單位混用。</strong><C>getReserves()</C> 回傳的是原始整數。你可以輸入原始值，但這樣
            輸入數量也必須是 token0 的原始單位，而價格與輸出數量
            也會是原始單位。價格影響和無常損失是比率，所以兩種方式的結果都相同。
          </Item>
          <Item>
            <strong>把結果當作最小輸出。</strong>工具使用 JavaScript 浮點數。用來估算沒問題，但實際兌換時，請根據最新的鏈上狀態以整數計算{" "}
            <C>amountOutMin</C>，並加上滑價容許範圍。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="token-launch-calculator" locale="zh-Hant">
              代幣發行計算器
            </ToolLink>{" "}
            規劃池子的起始價格、市值與 FDV。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="gas-estimator" locale="zh-Hant">
              gas 價格估算器
            </ToolLink>{" "}
            估算兌換交易本身的成本。
          </Item>
        </List>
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
      question: "Uniswap V2 兌換的輸出是如何計算的？",
      answer:
        "先從輸入中扣除手續費，然後 amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee)。儲備量為 10,000 和 20,000 時，以 0.3% 兌換 100 個代幣約可得到 197.43 個代幣。",
    },
    {
      question: "價格影響包含池子的手續費嗎？",
      answer:
        "不包含。手續費會以 token0 數量單獨顯示在一行，而價格影響比較的是扣除手續費後輸入的成交價格（amountOut 除以 amountInAfterFee）與中間價格。儲備量為 10,000 和 20,000 時，以 0.3% 兌換 100 個代幣，手續費為 0.3 個 token0，價格影響為 0.9872%。",
    },
    {
      question: "計算器支援 Uniswap V3 池子嗎？",
      answer:
        "不支援。它在 V2 的 0.3% 手續費旁提供 V3 的 0.01%、0.05% 和 1% 費率級距，但一律以 V2 恆定乘積公式套用在你輸入的儲備量上。它不會模擬集中流動性、tick、sqrtPriceX96 或 V4 hook，所以 V3 和 V4 池子的結果只是粗略的估算。",
    },
    {
      question: "如何把 sqrtPriceX96 轉換成價格？",
      answer:
        "把 sqrtPriceX96 除以 2^96 再平方，得到以原始單位表示、以 token0 計價的 token1，然後乘以 10^(decimals0 - decimals1)。對於 USDC/WETH 池子，原始價格 500000000 會變成每 USDC 0.0005 WETH，也就是每 WETH 2,000 USDC。",
    },
  ],
};
