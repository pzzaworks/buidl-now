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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe 批量交易构建器",
  features: [
    "交易数量不限，每笔交易包含 to 地址、以 wei 计的值和十六进制 calldata",
    "通过网络选择器设置 chainId，也可以填写任意自定义链 ID",
    "生成 Safe Transaction Builder 格式的批处理文件，附带与该应用写入的相同的 meta.checksum",
    "下载为 .json 文件拖放到 Transaction Builder 上，或者复制 JSON",
    "生成之前检查每个地址、值和 calldata",
  ],
  body: (
    <>
      <Section title="构建 Safe 交易批处理">
        <P>
          选择你的 Safe 所在的 <strong>网络</strong>（或者选择 <strong>其他（输入链 ID）</strong>，然后填写 <strong>链 ID</strong>）。每张卡片是一笔交易：填写{" "}
          <strong>接收方地址</strong>、<strong>值（以 Wei 为单位）</strong> 和{" "}
          <strong>数据（Hex）</strong>，然后点击 <strong>+ 添加交易</strong> 添加下一笔（卡片多于一张时，<strong>移除</strong> 可以删除卡片）。点击{" "}
          <strong>生成批处理</strong> 即可得到 <strong>批处理 JSON 输出</strong>。
        </P>
        <P>
          输出是供 Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          应用使用的批处理文件。Transaction Builder 导入的是文件，而不是粘贴的文本：点击{" "}
          <strong>下载 JSON 文件</strong> 把它保存为 <C>safe-batch-1.json</C>（数字是链 ID），在你的 Safe 中打开 Transaction Builder，把文件拖放到上面，或者点击它的拖放区域选择文件。随后 Safe 会把所有交易作为一笔多签交易提出，所有者只需签名一次。如果批处理中的任何一个调用回滚，整个批处理都会回滚。
        </P>
        <P>
          工具在你的浏览器中运行，不发起任何网络请求。它不会连接你的 Safe 或钱包，也不会检查 calldata 是否符合你的意图。
        </P>
      </Section>

      <Section title="完整示例：在一个批处理中发送 ETH 和 USDC">
        <P>
          网络为 Ethereum（链 ID 1）。交易 1 发送 0.01 ETH（
          <C>10000000000000000</C> wei），data 为空。交易 2 调用主网 USDC，值为 <C>0</C>，calldata 为{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>，由于 USDC 有 6 位小数，这表示 1 USDC。两个接收方都是公开的 Hardhat/Anvil 测试账户。
        </P>
        <Pre label="批处理 JSON 输出">{exampleJson}</Pre>
        <P>
          calldata 是选择器 <C>0xa9059cbb</C>，后跟接收方和金额，各自填充到 32 字节。<C>createdAt</C> 是你点击{" "}
          <strong>生成批处理</strong> 的时刻，以毫秒计，所以每次生成时校验和都会变化。
        </P>
      </Section>

      <Section title="批处理文件格式">
        <Table
          head={["字段", "工具写入的内容", "说明"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "批处理文件格式版本"],
            [<C key="f">chainId</C>, "所选网络，字符串形式", "十进制链 ID"],
            [<C key="f">createdAt</C>, "当前时间，以毫秒计", "仅供参考"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "本格式所遵循的 Transaction Builder 版本"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "工具不知道你的 Safe 或所有者"],
            [<C key="f">meta.checksum</C>, "批处理的 keccak256", "见下文"],
            [<C key="f">transactions[].to</C>, "你输入的地址，原样写入", "校验和格式或全小写"],
            [<C key="f">transactions[].value</C>, "你填写的值，字符串形式", "以 wei 计的整数"],
            [<C key="f">transactions[].data</C>, "你的 calldata", <>普通转账为 <C>0x</C></>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "工具不接受 ABI"],
          ]}
        />
        <P>
          没有 <C>operation</C> 字段：该格式本身就没有这个字段，Transaction Builder 会把每一项都作为普通调用提出。
        </P>
        <SubSection title="校验和">
          <P>
            导入时，Transaction Builder 会重新计算 <C>meta.checksum</C>，如果它缺失或不匹配，就会警告批处理包含被修改过的属性。工具的计算方式与该应用的 <C>checksum.ts</C> 完全相同：把去掉{" "}
            <C>meta.checksum</C>、并将 <C>meta.name</C> 设为 <C>null</C> 的批处理按排序后的键序列化，校验和就是该字符串的 keccak256 哈希。测试套件会用该应用自身测试中的校验和夹具来验证这一实现。由于 <C>meta.name</C> 不参与计算，你可以在文件中重命名批处理而不会触发警告；修改其他任何值都会触发警告。
          </P>
        </SubSection>
        <SubSection title="选择正确的网络">
          <P>
            Transaction Builder 会把 <C>chainId</C> 与当前打开的 Safe 所在网络进行比较，两者不同时会警告批处理来自另一条链。列表涵盖 <C>10</C>（OP Mainnet）、<C>137</C>（Polygon）、<C>8453</C>（Base）、
            <C>42161</C>（Arbitrum One）和 <C>11155111</C>（Sepolia）等网络；其他任何链 ID 都可以以正整数形式手动输入。
          </P>
        </SubSection>
      </Section>

      <Section title="校验与常见错误">
        <Table
          head={["信息", "原因"]}
          rows={[
            ["所有交易都必须有 'to' 地址", "某张卡片的接收方地址为空。"],
            [<C key="m">无效地址：0x1234</C>, "不是 0x 加 40 个十六进制字符，或者是校验和错误的大小写混合地址。"],
            [<C key="m">无效值：0.5</C>, "值不是以 wei 计的整数（1e18、-1 或 1,000 同样无效）。"],
            [<C key="m">数据必须是 0x 后跟偶数个十六进制数字：0xzz</C>, "calldata 不是十六进制、缺少 0x 或长度为奇数。"],
            [<C key="m">链 ID 无效：0。请输入正整数，例如 11155111</C>, "自定义链 ID 为空、为零或不是整数。"],
          ]}
        />
        <List>
          <Item>
            <strong>用 ETH 而不是 wei 填写值。</strong>值以 wei 为单位。{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>可以把 0.01 ETH 转换为{" "}
            <C>10000000000000000</C>。
          </Item>
          <Item>
            <strong>代币数量没有考虑小数位。</strong>代币数量写在 calldata 中，以代币的最小单位表示：1 USDC 是 <C>1000000</C>，1 DAI 是{" "}
            <C>1000000000000000000</C>。{" "}
            <ToolLink id="token-decimals-converter" locale="zh-Hans">代币精度转换器</ToolLink>可以完成这种转换。
          </Item>
          <Item>
            <strong>calldata 是合法的十六进制，但内容是错的。</strong>工具检查的是形式，而不是含义。请用{" "}
            <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink>加上{" "}
            <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码</ToolLink>的参数来构建 calldata，并用{" "}
            <ToolLink id="method-id-finder" locale="zh-Hans">方法 ID 查找器</ToolLink>进行检查。
          </Item>
          <Item>
            <strong>向代币合约发送 ETH。</strong>代币转账的值为{" "}
            <C>0</C>；ETH 值只应出现在需要接收 ETH 的交易上。
          </Item>
        </List>
      </Section>

      <Section title="在代码中构建同样的批处理">
        <P>viem 可以构建工具在 data 字段中所期望的 calldata：</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          在 Safe App 内部，Safe Apps SDK 的 <C>sdk.txs.send({"{ txs }"})</C> 会把这样的数组作为一个批处理提出；Transaction Builder 在导入后调用的正是它。对于带延迟的治理流程，请参阅{" "}
          <ToolLink id="timelock-transaction-builder" locale="zh-Hans">Timelock 交易构建器</ToolLink>。更多工具见 <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把批处理导入 Safe Transaction Builder？",
      answer:
        "选择你的 Safe 所在的网络，生成批处理，然后点击“下载 JSON 文件”。在你的 Safe 中打开 Transaction Builder 应用，把文件拖放到上面，或者点击拖放区域选择文件。检查列出的交易，然后创建批处理并让所有者签名。",
    },
    {
      question: "为什么 Transaction Builder 会警告属性被修改或来自另一条链？",
      answer:
        "属性被修改的警告意味着 meta.checksum 与文件不匹配，这发生在文件生成后又被编辑的情况下（重命名 meta.name 除外）。当 chainId 与 Safe 所在网络不同时，会出现链警告；请选择正确的网络重新生成。",
    },
    {
      question: "值是以 ETH 还是 wei 为单位？",
      answer:
        "wei，以十进制字符串形式书写的整数。0.01 ETH 是 10000000000000000。代币数量不在这里设置：它们是 calldata 的一部分，以代币的最小单位表示。",
    },
    {
      question: "可以用 Transaction Builder 发起 DelegateCall 吗？",
      answer:
        "不可以。它的批处理文件格式没有 operation 字段，每一项都作为普通调用提出，所以本工具没有 DelegateCall 选项。Delegatecall 会以 Safe 自身的存储运行代码，并且可以更改其所有者；只应在经过审计的合约和专门为其设计的流程中使用。",
    },
    {
      question: "如果 Safe 批处理中有一笔交易失败会怎样？",
      answer:
        "批处理通过 Safe 的 MultiSend 执行，只要其中任何一笔交易失败，所有交易都会回滚。批处理中的任何操作都不会生效，但执行者仍需支付 gas。",
    },
  ],
};
