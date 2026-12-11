import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Solidity 存储槽计算器",
  features: [
    "计算映射值的存储槽：keccak256(h(k) . p)",
    "映射键类型：address、uintN、intN、bytes1 到 bytes32、bool、string 和 bytes",
    "支持任意层数的嵌套映射，并显示每个键之后的槽",
    "动态数组元素，32 字节及以下的元素支持打包",
    "占多个槽的数组元素（64 或 96 字节）",
    "基础槽可以是十进制数，也可以是上一次得到的 0x 结果",
  ],
  body: (
    <>
      <Section title="计算映射的存储槽">
        <P>
          在<strong>映射</strong>模式下，输入映射自身的槽编号，选择键类型并输入键，然后点击<strong>计算</strong>。结果就是存放该值的 32 字节槽。对于嵌套映射，每多一层就点击一次<strong>添加嵌套键</strong>；工具会显示每个键之后的槽，最后显示最终的槽。在<strong>动态数组</strong>模式下，输入数组的槽、元素索引和以字节为单位的元素大小，即可得到元素所在的槽以及它在该槽内的字节偏移。
        </P>
        <P>
          计算在你的浏览器中完成，不发出网络请求，工具也不会发送或存储你的输入。它同样不读取链上数据：要查看该槽中的值，请按下文所示使用 <C>eth_getStorageAt</C>。
        </P>
      </Section>

      <Section title="Solidity 如何布局存储">
        <P>
          合约存储是一个从 32 字节槽编号到 32 字节字的映射。状态变量按声明顺序分配槽，从 0 开始（先分配继承的合约）。以下规则来自 <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">Solidity 存储布局文档</Ext>：
        </P>
        <List>
          <Item>槽中的第一项按低位对齐存储（位于右端）。</Item>
          <Item>值类型只占用所需的字节数。</Item>
          <Item>如果一个值放不进槽中剩余的空间，它会放到下一个槽。</Item>
          <Item>结构体和数组数据总是从新槽开始，紧随其后的项也是如此。</Item>
          <Item>
            映射和动态数组在其位置上占一个槽，但它们的内容存放在根据该槽计算出的哈希槽中。
          </Item>
        </List>
        <SubSection title="查找变量的基础槽">
          <P>
            能不手动数就别手动数。使用 Foundry 时，<C>forge inspect MyContract storageLayout</C> 会列出每个变量的槽、字节偏移和类型。使用 solc 时，在标准 JSON 的 <C>outputSelection</C> 中请求 <C>storageLayout</C>。两者读取的是同一份编译器输出，其中也包含继承来的变量。
          </P>
        </SubSection>
        <SubSection title="小数值的打包">
          <P>
            WETH9 依次声明了 <C>string name</C>、<C>string symbol</C>、<C>uint8 decimals</C>，然后是 <C>mapping balanceOf</C> 和 <C>mapping allowance</C>。每个 string 占一整个槽，所以 <C>decimals</C> 单独位于槽 2（该字以 <C>0x12</C> 结尾，即 18），<C>balanceOf</C> 位于槽 3。两个相邻声明的 <C>uint128</C> 变量会共享一个槽，第一个位于低 16 字节。
          </P>
        </SubSection>
      </Section>

      <Section title="映射槽公式">
        <P>
          对于位于槽 <C>p</C> 的映射，文档给出键 <C>k</C> 对应的值位于：
        </P>
        <Pre label="Solidity 文档">{`keccak256(h(k) . p)`}</Pre>
        <P>
          这里的 <C>.</C> 表示拼接，<C>p</C> 写成 32 字节。对于值类型，<C>h</C> 会按照键在内存中的存储方式把它填充到 32 字节：地址和无符号整数在左侧补零，负整数做符号扩展，<C>bytesN</C> 在右侧填充，<C>bool</C> 为 0 或 1。在 Solidity 中就是 <C>keccak256(abi.encode(key, slot))</C>。值类型的键不要使用 <C>abi.encodePacked</C>：它不做填充，因此哈希的是不同的字节。
        </P>
        <SubSection title="address 和 uint 键">
          <P>
            对于位于槽 0 的 <C>mapping(address =&gt; uint256) balances</C> 和键 <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>，槽为 <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>。同一个键在 WETH9 的 <C>balanceOf</C>（槽 3）中位于 <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>。<C>uint</C> 键可以用十进制或十六进制输入；<C>0x01</C> 和 <C>1</C> 得到的槽相同。
          </P>
        </SubSection>
        <SubSection title="string 和 bytes 键（不填充）">
          <P>
            对于 <C>string</C> 和 <C>bytes</C> 键，<C>h(k)</C> 是不带填充、也不带长度的原始数据，所以哈希输入是键的字节后接 32 字节的槽。对于位于槽 1 的 <C>mapping(string =&gt; uint256)</C>，键 <C>alice</C> 位于 <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>。选择 <C>string</C> 键类型并原样输入文本；如果是 0x 十六进制数据，请选择 <C>bytes</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="嵌套映射">
        <P>
          嵌套映射对每个键各应用一次公式，从最外层开始：第一个键得到的槽成为第二个键的 <C>p</C>。文档中的示例在槽 0 声明了 <C>uint x</C>，在槽 1 声明了 <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C>，其中 <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>。把槽设为 1，第一个键设为 <C>uint</C> 4，再添加一个嵌套的 <C>uint</C> 键 9，工具会显示：
        </P>
        <Table
          head={["步骤", "槽"]}
          rows={[
            [<>键 1 之后：<C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>键 2 之后：<C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C>（+1）</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          工具返回的是结构体的第一个槽。结构体成员从这里开始遵循打包规则：<C>a</C> 和 <C>b</C> 共享第一个槽，所以 <C>c</C> 在下一个槽。成员的槽偏移需要你自己加上。<C>mapping(address =&gt; mapping(address =&gt; uint256)) allowance</C> 也是同样的道理，只是有两个 address 键：先是 owner，再是 spender。
        </P>
      </Section>

      <Section title="动态数组、bytes 和 string">
        <P>
          位于槽 <C>p</C> 的动态数组把长度存放在 <C>p</C>。它的数据从 <C>keccak256(p)</C> 开始，布局方式与静态数组相同：元素一个接一个排列，元素不超过 16 字节时会共享槽。对于位于槽 2 的 <C>uint256[]</C>，数据从 <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> 开始，元素 5 位于 <C>...5ad3</C>（起点 + 5）。
        </P>
        <Table
          head={["元素大小", "每槽元素数", "示例：位于槽 2 的数组中索引 40"]}
          rows={[
            ["32 字节（uint256、bytes32）", "1", "起点 + 40，偏移 0"],
            ["20 字节（address）", "1", "起点 + 40，偏移 0"],
            ["16 字节（uint128）", "2", "起点 + 20，偏移 0"],
            ["1 字节（uint8、bool）", "32", "起点 + 1，偏移 8"],
            ["64 字节（占 2 个槽的结构体）", "每 2 个槽 1 个元素", "起点 + 80，偏移 0"],
          ]}
        />
        <P>
          偏移以字节为单位，从槽的右端（低位端）算起，所以偏移 8 处的 <C>uint8</C> 是从右数第九个字节。在工具中选择元素大小；对于正好占满两个或三个整槽的结构体，请使用 64 或 96。
        </P>
        <P>
          <C>bytes</C> 和 <C>string</C> 状态变量在这里会做说明，但工具不计算它们。不超过 31 字节时，数据左对齐存放在变量自己的槽中，最低字节保存 <C>length * 2</C>。WETH9 的槽 0 保存的是 <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>：即文本 <C>Wrapped Ether</C> 和 <C>0x1a</C>（13 * 2）。从 32 字节起，槽中保存 <C>length * 2 + 1</C>，数据从 <C>keccak256(p)</C> 开始，因此可以通过最低位区分短数据和长数据。
        </P>
      </Section>

      <Section title="用 eth_getStorageAt 读取值">
        <P>
          有了槽之后，任何节点都能返回原始的 32 字节字。使用 viem（工具生成的代码片段）：
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry 在命令行中也提供同样的步骤：<C>cast index</C> 计算映射槽，<C>cast storage</C> 读取它。在测试中，<C>vm.store(target, slot, value)</C> 可以直接写入一个槽，例如给某个账户设置代币余额；你可以<ToolLink id="foundry-cheatcode-generator" locale="zh-Hans">生成 vm.store cheatcode</ToolLink>。
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          要手动核对某一步哈希，可以用 <ToolLink id="keccak-hash" locale="zh-Hans">Keccak-256 哈希</ToolLink>工具对键的字节后接 32 字节槽进行哈希。
        </P>
      </Section>

      <Section title="可升级合约：固定槽和命名空间槽">
        <P>
          代理与其实现共享同一个存储空间，所以代理会把自己的数据放在远离槽 0 的哈希槽中。<Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> 把实现地址放在 <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>，即 <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>。你可以<ToolLink id="proxy-implementation-checker" locale="zh-Hans">读取已部署代理的 EIP-1967 代理槽</ToolLink>，也可以在升级之前<ToolLink id="delegatecall-analyzer" locale="zh-Hans">检查存储布局兼容性</ToolLink>。
        </P>
        <P>
          较新的模式会把整组变量从槽 0 移开：ERC-7201 命名空间存储（<C>cast index-erc7201 &lt;id&gt;</C> 可计算其基础槽），以及 Solidity 的 <C>layout at</C> 说明符，例如 <C>contract C is A, B layout at 42</C>，它会平移一个合约的状态变量所在的槽。本工具不计算 ERC-7201 槽；有了基础槽之后，你可以把它以十六进制输入这里，并据此计算映射和数组的槽。更多工具请查看 <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在 Solidity 中计算映射的存储槽？",
      answer:
        "取映射自身的槽 p 和键 k，把键填充到 32 字节（string 或 bytes 键除外），然后哈希：keccak256(abi.encode(k, p))。对于位于槽 0 的 mapping(address => uint256) 和键 0xd8dA...6045，结果是 0xfca351f4...4a33。上面的计算器对每种键类型都能完成这一步。",
    },
    {
      question: "嵌套映射是如何存储的？",
      answer:
        "每一层都对上一层的槽应用映射公式，从最外层的键开始：data[a][b] 位于 keccak256(b . keccak256(a . p))。在工具中每一层添加一个嵌套键，它就会显示每个键之后的槽。",
    },
    {
      question: "动态数组的元素存放在哪里？",
      answer:
        "数组的槽 p 存放其长度，元素从 keccak256(p) 开始。uint256[] 的第 i 个元素位于 keccak256(p) + i；较小的元素会共享槽，所以 32 个 uint8 值可以放进一个槽。「动态数组」模式会返回槽和字节偏移。",
    },
    {
      question: "如何找到某个状态变量使用的是哪个槽？",
      answer:
        "问编译器：forge inspect MyContract storageLayout，或者 solc 标准 JSON 的 storageLayout 输出，都会列出每个变量的槽和偏移。简单的合约手动数也可以，但遇到继承和打包时很容易出错。",
    },
    {
      question: "如何用 eth_getStorageAt 读取映射的值？",
      answer:
        "先计算出槽，然后用合约地址、槽和区块标签调用 eth_getStorageAt，或者使用 viem 的 getStorageAt 或 cast storage。结果是原始的 32 字节字，所以打包的值需要按偏移和大小截取出来。",
    },
    {
      question: "为什么我算出的存储槽不对？",
      answer:
        "常见原因有：基础槽错误（继承或打包导致）、值类型的键用了 abi.encodePacked 而不是 abi.encode、键类型选错，或者读取的是代理的实现合约而不是代理本身。如果值位于结构体内，还要检查是否加上了结构体成员的偏移。",
    },
  ],
};
