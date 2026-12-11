import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "1 个 ether"],
  ["0.01", "10000000", "10000000000000000", "一笔小额转账"],
  ["0.00000002", "20", "20000000000", "20 gwei 的 gas 价格"],
  ["0.000021", "21000", "21000000000000", "按 1 gwei 计算的 21,000 gas，即一笔普通转账的手续费"],
  ["0.000000000000000001", "0.000000001", "1", "可能的最小数量"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH 单位转换器：Wei、Gwei 和 Ether",
  features: [
    "输入时即可在 wei、gwei 和 ETH 之间双向转换",
    "基于 bigint 的精确整数运算，没有浮点舍入",
    "严格校验输入：无效值和小于 1 wei 的小数会显示错误",
    "没有上限，可达到甚至超过 uint256 最大值",
    "每个字段都有复制按钮，另有重置按钮",
  ],
  body: (
    <>
      <Section title="转换 wei、gwei 和 ETH">
        <P>
          转换器有三个字段：<strong>Wei</strong>、<strong>Gwei (Shannon)</strong> 和 <strong>ETH (Ether)</strong>。在任意一个字段中输入数量，另外两个会随每次按键更新；没有转换按钮。每个字段都有复制按钮，<strong>重置</strong>会把三个字段都恢复为 <C>0</C>。清空某个字段也有同样的效果。
        </P>
        <P>
          计算使用 viem 的 <C>parseUnits</C>（分别取 18 位和 9 位小数，与 <C>parseEther</C> 和 <C>parseGwei</C> 的做法相同）以及 <C>formatEther</C> 和 <C>formatGwei</C>，它们都基于以 wei 为单位的 <C>bigint</C> 整数。输入会先经过校验，所以 viem 永远不需要舍入。无论数值多大，结果都是精确的，也不会引入浮点误差。所有操作都在你的浏览器中完成，不发出网络请求。
        </P>
      </Section>

      <Section title="以太坊的计量单位">
        <P>
          Wei 是 ether 的最小单位，也是协议唯一认识的单位：余额、转账金额和手续费都以 wei 的整数存储。Gwei 和 ether 是显示单位，在 <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">ethereum.org</Ext> 上被定义为 10 的幂：
        </P>
        <Table
          head={["单位", "折合 wei", "折合 ETH", "典型用途"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "交易、合约和 RPC 响应中的原始数值"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "gas 价格和手续费"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "展示给用户的余额和金额"],
          ]}
        />
        <P>
          还有一些旧名称，例如 szabo（10^12 wei）和 finney（10^15 wei），但如今很少使用，工具只提供上面这三种单位。
        </P>
        <SubSection title="常见换算">
          <P>在任意一列中输入数值，工具会填好另外两列：</P>
          <Table head={["ETH", "Gwei", "Wei", "含义"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="字段接受哪些输入">
        <List>
          <Item>
            <strong>普通的非负十进制数。</strong>ETH 和 Gwei 字段接受数字和最多一个小数点，也包括输入过程中的不完整内容，例如 <C>1.</C> 或 <C>.5</C>。Wei 字段只接受数字，因为不存在比 1 wei 更小的单位。
          </Item>
          <Item>
            <strong>无效输入会显示错误。</strong>科学计数法（<C>1e18</C>）、千位分隔符或小数逗号（<C>1,5</C>）、负号（<C>-0.5</C>）或开头的空格都会保留在字段中，字段被标记为无效，并在下方显示 <C>请输入非负的十进制数，只能使用数字和最多一个小数点。</C>在值重新有效之前，另外两个字段会被清空。在 Wei 字段中，小数点、符号或 <C>0x</C> 十六进制会显示 <C>Wei 必须是仅由数字组成的非负整数。</C>要转换 RPC 响应中的十六进制值，请先用<ToolLink id="number-base" locale="zh-Hans">进制转换器</ToolLink>把它转换为十进制。
          </Item>
          <Item>
            <strong>小数位过多会报错，而不是舍入。</strong>ETH 有 18 位小数，gwei 有 9 位，不存在比 1 wei 更小的数量。输入 <C>0.0000000000000000015</C> ETH（19 位小数），工具会显示 <C>小数位过多：ETH 最多 18 位。更小的数量无法用 wei 表示。</C>而不是结果；输入 <C>0.0000000005</C> gwei 也会显示同样的提示，只是针对 Gwei，最多 9 位。viem 的 <C>parseEther</C> 和 <C>parseGwei</C> 会悄悄把它们舍入为 2 wei 和 1 wei。末尾的零不计入：<C>1.0000000000</C> gwei 就是 <C>1000000000</C> wei。
          </Item>
          <Item>
            <strong>没有上限。</strong>最大的 <C>uint256</C>，即 2^256 - 1 wei，可以转换为 <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH，一位数字都不会丢失。
          </Item>
        </List>
      </Section>

      <Section title="为什么 wei 运算需要整数而不是浮点数">
        <P>
          JavaScript 的 <C>number</C> 是 64 位浮点数。它只能精确表示不超过 2^53 - 1（<C>9007199254740991</C>）的整数，以 wei 计大约只有 0.009 ETH。超过这个范围就会丢失数字：<C>Number(&quot;1000000000000000001&quot;)</C> 的结果是 <C>1000000000000000000</C>。十进制小数同样无法精确表示，所以先相乘再转换会得到错误的 wei 数量：
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          输入和显示时把金额保存为字符串，其他所有场合都用 <C>bigint</C>（在 Solidity 中用 <C>uint256</C>）。转换器采用的正是这种做法，所以它的输出可以放心粘贴到交易或测试中。
        </P>
      </Section>

      <Section title="在代码中转换单位">
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>，可以完成与工具相同的转换：
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity 为数字字面量提供了 <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">ether 单位后缀</Ext>：<C>1 ether == 1e18</C>、<C>1 gwei == 1e9</C> 和 <C>1 wei == 1</C>。<C>finney</C> 和 <C>szabo</C> 后缀已在 Solidity 0.7.0 中移除。使用 Foundry 时，<C>cast to-wei 0.01 ether</C> 和 <C>cast from-wei 21000000000000</C> 可以在命令行中完成同样的转换。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            ERC-20 代币有自己的小数位数，通常不是 18（USDC 用的是 6）。对这些代币请使用<ToolLink id="token-decimals-converter" locale="zh-Hans">代币小数位转换器</ToolLink>。
          </Item>
          <Item>
            要把以 gwei 计的 gas 价格换算成以 ETH 和 USD 计的手续费，请使用 <ToolLink id="gas-estimator" locale="zh-Hans">gas 价格估算器</ToolLink>。
          </Item>
          <Item>
            要读取原始交易中十六进制的 <C>value</C> 或 <C>gasPrice</C>，请使用<ToolLink id="transaction-decoder" locale="zh-Hans">交易解码器</ToolLink>或<ToolLink id="number-base" locale="zh-Hans">进制转换器</ToolLink>。
          </Item>
        </List>
        <P>
          更多内容请查看<PageLink href="/?category=web3" locale="zh-Hans">全部 Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "1 ETH 等于多少 wei？",
      answer:
        "1 ETH 等于 10^18 wei，即 1,000,000,000,000,000,000 wei。Wei 是 ether 的最小单位，链上所有金额都以 wei 的整数存储。",
    },
    {
      question: "1 ETH 等于多少 gwei？",
      answer:
        "1 ETH 等于 10^9 gwei，即 1,000,000,000 gwei，而 1 gwei 等于 10^9 wei。gas 价格通常以 gwei 为单位报价。",
    },
    {
      question: "如果输入的小数位超过单位允许的位数，会发生什么？",
      answer:
        "转换器会显示错误而不是舍入，因为不存在比 1 wei 更小的数量。ETH 最多允许 18 位小数，gwei 最多 9 位，所以 0.0000000000000000015 ETH 或 0.0000000005 gwei 会被拒绝。viem 的 parseEther 和 parseGwei 则会把它们舍入为 2 wei 和 1 wei。",
    },
    {
      question: "这个转换器可以用于 ERC-20 代币吗？",
      answer:
        "只适用于 18 位小数的代币，例如 DAI 或 WETH。像 USDC（6 位小数）或 WBTC（8 位小数）这样的代币需要一个可以设置小数位数的转换器，例如代币小数位转换器。",
    },
  ],
};
