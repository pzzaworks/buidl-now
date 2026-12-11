import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall 存储冲突分析器",
  features: [
    "按 Solidity 的打包规则为状态变量分配槽和偏移",
    "计算映射、数组、结构体、枚举、字符串和合约类型的大小",
    "跳过不占槽的 constant、immutable 和 transient 变量",
    "标记代理与实现中共享同一存储的不同变量",
    "标记同一位置上变量之间的类型不匹配",
    "检测 __gap 数组并报告它预留了多少个槽",
    "给出安全、警告或危险的结论以及建议",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="检查代理及其实现是否存在槽冲突">
        <P>
          把代理的状态变量粘贴到<strong>代理合约源代码（或 ABI）</strong>中，把实现的状态变量粘贴到<strong>实现合约源代码（或 ABI）</strong>中，然后点击<strong>分析存储布局</strong>。结果会显示<strong>安全得分</strong>、发现的冲突、一个<strong>存储布局对比</strong>（列出它识别出的每个变量的槽、偏移和大小），以及一份建议列表。
        </P>
        <P>
          分析是一个在你的浏览器中运行的文本解析器。源代码不会被编译，不会发送到任何地方，也不会被存储。
        </P>
      </Section>

      <Section title="为什么 delegatecall 会共享存储">
        <P>
          <C>delegatecall</C> 会在调用者的存储上执行另一个合约的代码，并沿用调用者的 <C>msg.sender</C> 和 <C>msg.value</C>。代理用它在代理自己的状态上运行实现的代码。存储按槽编号寻址，而不是按变量名：实现的第一个变量位于代理的槽 0，不管代理自己在那里存了什么。每个变量分到哪个槽由 <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">Solidity 存储布局规则</Ext>决定。
        </P>
        <P>
          早期的代理把实现地址声明为普通变量，所以它位于槽 0，并被实现覆盖。这正是工具检查的情况：
        </P>
        <Pre label="输入">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="结果">{`
安全得分：危险
存储冲突（3）
槽 0  高  存储冲突，槽 0：_implementation（代理）与 _value（实现）冲突
槽 1  高  存储冲突，槽 1：_owner（代理）与 _admin（实现）冲突
槽 0  中  类型不匹配，槽 0：_implementation（address）与 _value（uint256）
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> 解决了这个问题，它把代理自己的数据移到远离 0 的伪随机槽中。标准的 EIP-1967 代理不声明任何普通状态变量，所以代理字段可以是空的 <C>contract Proxy {"{}"}</C>。此时一个带有 <C>uint256 public total;</C> 和 <C>uint256[50] private __gap;</C> 的实现会得到<strong>安全</strong>，并显示“检测到存储间隙：预留了 50 个槽用于未来变量”。
        </P>
      </Section>

      <Section title="结论是如何得出的">
        <Table
          caption="每种安全得分背后的条件"
          head={["安全得分", "条件"]}
          rows={[
            ["危险", "代理的某个变量与实现中另一个不同的变量共享存储字节（高）"],
            ["警告", "只有同一位置上变量之间的类型不匹配（中）"],
            ["安全", "没有冲突"],
          ]}
        />
        <P>
          两边声明的同一个变量，名称和类型相同、位于相同的槽和偏移，属于共享存储而不是冲突，所以两个完全相同的布局会得到<strong>安全</strong>。缺少 <C>__gap</C> 不会改变结论，只会多一条建议添加它的提示。
        </P>
      </Section>

      <Section title="槽是如何分配的">
        <P>
          工具按顺序读取你粘贴的合约中的状态变量，并遵循 <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">Solidity 存储布局规则</Ext>。带或不带可见性关键字的声明都会计入；函数内部的局部变量、注释和字符串内容则不计入。
        </P>
        <List>
          <Item>
            值类型按声明顺序打包：<C>bool</C> 和枚举占 1 字节，<C>address</C> 以及合约或接口类型占 20 字节，<C>uintN</C> 占 N/8 字节，<C>bytesN</C> 占 N 字节，用户定义值类型的大小与其底层类型相同。放不进当前槽剩余空间的变量会从下一个槽开始，所以 <C>uint128 a; uint128 b;</C> 共享槽 0，偏移分别为 0 和 16。
          </Item>
          <Item>
            映射、动态数组、<C>string</C> 和 <C>bytes</C> 各占一整个槽。
          </Item>
          <Item>
            结构体和定长数组从新槽开始并占用整槽，紧随其后的变量也从新槽开始。因此，位于槽 2 的 <C>bool public paused;</C> 之后的 <C>uint256[49] private __gap</C> 从槽 3 开始，并报告“检测到存储间隙：预留了 49 个槽用于未来变量”。
          </Item>
          <Item>
            <C>constant</C>、<C>immutable</C> 和 <C>transient</C> 变量不占存储槽，不会出现在列表中。
          </Item>
        </List>
        <P>
          对于它能识别的声明，得到的槽与 solc 报告的布局一致。请把 struct、enum 和 <C>type ... is ...</C> 定义与变量一起粘贴，这样才能知道它们的大小；粘贴内容中未定义的类型名会被当作合约或接口类型（20 字节）。由于不会跟踪 import，请按继承顺序先粘贴基础合约。
        </P>
        <P>
          无法算出大小的声明，例如来自库的结构体 <C>Checkpoints.Trace224 private _history;</C>、函数类型变量，或者长度不是数字、也不是粘贴内容中常量的数组，会在布局下方列出：“未能布局：_history。此处无法确定它们的大小，因此其后的槽位可能不正确。”ABI 不包含存储信息，所以粘贴 ABI 时那一侧会显示“无存储变量”。
        </P>
        <P>
          要获得权威的布局，请询问编译器：Foundry 的 <C>forge inspect MyContract storageLayout</C>，或者 solc 的 <C>storageLayout</C> 输出选项，都会列出每个变量的槽、偏移和类型。
        </P>
      </Section>

      <Section title="实现版本之间的升级">
        <P>
          你也可以把一个实现版本粘贴到代理字段中，把下一个版本粘贴到实现字段中。位置不变的变量属于共享存储，所以完全相同的布局会得到<strong>安全</strong>。在已有变量之前插入的变量会让它们整体后移：如果在 <C>address public owner;</C> 和 <C>uint256 public total;</C> 上方加入 <C>uint256 public fee;</C>，工具会报告<strong>危险</strong>，并显示“存储冲突，槽 0：owner（代理）与 fee（实现）冲突”。在同一位置被重命名的变量也会报告为冲突，所以这类情况请手动检查。
        </P>
        <P>升级时应遵循以下规则：</P>
        <List>
          <Item>保持所有已有变量的顺序和类型不变；</Item>
          <Item>新变量只能加在已有变量之后，或者从间隙中划出；</Item>
          <Item>
            每添加一个变量，就把 <C>__gap</C> 缩小它所占用的槽数，这样后面的变量能保持原来的槽。
          </Item>
        </List>
        <P>
          OpenZeppelin 的<Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">可升级合约编写指南</Ext>解释了这些规则，它的升级插件还会比较不同版本之间编译出的布局。较新的合约常用 <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext> 命名空间存储来彻底避开有序布局。要计算某个变量或映射条目的具体位置，请使用<ToolLink id="contract-storage-slot" locale="zh-Hans">存储槽计算器</ToolLink>。要查看已部署的代理指向哪个实现，请使用<ToolLink id="proxy-implementation-checker" locale="zh-Hans">代理实现检查器</ToolLink>，并在升级后<ToolLink id="bytecode-differ" locale="zh-Hans">比较新旧实现的字节码</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "代理合约中的存储冲突是什么？",
      answer:
        "代理通过 delegatecall 运行其实现的代码，所以两者都使用代理的存储。如果代理把自己的变量放在实现也会使用的槽中，一方的写入就会覆盖另一方。EIP-1967 通过把代理数据放在伪随机槽中来避免这一问题。",
    },
    {
      question: "delegatecall 分析器检查什么？",
      answer:
        "它读取两份粘贴源代码中的状态变量，按 Solidity 的布局规则分配槽和偏移，然后报告共享存储的不同变量、同一位置上的类型不匹配，以及实现是否带有 __gap 数组。",
    },
    {
      question: "可以用它比较一个实现的两个版本吗？",
      answer:
        "可以，作为初步检查。把旧版本粘贴到代理字段，把新版本粘贴到实现字段：名称、类型和位置都不变的变量属于共享存储，不会被标记，而插入或重新排序的变量会显示为冲突。重命名的变量也会被标记，而且继承的合约必须一并粘贴，所以请再用 forge inspect 或 OpenZeppelin 升级插件确认。",
    },
    {
      question: "为什么结果中缺少我的一些变量？",
      answer:
        "constant、immutable 和 transient 变量不使用存储槽，所以是有意省略的。大小未知的声明，例如来自库的结构体，会列为未能布局。工具不会跟踪继承的合约，所以请先粘贴基础合约。",
    },
    {
      question: "什么是存储间隙？",
      answer:
        "位于基础合约末尾的定长数组，例如 uint256[50] private __gap。它预留槽位，让以后的版本可以添加变量，而不会让继承它的合约的存储发生偏移；每添加多少个槽，就把间隙缩小多少。",
    },
  ],
};
