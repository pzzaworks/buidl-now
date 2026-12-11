import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "代币精度转换器：可读数量与原始单位互转",
  features: [
    "将人类可读的代币数量转换为原始整数单位",
    "将原始单位转换回人类可读的数量",
    "支持 0 到 77 之间的任意 decimals 值",
    "使用 viem 的 parseUnits 和 formatUnits 进行精确的 bigint 转换，不涉及浮点数",
    "对无效输入以及小数位数超过代币精度的情况给出清晰的错误提示",
    "两个结果都带有复制按钮",
  ],
  body: (
    <>
      <Section title="代币数量与原始单位互相转换">
        <P>
          把 <strong>精度</strong> 设为代币的 <C>decimals()</C> 值（默认为 18），然后选择两个方向之一：
        </P>
        <List ordered>
          <Item>
            <strong>可读格式 → 原始值</strong>：在{" "}
            <strong>数量（可读格式）</strong> 中输入数量，然后点击 <strong>转换为原始值</strong>。结果显示在 <strong>原始数量（类 Wei）</strong> 中。
          </Item>
          <Item>
            <strong>原始值 → 可读格式</strong>：点击 <strong>转换为可读格式</strong>。它会读取 <strong>原始数量（类 Wei）</strong> 字段，你也可以直接编辑该字段或粘贴内容，例如 <C>balanceOf</C> 的结果，然后把结果写入{" "}
            <strong>可读格式数量</strong>。
          </Item>
        </List>
        <P>
          更改 decimals 后，结果不会自动更新；请再次点击按钮。
          <strong>重置</strong> 会清空数量，并把 decimals 恢复为 18。转换使用 viem 的 <C>parseUnits</C> 和 <C>formatUnits</C> 对 <C>bigint</C>{" "}
          值进行运算，因此无论数字有多长都是精确的。输入无效时，按钮下方会显示错误提示，而不是结果。转换在你的浏览器中进行，不发起网络请求。
        </P>
      </Section>

      <Section title="什么是代币精度">
        <P>
          ERC-20 合约把每个余额和转账金额都存储为无符号整数。{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> 中可选的 <C>decimals()</C> 函数告诉钱包和应用，在显示这个整数时应该把小数点放在哪里。标准把它标记为可选，仅用于提升易用性；<C>balanceOf</C>、<C>transfer</C> 和{" "}
          <C>approve</C> 始终接收和返回原始整数。
        </P>
        <Pre label="公式">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="常见代币的精度">
          <P>
            以下是 Ethereum 主网上主要合约的精度，并附有工具针对每个代币给出的一个转换结果：
          </P>
          <Table head={["代币", "精度", "可读数量", "原始数量"]} rows={tokenRows} />
          <P>
            反过来，精度为 6 时原始值 <C>1234567</C> 是 <C>1.234567</C>，精度为 18 时原始值{" "}
            <C>1</C> 是 <C>0.000000000000000001</C>。代币在其他链上的跨链桥版本或重新部署的版本可能使用与原版不同的精度，所以请从你实际使用的那个合约读取 <C>decimals()</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="转换器如何处理边界情况">
        <List>
          <Item>
            <strong>只接受普通的非负十进制数。</strong>使用数字和最多一个小数点；<C>1.</C> 和 <C>.5</C> 这样的不完整形式也可以。其他任何形式，例如{" "}
            <C>1,5</C>、<C>1e3</C>、<C>1.2.3</C> 或 <C>-0.5</C>，都会显示错误{" "}
            <C>请输入非负的十进制数，只能使用数字和最多一个小数点，例如 1.5。</C>{" "}
            并且结果保持为空。原始值字段只接受数字，所以在其中输入 <C>1.5</C>、
            <C>-1</C> 或 <C>0x10</C> 会显示{" "}
            <C>请以仅由数字组成的非负整数输入原始数量。</C>
          </Item>
          <Item>
            <strong>多余的小数位会报错，绝不会被悄悄截断。</strong>精度为 6 时输入{" "}
            <C>1.2345678</C> 会显示{" "}
            <C>小数位过多：此代币有 6 位小数。请删除多余的数字；转换器不会四舍五入。</C>{" "}
            而不是结果，精度为 0 时输入 <C>1.9</C> 也是如此。viem 的{" "}
            <C>parseUnits</C> 会把同样的输入舍入为 <C>1234568</C>；而本转换器要求你自己决定保留哪些数字。末尾的零不计入：精度为 6 时 <C>1.50000000</C> 是 <C>1500000</C>。
          </Item>
          <Item>
            <strong>多余的零会被去掉。</strong>转换为可读格式时，会去掉小数部分末尾的零和原始值开头的零：精度为 6 时原始值 <C>1000000</C> 是{" "}
            <C>1</C>，精度为 2 时原始值 <C>000123</C> 是 <C>1.23</C>。
          </Item>
          <Item>
            <strong>decimals 是 0 到 77 之间的整数。</strong>其他任何值，包括 <C>6.5</C> 这样的小数，都会显示 <C>无效的精度（0-77）</C>。77 这个上限源自 <C>uint256</C>：它的最大值 2^256 - 1 有 78 位数字（约为 1.16 × 10^77），所以精度为 77 时，一个代币最多只能持有约 1.16 个完整代币。
          </Item>
        </List>
      </Section>

      <Section title="使用精度时的常见错误">
        <List>
          <Item>
            <strong>想当然地认为是 18。</strong>把 <C>parseEther(&quot;100&quot;)</C> 传给 USDC 转账，请求的是 100 × 10^12 USDC。务必使用代币自己的精度。
          </Item>
          <Item>
            <strong>比较不同代币的原始数量。</strong>原始值 <C>1000000</C> 是 1 USDC，却只有 0.000000000001 WETH。在比较或相除之前，请把两者都换算为可读单位，或者缩放到相同的精度。
          </Item>
          <Item>
            <strong>浮点数。</strong>在 JavaScript 的 <C>number</C> 上计算{" "}
            <C>amount * 10 ** decimals</C>，对于 18 位精度的代币会丢失精度。请像本工具和 viem 那样，用字符串和{" "}
            <C>bigint</C> 保存数量。
          </Item>
          <Item>
            <strong>在 Solidity 中过早做除法。</strong>整数除法会截断，所以在不同精度之间缩放数量时，请先乘后除。
          </Item>
        </List>
      </Section>

      <Section title="在代码中转换">
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> 时，从合约读取精度，再把它传给 <C>parseUnits</C> 和 <C>formatUnits</C>：
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>在 Solidity 中，用代币的精度进行缩放，并且先做乘法：</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            对于 ETH 本身，要并排查看 wei 和 gwei，请使用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>。
          </Item>
          <Item>
            要把原始数量放进 calldata，例如用于 <C>transfer(address,uint256)</C>，请使用 <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器</ToolLink>；要从交易中读回原始数量，请使用 <ToolLink id="transaction-decoder" locale="zh-Hans">交易解码器</ToolLink>。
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
      question: "什么是 ERC-20 代币精度？",
      answer:
        "精度（decimals）告诉钱包应该把小数点放在哪里。代币以整数存储数量，精度为 6 时，原始值 1000000 显示为 1 个代币。decimals() 函数只影响显示；合约中的运算始终使用原始整数。",
    },
    {
      question: "USDC、WBTC 和 DAI 的精度是多少？",
      answer:
        "在 Ethereum 主网上，USDC 和 USDT 的精度为 6，WBTC 为 8，DAI 和 WETH 为 18。其他链上的版本可能不同，所以请从你使用的合约读取 decimals()。",
    },
    {
      question: "如何把代币数量转换为原始值？",
      answer:
        "把数量乘以 10 的代币精度次方。精度为 6 时 100 USDC 是 100000000，精度为 18 时 1.5 DAI 是 1500000000000000000。上面的转换器会精确完成这一计算，不会产生浮点误差。",
    },
    {
      question: "如果输入的小数位数超过代币精度会怎样？",
      answer:
        "本转换器会显示错误而不是结果，所以精度为 6 时输入 1.2345678 会被拒绝，而不是被截断为 1234567 或被舍入。viem 的 parseUnits 会把同样的输入悄悄舍入为 1234568，所以转换前请检查数字。",
    },
  ],
};
