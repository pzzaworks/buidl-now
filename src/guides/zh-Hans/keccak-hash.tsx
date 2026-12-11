import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 哈希计算器",
  features: [
    "与以太坊和 Solidity 的 keccak256 一致的 Keccak-256 哈希",
    "文本模式对输入的 UTF-8 字节计算哈希，即使输入看起来像十六进制",
    "Hex 模式对原始字节计算哈希，0x 前缀可有可无，并拒绝无效的十六进制",
    "哈希随输入实时更新；切换模式会对同一输入重新计算哈希",
    "一键复制 32 字节哈希",
  ],
  body: (
    <>
      <Section title="用 Keccak-256 对文本或十六进制计算哈希">
        <P>
          在顶部选择 <strong>文本</strong> 或 <strong>Hex</strong>，然后在 <strong>输入</strong>{" "}
          框中输入或粘贴内容。32 字节的哈希会随着你的输入显示在 <strong>Keccak-256 哈希</strong>{" "}
          字段中，格式为带 <C>0x</C> 前缀的十六进制字符串，并带有复制按钮。<strong>哈希</strong>{" "}
          会重新计算，<strong>重置</strong> 会清空输入和输出，在文本和 Hex 之间切换会按新模式对框中已有的内容重新计算哈希。
        </P>
        <P>
          哈希在你的浏览器中通过{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem 的 keccak256</Ext>{" "}
          计算，这与以太坊库使用的函数相同。不会有任何内容通过网络发送，所以即使是你不愿粘贴到有后端的网站上的数据，也可以放心计算哈希。
        </P>
      </Section>

      <Section title="文本模式与 Hex 模式">
        <P>
          哈希是对字节计算的，所以模式决定了你的输入代表哪些字节。文本模式使用字符的 UTF-8 编码；Hex 模式把输入读作十六进制数字，每两位一个字节。同样的八个字符会得到两个不同的哈希：
        </P>
        <Table
          caption="示例输入及其 Keccak-256 哈希"
          head={["模式", "输入", "Keccak-256"]}
          rows={[
            ["文本", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["文本", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["文本", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          第二行正是函数选择器的来源：前 4 个字节 <C>0xa9059cbb</C> 就是{" "}
          <C>transfer(address,uint256)</C> 的选择器。
        </P>
        <SubSection title="十六进制解析器的细节">
          <List>
            <Item>
              <C>0x</C> 前缀是可选的：<C>deadbeef</C> 和 <C>0xdeadbeef</C> 会得到相同的哈希，并且接受大写数字。
            </Item>
            <Item>十六进制前后的空格和换行会被忽略，但中间的不会。</Item>
            <Item>
              无效的十六进制会被拒绝，并显示错误而不给出哈希。像 <C>zz</C> 或 <C>0xde ad</C>{" "}
              （带空格）这样的输入会显示{" "}
              <em>
                无效的十六进制。只能使用 0-9 和 a-f，0x 前缀可选，不能有空格。如需按字符串计算哈希，请切换到“文本”。
              </em>
            </Item>
            <Item>
              位数为奇数的输入也会被拒绝，因为它不能构成完整的字节：<C>0xabc</C> 会显示{" "}
              <em>
                无效的十六进制：输入的位数为奇数，无法构成完整的字节。如果本意如此，请在前面补一个 0。
              </em>{" "}
              输入 <C>0x0abc</C> 即可对字节 <C>0a bc</C> 计算哈希。
            </Item>
          </List>
        </SubSection>
        <SubSection title="看起来像十六进制的文本">
          <P>
            文本模式始终对你输入的字符计算哈希。文本 <C>0xdeadbeef</C> 有 10 个字符，所以它得到的是{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>，而不是 Hex 模式对 4 个字节计算得到的{" "}
            <C>0xd4fd4e18...</C>。在代码中要注意这一点：viem 的 <C>toBytes</C> 会把以 <C>0x</C>{" "}
            开头的字符串读作十六进制，所以处理文本时请使用 <C>stringToBytes</C>。
          </P>
        </SubSection>
        <SubSection title="对空输入计算哈希">
          <P>
            输入框为空时不会显示哈希。要得到零字节的哈希，请输入 <C>0x</C>，它会被解析为空数据：
          </P>
          <Pre label="空输入的 keccak256">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            你会在链上遇到这个值：它是一个存在但没有代码的账户的代码哈希，也就是 <C>EXTCODEHASH</C>{" "}
            返回的值。
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 不是 SHA3-256">
        <P>
          以太坊在 NIST 完成 SHA-3 标准之前就采用了 Keccak。最终的 SHA-3 标准{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext> 保留了{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak 置换</Ext>{" "}
          但修改了填充方式，所以对同一输入，SHA3-256 和 Keccak-256 会返回不同的哈希。两者都是 256 位长，所以很容易混淆而不被察觉：
        </P>
        <Table
          caption="Keccak-256 与 SHA3-256 对比"
          head={["输入", "Keccak-256（以太坊）", "SHA3-256（FIPS 202）"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["空输入", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity 的{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          以及 EVM 的 <C>KECCAK256</C> 操作码（曾经叫 <C>SHA3</C>）都是 Keccak-256。名为 <C>sha3_256</C>{" "}
          的库函数，或者 Node 的 <C>crypto.createHash(&quot;sha3-256&quot;)</C>，都是 FIPS 版本，与以太坊的结果不一致。
        </P>
      </Section>

      <Section title="以太坊在哪些地方使用 Keccak-256">
        <List>
          <Item>
            <strong>函数和错误选择器</strong>：签名哈希的前 4 个字节。
            <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink> 工具会替你完成截取。
          </Item>
          <Item>
            <strong>事件 topic</strong>：日志的 topic0 是事件签名的完整哈希；请参阅{" "}
            <ToolLink id="event-topic" locale="zh-Hans">事件 Topic 计算器</ToolLink>。
          </Item>
          <Item>
            <strong>地址</strong>：账户地址是其公钥哈希的最后 20 个字节（
            <ToolLink id="private-key-to-address" locale="zh-Hans">私钥转地址</ToolLink>），而 EIP-55 校验和会根据小写地址的哈希决定哪些字母大写（
            <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink>）。
          </Item>
          <Item>
            <strong>存储槽</strong>：mapping 的值存放在键与该 mapping 槽位一起计算出的哈希位置（
            <ToolLink id="contract-storage-slot" locale="zh-Hans">合约存储槽计算器</ToolLink>）。
          </Item>
          <Item>
            <strong>签名与部署</strong>：EIP-712 类型化数据（
            <ToolLink id="eip712-hasher" locale="zh-Hans">EIP-712 消息哈希器</ToolLink>）和 CREATE2 地址（
            <ToolLink id="create2-address-predictor" locale="zh-Hans">CREATE2 地址预测器</ToolLink>）都是由嵌套的 Keccak-256 哈希构建的。
          </Item>
        </List>
      </Section>

      <Section title="复现 keccak256(abi.encode(...))">
        <P>
          Solidity 是对字节计算哈希的，所以要与 <C>keccak256(abi.encode(a, b))</C>{" "}
          的结果一致，你必须对与合约相同的字节计算哈希。先对值进行编码，然后在 Hex 模式下对结果计算哈希。例如，对于位于槽位 0 的{" "}
          <C>mapping(address =&gt; uint256)</C>，
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> 的存储槽：
        </P>
        <List ordered>
          <Item>
            在 <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink> 中，用类型{" "}
            <C>address,uint256</C> 和值{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C> 进行编码。
          </Item>
          <Item>在 Hex 模式下把编码后的数据粘贴到这里。</Item>
        </List>
        <Pre label="编码后的键和槽位，以及哈希">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> 会不加填充地拼接值，所以它的字节和哈希都与 <C>abi.encode</C>{" "}
          不同。请手动构造紧凑编码的字节（对于 <C>string</C>，文本模式会得到相同的字节），并注意碰撞：
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> 和{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> 的字节和哈希完全相同。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>把十六进制当作文本计算哈希。</strong>在文本模式下，<C>deadbeef</C> 和{" "}
            <C>0xdeadbeef</C> 分别是 8 个和 10 个字符，而不是 4 个字节。对于本来就是字节的数据，请使用 Hex 模式。
          </Item>
          <Item>
            <strong>不可见字符。</strong>大小写、空格和末尾的换行都会改变哈希：<C>hello</C> 得到{" "}
            <C>0x1c8aff95...</C>，<C>Hello</C> 得到 <C>0x06b3dfae...</C>。
          </Item>
        </List>
      </Section>

      <Section title="在代码中计算">
        <Pre label="TypeScript（viem）">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          在 ethers v6 中，<C>id(text)</C> 就是 <C>keccak256(toUtf8Bytes(text))</C>，而{" "}
          <C>keccak256(bytesLike)</C> 对字节计算哈希。在 Solidity 中：
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          如需 MD5、SHA-1 和 SHA-256 校验和，请使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hans">Hash / 校验和</ToolLink>{" "}
          工具。更多用于合约开发的工具请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256 和 SHA-3 一样吗？",
      answer:
        "不一样。以太坊使用的是原始的 Keccak-256，而 FIPS 202 中的 SHA3-256 使用了不同的填充方式，所以对同一输入两者会得到不同的哈希。例如，空输入的哈希用 Keccak-256 计算是 0xc5d24601...5d85a470，用 SHA3-256 计算则是 a7ffc6f8...80f8434a。",
    },
    {
      question: "我应该把输入当作文本还是十六进制来计算哈希？",
      answer:
        "对于函数签名或消息这样的字符串，请使用“文本”，它们会按 UTF-8 计算哈希。对于本来就是字节的数据，例如 ABI 编码后的值或地址，请使用“Hex”，因为此时十六进制数字代表的是字节而不是字符。",
    },
    {
      question: "空字符串的 Keccak-256 哈希是什么？",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470。在本工具中，输入框为空时什么也不显示，所以请输入 0x 来对零字节计算哈希。同样的值也是一个存在但没有代码的账户的代码哈希。",
    },
    {
      question: "如何在这里复现 Solidity 的 keccak256(abi.encode(...))？",
      answer:
        "用 ABI 编码器按照合约使用的相同类型对值进行编码，然后在 Hex 模式下把编码后的十六进制粘贴到本工具中。对于 abi.encodePacked，则需要改为构造不带填充的字节，因为紧凑编码和标准编码的哈希不同。",
    },
  ],
};
