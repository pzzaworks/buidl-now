import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["伪装（Pranking）", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "为下一次调用或直到 stopPrank 为止设置 msg.sender（以及 tx.origin）"],
  ["余额", "vm.deal, hoax", "设置 ETH 余额；hoax 同时还会伪装账户"],
  ["时间", "vm.warp, skip, rewind", "设置或移动 block.timestamp"],
  ["区块", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "设置 block.number、block.basefee、block.chainid、block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "为调用伪造返回数据，或断言某次调用会发生"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry cheatcode 生成器",
  features: [
    "按五个分类浏览 17 个 Foundry cheatcode 和 forge-std 辅助函数",
    "按名称或描述搜索",
    "每个条目都提供语法、参数类型和示例代码片段",
    "根据你自己的参数生成单行调用，并检查必填字段和字面量",
    "一键复制生成的代码行或示例",
  ],
  body: (
    <>
      <Section title="生成 cheatcode 调用">
        <P>
          选择一个分类（<strong>全部</strong>、<strong>伪装（Pranking）</strong>、<strong>余额</strong>、
          <strong>时间</strong>、<strong>区块</strong> 或 <strong>Mock</strong>），或在{" "}
          <strong>搜索 cheatcode...</strong> 中输入关键词。搜索会同时匹配名称和描述，所以搜索{" "}
          <C>timestamp</C> 会找到 <C>vm.warp</C>、<C>skip</C> 和 <C>rewind</C>。点击某个条目即可看到它的{" "}
          <strong>语法</strong>、每个参数对应的输入框，以及 <strong>用法示例</strong> 代码块。填写参数后点击{" "}
          <strong>生成代码</strong>。
        </P>
        <P>
          生成器会依次写出要调用的函数、按顺序排列的参数值，以及结尾的 <C>);</C>。参数值按输入原样粘贴，所以 Solidity 变量、带单位的字面量和{" "}
          <C>abi.encode</C> 调用都可以使用。每个字段都是必填的；留空的字段会被报告出来，而不是被自动填充：
        </P>
        <Pre label="生成的代码">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  请填写所有参数：account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>有两类字面量会被改写，以确保这行代码能够编译：</P>
        <List>
          <Item>
            <C>address</C> 字段中的十六进制地址会被加上 EIP-55 校验和，因为 Solidity 会拒绝不带校验和的地址字面量：40 位{" "}
            <C>ab</C> 组成的十六进制数会变成 <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>。校验和不匹配的大小写混合地址会被当作疑似拼写错误而拒绝；不是 40 位十六进制数字的{" "}
            <C>0x</C> 值同样会被拒绝。
          </Item>
          <Item>
            <C>bytes</C> 字段中的 <C>0x</C> 十六进制会变成十六进制字符串字面量，因为在 Solidity 中，单独的{" "}
            <C>0x70a08231</C> 是一个数字：<C>0x70A08231</C> 会被写成 <C>hex&quot;70a08231&quot;</C>。十六进制数字个数为奇数时会报错。
          </Item>
        </List>
        <P>
          其他内容不做检查，所以拼错的变量名只有在运行 <C>forge build</C> 时才会报错。可以把用法示例代码块放在手边作为参考。
        </P>
      </Section>

      <Section title="17 个条目涵盖的内容">
        <P>
          Cheatcode 是 forge-std <C>Test</C> 合约所暴露的 <C>vm</C> 实例上的函数。Foundry 会拦截对 cheatcode 地址的调用，转而修改测试用的 EVM，而不是执行代码。完整列表见{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry cheatcodes 参考文档</Ext>{" "}
          以及 forge-std 的{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>。
        </P>
        <Table caption="生成器中的 cheatcode 分类" head={["分类", "条目", "作用"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> 只对紧接着的一次外部调用生效；<C>vm.startPrank</C> 会一直生效，直到{" "}
          <C>vm.stopPrank</C>。<C>vm.expectCall</C> 必须写在发起该调用的代码之前，而{" "}
          <C>vm.mockCall</C> 会一直有效，直到调用 <C>vm.clearMockedCalls</C> 或测试结束。
        </P>
      </Section>

      <Section title="Cheatcode、重载和 forge-std 辅助函数">
        <P>
          有两个条目是其上方 cheatcode 的重载，生成的也是对该 cheatcode 的调用：{" "}
          <strong>vm.prank with origin</strong> 使用 <C>prank(address msgSender, address txOrigin)</C>{" "}
          写出 <C>vm.prank(alice, bob);</C>；<strong>vm.mockCall with value</strong> 使用{" "}
          <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C> 写出{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>。
        </P>
        <P>
          <C>skip</C>、<C>rewind</C> 和 <C>hoax</C> 不是 cheatcode，而是 forge-std{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          中的辅助函数，由 <C>Test</C> 继承而来，所以生成器调用它们时不带 <C>vm.</C> 前缀：
          <C>skip(1 days);</C>、<C>rewind(3600);</C> 和 <C>hoax(alice, 10 ether);</C>。不要手动加上{" "}
          <C>vm.</C>：<C>vm.hoax</C> 并不存在，而 <C>vm.skip</C> 是另一个 cheatcode，即{" "}
          <C>vm.skip(bool)</C>，它会把当前测试标记为已跳过。
        </P>
      </Section>

      <Section title="测试中的常见错误">
        <List>
          <Item>
            <strong>伪装被提前消耗。</strong><C>vm.prank</C> 作用于下一次外部调用，包括你为构造参数而调用的 getter。请先计算好参数，或改用{" "}
            <C>vm.startPrank</C>。
          </Item>
          <Item>
            <strong>单位错误。</strong><C>vm.deal</C> 和 <C>vm.fee</C> 接收的单位是 wei。在字段中输入{" "}
            <C>100 ether</C> 或 <C>20 gwei</C>，比数零要清楚得多。
          </Item>
          <Item>
            <strong>该用 skip 却用了 warp。</strong><C>vm.warp(86400)</C> 会把时间戳设为 86400，也就是接近 1970 年。要从当前时间往后推，请使用{" "}
            <C>skip(1 days)</C> 或 <C>vm.warp(block.timestamp + 1 days)</C>。要查找真实的时间戳，请使用{" "}
            <ToolLink id="block-timestamp-converter" locale="zh-Hans">区块号 ⇔ 时间戳</ToolLink>。
          </Item>
          <Item>
            <strong>Mock 数据对不上。</strong><C>vm.mockCall</C> 按调用数据进行匹配，所以请用{" "}
            <C>abi.encodeWithSelector</C> 构造它，或用{" "}
            <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink> 检查选择器。原始参数可以用{" "}
            <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink> 生成。
          </Item>
          <Item>
            <strong>对代币使用 deal。</strong><C>vm.deal(address, uint256)</C> 只设置 ETH。对于 ERC-20 余额，forge-std 另外提供了{" "}
            <C>deal(token, to, amount)</C> 辅助函数。
          </Item>
        </List>
      </Section>

      <Section title="隐私">
        <P>
          生成器只是一个静态列表加一个字符串拼接器，运行在你的浏览器中。你的输入不会被发送到任何地方，也不会调用任何节点或 Foundry 实例。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank 和 vm.startPrank 有什么区别？",
      answer:
        "vm.prank 只为下一次外部调用设置 msg.sender。vm.startPrank 会为之后的每一次调用设置它，直到 vm.stopPrank。两者都有一个带第二个地址参数的重载，同时设置 tx.origin。",
    },
    {
      question: "为什么 vm.skip 在我的测试里编译不过？",
      answer:
        "skip(uint256) 是从 Test 继承的 forge-std 辅助函数，调用时不带 vm. 前缀。vm.skip 是另一个 cheatcode，它接收一个 bool 参数，并把测试标记为已跳过。rewind 和 hoax 也一样，它们都没有 vm. 版本。生成器写出这三个函数时都不带 vm.。",
    },
    {
      question: "如何在 Foundry 中同时设置 msg.sender 和 tx.origin？",
      answer:
        "单次调用使用 vm.prank(sender, origin)，多次调用使用 vm.startPrank(sender, origin)。生成器中的“vm.prank with origin”条目生成的是单次调用版本。",
    },
    {
      question: "如何 mock 一次发送 ETH 的调用？",
      answer:
        "使用四个参数的重载 vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)。它只匹配附带该确切金额的调用。生成器中的“vm.mockCall with value”条目会生成它。",
    },
    {
      question: "生成器会检查我的参数吗？",
      answer:
        "部分检查。每个字段都是必填的，十六进制地址会被加上校验和（大小写混合但校验和错误的地址会被拒绝），bytes 参数中的 0x 十六进制会变成 hex\"...\" 字面量。其他值按输入原样粘贴，所以变量名和表达式首先由编译器来检查。",
    },
  ],
};
