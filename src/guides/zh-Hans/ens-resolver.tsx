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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS 名称解析器",
  features: [
    "将 .eth 名称或子名称解析为其在主网上的 Ethereum 地址",
    "在检查 .eth 后缀和查询之前，先按 ENSIP-15 规范化名称",
    "对未通过规范化的名称给出清晰的错误信息并附上原因",
    "通过 Universal Resolver 查询，同样支持通配符子名称",
    "在三个公共 Ethereum RPC 端点之间自动回退",
    "可选的自定义 RPC URL，直接从浏览器查询并启用 CCIP-Read",
    "EIP-55 校验和格式的结果，带复制按钮",
  ],
  body: (
    <>
      <Section title="将 ENS 名称解析为地址">
        <P>
          在 <strong>ENS 名称</strong> 中输入一个名称，例如 <C>vitalik.eth</C>，然后点击{" "}
          <strong>解析地址</strong>。工具会读取该名称在主网上的 Ethereum 地址记录，并以 EIP-55 校验和格式显示在 <strong>解析出的以太坊地址</strong> 下方，可直接复制。对 <C>vitalik.eth</C> 来说，结果是{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>。
        </P>
        <P>
          结果是实时数据：它就是名称所有者此刻在 resolver 中设置的地址，而所有者随时可以更改它。转账之前请重新解析一次名称，并核对完整地址，而不只是开头和结尾的几个字符。
        </P>
        <P>
          本工具只做正向解析：从名称到 Ethereum 地址。它不会查询某个地址的主名称（反向解析），也不会查询头像、文本记录或其他链上的地址。
        </P>
      </Section>

      <Section title="ENS 解析的工作原理">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> 把名称存储在 Ethereum 主网上的一个 registry 合约中。每个名称都指向一个 resolver 合约，由 resolver 保存各种记录：Ethereum 地址、其他链上的地址、文本记录等。名称在链上以 namehash 标识，namehash 是对各个标签递归计算的 keccak256，所以每个标签的确切拼写都很重要。
        </P>
        <P>
          工具使用 viem 的 <C>getEnsAddress</C>，它向{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>{" "}
          发送一次调用。该合约会为名称找到正确的 resolver，对于没有自己条目的子名称，还包括父名称的通配符 resolver（<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>），然后返回地址记录。
        </P>
        <SubSection title="名称规范化（ENSIP-15）">
          <P>
            查询之前，名称会按照{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>{" "}
            进行规范化，这与 ENS 应用和钱包采用的规则相同。规范化会把字母转为小写，并把等价字符统一成一种形式，所以 <C>Vitalik.eth</C> 和 <C> vitalik.eth </C> 都会按 <C>vitalik.eth</C> 解析，<C>nick.ETH</C> 会按 <C>nick.eth</C> 解析：<C>.eth</C>{" "}
            后缀是在规范化之后检查的。无法规范化的名称永远不可能被注册，所以工具会直接拒绝它们，不发起网络请求，并说明原因，例如{" "}
            <C>无效的 ENS 名称，未通过 ENSIP-15 规范化：Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            ：
          </P>
          <Table
            head={["输入", "规范化结果", "原因"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "字母会转为小写"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "后缀同样会转为小写"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "下划线可以出现在标签开头"],
              [<C key="i">a_b.eth</C>, "无效", <>出现在其他位置则不行：<C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "无效", <>空标签：<C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "无效", <>不允许空格：<C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="链下名称（CCIP-Read）">
          <P>
            有些名称把记录保存在主网之外：resolver 会返回一个{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> 错误，告诉客户端应该向哪个网关 URL 请求。例如 <C>base.eth</C> 下的名称就是这样工作的。默认查询在服务器上运行，不会跟随这些网关 URL，所以这类名称会失败并显示{" "}
            <strong>解析 ENS 名称失败</strong>。添加一个自定义 RPC URL（见下文）即可解析：那种查询在你的浏览器中运行，并启用了 CCIP-Read。
          </P>
        </SubSection>
      </Section>

      <Section title="使用你自己的 RPC 端点">
        <P>
          打开 <strong>高级设置</strong>，把一个 Ethereum 主网端点粘贴到{" "}
          <strong>自定义 RPC URL（可选）</strong> 中，例如节点服务商提供的、带你的 API 密钥的端点。使用自定义 URL 时，工具完全不会经过它的服务器路由：你的浏览器直接向你的端点发送请求，跟随 CCIP-Read 网关查询，并在 10 秒超时和一次重试后放弃。端点必须是 Ethereum 主网 RPC，因为 ENS 名称位于主网；测试网或 L2 端点无法解析它们。你的浏览器必须被允许调用该端点，所以阻止跨域请求的端点会显示 <strong>解析 ENS 名称失败</strong>。
        </P>
      </Section>

      <Section title="错误信息及其含义">
        <Table
          head={["信息", "原因"]}
          rows={[
            ["请输入 ENS 名称", "输入框为空。"],
            [
              "ENS 名称必须以 .eth 结尾",
              <>
                规范化后的名称不以 <C>.eth</C> 结尾，例如 <C>vitalik.com</C>{" "}
                或单独的 <C>vitalik</C>。不支持 <C>.com</C> 或 <C>.xyz</C> 之类的 DNS 名称。字母大小写无关紧要：<C>nick.ETH</C> 也会被接受。
              </>,
            ],
            [
              "无效的 ENS 名称，未通过 ENSIP-15 规范化：...",
              "名称包含 ENSIP-15 不允许的字符或标签；冒号后面是具体原因。不会发送任何请求。",
            ],
            [
              "ENS 名称过长（最多 253 个字符）",
              "名称超出了 DNS 名称允许的长度。不会发送任何请求。",
            ],
            [
              "未找到或未注册该 ENS 名称",
              "该名称没有 Ethereum 地址记录，或者尚未注册。",
            ],
            [
              "解析 ENS 名称失败",
              "所有 RPC 端点都失败或超时，或者无法连接到自定义 RPC，或者该名称需要链下（CCIP-Read）查询而没有设置自定义 RPC。",
            ],
          ]}
        />
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>轻信形似的名称。</strong>规范化会统一等价字符，但无法告诉你别人发来的名称就是你想要的那个。请检查拼写，并用你信任的来源核对解析出的地址。
          </Item>
          <Item>
            <strong>以为地址是永久不变的。</strong>名称的所有者或其父名称的所有者可以把它指向别处，过期的名称也可能被别人重新注册。
          </Item>
          <Item>
            <strong>把地址记录和所有者混为一谈。</strong>名称解析到的地址是所有者设置的一条记录；它不一定是所有者自己的钱包。
          </Item>
          <Item>
            <strong>期待反向解析。</strong>名称能解析到某个地址，并不代表该地址已把这个名称设为自己的主名称。
          </Item>
        </List>
      </Section>

      <Section title="隐私：本工具会发起网络请求">
        <P>
          解析名称需要来自 Ethereum 的数据，所以与大多数 Buidl Now! 工具不同，本工具并不只在你的浏览器中运行：
        </P>
        <List>
          <Item>
            <strong>不使用自定义 RPC 时</strong>，你的浏览器会把名称发送到 Buidl Now! 的一个服务器路由，由它依次查询公共 Ethereum RPC 端点（PublicNode、1RPC 和 dRPC），直到有一个返回结果。这些服务商会在{" "}
            <C>eth_call</C> 中看到这个名称。该路由从不接受请求中携带的 RPC URL，也不会跟随 CCIP-Read 网关。
          </Item>
          <Item>
            <strong>使用自定义 RPC 时</strong>，没有任何内容经过 Buidl Now! 服务器：你的浏览器直接调用你的端点；对于链下名称，还会调用该名称的 resolver 所指向的网关 URL。你的 API 密钥始终留在你的浏览器中。
          </Item>
        </List>
      </Section>

      <Section title="在代码中解析 ENS 名称">
        <P>工具的查询就是标准的 viem 调用：</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          在 ethers v6 中，<C>provider.resolveName(&quot;vitalik.eth&quot;)</C> 会返回相同的地址。在对名称进行哈希或解析之前，务必先规范化用户输入，否则 namehash 将与已注册的名称不匹配。
        </P>
        <P>
          要检查粘贴来的地址，请使用{" "}
          <ToolLink id="address-checksum" locale="zh-Hans">地址校验和工具</ToolLink>。要验证一条签名消息是否来自解析出的地址，请使用{" "}
          <ToolLink id="signature-verifier" locale="zh-Hans">签名验证器</ToolLink>。更多工具见{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何查找 ENS 名称对应的 Ethereum 地址？",
      answer:
        "在解析器中输入 .eth 名称，然后点击“解析地址”。工具会按 ENSIP-15 规范化名称，向 Ethereum 主网上的 ENS Universal Resolver 查询其 Ethereum 地址记录，并显示校验和格式的地址。对 vitalik.eth 来说，结果是 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045。",
    },
    {
      question: "为什么我的 ENS 名称显示未找到？",
      answer:
        "该名称没有 Ethereum 地址记录，或者尚未注册。已注册但所有者从未设置地址记录的名称，同样会返回未找到。如果名称中含有未通过 ENSIP-15 规范化的字符，例如空格或不在标签开头的下划线，则会得到另一个“无效的 ENS 名称”错误并附上原因。",
    },
    {
      question: "为什么 base.eth 和其他链下名称解析失败？",
      answer:
        "它们的记录位于主网之外，需要通过 EIP-3668 CCIP-Read 网关获取。工具默认的服务器查询不会跟随网关 URL，所以请在“高级设置”中添加一个 Ethereum 主网 RPC URL：那种查询在你的浏览器中运行，并启用了 CCIP-Read。",
    },
    {
      question: "ENS 解析器会把我的查询发送到服务器吗？",
      answer:
        "不使用自定义 RPC 时会：名称会发送到 Buidl Now! 的一个服务器路由，由它查询公共 Ethereum RPC 服务商。使用自定义 RPC URL 时，你的浏览器直接查询该端点，不会有任何内容经过 Buidl Now! 服务器。",
    },
    {
      question: "ENS 名称对应的地址会变吗？",
      answer:
        "会。地址是一条记录，名称所有者随时可以更新，过期的名称也可能被别人注册。转账之前请重新解析一次名称。",
    },
  ],
};
