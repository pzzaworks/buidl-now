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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Timelock 交易构建器",
  features: [
    "支持 Compound Timelock（queueTransaction）和 OpenZeppelin TimelockController（schedule）",
    "根据函数签名和逗号分隔的参数对目标调用进行 ABI 编码",
    "为时间锁合约生成可直接发送的排队/schedule 和执行 calldata",
    "ETA 带可配置的安全余量，以 Unix 时间戳和本地时间显示",
    "以 ETH 填写的值会转换为 wei；每项输入都会校验，并给出清晰的错误消息",
  ],
  body: (
    <>
      <Section title="构建时间锁的排队和执行 calldata">
        <P>
          选择 <strong>时间锁类型</strong>，然后填写 <strong>目标合约地址</strong>{" "}
          （时间锁将要调用的合约）、<strong>函数签名</strong>（例如{" "}
          <C>transfer(address,uint256)</C>）、<strong>参数（逗号分隔）</strong>、
          <strong>值（ETH）</strong>，以及 <strong>延迟（天）</strong> 和{" "}
          <strong>延迟（小时）</strong> 中的延迟，然后点击 <strong>生成 Timelock 数据</strong>。本工具会显示：
        </P>
        <List>
          <Item>
            <strong>函数 Calldata</strong>：选择器加上 ABI 编码的参数，也就是时间锁将对目标合约发起的调用。
          </Item>
          <Item>
            排队（或 schedule）和执行函数的参数，以 JSON 形式显示；以及经过 ABI 编码的相同调用，即{" "}
            <strong>queueTransaction Calldata</strong> 和{" "}
            <strong>executeTransaction Calldata</strong>（或 <strong>schedule Calldata</strong>{" "}
            和 <strong>execute Calldata</strong>）。把它们发送到时间锁地址，例如通过 Safe 或治理提案发送。
          </Item>
          <Item>
            最早执行时间，以 Unix 时间戳以及你浏览器的语言区域和时区显示。
          </Item>
        </List>
        <P>
          所有计算都在你的浏览器中用 viem 完成，本工具不发出任何网络请求。它不会连接钱包，也不会向链上发送任何内容。输入无效时，结果上方会显示一条消息，而不是输出。
        </P>
      </Section>

      <Section title="参数语法">
        <P>
          签名可以包含参数名和开头的 <C>function</C> 关键字；
          <C>function transfer(address to, uint256 amount)</C> 会在计算选择器之前被规范化为{" "}
          <C>transfer(address,uint256)</C>。参数之间用逗号分隔，顺序与签名一致：
        </P>
        <Table
          head={["类型", "写法", "示例"]}
          rows={[
            [<C key="t">address</C>, "0x 加 40 个十六进制字符；大小写混合时必须是有效的校验和", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "十进制或 0x 十六进制，不能用指数或分隔符；以 bigint 精确保存", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> 或 <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x 十六进制，长度为偶数；bytesN 必须恰好为 N 个字节", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "纯文本，包含逗号时用双引号括起来", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "方括号", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "圆括号", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>值（ETH）</strong> 是普通的十进制数，例如 <C>0.5</C>，会被转换为 wei（
          <C>500000000000000000</C>）；<C>1,5</C>、<C>1e3</C>、负数以及超过 18 位小数的值都会被拒绝。延迟字段只接受整数天和整数小时。
        </P>
      </Section>

      <Section title="Compound 风格的 Timelock 如何工作">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          （许多 Governor Alpha 和 Governor Bravo 的分叉也在使用）只允许它的{" "}
          <C>admin</C>（通常是治理合约）将调用加入队列，并在之后执行：
        </P>
        <Pre label="Solidity（Compound Timelock）">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["规则", "Compound Timelock 中的取值"]}
          rows={[
            ["排队：eta 至少为", <C key="v">block.timestamp + delay</C>],
            ["执行：不早于", <C key="v">eta</C>],
            ["执行：不晚于", <><C>eta + GRACE_PERIOD</C>（14 天），否则调用即告过期</>],
            ["允许的延迟", "MINIMUM_DELAY 2 天到 MAXIMUM_DELAY 30 天"],
          ]}
        />
        <P>
          执行时必须使用与排队时完全相同的五个参数，因为时间锁是通过 <C>txHash</C>{" "}
          查找它们的。这就是为什么排队和执行的 JSON 完全相同。执行调用还必须附带 <C>value</C>{" "}
          wei，因为时间锁会把它转发出去。
        </P>
        <SubSection title="签名与 data">
          <P>
            签名不为空时，时间锁会以{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C> 的方式构造调用。因此{" "}
            <C>data</C> 只能包含 ABI 编码的参数；如果 <C>data</C> 中也有选择器，它就会出现两次。本工具会把{" "}
            <strong>data 参数（编码后的参数）</strong> 填入 <C>data</C>，并把规范形式的签名填入 <C>signature</C>。
          </P>
        </SubSection>
        <SubSection title="ETA 安全余量">
          <P>
            ETA 等于当前时间加上延迟，再加上{" "}
            <strong>ETA 安全余量（分钟）</strong>，默认为 10 分钟。如果没有余量，排队交易会在 ETA 计算出来几秒后才上链，并以{" "}
            <C>Estimated execution block must satisfy delay.</C>{" "}
            回滚。当排队交易需要先收集多签签名或经过治理投票时，请调大余量；设为 <C>0</C>{" "}
            则得到恰好为当前时间加延迟的值。
          </P>
        </SubSection>
      </Section>

      <Section title="完整示例：将一笔代币转账加入队列">
        <P>
          时间锁类型选择 <strong>Compound Timelock</strong>，目标为主网 USDC（
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>），签名为{" "}
          <C>transfer(address,uint256)</C>，参数为{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C>（向一个公开测试地址转 1 USDC），值为{" "}
          <C>0</C>，延迟 2 天，使用默认的 10 分钟余量。在 Unix 时间 <C>1767225600</C>{" "}
          生成时，ETA 为 <C>1767399000</C>（172,800 秒加 600 秒），本工具给出：
        </P>
        <Pre label="函数 Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="排队交易数据">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C> 就是去掉选择器 <C>0xa9059cbb</C> 的函数 calldata。本工具还会对发往时间锁的调用进行编码，它以{" "}
          <C>queueTransaction</C> 的选择器 <C>0x3a66f901</C> 开头：
        </P>
        <Pre label="queueTransaction Calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin 的 TimelockController</Ext>{" "}
          的工作方式不同：<C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          接收完整的 calldata（包含选择器）和以秒为单位的相对 <C>delay</C>，合约会从 schedule 交易所在的区块开始计算就绪时间，所以不需要安全余量。
          <C>execute(target, value, payload, predecessor, salt)</C>{" "}
          会重复相同的值。<strong>Predecessor（bytes32）</strong> 和{" "}
          <strong>Salt（bytes32）</strong> 默认为零。没有宽限期：就绪的操作在被执行或取消之前一直可以执行。
        </P>
        <P>
          同样的转账，类型选择 <strong>OpenZeppelin TimelockController</strong> 时，得到的{" "}
          <strong>就绪时间戳（Unix）</strong> 为 <C>1767398400</C>，以及：
        </P>
        <Pre label="schedule 交易数据">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>schedule Calldata</strong> 以 <C>0x01d5062a</C> 开头，
          <strong>execute Calldata</strong> 以 <C>0x134008d3</C> 开头。
        </P>
      </Section>

      <Section title="校验消息">
        <Table
          head={["消息", "原因"]}
          rows={[
            ["无效的目标地址", "目标不是有效的地址（或校验和错误）。"],
            [<C key="m">签名需要 2 个参数，但提供了 1 个</C>, "参数个数与签名不一致。"],
            [<C key="m">第 2 个参数（uint256）无效：1e6</C>, "某个值不符合其类型；整数请完整写出。"],
            [<C key="m">值（ETH）必须是非负十进制数，最多 18 位小数，例如 0.5</C>, <>例如 <C>1,5</C> 或 <C>1e3</C>。</>],
            ["延迟的天数和小时数必须是非负整数", <>例如 <C>1.5</C> 天；请把多出的 12 填到小时字段中。</>],
            ["延迟必须大于 0", "两个延迟字段都为空或为零。"],
          ]}
        />
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>时间锁类型选错。</strong>Compound 的 <C>data</C> 不含选择器，其 <C>eta</C>{" "}
            是绝对时间；TimelockController 的 <C>data</C> 是完整的 calldata，其 <C>delay</C>{" "}
            是相对值。把两者混用会导致调用失败，或者执行了别的操作。
          </Item>
          <Item>
            <strong>延迟低于合约的最小值。</strong>请先读取 <C>delay()</C>（Compound）或{" "}
            <C>getMinDelay()</C>（TimelockController）；更短的延迟会导致回滚。
          </Item>
          <Item>
            <strong>余量太小。</strong>如果排队交易要等一个小时才能收集齐多签签名，10 分钟的余量就不够。ETA 在你点击{" "}
            <strong>生成 Timelock 数据</strong> 时就已确定。
          </Item>
          <Item>
            <strong>把本地时间当成 UTC。</strong>可读格式的时间使用你浏览器的时区；上链的是 Unix 时间戳。{" "}
            <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink> 可以按 UTC 显示它。
          </Item>
          <Item>
            <strong>执行太晚（Compound）。</strong>超过 <C>eta</C> 加 14 天宽限期之后，调用将无法再执行，必须重新排队。
          </Item>
        </List>
        <P>
          要检查 calldata，可以用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink> 解码，或者用{" "}
          <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink> 查询选择器。如果时间锁的 admin 或 proposer 是 Safe 多签，{" "}
          <ToolLink id="safe-batch-builder" locale="zh-Hans">Safe 批量交易构建器</ToolLink> 可以把排队 calldata 转换为 Transaction Builder 文件。更多工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "时间锁的 ETA 是如何计算的？",
      answer:
        "对于 Compound 风格的 Timelock，ETA 是一个 Unix 时间戳：当前时间加上时间锁的延迟，再加上安全余量（本工具默认 10 分钟）。如果排队调用的 eta 早于 block.timestamp 加 delay，合约会拒绝它；调用可以在 eta 到 eta 加 14 天宽限期之间执行。OpenZeppelin 的 TimelockController 则接收相对延迟，所以没有 ETA 参数。",
    },
    {
      question: "queueTransaction 的 data 字段应该填什么？",
      answer:
        "设置了签名时，只填 ABI 编码的参数：Timelock 会自己在前面加上 bytes4(keccak256(signature))，所以 data 中如果有选择器就会出现两次。本工具将其显示为“data 参数（编码后的参数）”，并在排队和执行 calldata 中使用它。",
    },
    {
      question: "为什么 queueTransaction 会以“Estimated execution block must satisfy delay”回滚？",
      answer:
        "eta 小于当前区块时间戳加上时间锁的延迟，通常是因为排队交易上链的时间比计划的晚。请用更大的 ETA 安全余量重新生成。",
    },
    {
      question: "这个工具支持 OpenZeppelin TimelockController 吗？",
      answer:
        "支持。选择 OpenZeppelin TimelockController：data 变为完整的 calldata，延迟以秒为单位传入，predecessor 和 salt 默认为零，本工具会对 schedule 和 execute 调用进行编码。",
    },
  ],
};
