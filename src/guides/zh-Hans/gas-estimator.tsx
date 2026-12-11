import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH 转账 (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 转账 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX 兑换 (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["合约交互 (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum Gas 费计算器",
  features: [
    "根据 gas limit、gas 价格和 ETH 价格计算以 gwei、ETH 和 USD 表示的交易手续费",
    "为 ETH 转账、ERC-20 转账、DEX 兑换、NFT 转移和合约调用预设 gas limit",
    "10、20、50 和 100 gwei 的 gas 价格预设",
    "可选的自定义 gas limit",
    "精确的 bigint 运算，L2 上极小的手续费也不会显示为零",
    "边输入边更新结果",
  ],
  body: (
    <>
      <Section title="估算交易手续费">
        <P>选择交易类型，输入 gas 价格和 ETH 价格，然后查看结果：</P>
        <List ordered>
          <Item>
            <strong>交易类型</strong> 设置一个典型的 gas limit：<strong>ETH 转账</strong>{" "}
            21,000，<strong>ERC20 转账</strong> 65,000，<strong>NFT 转移</strong> 100,000，
            <strong>DEX 兑换</strong> 150,000，<strong>合约交互</strong> 200,000。
          </Item>
          <Item>
            <strong>Gas 价格（Gwei）</strong> 是每单位 gas 的价格。下方的按钮可以填入{" "}
            <strong>低</strong>（10）、<strong>中</strong>（20）、<strong>高</strong>（50）或 <strong>极高</strong>（100）。
          </Item>
          <Item>
            <strong>ETH 价格（USD）</strong> 用于把手续费换算成美元。
          </Item>
          <Item>
            如果你知道真实的数值，例如来自 <C>eth_estimateGas</C> 或以往的交易，<strong>自定义 Gas Limit（可选）</strong> 会替换预设的 limit。它的占位符会显示被替换的预设值，例如 <C>默认：21,000</C>。
          </Item>
        </List>
        <P>
          <strong>Gas Limit</strong>、<strong>总计 Gwei</strong>、<strong>总计 ETH</strong> 和{" "}
          <strong>总计 USD</strong> 会边输入边更新。<strong>重置</strong> 会恢复为 20 gwei、$2,500 的 ETH 转账，且不带自定义 limit。
        </P>
        <P>
          工具不会查询任何数据。gas 价格和 ETH 价格都是你自己输入的数字，初始值 20 gwei 和 $2,500 只是默认值，并非当前的网络或市场数据。计算在你的浏览器中进行，不发起网络请求。
        </P>
      </Section>

      <Section title="手续费的计算方法">
        <Pre label="公式">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="计算示例">
          <P>使用以下示例输入，工具会显示：</P>
          <Table
            head={["交易类型", "Gwei", "ETH 价格", "总计 Gwei", "总计 ETH", "总计 USD"]}
            rows={exampleRows}
          />
          <P>
            一笔 20 gwei 的普通 ETH 转账花费 420,000 gwei，即 0.00042 ETH，与 ETH 的价格无关。只有美元一栏取决于你输入的 ETH 价格。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP-1559 下的 gas 价格">
        <P>
          自 <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> 起，交易不再设置单一的 gas 价格，而是设置 <C>maxFeePerGas</C> 和{" "}
          <C>maxPriorityFeePerGas</C>，实际支付的每单位 gas 价格是区块的 base fee 加上优先费（小费），且不会超过 <C>maxFeePerGas</C>。base fee 会被销毁，小费则归区块提议者所有。
        </P>
        <P>
          本工具只有一个 <strong>Gas 价格（Gwei）</strong> 字段。要估算一笔交易的花费，请输入 base fee 加上你打算支付的小费。要查看它最多可能花费多少，请输入你的 <C>maxFeePerGas</C>。{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org 的 gas 页面</Ext>{" "}
          对手续费市场有更深入的讲解。
        </P>
        <SubSection title="Gas limit 与实际消耗的 gas">
          <P>
            你支付的是交易实际消耗的 gas，而不是它的 limit；未用完的部分不收费。limit 只限制可花费的上限，gas 耗尽的交易会回滚，但仍需为已消耗的 gas 付费。工具用 limit 相乘，所以如果自定义 limit 设得很宽裕，显示的是上限，而不是可能的手续费。
          </P>
          <P>
            只有向无代码地址进行的普通 ETH 转账所需的 21,000 gas 是固定的。其他预设只是粗略的典型值：真实的 ERC-20 转账、兑换或 NFT 转移消耗的 gas 会因合约、路由和存储状态而多或少。写入一个原本为零的存储槽（例如第一次向新持有人转账）比更新一个已有值的存储槽花费更多。
          </P>
        </SubSection>
      </Section>

      <Section title="精度与限制">
        <List>
          <Item>
            <strong>每个总计都来自以 wei 计的精确手续费。</strong>工具像 viem 的 <C>parseGwei</C> 一样，以 <C>bigint</C> wei 计算 gas limit 乘以 gas 价格，只在格式化显示数字时才进行舍入。因此 ETH 和 USD 的总计始终描述的是同一金额：0.5 gwei 时一笔转账显示 <C>0.0000105</C> ETH，按 $2,500 计算是 $0.02625，显示为 <C>$0.03</C>。
          </Item>
          <Item>
            <strong>总计 ETH 是精确值。</strong>它会显示到 wei 的每一位，所以 L2 上常见的极低 gas 价格也不会被舍入掉：0.1 gwei 的转账是 2,100 gwei，显示 <C>0.0000021</C> ETH；0.001 gwei 时显示 <C>0.000000021</C> ETH。
          </Item>
          <Item>
            <strong>总计 USD 舍入到分，低于一分时保留 3 位有效数字。</strong>按 $2,000 计算，0.1 gwei 的转账显示 <C>$0.0042</C> 而不是 $0.00；按 $2,500 计算，0.001 gwei 的转账显示 <C>$0.0000525</C>。一分及以上的金额按四舍五入保留两位小数。
          </Item>
          <Item>
            <strong>总计 Gwei 保留所有小数</strong>，并按浏览器的数字格式加上千位分隔符：0.123456 gwei × 21,000 在英文格式下显示 <C>2,592.576</C>。超过 9 位小数的 gas 价格会像{" "}
            <C>parseGwei</C> 那样舍入到最接近的 wei。
          </Item>
          <Item>
            <strong>自定义 gas limit 为整数。</strong>小数部分会被截掉（
            <C>21000.9</C> 按 21,000 使用），空值、零或负数会回退到预设值。
          </Item>
          <Item>
            <strong>价格为空时按零计算。</strong>清空 gas 价格或 ETH 价格后总计为 0，而不会报错。负数或格式错误的价格同样按零计算。
          </Item>
          <Item>
            <strong>不包括 L1 数据费。</strong>Optimism、Arbitrum 或 Base 等 rollup 除了 L2 执行 gas 之外，还会对把交易数据发布到 Ethereum 收费。本工具只计算 gas 乘以 gas 价格。
          </Item>
        </List>
      </Section>

      <Section title="在代码中获取真实数值">
        <P>
          要得到精确的估算，请向节点查询一次调用所需的 gas 以及当前的手续费建议。使用 <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>：
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          使用 Foundry 时，<C>cast gas-price</C> 和 <C>cast base-fee</C> 可以读取当前价格，
          <C>cast estimate</C> 会返回一次调用将消耗的 gas。把这些数字粘贴到工具中，即可换算为 ETH 和 USD。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>在 wei、gwei 和 ETH 之间换算 gas 价格或手续费。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="transaction-decoder" locale="zh-Hans">交易解码器</ToolLink>读取已签名交易中的 gas limit 和手续费字段。
          </Item>
        </List>
        <P>
          更多工具请查看<PageLink href="/?category=web3" locale="zh-Hans">全部 Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 交易手续费是怎么计算的？",
      answer:
        "用交易消耗的 gas 乘以每单位 gas 的价格。在 20 gwei 下，一笔 21,000 gas 的普通 ETH 转账花费 420,000 gwei，即 0.00042 ETH。在 EIP-1559 下，每单位 gas 的价格是 base fee 加上优先费。",
    },
    {
      question: "一笔 ETH 转账消耗多少 gas？",
      answer:
        "向无代码地址进行的普通 ETH 转账恰好消耗 21,000 gas。向合约转账、ERC-20 转账和兑换会消耗更多，具体数量取决于合约。",
    },
    {
      question: "这个 gas 估算器使用实时的 gas 价格或 ETH 价格吗？",
      answer:
        "不使用。gas 价格和 ETH 价格都由你自己输入；默认的 20 gwei 和 2,500 USD 只是初始值。工具不发起任何网络请求。",
    },
    {
      question: "我需要为整个 gas limit 付费吗？",
      answer:
        "不需要。你只为实际消耗的 gas 付费，limit 中剩余的部分不收费。如果交易 gas 耗尽，它会回滚，但仍需为已消耗的 gas 付费。",
    },
  ],
};
