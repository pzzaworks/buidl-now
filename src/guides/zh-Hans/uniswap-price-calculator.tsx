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
  heading: "Uniswap V2 兑换价格与价格影响计算器",
  features: [
    "使用 Uniswap V2 恒定乘积公式（x * y = k）根据池子储备计算兑换输出",
    "以 token0 计的 token1 现货（中间）价格",
    "手续费和价格影响分别显示",
    "交易引起的价格变动所对应的无常损失",
    "0.01%、0.05%、0.3% 和 1% 四档费率，全部套用 V2 公式",
  ],
  body: (
    <>
      <Section title="根据池子储备计算兑换">
        <P>
          输入池子的 <strong>Token0 储备量</strong> 和 <strong>Token1 储备量</strong>，以及想要卖出的{" "}
          <strong>输入数量（Token0）</strong>，选择 <strong>池费率</strong>{" "}
          （0.01%、0.05%、0.3% 或 1.0%，初始选中 0.3%），然后点击{" "}
          <strong>计算价格与输出</strong>。工具会显示：
        </P>
        <List>
          <Item>
            <strong>价格（每 Token0 对应 Token1）</strong>：交易前的中间（现货）价格，即 reserve1 ÷ reserve0。
          </Item>
          <Item>
            <strong>输出数量（Token1）</strong>：扣除手续费后兑换得到的数量。
          </Item>
          <Item>
            <strong>手续费（Token0）</strong>：池子为流动性提供者从输入中留下的部分，即 amountIn × fee。
          </Item>
          <Item>
            <strong>价格影响（%）</strong>：不含手续费时，成交价格低于中间价格的幅度。
          </Item>
          <Item>
            <strong>无常损失（%）</strong>：如果价格停留在这笔交易之后的位置，流动性提供者会承受的损失。
          </Item>
        </List>
        <P>
          兑换方向总是从 token0 到 token1；要模拟反方向，请互换两个储备量。储备量和数量都是以你选择的单位表示的普通数字，通常是整个代币，不会从链上读取任何数据。修改输入后结果不会自动更新，请再次点击按钮。如果某个储备量或数量为空、为零或为负数，结果会直接消失，不显示任何消息。
          <strong>重置计算器</strong> 会清空所有内容。所有计算都在你的浏览器中进行，不发起网络请求。
        </P>
      </Section>

      <Section title="恒定乘积公式">
        <P>
          <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext>{" "}
          池在从输入中扣除手续费后，会让两个储备量的乘积 <C>x * y = k</C>{" "}
          在兑换前后保持不变。本工具应用同样的规则，并且只应用这一条规则：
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
          V2 合约以整数计算输出，0.3% 的手续费写成 997/1000：
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>。对于下面的池子，两者都得到 197.4316 个输出代币。
        </P>
        <SubSection title="计算示例">
          <P>
            储备量为 10,000 个 token0 和 20,000 个 token1 时，以 0.3% 费率兑换 100 个 token0，得到价格{" "}
            <C>2.000000</C>、输出 <C>197.431607</C> 个 token1、手续费 <C>0.300000</C>{" "}
            个 token0、价格影响 <C>0.9872</C>%，以及无常损失 <C>0.0049</C>%。如果没有手续费和滑点，100 个 token0 能买到 200 个 token1。少掉的 2.57 个中，0.60 是手续费（0.3 个 token0 按中间价格 2 计算），1.97 是沿曲线的移动，也就是价格影响所衡量的部分：进入池子的 99.7 个 token0 以 1.980257 而不是 2 的价格成交。
          </P>
          <P>
            费率档位在深度池中影响最大，因为那里的价格影响非常小。向一个 1,000,000 对 1,000,000 的池子兑换 1,000：
          </P>
          <Table head={["池费率", "输出数量", "手续费（Token0）", "价格影响（%）"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="如何解读结果">
        <SubSection title="手续费和价格影响是分开的">
          <P>
            手续费从输入中收取，显示在 <strong>手续费（Token0）</strong>{" "}
            中。价格影响不包含手续费：它把进入池子的那部分输入的成交价格 amountOut ÷ amountInAfterFee 与中间价格进行比较。在上面的深度池中，每一档的价格影响都保持在 0.1% 左右，而手续费从 0.1 增加到 10 个 token0，所以较高档位输出较少是因为手续费，而不是因为价格变动更大。要查看相对中间价格的总成本，请把手续费百分比加到价格影响上；较高档位进入池子的数量略少，所以价格影响本身会略微下降。
          </P>
        </SubSection>
        <SubSection title="交易引起的价格变动所对应的无常损失">
          <P>
            兑换后，池子持有 reserve0 + amountIn（手续费留在池中）和 reserve1 - amountOut。工具计算新价格与旧价格之比 r，并套用标准公式{" "}
            <C>2 × √r / (1 + r) - 1</C>，以正百分比显示。它表示如果价格停留在那里，在计入任何已赚取的手续费之前，相对于单纯持有两种代币的损失。小额交易几乎不会改变它（上面的深度池中为{" "}
            <C>0.0000</C>%），而向一个 1,000 对 1,000 的池子兑换 1,000，在扣除 <C>3.000000</C>{" "}
            的手续费后返回 <C>499.248873</C>，价格影响为 <C>49.9249</C>%，价格变动足以造成{" "}
            <C>19.9640</C>% 的无常损失。
          </P>
        </SubSection>
      </Section>

      <Section title="只用 V2 公式，但提供 V3 费率档位">
        <P>
          本计算器只实现 Uniswap V2 的恒定乘积公式，别无其他。V2 池总是收取 0.3%；0.01%、0.05% 和 1% 是{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>{" "}
          的费率档位，提供它们是为了方便你比较手续费，但它们套用的是同一个 V2 公式。V3 和 V4 池把流动性集中在价格区间内，V4 池还可以运行改变兑换行为的 hook。当 V3 兑换停留在当前区间内时，池子的行为就像一个拥有更大“虚拟”储备的 V2 池，但工具无法看到这些流动性位于何处，所以对于 V3 或 V4 池，请把结果当作粗略估算。要获得精确报价，请调用池子的 Quoter 合约或模拟这笔兑换。
        </P>
      </Section>

      <Section title="从 sqrtPriceX96 和 tick 读取 V3 价格">
        <P>
          本计算器不会读取 V3 池的状态，但在使用之前，你往往需要先把它换算成价格。V3 池存储{" "}
          <C>sqrtPriceX96</C>（价格的平方根，以 Q64.96 定点数表示）和当前的 <C>tick</C>。两者描述的都是以原始单位计的每 token0 对应的 token1，所以还需要考虑代币精度：
        </P>
        <Pre label="公式">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          示例：在一个 USDC/WETH 池中，USDC（6 位精度）因为地址排序更靠前而成为 token0，WETH（18 位精度）是 token1。在每 WETH 2,000 USDC 的示例价格下：
        </P>
        <Pre label="示例价格下的 USDC/WETH">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          每个 tick 代表价格变动 0.01%，而且由于 USDC 是 token0，tick 越高意味着 WETH 的美元价格越低。要把本计算器用于这样的池子，请先把数量换算成整个代币，例如使用{" "}
          <ToolLink id="token-decimals-converter" locale="zh-Hans">代币精度转换器</ToolLink>。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>代币顺序。</strong>在链上，token0 是地址较小的那个代币，而不是界面中排在前面的那个。请把每个储备量填入正确的字段，否则价格会被颠倒。
          </Item>
          <Item>
            <strong>单位混用。</strong><C>getReserves()</C>{" "}
            返回原始整数。你可以输入原始值，但这样一来“输入数量”也必须是原始的 token0 单位，价格和输出数量也会以原始单位表示。价格影响和无常损失是比率，无论哪种方式结果都相同。
          </Item>
          <Item>
            <strong>把结果当作最小输出。</strong>本工具使用 JavaScript 浮点数。用于估算没有问题，但对于真实的兑换，请根据最新的链上状态以整数计算{" "}
            <C>amountOutMin</C>，并留出滑点余量。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="token-launch-calculator" locale="zh-Hans">代币发行计算器</ToolLink>{" "}
            规划池子的起始价格、市值和 FDV。
          </Item>
          <Item>
            用 <ToolLink id="gas-estimator" locale="zh-Hans">gas 价格估算器</ToolLink>{" "}
            估算兑换交易本身的成本。
          </Item>
        </List>
        <P>
          更多工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">所有 Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Uniswap V2 兑换的输出是如何计算的？",
      answer:
        "先从输入中扣除手续费，然后 amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee)。储备量为 10,000 和 20,000 时，以 0.3% 费率兑换 100 个代币，返回约 197.43 个代币。",
    },
    {
      question: "价格影响包含池子手续费吗？",
      answer:
        "不包含。手续费以 token0 数量单独显示一行，价格影响则把扣除手续费后的输入的成交价格（amountOut 除以 amountInAfterFee）与中间价格进行比较。储备量为 10,000 和 20,000 时，以 0.3% 费率兑换 100 个代币，手续费为 0.3 个 token0，价格影响为 0.9872%。",
    },
    {
      question: "计算器支持 Uniswap V3 池吗？",
      answer:
        "不支持。它在 V2 的 0.3% 费率之外提供了 V3 的 0.01%、0.05% 和 1% 费率档位，但始终对你输入的储备量使用 V2 恒定乘积公式。它不模拟集中流动性、tick、sqrtPriceX96 或 V4 hook，所以 V3 和 V4 池的结果只是粗略估算。",
    },
    {
      question: "如何把 sqrtPriceX96 换算成价格？",
      answer:
        "把 sqrtPriceX96 除以 2^96 再平方，得到以原始单位计的每 token0 对应的 token1，然后乘以 10^(decimals0 - decimals1)。对于 USDC/WETH 池，原始价格 500000000 会变成每 USDC 0.0005 WETH，也就是每 WETH 2,000 USDC。",
    },
  ],
};
