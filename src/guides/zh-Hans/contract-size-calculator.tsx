import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "智能合约大小计算器（EIP-170 24 KB 上限）",
  features: [
    "计算十六进制字节码的字节大小，带不带 0x 前缀均可",
    "显示占 EIP-170 24,576 字节上限的比例以及剩余字节数",
    "三个状态级别，接近上限时给出优化建议",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="测量合约字节码的大小">
        <P>
          把十六进制内容粘贴到 <strong>合约字节码（Hex）</strong> 中，然后点击{" "}
          <strong>计算大小</strong>。工具会去掉开头的 <C>0x</C>，检查其余部分是否为位数为偶数的十六进制，并把每两位十六进制数字算作一个字节。你会得到以字节和 KB 表示的大小、一个相对 24,576 字节上限的进度条、<strong>当前大小</strong>{" "}
          以及 <strong>剩余</strong> 字节数。
        </P>
        <P>
          举一个可以自行验证的小例子，ERC-1167 最小代理的运行时代码是 45 字节：
        </P>
        <Pre label="输入与结果">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

合约大小在安全范围内
45 字节（0.04 KB）   大小上限进度 0.2%   剩余 24531 字节
`}</Pre>
        <P>
          所有计算都在你的浏览器中完成。你的字节码不会被发送到任何地方，也不会被存储。本工具只测量编译后的字节码；它不会根据 Solidity 源码估算大小，因为真实大小取决于编译器版本、优化器以及所有继承的合约和库。
        </P>
      </Section>

      <Section title="EIP-170 上限及其计算范围">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext> 自 Spurious Dragon 分叉起在 Ethereum 上生效，规定当合约创建返回的代码长度超过{" "}
          <C>0x6000</C> 字节（即 24,576 字节）时创建失败。这段返回的代码就是运行时代码，也就是最终存放在合约地址上的字节。恰好 24,576 字节的合约仍然可以部署；多一个字节就不行。
        </P>
        <P>
          运行构造函数的创建代码（initcode）自 Shanghai 起有自己更大的上限：
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext>{" "}
          把它限制为代码上限的两倍，即 49,152 字节。本工具只与 24,576 比较，所以请粘贴运行时代码以得到有意义的结果：
        </P>
        <Table
          caption="在哪里找到运行时字节码"
          head={["来源", "字段或命令"]}
          rows={[
            ["Hardhat 构建产物", <C key="h">deployedBytecode</C>],
            ["Foundry 构建产物（out/<File>.sol/<Contract>.json）", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["已部署的合约", <><C>eth_getCode</C>，或使用 Foundry 的 <C>cast code</C></>],
          ]}
        />
        <P>
          构建产物中的 <C>bytecode</C>{" "}
          字段是创建代码。它比运行时代码更长，因为其中还包含构造函数和一份运行时代码的副本，所以测量它会高估 EIP-170 检查的大小。追加在运行时代码末尾的 Solidity 元数据（见{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity 文档</Ext>
          ）属于已部署代码的一部分，也计入上限。
        </P>
      </Section>

      <Section title="状态级别是如何划分的">
        <Table
          caption="计算器使用的状态阈值"
          head={["字节大小", "显示的状态"]}
          rows={[
            ["低于 20,480", "合约大小在安全范围内"],
            ["20,480 到 24,576", "合约接近大小上限 - 建议进行优化"],
            ["24,577 及以上", "合约超出 24KB 上限，部署将会失败！"],
          ]}
        />
        <P>
          上限是包含边界的，所以红色状态意味着合约无法部署：24,576 字节显示黄色状态，进度 100.0%，剩余 0 字节；24,577 字节是第一个显示为红色的大小。超出安全范围时，工具还会列出优化建议和简短的代码示例，其中包括一段 Hardhat 代码片段，它从构建产物中读取{" "}
          <C>deployedBytecode</C>，先去掉 <C>0x</C> 再把长度除以二。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>十六进制中间有空格或换行。</strong>只有开头和结尾的空白会被去除；其他任何空白都会返回{" "}
            <C>字节码必须是有效的十六进制</C>。
          </Item>
          <Item>
            <strong>未链接的库。</strong>仍带有 <C>__$...$__</C>{" "}
            链接占位符的字节码不是十六进制，也会得到同样的错误。请先链接库，或者用一个长度相同的 20 字节地址替换占位符。
          </Item>
          <Item>
            <strong>复制不完整。</strong>位数为奇数的十六进制，例如 <C>0x123</C>，会被拒绝并提示{" "}
            <C>字节码的十六进制位数为奇数</C>，因为字节码很可能缺失了一部分。
          </Item>
          <Item>
            <strong>轻信本地测试结果。</strong>开发网络可以解除上限，例如 Hardhat 的{" "}
            <C>allowUnlimitedContractSize</C> 选项或 Anvil 的 <C>--disable-code-size-limit</C>。在那里能部署的合约，在公链上仍然可能失败。
          </Item>
        </List>
      </Section>

      <Section title="把大小降到上限以下">
        <P>
          启用优化器并设置较低的 <C>runs</C> 值，会优先生成更小的代码，而不是更便宜的调用。用自定义错误代替{" "}
          <C>require</C>{" "}
          字符串可以把这些字符串从字节码中移除。把代码移到外部库函数或独立的合约中（例如放在代理后面，或作为 facet），可以把大小分摊到多次部署中。每次修改后都要重新测量；使用 Foundry 时，
          <C>forge build --sizes</C> 会打印项目中每个合约的运行时代码和 initcode 大小。
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          要查看两次构建之间哪些字节发生了变化，可以用{" "}
          <ToolLink id="bytecode-differ" locale="zh-Hans">字节码比较器</ToolLink>{" "}
          比较两段字节码。如果你把合约拆分到代理后面，请用{" "}
          <ToolLink id="delegatecall-analyzer" locale="zh-Hans">Delegatecall 存储分析器</ToolLink>{" "}
          检查代理和实现合约的存储布局，并用{" "}
          <ToolLink id="proxy-implementation-checker" locale="zh-Hans">代理实现检查器</ToolLink>{" "}
          找到已部署代理的实现合约，以测量真正运行的代码。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 上智能合约的最大大小是多少？",
      answer:
        "运行时代码最多 24,576 字节（0x6000），由 EIP-170 规定。恰好 24,576 字节的合约可以部署；更长的会导致创建失败。自 Shanghai 起，EIP-3860 还把创建代码（initcode）限制为 49,152 字节。",
    },
    {
      question: "我应该粘贴 bytecode 还是 deployedBytecode？",
      answer:
        "请粘贴运行时代码：Hardhat 构建产物中的 deployedBytecode、Foundry 构建产物中的 deployedBytecode.object，或已部署合约的 eth_getCode 结果。bytecode 字段是创建代码，其中还包含构造函数，所以会高估 EIP-170 检查的大小。",
    },
    {
      question: "计算器是如何计算字节数的？",
      answer:
        "它去掉开头的 0x，检查其余部分是否为位数为偶数的十六进制，然后把十六进制位数除以二。结果与 24,576 字节比较，得出百分比和剩余字节数。",
    },
    {
      question: "它能根据 Solidity 源码估算大小吗？",
      answer:
        "不能。编译后代码的大小取决于编译器版本、优化器设置、导入和继承，所以任何根据源码行数做出的估算都会产生误导。请编译合约并粘贴它的运行时字节码，或者使用 Foundry 运行 forge build --sizes。",
    },
    {
      question: "如何减小合约大小？",
      answer:
        "启用优化器并设置较低的 runs 值，用自定义错误替换 revert 字符串，删除未使用的代码，并把逻辑移到外部库或代理后面的独立合约中。每次修改后都重新测量。",
    },
  ],
};
