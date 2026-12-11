import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM 字节码比较：对比两个合约",
  features: [
    "逐字节比较粘贴的两段字节码",
    "通过任意 EVM RPC 用 eth_getCode 获取两个地址上部署的代码",
    "相似度得分，以及匹配段和差异段的并排对比视图",
    "将每段字节码的 Solidity 元数据与代码分开显示",
  ],
  body: (
    <>
      <Section title="比较两段字节码">
        <P>
          在 <strong>直接输入字节码</strong> 模式下，把一段字节码粘贴到{" "}
          <strong>字节码 1（hex）</strong>，另一段粘贴到 <strong>字节码 2（hex）</strong>，然后点击{" "}
          <strong>比较字节码</strong>。在 <strong>从 RPC 获取</strong> 模式下，则输入{" "}
          <strong>RPC URL</strong> 和两个合约地址；工具会在最新区块上用 <C>eth_getCode</C>{" "}
          读取两者，把结果填入两个字节码字段并进行比较。
        </P>
        <P>结果包含三部分：</P>
        <List>
          <Item>
            <strong>相似度得分</strong>：100% 时显示 <strong>字节码完全相同</strong>，否则显示差异段的数量；
          </Item>
          <Item>
            每一侧的 <strong>元数据哈希</strong>，前提是工具在末尾找到了 Solidity 元数据；
          </Item>
          <Item>
            <strong>差异视图</strong>：把代码列为交替出现的匹配字节段（绿色）和不同字节段（红色），最后是两个元数据块（黄色）。
          </Item>
        </List>
        <P>
          直接输入模式完全在你的浏览器中运行，不会发送任何内容。获取模式会从你的浏览器向你输入的 RPC URL 发送两个{" "}
          <C>eth_getCode</C> 请求，因此该服务商会看到这两个地址。该字段没有默认值；请粘贴合约所在链的 RPC URL。
        </P>
      </Section>

      <Section title="得分是如何计算的">
        <P>
          两个输入都会被转为小写并去掉 <C>0x</C>。如果某个输入以 Solidity 元数据尾部结尾，工具会把它截掉（详见下文），只比较它前面的代码。然后按位置逐字节遍历两段代码：只有另一段字节码在相同偏移处有相同的字节，这个字节才算匹配。得分等于匹配的字节数除以较长那段代码的长度。
        </P>
        <Table
          caption="几段小示例字节码的得分"
          head={["两个输入之间的变化", "结果"]}
          rows={[
            ["代码相同，元数据哈希不同", "100%，字节码完全相同"],
            ["21 字节的代码中改了一个字节", "95.24%，检测到 1 处差异"],
            ["在同一段代码末尾附近插入一个字节", "72.73%，检测到 1 处差异"],
            [<>两侧都是 <C>0x</C>（没有代码）</>, "0%，检测到 0 处差异"],
          ]}
        />
        <P>
          比较是按位置进行的，而不是对齐比较。插入或删除一个字节会让它后面的所有内容错位，即使其余代码相同也会显示为不同。因此得分低意味着「不完全相同」，而不是「大部分被重写」。差异数量是红色段的数量，而不是字节数。
        </P>
      </Section>

      <Section title="Solidity 元数据，以及为什么相同的源码会产生不同的字节码">
        <P>
          Solidity 编译器会在运行时代码后面追加一个 CBOR 编码的映射，再跟上用两个字节表示的长度。在默认设置下，它包含合约元数据文件的 IPFS 哈希和编译器版本，长度为 <C>0x0033</C>（51 字节）。{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity 元数据文档
          </Ext>{" "}
          描述了它的布局，<Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          定义了 CBOR：
        </P>
        <Pre label="默认的 Solidity 元数据尾部">{metadataExample}</Pre>
        <P>
          元数据文件包含源码哈希和编译设置，所以修改一条注释、文件路径或编译器设置都会改变这个哈希，而可执行代码保持不变。这就是为什么工具会把只在这里不同的两个构建报告为完全相同，并单独显示两个哈希。Sourcify 把这种情况称为{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">部分匹配（partial match）</Ext>。
        </P>
        <P>同一份源码的两次部署代码不同，还有其他原因：</P>
        <List>
          <Item>
            <strong>Immutable 变量。</strong>在构造函数中赋给 <C>immutable</C>{" "}
            变量的值会被写入运行时代码，所以构造参数不同的两次部署会在这些偏移处不同。
          </Item>
          <Item>
            <strong>编译器版本和设置。</strong>不同的 solc 版本、优化器设置或 <C>viaIR</C>{" "}
            都会产生不同的代码。
          </Item>
          <Item>
            <strong>链接的库。</strong>库地址是代码的一部分。
          </Item>
        </List>
        <P>
          构造参数不属于 <C>eth_getCode</C>{" "}
          返回的运行时代码。它们被追加在部署交易中的创建代码后面。
        </P>
      </Section>

      <Section title="元数据是如何被找到的">
        <P>
          工具把每个输入的最后两个字节读作它前面 CBOR 数据块的长度，然后截掉这么多字节再加上这两个长度字节。只有当这个数据块能放进输入中，并且开头像 Solidity 的元数据时才会这样做：一个从 <C>a1</C> 到 <C>a5</C> 的 CBOR 映射头，后面跟着 <C>ipfs</C>、
          <C>bzzr0</C> 或 <C>solc</C> 之类的文本键。由于截断位置来自长度，代码中恰好出现的{" "}
          <C>a264</C> 仍然算作代码，它后面的改动也会被计入得分：这种情况下，对于 24 字节的示例代码，工具会报告{" "}
          <strong>95.83%</strong> 和 <strong>检测到 1 处差异</strong>。
        </P>
        <List>
          <Item>
            默认的 Solidity 尾部显示为 102 个十六进制字符，以 <C>a2646970667358</C> 开头。
          </Item>
          <Item>
            使用 <C>bytecodeHash: &quot;none&quot;</C> 时，尾部只包含编译器版本，并以{" "}
            <C>000a</C> 结尾；它同样能被识别，显示为 <C>a164736f6c6343</C> 加上 3 字节的版本号。
          </Item>
          <Item>
            如果最后两个字节没有指向这样的映射，就不会截掉任何内容，整个输入都会作为代码比较。这涵盖了 Vyper、没有元数据编译的合约，以及追加了构造参数的创建代码。
          </Item>
          <Item>
            输入不会被校验是否为十六进制。其中的空格或换行会被当作字节来比较。
          </Item>
        </List>
        <P>
          如果需要严格的结论，请比较完整的十六进制字符串或它们的哈希。使用 Foundry 时，{" "}
          <C>cast code $ADDRESS --rpc-url $RPC_URL</C> 会打印某个地址上部署的代码，而{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink>{" "}
          工具在十六进制模式下可以把每段代码变成一个 32 字节的哈希，方便你用肉眼比较。
        </P>
      </Section>

      <Section title="典型用途">
        <List>
          <Item>
            在代理升级前后，先用{" "}
            <ToolLink id="proxy-implementation-checker" locale="zh-Hans">代理实现检查器</ToolLink>{" "}
            找到两个实现合约，再在这里获取并比较它们。
          </Item>
          <Item>
            检查同一个合约是否部署在两条链上（用各自链的 RPC 获取每个地址的代码，然后在直接输入模式下粘贴结果）。
          </Item>
          <Item>
            比较本地构建和已部署的代码，使用构建产物中的 <C>deployedBytecode</C>，而不是创建代码。
          </Item>
        </List>
        <P>
          要查看某个构建离 24 KB 的部署上限还有多远，请使用{" "}
          <ToolLink id="contract-size-calculator" locale="zh-Hans">合约大小计算器</ToolLink>。在分发器（dispatcher）中不同的 4 字节值通常是函数选择器；可以用{" "}
          <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink> 工具查询。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "为什么同一份 Solidity 源码会产生不同的字节码？",
      answer:
        "编译器会追加一个元数据哈希，它会随注释、文件路径和设置而变化。构造函数中设置的 immutable 值、链接的库地址、编译器版本和优化器设置也会改变部署的代码。",
    },
    {
      question: "字节码比较器会忽略元数据吗？",
      answer:
        "会，前提是它找到了元数据。工具从最后 2 个字节读取 CBOR 长度，检查它前面的字节是否以 Solidity 元数据映射开头，然后把这段尾部作为元数据显示，并将其排除在相似度得分之外。如果没有可识别的尾部，整个输入都会作为代码比较。",
    },
    {
      question: "为什么一个小改动的相似度得分会这么低？",
      answer:
        "字节是按位置比较的。插入或删除一个字节会让它后面的所有内容错位，所以即使其余代码没有变化，也无法再对齐。",
    },
    {
      question: "这个工具会把我的字节码发送到别处吗？",
      answer:
        "直接输入字节码模式完全在你的浏览器中运行。从 RPC 获取模式会从你的浏览器向你输入的 RPC URL 发送这两个地址的 eth_getCode 请求。",
    },
  ],
};
