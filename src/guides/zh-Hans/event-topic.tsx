import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "事件 Topic 计算器（topic0）",
  features: [
    "根据事件签名或完整的 Solidity 声明计算完整的 32 字节 topic0 哈希",
    "显示实际参与哈希的规范签名",
    "输入时即时更新，也可点击「计算」按钮重新计算",
    "适用于任何事件，包括元组和数组参数",
    "一键复制 topic",
  ],
  body: (
    <>
      <Section title="计算事件 topic">
        <P>
          在<strong>事件签名</strong>字段中输入事件签名，例如 <C>Transfer(address,address,uint256)</C>，或者粘贴合约中的声明，例如 <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>。输入时，<strong>规范签名</strong>字段会显示参与哈希的字符串，<strong>事件主题（Topic0 - 32 字节）</strong>字段会显示 topic，两者都带有复制按钮。<strong>计算</strong>会重新计算，<strong>重置</strong>会清空所有内容。
        </P>
        <P>
          无法解析的输入会显示错误而不是 topic。只输入一个名称，例如 <C>Transfer</C>，会得到<em>不是有效的事件签名。请使用 Transfer(address,address,uint256) 或 event Transfer(address indexed from, address indexed to, uint256 value) 这样的格式。</em>签名由 <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem 的 parseAbiItem</Ext> 解析，并在你的浏览器中用 <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> 计算哈希，不发出任何网络请求。
        </P>
      </Section>

      <Section title="topic0 是什么">
        <P>
          EVM 合约发出的每条日志最多带有四个 32 字节的 <strong>topic</strong> 和一个 <strong>data</strong> 字段。对于普通（非匿名）的 Solidity 事件，<Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">ABI 规范</Ext>把事件签名的 Keccak-256 哈希放在 topic0，把 <C>indexed</C> 参数放在 topic 1 到 3，其余参数则经过 ABI 编码放在 data 中。一笔从 <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> 转给 <C>0x1111111111111111111111111111111111111111</C>、数量为 10^18 个最小单位的 ERC-20 转账如下所示：
        </P>
        <Pre label="ERC-20 Transfer 日志">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          节点会为 topic 建立索引，所以借助 topic0，你可以查询“所有 Transfer 事件”而无需读取每一条日志。函数选择器只保留前 4 个字节，topic 则不同，它是完整的 32 字节哈希。
        </P>
        <SubSection title="indexed 参数和匿名事件">
          <List>
            <Item>
              非匿名事件最多可以有三个 <C>indexed</C> 参数。<C>anonymous</C> 事件根本没有 topic0，可以索引四个参数，这也意味着无法按签名过滤它。
            </Item>
            <Item>
              被索引的值类型（<C>address</C>、<C>uint256</C>、<C>bool</C>、<C>bytes32</C>...）会左侧补零到 32 字节存储，如上面的 topics[1] 所示。
            </Item>
            <Item>
              被索引的引用类型（<C>string</C>、<C>bytes</C>、数组、结构体）会以其值的 Keccak-256 哈希存储，因此无法从日志中读回原始值。一个值为 <C>hello</C> 的 indexed <C>string</C> 对应的 topic 是 <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>，与 <ToolLink id="keccak-hash" locale="zh-Hans">Keccak-256 工具</ToolLink>对这段文本算出的结果相同。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="常见代币事件的 topic">
        <Table
          caption="ERC-20、ERC-721 和 ERC-1155 事件的 topic0"
          head={["事件签名", "标准", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20 和 ERC-721 的 <C>Transfer</C> 签名相同，因此 topic0 也相同。区别在于哪些参数被索引：ERC-721 会索引 token id，所以它的 Transfer 日志有四个 topic，data 为空；而 ERC-20 的有三个 topic，数量放在 data 中。如果只按 topic0 匹配到日志，解码之前请先检查 topic 的数量。
        </P>
      </Section>

      <Section title="ABI 哈希的规范签名">
        <P>
          topic0 是规范签名的哈希：事件名加上以逗号分隔的参数类型，不带 <C>event</C> 关键字、不带 <C>indexed</C>、不带参数名，也没有空格。直接把声明原文拿去哈希，会得到一个不同且无用的哈希；文本 <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> 的哈希是 <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>。因此工具会先解析输入并重建规范签名，下面这些输入都会得到 <C>Transfer(address,address,uint256)</C> 和正确的 topic <C>0xddf252ad...523b3ef</C>：
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>，因为 <C>uint</C> 会被展开为 <C>uint256</C>
          </Item>
        </List>
        <P>
          内联元组同样会被展开：<C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          会变成 <C>OrderFilled((address,uint256)[],bytes32)</C>，topic 为 <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>。
        </P>
        <P>
          工具看不到你的类型定义，所以用名称书写的结构体，例如 <C>event Deposited(Order order)</C>，会得到<em>未知类型“Order”。请把结构体写成其成员类型组成的元组，例如 (address,uint256)，把枚举写成 uint8。</em>合约类型也要写成 <C>address</C>。<C>function</C> 或 <C>error</C> 声明会被拒绝，并提示你使用函数选择器工具。名称仍然区分大小写。
        </P>
      </Section>

      <Section title="按 topic 过滤日志">
        <P>
          使用原始 JSON-RPC 时，按位置把 topic 传给 <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">eth_getLogs</Ext>。<C>null</C> 匹配任意值，地址类型的 topic 就是补齐到 32 字节的地址。下面这个过滤器返回发送方为 <C>0xd8dA...6045</C> 的 Transfer 日志：
        </P>
        <Pre label="eth_getLogs 参数">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem 会替你计算 topic，它的 <C>toEventSelector</C> 也接受完整的声明，并在哈希之前将其规范化：
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          在 Solidity 中，非匿名事件通过 <C>Transfer.selector</C> 暴露其 topic，类型为 <C>bytes32</C>。在 ethers v6 中，<C>id(&quot;Transfer(address,address,uint256)&quot;)</C> 返回同样的哈希，但它会按原文进行哈希，所以需要规范形式；可以从<strong>规范签名</strong>字段中复制。
        </P>
        <P>
          要解码日志 data 中未被索引的值，请把它连同这些值的类型一起粘贴到 <ToolLink id="abi-encoder" locale="zh-Hans">ABI 解码器</ToolLink>中。要获取函数和错误的 4 字节选择器，请使用<ToolLink id="function-selector" locale="zh-Hans">函数选择器计算器</ToolLink>。更多工具请查看 <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "以太坊日志中的 topic0 是什么？",
      answer:
        "对于非匿名的 Solidity 事件，topic0 是事件规范签名的 Keccak-256 哈希，例如 Transfer(address,address,uint256) 的哈希。它标识一条日志属于哪个事件，因此可以用它来过滤日志。indexed 参数依次位于 topic 1 到 3。",
    },
    {
      question: "ERC-20 Transfer 事件的 topic 是什么？",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef，即 Transfer(address,address,uint256) 的 keccak256 哈希。ERC-721 的 Transfer 签名相同，topic0 也相同，但它会索引 token id，所以它的日志有四个 topic 而不是三个。",
    },
    {
      question: "为什么我的事件 topic 与日志对不上？",
      answer:
        "检查工具显示的规范签名。如果它与合约中的事件不同，说明某个类型写错了：结构体必须写成其成员类型组成的元组，合约类型必须写成 address。如果你的代码自己计算 topic，它必须对这个规范字符串进行哈希；event 关键字、indexed、参数名和空格都会改变哈希。",
    },
    {
      question: "为什么无法从日志中读取 indexed string？",
      answer:
        "被索引的引用类型，例如 string、bytes、数组和结构体，会以其值的 Keccak-256 哈希存储，因为一个 topic 只有 32 字节。你可以通过哈希一个已知值来检查日志是否与之匹配，但无法从 topic 中还原出原始值。",
    },
    {
      question: "匿名事件有 topic0 吗？",
      answer:
        "没有。匿名事件不存储其签名哈希，所以它的所有 topic 都是 indexed 参数，可以索引四个而不是三个。它无法按事件签名过滤。",
    },
  ],
};
