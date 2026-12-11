import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "区块号与时间戳转换器",
  features: [
    "估算某个区块号对应的时间戳",
    "估算某个 Unix 时间戳或日期对应的区块号",
    "支持 Ethereum、Polygon、BSC、Arbitrum 和 Optimism 的出块时间",
    "每条链内置一个近期参考区块，也可以使用你自己的参考点",
    "接受带千位分隔符的数字",
    "显示所选链每天的区块数",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="估算区块的时间，或某个时间对应的区块">
        <P>
          在 <strong>选择链</strong> 下选一条链，再选择模式：<strong>区块 → 时间戳</strong> 或{" "}
          <strong>时间戳 → 区块</strong>。输入 <strong>区块号</strong>（或{" "}
          <strong>目标时间戳（Unix）</strong>、<strong>目标日期</strong>），然后点击{" "}
          <strong>转换</strong>。结果会显示估算出的区块号或 Unix 时间戳、按浏览器时区显示的日期及其下方的 ISO 8601 UTC 形式、每天的区块数，以及所使用的出块时间。
        </P>
        <P>
          本工具不会查询链上数据。它把每条链固定的出块时间乘以与参考点（一个时间戳已知的区块）之间的距离：
        </P>
        <Pre label="公式">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          如果 <strong>参考区块</strong> 和 <strong>参考时间戳</strong>{" "}
          都留空，工具会使用所选链的一个内置区块头时间戳的近期区块，并在结果下方的说明中注明。两个字段都填写即可改用你自己的参考点；只填其中一个会报错。
        </P>
        <Table
          caption="出块时间与内置参考点"
          head={["链", "使用的出块时间", "每天区块数", "内置参考点"]}
          rows={[
            ["Ethereum", "12 秒", "7,200", "区块 26,600,000，时间戳 1796908139"],
            ["Polygon", "1.5 秒", "57,600", "区块 98,800,000，时间戳 1796905507"],
            ["BSC", "0.45 秒", "192,000", "区块 138,000,000，时间戳 1796666834"],
            ["Arbitrum", "0.25 秒", "345,600", "区块 530,000,000，时间戳 1796360537"],
            ["Optimism", "2 秒", "43,200", "区块 160,000,000，时间戳 1795598777"],
          ]}
        />
        <P>
          数字字段接受千位分隔符，所以 <C>20,000,000</C>、<C>20_000_000</C> 和{" "}
          <C>20 000 000</C> 都表示区块 20,000,000。其他不是整数的内容，例如 <C>20abc</C> 或{" "}
          <C>1,0000</C>，会被拒绝并提示错误。切换链或模式会清空结果，但保留你输入的内容，包括参考点。所有计算都在你的浏览器中完成，输入的任何内容都不会被发送出去。
        </P>
      </Section>

      <Section title="一个完整示例，以及误差有多大">
        <P>
          Ethereum 区块 20,000,000 的区块头时间戳是 <C>1717281407</C>。以它为参考点，区块 21,000,000 的计算结果是：
        </P>
        <Pre label="区块 → 时间戳，Ethereum">{`
参考区块             20000000
参考时间戳           1717281407
区块号               21000000

Unix 时间戳          1729281407
ISO：                2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          区块 21,000,000 的真实时间戳是 <C>1729345547</C>，晚了 64,140 秒（将近 18 小时）。Ethereum 每 12 秒一个 slot，但有些 slot 没有出块，所以一百万个区块所花的时间超过 1200 万秒。反方向换算时，真实时间戳 <C>1729345547</C> 会被换算成区块 <C>21,005,345</C>，而不是 21,000,000。
        </P>
        <P>
          误差随与参考点的距离增大而增大。参考字段留空时，同一个时间戳会从内置区块 26,600,000 往回推算，落在区块{" "}
          <C>20,969,784</C>；区块 18,000,000 则被算成 <C>1693708139</C>{" "}
          （2023-09-03T02:28:59Z），比它的真实时间戳 <C>1693066895</C>{" "}
          晚了 641,244 秒（约 7.4 天）。对于较早的区块，请输入一个接近目标的参考点。各条链还有各自的误差来源：
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> 在交易到达时出块，而不是按固定时钟出块，所以 0.25 秒只是一个粗略的平均值。它的{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              区块号与时间文档
            </Ext>{" "}
            还解释了为什么在那里的合约中 <C>block.number</C> 返回的是 Ethereum 区块号。
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> 和 <strong>Polygon</strong>{" "}
            都在过去的硬分叉中缩短过出块间隔（BSC 最初为 3 秒，Polygon 约为 2 秒），所以当前的出块时间不适用于较早的区块。请使用接近目标的参考点。
          </Item>
          <Item>
            <strong>Ethereum</strong> 在 The Merge（区块 15,537,394）之前是工作量证明区块，平均约 13 秒一个。请让参考点和目标位于该区块的同一侧。
          </Item>
        </List>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>点击「使用当前时间」却没有填对应的区块。</strong><strong>使用当前时间</strong>{" "}
            只会把当前时间填入参考时间戳。参考区块必须是那一刻该链的最新区块号，可以从区块浏览器或节点获取；如果两个字段只填了一个，工具会要求你填写另一个。
          </Item>
          <Item>
            <strong>用了毫秒而不是秒。</strong>区块时间戳是 Unix 秒，当前日期为 10 位数字。JavaScript 的{" "}
            <C>Date.now()</C> 返回的 13 位数值以毫秒为单位。
          </Item>
          <Item>
            <strong>参考点来自另一条链。</strong>参考点必须来自 <strong>选择链</strong>{" "}
            中选中的那条链；一条链上的区块号放到另一条链上没有任何意义。
          </Item>
        </List>
        <P>
          <strong>目标日期</strong> 按 UTC 零点读取：<C>2024-10-19</C> 会变成{" "}
          <C>1729296000</C>，使用上面区块 20,000,000 的参考点时换算为区块 <C>21,001,216</C>。区块估算值向下取整，早于该链第一个区块的时间会被拒绝。
        </P>
      </Section>

      <Section title="获取精确值">
        <P>
          每个区块头都存有自己的时间戳，所以当你需要真实值而不是估算值时，请查询节点。{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          这个 JSON-RPC 方法以十六进制返回时间戳，而{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundry 的 cast</Ext> 提供了双向查询的命令：
        </P>
        <Pre label="Shell（Foundry）">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          估算值在做规划时仍然有用：比如一个 2 天的 timelock 覆盖多少个区块，或者一个在指定区块结束的治理投票大约何时截止。要把 Unix 结果转换成其他格式，请使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink>。对于以秒计的延迟，
          <ToolLink id="timelock-transaction-builder" locale="zh-Hans">Timelock 交易构建器</ToolLink>{" "}
          可以帮你准备计划执行的调用。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Ethereum 区块号转换为日期？",
      answer:
        "要精确结果，请读取区块头：eth_getBlockByNumber 会以 Unix 秒返回它的时间戳。要估算值，请在本转换器中输入区块号；在 Ethereum 上它按每个区块 12 秒累加，起点是内置的近期区块，或你输入的参考区块和时间戳。",
    },
    {
      question: "每天会产生多少个区块？",
      answer:
        "按本工具使用的出块时间计算：Ethereum 7,200 个（12 秒），Polygon 57,600 个（1.5 秒），BSC 192,000 个（0.45 秒），Arbitrum 345,600 个（0.25 秒），Optimism 43,200 个（2 秒）。实际数量会有所不同，因为 Ethereum 会错过一些 slot，而 Arbitrum 按需出块。",
    },
    {
      question: "为什么估算值和区块浏览器显示的不一样？",
      answer:
        "本工具假设每个区块都恰好花费该链的出块时间。真实的链会跳过 slot、不规律地出块，或者在硬分叉中改变过出块时间，所以误差随与参考区块的距离增大而增大。在 Ethereum 上从区块 20,000,000 到 21,000,000，估算值大约早了 18 小时。",
    },
    {
      question: "我需要参考区块吗？",
      answer:
        "不需要。没有参考区块时，工具会从所选链的一个区块头时间戳已知的近期区块开始计算。对于离该区块很远的区块或日期，输入一个接近目标的参考区块及其时间戳可以得到更好的估算。",
    },
    {
      question: "转换器会调用 RPC 节点吗？",
      answer:
        "不会。它根据固定的出块时间和内置或你输入的参考点在浏览器中完成计算，不会通过网络发送任何内容。",
    },
  ],
};
