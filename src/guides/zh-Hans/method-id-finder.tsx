import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method ID 查询：从 4 字节选择器找到函数签名",
  features: [
    "在新标签页中通过 4byte.directory 查询 4 字节 method ID",
    "ID 可带或不带 0x、0X 前缀，大小写均可",
    "搜索前检查 ID 是否恰好为 8 个十六进制字符",
    "一键搜索 ERC-20 transfer、approve 和 transferFrom 示例",
  ],
  body: (
    <>
      <Section title="查询 4 字节 method ID">
        <P>
          把 method ID 粘贴到 <strong>Method ID（4 字节）</strong> 字段中，然后点击{" "}
          <strong>在 4byte.directory 上搜索</strong>。浏览器会在新标签页中打开{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext>{" "}
          对该 ID 的搜索结果，其中列出了人们为它登记过的函数签名。本工具本身不会获取或显示结果；结果在打开的页面上。
        </P>
        <P>
          ID 可以带或不带 <C>0x</C> 或 <C>0X</C> 前缀，大写小写均可，首尾空格会被去除。工具始终以小写形式搜索，所以{" "}
          <C>0xa9059cbb</C>、<C>a9059cbb</C> 和 <C>0XA9059CBB</C> 打开的都是{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>。
          <strong>常见示例</strong> 下的按钮会在字段中填入 ERC-20 的 <C>transfer</C>、<C>approve</C> 或{" "}
          <C>transferFrom</C> ID，并立即执行同样的搜索。<strong>重置</strong> 会清空字段以及任何错误信息。
        </P>
        <SubSection title="输入错误">
          <Table
            caption="工具会拒绝的输入"
            head={["输入", "信息"]}
            rows={[
              ["空字段", "请输入 method ID"],
              [<C key="i">0xa9059cb</C>, "无效的 method ID 格式。必须为 4 字节（8 个十六进制字符）"],
              ["完整的调用数据（超过 8 个十六进制字符）", "无效的 method ID 格式。必须为 4 字节（8 个十六进制字符）"],
              [<C key="i">0x0xa9059cbb</C>, "同样的信息：只会去掉一个前缀"],
              [<C key="i">transfer(address,uint256)</C>, "同样的信息：这个方向请使用函数选择器工具"],
            ]}
          />
          <P>
            如果你复制了一笔交易的完整 input data，只保留前 10 个字符（<C>0x</C> 加 8 位十六进制数字）即可。
          </P>
        </SubSection>
      </Section>

      <Section title="发送了什么，发给了谁">
        <P>
          输入时不会有任何数据离开页面。当你点击搜索按钮或某个示例时，浏览器会打开地址中带有该 method ID 的 4byte.directory 页面，因此该网站会收到这个 ID，并像其他任何页面加载一样看到你的访问。页面上的其他内容都不会被附带。
        </P>
      </Section>

      <Section title="method ID 从何而来">
        <P>
          method ID 也叫函数选择器，是合约调用的调用数据的前 4 个字节。按照{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 规范
          </Ext>
          的定义，它是函数规范签名的 Keccak-256 哈希的开头部分。哈希无法逆向，所以要找到某个 ID 对应的签名，只能在别人已经哈希过的签名集合中查找。以下是最常见的几个 ID：
        </P>
        <Table
          caption="常见的 ERC-20 method ID"
          head={["Method ID", "签名"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          区块浏览器会显示交易的 input data；如果你手上是原始的已签名交易，可以用{" "}
          <ToolLink id="transaction-decoder" locale="zh-Hans">交易解码器</ToolLink>{" "}
          提取其中的 data 字段。
        </P>
      </Section>

      <Section title="解读结果：碰撞和伪造条目">
        <P>
          4byte.directory 是一个公开的、由用户提交的数据库，而 4 个字节只能表示大约 43 亿个值。因此一个 ID 可能对应多个签名：
          <C>burn(uint256)</C> 和 <C>collate_propagate_storage(bytes16)</C> 的哈希都是{" "}
          <C>0x42966c68</C>。签名也可能被故意构造成与某个已知 ID 相同，让一次调用看起来无害。请把结果当作候选，然后加以核实：
        </P>
        <List ordered>
          <Item>
            用 <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink>{" "}
            根据候选签名重新计算 ID。
          </Item>
          <Item>
            用候选签名的参数类型解码参数（见下一节）。错误的候选通常无法解码，或者得到毫无意义的值，例如开头带有零字节的地址。
          </Item>
          <Item>
            如果合约已在区块浏览器上验证，以它的源码或 ABI 为准，而不是数据库。
          </Item>
        </List>
        <P>
          没有结果并不代表调用无效，只说明还没有人提交过该签名。还要确认你手上是哪种哈希：revert 数据以 4 字节的错误选择器开头（可以试试{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hans">Revert 原因解码器</ToolLink>），而 32 字节的日志 topic 是事件哈希（参见{" "}
          <ToolLink id="event-topic" locale="zh-Hans">事件 Topic 计算器</ToolLink>）。
        </P>
      </Section>

      <Section title="知道签名后解码参数">
        <P>
          调用数据由 method ID 和紧随其后的 ABI 编码参数组成。以这个 <C>transfer</C> 调用为例：
        </P>
        <Pre label="调用数据">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          去掉前 4 个字节，在剩余部分前面加上 <C>0x</C>，然后在{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink> 中以类型{" "}
          <C>address,uint256</C> 解码：
        </P>
        <Pre label="解码后的值">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          如果保留了 method ID，解码器读取的每个字都会偏移 4 个字节，并在不报错的情况下返回无意义的结果，这里得到的是地址{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> 和一个 77 位的数字。
        </P>
        <P>
          在代码中，如果你有 ABI，viem 的 <C>decodeFunctionData</C> 可以一步完成 ID 匹配和参数解码：
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          更多用于读取交易的工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何找到 4 字节 method ID 背后的函数？",
      answer:
        "把 ID（例如 0xa9059cbb）粘贴到工具中，然后点击“在 4byte.directory 上搜索”。新标签页会打开数据库中该 ID 的匹配结果，这里是 transfer(address,uint256)。如果合约有已验证的源码，请用它来确认匹配结果。",
    },
    {
      question: "为什么一个 method ID 会对应多个签名？",
      answer:
        "method ID 只是 Keccak-256 哈希的 4 个字节，所以不同的签名可能发生碰撞，而数据库会接受任何哈希到该 ID 的签名，包括为模仿已知函数而刻意构造的签名。burn(uint256) 和 collate_propagate_storage(bytes16) 得到的都是 0x42966c68。",
    },
    {
      question: "这个工具会把我的数据发送到别处吗？",
      answer:
        "只有在你点击搜索按钮或某个示例时才会：浏览器会打开 URL 中带有该 method ID 的 4byte.directory，因此该网站会收到这个 ID。校验在页面上完成，输入时不会发送任何内容。",
    },
    {
      question: "如果 4byte.directory 上没有匹配结果怎么办？",
      answer:
        "只是还没有人提交过这个签名。可以在区块浏览器上查找合约已验证的源码或 ABI，检查这 4 个字节是否其实是 revert 数据中的错误选择器而不是函数，或者猜测一个签名，再用函数选择器比对它的选择器。",
    },
  ],
};
