import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the zh-Hans tool UI shows it (toolUI
// revert-reason-decoder panicDescriptions), keyed by the hex code.
const panicMeanings: Record<string, string> = {
  "0x00": "编译器插入的通用 panic",
  "0x01": "以值为 false 的条件调用 assert",
  "0x11": "在 unchecked 块之外发生算术上溢或下溢",
  "0x12": "除以零或对零取模",
  "0x21": "将过大或为负的值转换为 enum 类型",
  "0x22": "访问编码错误的存储字节数组",
  "0x31": "对空数组调用 .pop()",
  "0x32": "数组、bytesN 或数组切片的索引越界或为负",
  "0x41": "分配的内存过多或数组过大",
  "0x51": "调用了零初始化的内部函数类型变量",
};

// Usual cause and fix for each panic code. The codes come from the tool's own list
// (panicCodes, copied from the Solidity docs), so the table and the decoder cannot
// drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that list against
// the docs.
const panicFixes: Record<number, string> = {
  0x00: "很少见。编译器插入了一项没有更具体代码的检查；请检查编译器版本及其已知 bug 列表。",
  0x01: "你断言的某个不变量被打破了。找到这个 assert 以及打破它的状态或输入；校验用户输入请改用 require 或自定义错误。",
  0x11: "减法结果低于零，或者求和超过了类型的最大值，例如余额减去更大的金额，或者 uint8 计数器超过 255。请在运算之前检查金额，并以清晰的错误回滚。",
  0x12: "总供应量、价格或份额数量之类的除数为零。在除法之前检查分母。",
  0x21: "一个超出 enum 范围的整数被转换为该 enum。在转换之前校验该值。",
  0x22: "存储被正常 Solidity 代码之外的方式写入，例如内联汇编或存储布局冲突。",
  0x31: "对空数组调用了 pop()。请先检查长度。",
  0x32: "索引超出了数组末尾，常见原因是循环边界差一，或者索引取自输入。请检查 i < array.length。",
  0x41: "数组的大小取自输入，例如 n 极大的 new uint256[](n)。请限制大小。",
  0x51: "内部函数指针在赋值之前就被调用了。请先赋值再调用。",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[panicCodeHex(code)] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert 原因解码器",
  features: [
    "解码 Error(string) revert 消息，包括非 ASCII 文本",
    "识别 Solidity 的 Panic(uint256) 代码，例如 0x11 溢出",
    "根据粘贴的签名或 JSON ABI 解码自定义错误及其参数",
    "报告空的 revert 数据",
    "通过你自己的 RPC URL 用 eth_call 重放失败交易的哈希",
    "显示选择器和原始 revert 数据",
  ],
  body: (
    <>
      <Section title="解码 revert 数据或失败的交易">
        <P>解码器有两种模式：</P>
        <List ordered>
          <Item>
            <strong>Revert 数据（Hex）</strong>：粘贴从失败的{" "}
            <C>eth_call</C>、钱包错误或测试运行中得到的十六进制数据，然后点击 <strong>解码 Revert 数据</strong>。空格和换行会被忽略。解码在你的浏览器中进行，不发起网络请求。
          </Item>
          <Item>
            <strong>交易哈希</strong>：粘贴失败交易的哈希和其所在链的 RPC URL，然后点击 <strong>获取并解码</strong>。你的浏览器会调用{" "}
            <C>eth_getTransactionReceipt</C>，然后调用 <C>eth_getTransactionByHash</C>，再用 <C>eth_call</C> 重放交易以获取其 revert 数据。这些请求会从你的浏览器直接发送到你输入的 RPC URL，所以该服务商能看到这个哈希。
          </Item>
        </List>
        <P>
          结果会给出错误的名称及其选择器：<C>Error(string)</C> 的消息、<C>Panic(uint256)</C> 的代码及含义，或者一个自定义错误。可选填写的{" "}
          <strong>错误签名或 ABI（可选）</strong> 字段接受自定义错误签名（每行一个，例如 <C>error InsufficientBalance(uint256 available, uint256 required)</C>），也接受 JSON ABI 或 Foundry/Hardhat 构建产物，并会解码自定义错误及其参数。空的 revert 数据会被报告为没有原因的 revert。更多合约工具见{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 工具</PageLink>分类。
        </P>
      </Section>

      <Section title="revert 数据的结构">
        <P>
          revert 数据的布局与 calldata 相同：前 4 个字节是选择器，即错误签名的 keccak256 哈希的前 4 个字节，其余部分是 ABI 编码的参数。下面是来自{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity 文档
          </Ext>{" "}
          的示例 <C>revert(&quot;Not enough Ether provided.&quot;)</C>，按组成部分拆开：
        </P>
        <Pre label="Error(string) revert 数据">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          把它粘贴到工具中，返回的消息是 <C>Not enough Ether provided.</C>。解码器会读取长度字段，所以非 ASCII 消息也能完整还原。
        </P>
        <SubSection title={'0x08c379a0：来自 require 和 revert("...") 的 Error(string)'}>
          <P>
            <C>0x08c379a0</C> 是 <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>。Solidity 会为{" "}
            <C>require(condition, &quot;message&quot;)</C> 和{" "}
            <C>revert(&quot;message&quot;)</C> 返回它。如果你看到这个选择器，原因就是合约作者写下的一段普通字符串。
          </P>
        </SubSection>
        <SubSection title="0x4e487b71：来自 assert 和检查算术的 Panic(uint256)">
          <P>
            <C>0x4e487b71</C> 是 <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>。编译器会在 <C>assert</C> 调用失败以及溢出、除以零和索引越界等运行时检查失败时插入它。它唯一的参数是一个代码。溢出看起来是这样的，解码后为代码 <C>0x11</C>：
          </P>
          <Pre label="Panic(uint256) revert 数据">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="其他任何选择器：自定义错误">
          <P>
            自 Solidity 0.8.4 起，合约可以声明{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> 这样的错误，并使用{" "}
            <C>revert InsufficientBalance(100, 250)</C>。此时数据以该错误自己的选择器开头。空数据（<C>0x</C>）意味着不带参数的 <C>revert()</C>、不带消息的{" "}
            <C>require(condition)</C>，或者完全不返回数据的失败。
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity panic 代码">
        <P>
          下面是来自 Solidity 文档的完整列表，与解码器使用的列表相同，并附有常见原因和修复方法：
        </P>
        <Table
          caption="Solidity Panic(uint256) 代码"
          head={["代码", "含义", "常见原因和修复方法"]}
          rows={panicRows}
        />
        <P>
          自 Solidity 0.8.0 起，算术运算默认会被检查，所以 <C>0x11</C> 是你最常遇到的 panic。在 0.8.0 之前，失败的 <C>assert</C> 使用的是 invalid 操作码，它会耗尽所有剩余 gas，并且不返回任何数据。
        </P>
      </Section>

      <Section title="解码自定义错误">
        <P>
          自定义错误的选择器是其规范签名的 keccak256 哈希的前 4 个字节；规范签名由名称和参数类型组成，不含参数名和空格。对于{" "}
          <C>InsufficientBalance(uint256,uint256)</C>，选择器是 <C>0xcf479181</C>，而{" "}
          <C>InsufficientBalance(100, 250)</C> 的 revert 数据是：
        </P>
        <Pre label="自定义错误 revert 数据">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          没有签名时，工具只能报告“自定义错误”和选择器{" "}
          <C>0xcf479181</C>；它不会查询签名数据库。把{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> 或合约的 ABI 粘贴到可选字段中，同样的数据就会被解码为{" "}
          <C>InsufficientBalance</C>，参数为 <C>available: 100</C> 和 <C>required: 250</C>。
        </P>
        <P>如果你没有 ABI：</P>
        <List>
          <Item>
            在区块浏览器上查看合约已验证的源代码，并复制其中的错误声明。
          </Item>
          <Item>
            猜一个签名，然后{" "}
            <ToolLink id="function-selector" locale="zh-Hans">计算自定义错误选择器</ToolLink>，确认它是否匹配。选择器的计算公式与函数相同。
          </Item>
          <Item>
            在公共签名数据库中<ToolLink id="method-id-finder" locale="zh-Hans">查找 4 字节选择器</ToolLink>。不保证能找到匹配，而且 4 个字节可能发生碰撞，所以请确认结果。
          </Item>
          <Item>
            知道参数类型之后，你也可以{" "}
            <ToolLink id="abi-encoder" locale="zh-Hans">对错误参数进行 ABI 解码</ToolLink>：去掉前 4 个字节，再解码其余部分。
          </Item>
        </List>
      </Section>

      <Section title="从交易哈希获取 revert 原因">
        <P>
          已上链的交易不会保留其 revert 数据：回执中只记录了{" "}
          <C>status: 0x0</C>。为了还原原因，工具会使用该交易的 <C>from</C>、<C>to</C>、input、value 和 gas，在其所在区块的前一个区块的状态上用{" "}
          <C>eth_call</C> 重新执行交易，并解码节点返回的错误。结果会显示使用的是哪个区块的状态。成功的交易会如实报告为成功。
        </P>
        <P>重放是一次模拟，所以可能与实际发生的情况不同：</P>
        <List>
          <Item>
            它在同一区块的所有交易之前运行。如果该区块中较早的某笔交易导致了失败（价格变动、nonce 已被使用、余额已被花掉），重放可能会成功。这时工具会提示重放没有回滚。
          </Item>
          <Item>
            有些服务商的 <C>eth_call</C> 不返回错误数据，只返回“execution reverted”。工具会显示服务商给出的消息。
          </Item>
          <Item>
            旧区块需要归档节点。许多 RPC 端点只保留最近的状态，会拒绝在较早区块号上的调用。
          </Item>
          <Item>
            gas 耗尽的交易失败时没有 revert 数据，所以没有可解码的内容。
          </Item>
        </List>
        <P>
          当重放无法复现失败时，真实执行的 trace 更可靠：用{" "}
          <C>debug_traceTransaction</C> <ToolLink id="trace-visualizer" locale="zh-Hans">追踪失败的交易</ToolLink>，查看是哪个内部调用回滚了。如果你有原始签名交易，还可以{" "}
          <ToolLink id="transaction-decoder" locale="zh-Hans">解码原始交易</ToolLink>来检查它的字段。
        </P>
      </Section>

      <Section title="在代码中获取 revert 数据">
        <P>
          在 <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext> 中，模拟调用并沿错误链找到 <C>ContractFunctionRevertedError</C>。把你的自定义错误放进 ABI，viem 就会解码它们；<C>Error(string)</C> 和{" "}
          <C>Panic(uint256)</C> 无需列出也能识别。
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          在 <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext> 中，失败的调用会抛出 <C>CallExceptionError</C>：用 <C>isCallException(err)</C> 检查它，然后读取{" "}
          <C>err.data</C>（原始 revert 数据）、<C>err.reason</C> 和 <C>err.revert</C>（ethers 能解码时包含名称、签名和参数）。对于你自己的错误，
          <C>contract.interface.parseError(err.data)</C> 会返回一个 <C>ErrorDescription</C>，如果 ABI 中没有匹配的错误则返回{" "}
          <C>null</C>。
        </P>
        <P>
          使用 <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> 时，<C>cast decode-error</C>{" "}
          可以解码错误数据；用 <C>--sig</C> 传入签名，否则它会尝试本地缓存和公共签名数据库。<C>cast run</C> 会在本地重放已上链的交易并输出其 trace：
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何从错误数据中解码 revert 原因？",
      answer:
        "看前 4 个字节。0x08c379a0 是 Error(string)，其余部分是 ABI 编码的消息；0x4e487b71 是带一个代码的 Panic(uint256)；其他任何选择器都是自定义错误，需要它的签名或 ABI。把十六进制数据粘贴到上面的解码器中，即可得到消息、panic 的含义或解码后的自定义错误。",
    },
    {
      question: "0x08c379a0 是什么意思？",
      answer:
        "它是 Error(string) 的选择器，即 keccak256(\"Error(string)\") 的前 4 个字节。Solidity 会为 require(condition, \"message\") 和 revert(\"message\") 返回它，后面跟着 ABI 编码的消息：一个偏移量、一个长度和 UTF-8 字节。",
    },
    {
      question: "Solidity 中的 panic 代码 0x11 是什么？",
      answer:
        "Panic(0x11) 表示某个算术运算在 unchecked 块之外发生了上溢或下溢，例如从余额中减去更大的金额。自 Solidity 0.8.0 起，算术运算默认会被检查，所以交易会回滚，而不是发生回绕。请检查涉及的数值，并在运算之前以清晰的错误回滚。",
    },
    {
      question: "如何获取失败交易的 revert 原因？",
      answer:
        "回执不存储 revert 数据，所以必须重放交易。把哈希和 RPC URL 粘贴到解码器的交易模式中：它会在前一个区块的状态上用 eth_call 重放该调用并解码结果。如果失败取决于同一区块中较早的交易，请改用 trace（debug_traceTransaction 或 cast run）。",
    },
    {
      question: "如何解码 Solidity 自定义错误？",
      answer:
        "你需要该错误的签名。把它（例如 error InsufficientBalance(uint256 available, uint256 required)）或合约 ABI 粘贴到可选字段中，解码器就会显示错误名称及其参数。没有签名时，你只能得到 4 字节选择器，可以在签名数据库中查找它，或者与已验证的源代码进行比对。",
    },
    {
      question: "为什么“execution reverted”没有显示原因？",
      answer:
        "合约可能在没有数据的情况下回滚：revert()、不带消息的 require(condition)、gas 耗尽，或者旧版编译器中的 invalid 操作码。有些 RPC 服务商也会丢弃 eth_call 响应中的错误数据。请换一个服务商试试，或者追踪交易，查看是哪个调用失败了。",
    },
  ],
};
