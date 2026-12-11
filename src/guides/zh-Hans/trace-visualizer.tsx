import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "交易 Trace 可视化器",
  features: [
    "粘贴 callTracer JSON，或通过交易哈希获取 trace",
    "可折叠的调用树，包含 CALL、DELEGATECALL、STATICCALL、CREATE 和 CREATE2 帧",
    "每一帧都显示函数选择器、已用 gas 与 gas 上限、转账金额和错误",
    "失败的帧标记为“失败”",
    "以 ETH 显示金额，并给出总调用数、最大调用深度和交易的执行 gas",
    "复制地址、输入和输出数据",
  ],
  body: (
    <>
      <Section title="可视化调用 trace">
        <P>
          在 <strong>输入方式</strong> 下，选择 <strong>Trace JSON</strong>{" "}
          来粘贴已有的 trace，或者选择 <strong>交易哈希</strong> 来获取 trace。在 JSON
          模式下，粘贴 <C>callTracer</C> trace 的结果，然后点击{" "}
          <strong>解析并可视化</strong>。在哈希模式下，输入交易哈希和一个节点支持{" "}
          <C>debug_traceTransaction</C> 的 RPC URL，然后点击{" "}
          <strong>获取并可视化</strong>。工具会发送如下请求：
        </P>
        <Pre label="JSON-RPC 请求">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          结果是一棵树，每个调用帧对应一个方框，初始时全部展开。点击带有子帧的帧可以将其折叠或展开；在两种输入模式下，树上方的{" "}
          <strong>刷新</strong>{" "}
          都会重新展开所有帧。每个方框显示调用类型、作为函数选择器的输入前四个字节、带复制按钮的缩略{" "}
          <strong>发送方：</strong> 和 <strong>接收方：</strong> 地址、以十进制显示为“已用 gas / gas
          上限”的 <strong>Gas：</strong>、不为零时以 ETH 显示的金额（鼠标悬停可查看原始的十六进制
          wei），以及输入和输出数据。带有 <C>error</C> 字段的帧会变成红色，显示{" "}
          <strong>失败</strong> 标记，并显示错误文本。
        </P>
      </Section>

      <Section title="callTracer 格式">
        <P>
          Geth 内置的{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          为每个调用帧返回一个对象，嵌套的帧放在 <C>calls</C>{" "}
          中。数字是十六进制字符串。实现了 <C>callTracer</C>{" "}
          的其他客户端和服务商返回的结构相同。下面是一个包含三个嵌套帧的缩略示例：
        </P>
        <Pre label="callTracer 输出（缩略）">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="树中的调用类型"
          head={["类型", "含义"]}
          rows={[
            [<C key="t">CALL</C>, "普通调用；在目标合约的存储中运行目标合约的代码，并且可以发送 ETH"],
            [<C key="t">STATICCALL</C>, "只读调用；其中的任何状态变更都会回滚"],
            [<C key="t">DELEGATECALL</C>, "在调用者的存储中运行目标合约的代码，使用调用者的 msg.sender 和 msg.value"],
            [<C key="t">CREATE / CREATE2</C>, "部署合约；to 地址就是新合约"],
          ]}
        />
        <P>
          对于这个示例，根方框显示 <C>0xa9059cbb</C>、<C>Gas：50000 / 200000</C> 和{" "}
          <C>金额：1 ETH</C>。十六进制的 wei 金额 <C>0xde0b6b3a7640000</C>{" "}
          会被精确转换，不做舍入，所以即使是非常大或非常小的金额也会保留每一位数字；其他单位请使用{" "}
          <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>
          。要查出选择器对应的函数名，可以在{" "}
          <ToolLink id="method-id-finder" locale="zh-Hans">智能合约方法 ID 查找器</ToolLink>{" "}
          中查询；要读取参数，可以用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink>{" "}
          解码前四个字节之后的输入。
        </P>
      </Section>

      <Section title="正确理解统计数据">
        <P>树的上方有三个数字。对于示例 trace，它们是：</P>
        <Table
          caption="示例 trace 的统计数据"
          head={["统计项", "值", "计算方式"]}
          rows={[
            ["总调用数", "4", "所有帧，包括根帧"],
            ["最大深度", "2", "最深一帧的嵌套层级；根帧的深度为 0"],
            ["总 Gas", "50,000", "根帧的 gasUsed"],
          ]}
        />
        <P>
          总 Gas 是根帧的 <C>gasUsed</C>，即整笔交易使用的 gas。一个帧的 <C>gasUsed</C>{" "}
          已经包含了它所发起调用的 gas，所以工具不会再把嵌套帧加一遍：在这里把它们相加会得到
          50000 + 2600 + 10000 + 5000，把嵌套的 gas 重复计算。在 Geth 上，根帧的值就是收据中的{" "}
          <C>gasUsed</C>。要查看某个嵌套调用花费了多少，请看它方框中的 <strong>Gas：</strong>{" "}
          一行。
        </P>
      </Section>

      <Section title="常见问题">
        <List>
          <Item>
            <strong>方法不存在。</strong>许多公共 RPC 端点禁用了 <C>debug</C>{" "}
            命名空间。节点返回的信息会显示在 <C>RPC 错误：</C>{" "}
            之后。请使用提供 tracing 功能的服务商，或者使用本地节点或 Anvil 分叉。追踪旧交易需要 archive
            节点，或者能够重新执行这些交易的节点。
          </Item>
          <Item>
            <strong>获取时出现网络错误。</strong>请求是从你的浏览器发出的，所以 RPC
            必须允许跨域请求。本地节点通常需要启用 CORS。
          </Item>
          <Item>
            <strong>tracer 不对。</strong>只能粘贴 <C>callTracer</C>{" "}
            的输出。默认的 struct logger（逐个操作码）和 <C>prestateTracer</C>{" "}
            的结构不同，会得到空的或错乱的树。
          </Item>
          <Item>
            <strong>JSON 无效。</strong>浏览器解析器给出的信息会显示在 <C>错误：</C>{" "}
            之后。请粘贴 <C>result</C> 对象，而不是整个 JSON-RPC 响应。
          </Item>
          <Item>
            <strong>没有解码后的 revert 原因。</strong>失败的帧显示的是 tracer 的 <C>error</C>{" "}
            文本，例如 <C>execution reverted</C>。把它的 <strong>输出：</strong> 复制到{" "}
            <ToolLink id="revert-reason-decoder" locale="zh-Hans">Revert 原因解码器</ToolLink>{" "}
            中，即可读取错误信息或自定义错误。
          </Item>
        </List>
      </Section>

      <Section title="隐私">
        <P>
          在 Trace JSON 模式下，一切都在你的浏览器中运行，不会发送任何内容。在交易哈希模式下，你的浏览器会把带有交易哈希的{" "}
          <C>debug_traceTransaction</C> 直接发送到你输入的 RPC
          URL，因此该服务商会知道你追踪了哪笔交易。整个过程不涉及任何 Buidl Now!
          服务器。对于在 trace 中发现的 <C>DELEGATECALL</C>，
          <ToolLink id="delegatecall-analyzer" locale="zh-Hans">Delegatecall 存储分析器</ToolLink>{" "}
          可以帮你检查存储布局。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何获取交易 trace？",
      answer:
        "在开放了 debug 命名空间的节点上，用交易哈希和 {\"tracer\":\"callTracer\"} 调用 debug_traceTransaction，例如使用 cast rpc 或 curl。把 result 对象粘贴到工具中，或者在交易哈希模式下让工具发起请求。",
    },
    {
      question: "为什么我的 RPC 提示 debug_traceTransaction 不可用？",
      answer:
        "tracing 开销很大，所以许多公共端点关闭了 debug 命名空间。请使用包含 tracing 功能的服务商套餐，运行自己的节点并启用 debug，或者在本地分叉上进行追踪。旧交易还需要 archive 节点，或者能够重新执行历史区块的节点。",
    },
    {
      question: "总 Gas 就是我的交易使用的 gas 吗？",
      answer:
        "是的。总 Gas 是根帧的 gasUsed，它已经包含了每个嵌套调用的 gas，所以嵌套的 gas 不会被重复计算。在 Geth 上它等于收据中的 gasUsed。每个方框中的 Gas 一行显示该调用及其子调用使用的 gas。",
    },
    {
      question: "红色的“失败”帧是什么意思？",
      answer:
        "callTracer 给该帧标记了错误，例如 execution reverted 或 out of gas。内部调用失败并不一定会导致整笔交易失败：调用者可以捕获它并继续执行。请检查根帧是否也被标记为“失败”。",
    },
  ],
};
