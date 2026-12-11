import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI 编码器和解码器",
  features: [
    "将值编码为 ABI 十六进制，字节与 Solidity 的 abi.encode 完全相同",
    "将 ABI 十六进制解码回值，以 JSON 显示",
    "支持静态和动态类型：address、bool、intN、uintN、bytesN、bytes、string",
    "支持数组、定长数组和元组，可任意嵌套组合",
    "值写成一个 JSON 数组，任意大小的整数都能精确读取",
    "类型列表中可以带参数名",
    "解码输入会去除首尾空白，缺少的 0x 前缀会自动补上",
    "针对无效地址、超出范围的数字和长度错误给出错误信息",
  ],
  body: (
    <>
      <Section title="编码和解码 ABI 参数">
        <P>页面上有两个相互独立的面板：</P>
        <List>
          <Item>
            <strong>编码 ABI 参数</strong>：在 <strong>类型（逗号分隔）</strong> 中输入 Solidity 类型，在{" "}
            <strong>值（JSON 数组格式）</strong> 中输入值，然后点击 <strong>编码</strong>。结果显示在{" "}
            <strong>编码后的数据</strong> 下方，并带有复制按钮。
          </Item>
          <Item>
            <strong>解码 ABI 参数</strong>：输入类型，把十六进制数据粘贴到{" "}
            <strong>编码数据（hex）</strong> 中，然后点击 <strong>解码</strong>。值会以 JSON 形式显示在{" "}
            <strong>解码后的值</strong> 下方。
          </Item>
        </List>
        <P>
          每个面板都有自己的 <strong>重置</strong> 按钮。编码和解码都在你的浏览器中运行，使用的是 viem 的{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> 和{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>，不会发出任何网络请求。输出只是参数的标准编码，也就是 Solidity 的 <C>abi.encode</C>{" "}
          返回的内容。它前面没有函数选择器，也不是 <C>abi.encodePacked</C> 的紧凑编码。
        </P>
      </Section>

      <Section title="如何书写类型和值">
        <P>
          类型按 Solidity 的写法书写，用逗号分隔。允许包含空格和参数名（<C>address to, uint256 amount</C>{" "}
          的编码结果与 <C>address,uint256</C> 相同）。元组写在括号里，例如 <C>(address,uint256)</C>；数组使用方括号：<C>uint256[]</C>、<C>bytes32[3]</C>、<C>(address,uint256)[]</C>。
        </P>
        <P>
          值是一个 JSON 数组，每个类型对应一个元素，顺序与类型相同。例如对于 <C>address,uint256</C>，写成{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>。如果缺少最外层的方括号，工具会显示{" "}
          <C>值必须是一个 JSON 数组，每个类型对应一个元素，例如 [&quot;0x...&quot;, 1]。</C>{" "}
          字符串必须使用双引号；单引号不是有效的 JSON。数组或元组类型的值本身就是外层数组里的一个 JSON 数组，所以单个 <C>uint256[]</C> 要写成{" "}
          <C>[[1, 2, 3]]</C>。
        </P>
        <Table
          caption="各类型的值如何书写"
          head={["类型", "值", "说明"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "带校验和的形式或全小写均可。校验和错误的大小写混合地址会被拒绝。"],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "JSON 数字（任意大小都精确），或十进制字符串、0x 十六进制字符串。1.5 这样的小数会被拒绝。"],
            [<C key="t">bool</C>, <C key="v">true</C>, "true 或 false，不加引号"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "按 UTF-8 编码"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "任意长度的十六进制字符串"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "正好 N 个字节的十六进制字符串"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "一个 JSON 数组；定长数组必须正好有 k 个元素"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "按顺序列出各分量的 JSON 数组"],
          ]}
        />
        <SubSection title="大整数会被精确读取">
          <P>
            普通的 <C>JSON.parse</C> 会把每个数字都转成 JavaScript 的双精度浮点数，而它只在 2^53 以内是精确的，所以{" "}
            <C>123456789012345678901</C> 会悄无声息地变成 <C>123456789012345683968</C>。本工具自己解析数字字面量，保留每一位：对于{" "}
            <C>uint256</C>，<C>[123456789012345678901]</C> 编码的就是这个值本身，与加引号的{" "}
            <C>[&quot;123456789012345678901&quot;]</C> 相同。指数形式的整数也可以使用（<C>1e18</C> 即 10^18）。带小数部分的数字会被拒绝而不是四舍五入：<C>[1.5]</C> 会显示{" "}
            <C>1.5 不是能放入 ABI 整数类型的整数。</C> 对于 wei 和代币数量，可以用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink> 得到要粘贴的整数。
          </P>
        </SubSection>
      </Section>

      <Section title="编码的布局">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI 规范
          </Ext>{" "}
          把每个值编码为 32 字节的字。静态类型（<C>address</C>、<C>uintN</C>、<C>bool</C>、<C>bytesN</C>，以及由它们组成的元组或定长数组）直接放在原位：数字和地址在左侧补零，<C>bytesN</C> 在右侧补零。以类型{" "}
          <C>address,uint256</C> 和值{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>{" "}
          为例：
        </P>
        <Pre label="编码后的数据，按字拆分">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          动态类型（<C>string</C>、<C>bytes</C>、<C>T[]</C>）在头部放一个偏移量，指向尾部，长度和内容都存放在尾部。以类型{" "}
          <C>string,uint256</C> 和值 <C>[&quot;Hello&quot;, 42]</C> 为例：
        </P>
        <Pre label="编码后的数据，按字拆分">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          有符号整数使用二进制补码，所以 <C>int256</C> 的 <C>-1</C> 是 32 个字节的{" "}
          <C>ff</C>。给 <C>uint</C> 类型传入负值会报错。
        </P>
      </Section>

      <Section title="为函数调用构造 calldata">
        <P>
          calldata 由 4 字节的函数选择器加上编码后的参数组成，也就是 <C>abi.encodeWithSelector</C> 和{" "}
          <C>abi.encodeWithSignature</C> 返回的内容。用{" "}
          <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink> 工具得到选择器（<C>transfer(address,uint256)</C>{" "}
          的选择器是 <C>0xa9059cbb</C>），然后把上面示例中的编码数据去掉 <C>0x</C> 后接在后面：
        </P>
        <Pre label="transfer 的 calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="解码：应该粘贴什么">
        <P>
          uint 和 int 值以十进制字符串返回，地址带 EIP-55 校验和，元组和数组则以嵌套的 JSON 数组返回。解码第一个示例会得到{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>。
        </P>
        <List>
          <Item>
            <strong>去掉选择器。</strong>如果粘贴的 calldata 还带着前 4 个字节，每个字都会错位 4 个字节解码，而且不会报错：上面的地址会变成{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>。请先删掉 <C>0x</C>{" "}
            之后的 8 个十六进制字符。revert 数据也是同理：去掉 <C>0x08c379a0</C> 之后，<C>Error(string)</C>{" "}
            的载荷用类型 <C>string</C> 解码就能得到错误信息。
          </Item>
          <Item>
            <strong>十六进制数据原样粘贴即可。</strong>首尾的空格和换行会被去除，缺少的 <C>0x</C>{" "}
            会自动补上，所以 <C>000000...0000</C> 和 <C>0x000000...0000</C> 的解码结果相同。
          </Item>
          <Item>
            <strong>数据要足够长。</strong>字节数不足以匹配类型时会失败，例如对于 <C>uint256</C> 和{" "}
            <C>0x1234</C>，会显示 <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>能解码不代表类型正确。</strong>任意 64 个字节都能按 <C>address,uint256</C>{" "}
            解码。请检查值是否合理，或者用{" "}
            <ToolLink id="method-id-finder" locale="zh-Hans">智能合约方法 ID 查找器</ToolLink> 确认函数签名。
          </Item>
        </List>
      </Section>

      <Section title="编码错误">
        <Table
          caption="常见编码错误及其原因"
          head={["类型", "值", "错误信息（第一行）"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          第一行是值的数量与类型数量不一致，通常是少写了一个值。无效的 JSON，例如使用单引号或未加引号的 <C>0x10</C>，会指出解析停止的字符位置：<C>[0x10]</C> 会显示{" "}
          <C>值不是有效的 JSON（第 3 个字符处有问题）。字符串和地址需要使用双引号。</C>{" "}
          如果你信任的地址出现校验和错误，通常是因为它被手动重新输入过；用{" "}
          <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink> 工具可以得到正确的写法。
        </P>
      </Section>

      <Section title="在代码中实现">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          在 ethers v6 中，<C>AbiCoder.defaultAbiCoder().encode(types, values)</C> 和{" "}
          <C>.decode(types, data)</C> 以类型字符串数组完成同样的事情。在 Solidity 中则是{" "}
          <C>abi.encode(to, amount)</C> 和 <C>abi.decode(data, (address, uint256))</C>。如果要像{" "}
          <C>keccak256(abi.encode(...))</C> 那样对编码后的字节求哈希，请把它们粘贴到{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink> 工具中，并使用 Hex 模式。更多工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "在 ABI 编码器中如何输入值？",
      answer:
        "输入一个 JSON 数组，每个类型对应一个值，顺序与类型一致：对于 address,uint256，输入 [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]。字符串和地址需要使用双引号，数组和元组类型的值写成嵌套的 JSON 数组。任意大小的整数都可以不加引号。",
    },
    {
      question: "这是 abi.encode 还是 abi.encodePacked？",
      answer:
        "是 abi.encode。每个值至少占用一个 32 字节的字，动态类型带有偏移量和长度。abi.encodePacked 会把值直接拼接起来而不补零，本工具不支持这种编码。",
    },
    {
      question: "为什么解码 calldata 得到的值很奇怪？",
      answer:
        "calldata 开头还带着 4 字节的函数选择器。解码器因此会把每个字都错位 4 个字节读取，得到诸如前面带零字节的地址之类的值，而且不会报错。请删掉 0x 之后的前 8 个十六进制字符，再重新解码。",
    },
    {
      question: "大整数会被精确编码吗？",
      answer:
        "会。本工具自己解析数字字面量，而不是使用 JSON.parse，所以不加引号的 123456789012345678901 会保持精确，而不会变成双精度浮点数 123456789012345683968。加引号的十进制字符串或 0x 十六进制字符串也可以使用。带小数部分的数字会被拒绝，而不是四舍五入。",
    },
    {
      question: "如何为合约调用构造 calldata？",
      answer:
        "先在这里编码参数，然后把函数的 4 字节选择器放在编码后的十六进制数据前面。transfer(address,uint256) 的选择器是 0xa9059cbb，可以用函数选择器工具计算得到。",
    },
  ],
};
