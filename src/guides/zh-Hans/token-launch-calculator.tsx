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
  heading: "代币发行计算器：初始价格、市值和 FDV",
  features: [
    "根据总供应量和分配比例计算放入流动性池的代币数量",
    "根据池中的 ETH 和代币计算每个代币的起始价格",
    "以 ETH 计的初始市值和完全稀释估值",
    "初始流动性头寸的总价值",
    "流动性池分配的代币分配条形图，超出 0-100% 时给出警告",
    "可选的目标价格，并显示以该价格启动池子所需的 ETH",
  ],
  body: (
    <>
      <Section title="规划代币发行的各项数字">
        <P>填写各字段，然后点击 <strong>计算上线指标</strong>：</P>
        <List>
          <Item>
            <strong>代币总供应量</strong>：将会存在的全部代币。
          </Item>
          <Item>
            <strong>流动性池分配（%）</strong>：放入池中的供应量占比。一输入这个值，
            <strong>代币分配</strong> 条形图就会显示分配情况，例如 <C>流动性池：30%</C> 和{" "}
            <C>剩余：70.0%</C>。
          </Item>
          <Item>
            <strong>用于流动性的 ETH 数量</strong>：与这些代币配对的 ETH。
          </Item>
          <Item>
            <strong>期望的初始价格（每代币 ETH）</strong>：可选，见下方说明。
          </Item>
        </List>
        <P>
          结果包括 <strong>用于流动性池的代币</strong>、<strong>实际每代币价格（ETH）</strong>、
          <strong>初始市值（ETH）</strong>、<strong>完全稀释估值（ETH）</strong> 和{" "}
          <strong>LP 代币价值（ETH）</strong>，后面是所用的公式和一份简短的上线清单。编辑字段后结果不会自动刷新；请再次点击按钮。
          <strong>重置计算器</strong> 会清空所有内容。所有数值都以 ETH 计：工具不会获取 ETH 价格，它在你的浏览器中运行，不发起任何网络请求。
        </P>
        <SubSection title="期望价格是可选的">
          <P>
            你可以把 <strong>期望的初始价格</strong>{" "}
            留空；结果并不依赖于它。你得到的价格始终是 ETH 数量除以池中代币数量。当你输入目标价格时，结果还会显示{" "}
            <strong>达到期望价格所需的 ETH</strong>，按{" "}
            <C>ETH = target price × tokens for pool</C> 反向计算。例如，300,000,000 个池中代币以 0.00000005 ETH 的价格需要{" "}
            <C>15.0000</C> ETH，而输入 15 ETH 会显示价格为 <C>0.0000000500</C>。目标价格为零或负数时会显示{" "}
            <C>期望的初始价格必须是正数。其他结果不依赖于它。</C>，其他结果保持不变。
          </P>
        </SubSection>
      </Section>

      <Section title="每个数字是如何计算的">
        <Pre label="公式">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="计算示例">
          <Table
            head={["供应量", "池占比 %", "ETH", "池中代币", "价格（ETH）", "市值", "FDV", "LP 价值"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="结果所基于的假设">
        <List>
          <Item>
            <strong>只有池中的代币在流通。</strong>市值只计算池中的代币，所以它总是等于你添加的 ETH。如果团队、销售或空投代币在上线时就已解锁，真实的流通供应量和市值会更高。
          </Item>
          <Item>
            <strong>FDV 随分配比例变化。</strong>FDV 等于 ETH 数量乘以 100 再除以池占比：池中放 30% 时，它是 ETH 的 3.33 倍；放 100% 时，它等于市值。池占比小，就会在很少的流动性上得到很高的 FDV。
          </Item>
          <Item>
            <strong>LP 价值是 ETH 的两倍。</strong>在起始价格下，池中代币一侧的价值与 ETH 一侧相同。一旦开始交易，头寸的价值会随价格变动，而 ETH 很少的池子每笔交易都会让价格大幅波动。
            <ToolLink id="uniswap-price-calculator" locale="zh-Hans">Uniswap 价格计算器</ToolLink>{" "}
            可以显示某笔交易在这些储备上的价格影响。
          </Item>
          <Item>
            <strong>全价格区间的恒定乘积池。</strong>价格等于 ETH ÷ 代币数量，这一点适用于 Uniswap V2 风格的池子。在 V3 或 V4 池中，创建者直接设定起始价格，集中流动性头寸也不需要两侧满足这个比例。
          </Item>
        </List>
        <P>
          本工具只做算术运算。它不会告诉你某个供应量、分配比例或价格对一个项目来说是否合理。
        </P>
      </Section>

      <Section title="精度与输入限制">
        <List>
          <Item>
            <strong>价格保留 10 位小数。</strong>非常便宜的代币会被舍入为零：供应量为 1,000,000,000,000、池中放 50%、配对 1 ETH 时，价格显示为{" "}
            <C>0.0000000000</C>，而市值（<C>1.00</C>）和 FDV（<C>2.00</C>）仍然正确。如需更多位数，请自己用 ETH 除以池中代币数量。
          </Item>
          <Item>
            <strong>池中代币数量使用浏览器的数字格式</strong>，最多 3 位小数：1,000 的 33.3333% 显示为{" "}
            <C>333.333</C>。
          </Item>
          <Item>
            <strong>分配比例必须大于 0 且不超过 100。</strong>否则不会显示任何结果，分配条形图会显示{" "}
            <C>流动性池分配必须大于 0% 且不超过 100%。条形图限制在 0-100%。</C>{" "}
            条形图本身会被限制在这个范围内，所以 101% 会绘制为 <C>流动性池：100%</C> 和{" "}
            <C>剩余：0.0%</C>，绝不会出现负的剩余值。供应量和 ETH 必须为正数；否则不会显示任何结果。
          </Item>
        </List>
      </Section>

      <Section title="从计划到建池">
        <P>
          在{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          风格的交易所中，谁为一个新交易对添加第一笔流动性，谁就以存入的两种资产数量之比设定了它的价格。如果该交易对已经存在并有储备，router 会改为按现有比例添加流动性。第一笔存款会铸造{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> 个 LP 代币；<C>MINIMUM_LIQUIDITY</C>{" "}
          的 1,000 个单位会被永久锁定。
        </P>
        <P>
          合约以原始整数接收代币数量，所以 18 位精度的 300,000,000 个代币是 <C>300000000</C>{" "}
          后面跟 18 个零。<ToolLink id="token-decimals-converter" locale="zh-Hans">代币精度转换器</ToolLink>{" "}
          可以完成这个转换，<ToolLink id="gas-estimator" locale="zh-Hans">gas 价格估算器</ToolLink>{" "}
          可以帮你为部署和添加流动性的交易预留 ETH。
        </P>
        <P>
          更多工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">所有 Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "流动性池中代币的起始价格是如何设定的？",
      answer:
        "在 Uniswap V2 这样的恒定乘积池中，由第一笔流动性设定：价格等于存入的 ETH 除以存入的代币数量。10 ETH 配 300,000,000 个代币，得到每个代币约 0.0000000333 ETH。",
    },
    {
      question: "为什么初始市值总是等于 ETH 数量？",
      answer:
        "计算器假设上线时只有池中的代币在流通。市值是这些代币乘以价格，而价格是 ETH 除以同样这些代币，所以结果就是 ETH 数量。如果上线时还有其他代币已解锁，真实市值会更高。",
    },
    {
      question: "这里的市值和 FDV 有什么区别？",
      answer:
        "市值只计算池中的代币；完全稀释估值按相同价格计算全部供应量。池中放入 30% 的供应量时，FDV 是市值的 100 / 30 倍，约 3.33 倍。",
    },
    {
      question: "期望的初始价格会改变结果吗？",
      answer:
        "不会。它是可选的，显示的价格始终是 ETH 数量除以池中代币数量。如果你输入了期望价格，计算器还会显示以该价格起步所需的 ETH，即目标价格乘以池中代币数量：300,000,000 个池中代币以 0.00000005 ETH 的价格需要 15 ETH。",
    },
  ],
};
