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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum 交易解码器",
  features: [
    "使用 viem 的 parseTransaction 解码已签名或未签名的序列化 Ethereum 交易",
    "支持 Legacy（带或不带 EIP-155 chain id）、EIP-2930、EIP-1559、EIP-4844 和 EIP-7702 交易格式",
    "为已签名交易恢复发送者（发送方地址）并计算交易哈希",
    "显示类型、chain id、EIP-55 校验和格式的接收地址、以 wei 和 ETH 计的金额、calldata、nonce 和 gas limit",
    "Legacy 和 EIP-2930 显示以 wei 和 gwei 计的 gas price，EIP-1559 及之后的类型显示以 gwei 计的 max fee 和 priority fee，零费用也会显示",
    "输入不是有效交易时显示 viem 的解析错误",
  ],
  body: (
    <>
      <Section title="解码原始交易">
        <P>
          把序列化的交易（即传给 <C>eth_sendRawTransaction</C>{" "}
          的 <C>0x</C> 十六进制字符串，或区块浏览器、钱包导出的原始交易）粘贴到{" "}
          <strong>原始交易（Hex）</strong> 中，然后点击 <strong>解码交易</strong>。在{" "}
          <strong>解码后的交易字段</strong>{" "}
          下，工具会显示交易哈希、类型、chain ID、发送者、接收者、以 wei 和 ETH 计的金额、calldata、nonce、gas limit，以及该交易类型对应的费用字段。
        </P>
        <P>
          你可以用它在发送前检查钱包或脚本即将广播的内容，或者读取一笔你手上只有十六进制形式的交易。解码在你的浏览器中通过{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem 的 parseTransaction</Ext>{" "}
          完成；工具不会发起网络请求，所以无法告诉你这笔交易是否已被打包，或者它是否会成功。
        </P>
        <P>
          序列化的交易中没有发送者字段。对于已签名的交易，工具会从签名中恢复发送者并显示为{" "}
          <strong>发送方地址</strong>，同时显示 <strong>交易哈希</strong>{" "}
          ，即已签名字节的 Keccak-256 哈希（见下文）。未签名的交易两者都没有，所以工具会提示{" "}
          <C>未签名的交易：没有签名，就无法恢复发送者，也没有交易哈希。</C>Calldata 以原始十六进制显示，不会被解码为函数调用。
        </P>
      </Section>

      <Section title="完整示例：EIP-155 测试交易">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 规范</Ext>{" "}
          的末尾给出了一个已签名的示例：nonce 为 9，gas price 为 20 gwei，21,000 gas，在链 1 上向{" "}
          <C>0x3535...3535</C> 转账 1 ETH。
        </P>
        <Pre label="输入">{eip155Tx}</Pre>
        <Pre label="解码结果">{`
交易哈希           0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
类型               legacy
链 ID              1
发送方地址         0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
接收方地址         0x3535353535353535353535353535353535353535
值（Wei）          1000000000000000000
值（ETH）          1
数据               0x
Nonce              9
Gas Limit          21000
Gas 价格（Wei）    20000000000
Gas 价格（Gwei）   20
`}</Pre>
        <P>
          一笔用演示私钥{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>{" "}
          （一个极易猜到的演示私钥，绝不能存放资金）签名的 0.01 ETH EIP-1559 转账，解码后类型为{" "}
          <C>eip1559</C>，金额为 <C>10000000000000000</C> wei，<strong>每单位 Gas 最高费用</strong>{" "}
          为 <C>30 gwei</C>，<strong>最高优先费</strong> 为 <C>1.5 gwei</C>。发送者是该演示私钥的地址，接收者以 EIP-55 校验和格式显示：
        </P>
        <Pre label="EIP-1559 输入">{eip1559Tx}</Pre>
        <Pre label="解码结果（节选）">{`
交易哈希           0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
发送方地址         0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
接收方地址         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="交易类型及其编码">
        <P>
          Legacy 交易是一个普通的{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          列表，所以它的第一个字节是 <C>0xc0</C> 或更高（示例以 <C>0xf8</C> 开头）。自{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>{" "}
          起，较新的交易由一个类型字节加上该类型的 RLP 载荷组成。工具会以 viem 使用的名称报告类型：
        </P>
        <Table
          head={["第一个字节", "显示的类型", "显示的费用字段", "规范"]}
          rows={[
            ["0xc0 到 0xff", <C key="t">legacy</C>, "Gas 价格（Wei）、Gas 价格（Gwei）", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas 价格（Wei）、Gas 价格（Gwei）", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "每单位 Gas 最高费用、最高优先费", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "每单位 Gas 最高费用、最高优先费", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "每单位 Gas 最高费用、最高优先费", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          只显示所有类型共有的字段。访问列表（EIP-2930 及之后）、blob 费用和 blob 哈希（EIP-4844）、授权列表（EIP-7702）以及签名值{" "}
          <C>v</C>、<C>r</C> 和 <C>s</C> 都会被解析但不显示；签名用于恢复发送者。
        </P>
        <SubSection title="Chain ID 与 EIP-155">
          <P>
            类型化交易把 chain id 作为一个字段携带。Legacy 交易把它编码在签名的 <C>v</C>{" "}
            值中：<C>v = chainId * 2 + 35</C> 或 <C>+ 36</C>。示例中 <C>v = 0x25</C>{" "}
            （37），所以是链 1。在 EIP-155 之前签名的 legacy 交易，<C>v</C>{" "}
            为 27 或 28，没有 chain id；它在所有仍接受此类交易的链上都有效，<strong>链 ID</strong>{" "}
            字段保持为空。
          </P>
        </SubSection>
      </Section>

      <Section title="边界情况与错误">
        <List>
          <Item>
            <strong>零费用也会显示。</strong>viem 会在解析出的交易中省略为零的费用，但工具仍会显示该类型的每个费用字段：priority fee 为 0 时显示{" "}
            <C>0 gwei</C>，legacy 的 gas price 为 0 时显示 <C>0</C>。
          </Item>
          <Item>
            <strong>合约创建。</strong>没有接收者的交易会部署一个合约：<strong>接收方地址</strong>{" "}
            为空，<strong>数据</strong> 中是 init code。
          </Item>
          <Item>
            <strong>校验和格式的接收地址。</strong>接收地址以小写编码，工具会以 EIP-55 校验和格式显示它，与{" "}
            <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink> 工具相同。
          </Item>
          <Item>
            <strong>不是交易。</strong>无法解析的输入会在 <C>错误:</C>{" "}
            后显示 viem 自己的消息。对于 <C>0x1234</C>，消息是{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>，因为 <C>0x12</C>{" "}
            不是已知的类型字节。被截断的交易会列出它缺失的属性。
          </Item>
          <Item>
            <strong>交易哈希不是交易。</strong>区块浏览器上显示的 32 字节哈希无法被解码；你需要完整的序列化字节。
          </Item>
          <Item>
            <strong>带 sidecar 的 blob 交易。</strong>网络形式的 EIP-4844 交易在已签名载荷之后还带有 blob、commitment 和 proof。哈希只覆盖已签名的交易，所以工具在计算哈希时不包含 sidecar。
          </Item>
          <Item>
            <strong>无效签名。</strong>如果签名值无法恢复，例如 <C>r</C>{" "}
            超出了曲线的阶，仍会显示哈希，而 <strong>发送方地址</strong> 为空，并显示{" "}
            <C>无法恢复发送者：</C> 加上原因。
          </Item>
        </List>
      </Section>

      <Section title="发送者和哈希是如何推导的">
        <P>
          交易哈希是序列化后已签名字节的 keccak256。
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink>{" "}
          工具在 Hex 模式下对 EIP-155 示例给出相同的值{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>。发送者是从对未签名载荷的签名中恢复出来的，工具正是用 viem 这样做的：
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          在 ethers v6 中，<C>Transaction.from(raw)</C> 会解析字节，并为已签名的交易提供{" "}
          <C>from</C> 和 <C>hash</C>。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          用 <ToolLink id="method-id-finder" locale="zh-Hans">智能合约方法 ID 查找器</ToolLink>{" "}
          查找 calldata 前四个字节对应的函数，并用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink>{" "}
          解码后面的参数。用 <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>{" "}
          转换 wei 和 gwei 金额。如果交易在链上失败了，
          <ToolLink id="revert-reason-decoder" locale="zh-Hans">Revert 原因解码器</ToolLink>{" "}
          可以解释原因。更多工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解码原始 Ethereum 交易？",
      answer:
        "把 0x 十六进制字符串粘贴到解码器中，然后点击“解码交易”。它使用 viem 的 parseTransaction 解析 RLP 或类型化交易格式，并显示类型、chain id、接收者、金额、calldata、nonce、gas limit 和费用字段，对于已签名的交易还会显示发送者和交易哈希。在代码中，viem 的 parseTransaction 或 ethers 的 Transaction.from 也能做到同样的事。",
    },
    {
      question: "解码器是如何知道发送方地址的？",
      answer:
        "序列化的交易中没有 from 字段：发送者是用 viem 的 recoverTransactionAddress 从签名中恢复出来的，与 ethers 的 Transaction.from(raw).from 相同。未签名的交易没有签名，所以解码器不会为它显示发送者或哈希。",
    },
    {
      question: "如何判断一笔原始交易属于哪种类型？",
      answer:
        "看第一个字节。0x01 是 EIP-2930，0x02 是 EIP-1559，0x03 是 EIP-4844，0x04 是 EIP-7702。第一个字节为 0xc0 或更高则表示 legacy RLP 列表。解码器会把类型显示为 legacy、eip2930、eip1559、eip4844 或 eip7702。",
    },
    {
      question: "如何从原始交易的十六进制得到交易哈希？",
      answer:
        "哈希是完整的序列化已签名交易的 keccak256。对于任何已签名的交易，解码器都会把它显示为“交易哈希”；在代码中，可以在 viem 里调用 keccak256(raw)。",
    },
    {
      question: "交易解码器会把我的交易发送到别处吗？",
      answer:
        "不会。解析在你的浏览器中运行，工具不会发起网络请求。它也无法广播交易，或检查交易是否已被打包。",
    },
  ],
};
