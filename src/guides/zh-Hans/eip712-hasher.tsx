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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712 类型化数据哈希计算器",
  features: [
    "EIP-712 域分隔符、结构体哈希和最终的 0x1901 摘要",
    "显示域类型字符串、主类型字符串及其类型哈希",
    "types 中省略 EIP712Domain 时，根据域字段自动推导",
    "支持嵌套结构体、数组、string、bytes、bytesN、整数、address 和 bool",
    "错误信息会指出缺失或类型错误的字段",
    "一键加载规范中的 EIP-712 Mail 示例",
  ],
  body: (
    <>
      <Section title="对 EIP-712 类型化数据进行哈希">
        <P>
          粘贴 <C>signTypedData</C> 载荷的四个部分：<strong>域（JSON）</strong>、
          <strong>类型（JSON）</strong>、<strong>消息（JSON）</strong> 以及 <strong>主类型</strong>
          （被签名的结构体，例如 <C>Permit</C> 或 <C>Mail</C>）。点击 <strong>计算哈希</strong>{" "}
          即可得到域分隔符（步骤 1）、消息的结构体哈希（步骤 2）和钱包要签名的最终摘要（步骤
          3），以及域类型字符串、主类型字符串及其类型哈希。把每个值与你的合约计算出的结果进行比较，就能找出签名在哪里出了问题。
        </P>
        <P>
          你可以在 types 中省略 <C>EIP712Domain</C>；此时工具会根据你填写的域字段构建它。整数可以是 JSON 数字、十进制字符串或
          0x 十六进制字符串（超过 2^53 时请使用字符串）。哈希计算在你的浏览器中通过{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>{" "}
          完成，不会发起网络请求；工具不会发送或存储你的数据。它只做哈希：不会签名，也不会恢复签名者。
        </P>
      </Section>

      <Section title="EIP-712 摘要是如何构建的">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 规范</Ext> 定义了三个嵌套的步骤：
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="步骤 1：域分隔符">
          <P>
            域本身也是一个结构体 <C>EIP712Domain</C>，用 <C>hashStruct</C>{" "}
            进行哈希。它把签名绑定到一个应用、版本、链和合约上，因此针对测试网或其他合约的签名无法被重放。
          </P>
        </SubSection>
        <SubSection title="步骤 2：typeHash 与 encodeData">
          <P>
            类型哈希是类型字符串的 keccak256，例如{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>。
            然后 encodeData 按类型中列出的顺序把每个字段写成一个 32 字节的字，类型哈希加上这些字的 keccak256 就是结构体哈希。
          </P>
        </SubSection>
        <SubSection title="步骤 3：0x1901 前缀与最终摘要">
          <P>
            EIP-712 是 <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>{" "}
            签名数据标准的一个版本：<C>0x19</C> 标记该签名数据不可能是有效的 RLP 交易，版本字节 <C>0x01</C>{" "}
            表示接下来的 32 字节是域分隔符。摘要就是这 66 字节加上 32 字节结构体哈希的 keccak256。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP712Domain 的字段（以及哪些可以省略）">
        <Table
          head={["字段", "类型", "含义"]}
          rows={[
            [<C key="c">name</C>, "string", "应用或协议的名称"],
            [<C key="c">version</C>, "string", "签名域当前的主版本号"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 链 ID"],
            [<C key="c">verifyingContract</C>, "address", "验证签名的合约"],
            [<C key="c">salt</C>, "bytes32", "用于区分的盐值，作为最后的手段"],
          ]}
        />
        <P>
          这五个字段都是可选的：规范指出，协议设计者只需包含对其域有意义的字段。域类型必须恰好列出合约所哈希的那些字段，因为{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C>{" "}
          与四字段版本在值相同的情况下会得到不同的分隔符。工具推导域类型时，会按上表的顺序使用你的 domain JSON
          中存在的字段；如果你的合约使用其他顺序，请在 types JSON 中显式写出 <C>EIP712Domain</C>
          。工具会显示它所使用的域类型，方便你比较。
        </P>
        <P>
          要查看合约使用的是什么，请调用它的 <C>DOMAIN_SEPARATOR()</C> 视图函数并与步骤 1 比较；如果它实现了{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>，也可以从 <C>eip712Domain()</C>{" "}
          读取各个字段。并不是每个合约都有它：主网上的 USDC 调用 <C>eip712Domain()</C> 会 revert，但提供了{" "}
          <C>DOMAIN_SEPARATOR()</C>。
        </P>
      </Section>

      <Section title="会导致签名失效的编码规则">
        <SubSection title="嵌套结构体与类型字符串">
          <P>
            引用了其他结构体的结构体，会把这些结构体的定义按名称排序后附加到自己的类型字符串之后。点击{" "}
            <strong>加载 EIP-712 示例</strong> 即可加载规范中的 Mail 示例，其中 <C>Mail</C> 有两个{" "}
            <C>Person</C> 字段。工具会显示：
          </P>
          <Pre label="Mail 示例（EIP-712）">{`
类型字符串    Mail(Person from,Person to,string contents)Person(string name,address wallet)
类型哈希      0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
域分隔符      0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
结构体哈希    0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
摘要          0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            这些值与 EIP 随附的参考实现一致。嵌套结构体的值会被编码为它自己的 <C>hashStruct</C>
            ，所以深层的一个字段出错，就会改变它之上的每一个哈希。
          </P>
        </SubSection>
        <SubSection title="string、bytes 与数组">
          <P>
            <C>string</C> 和 <C>bytes</C> 值被编码为其内容的 keccak256，而不是 ABI 编码的数据。数组被编码为其各元素
            encodeData 拼接结果的 keccak256，对于结构体数组来说就是它们的结构体哈希。<C>uint256[3]</C>{" "}
            这样的定长数组必须恰好包含那么多项。
          </P>
        </SubSection>
        <SubSection title="整数、地址与布尔值">
          <P>
            整数被符号扩展到 256 位，地址被编码为 <C>uint160</C>，布尔值被编码为 0 或 1，各占一个 32 字节的字。如果某个字段在
            JSON 中的类型是 <C>uint256</C>，而 Solidity 结构体中写的是 <C>uint64</C>
            ，即使值相同，类型字符串也会改变，进而改变类型哈希。
          </P>
        </SubSection>
      </Section>

      <Section title="完整示例：ERC-2612 permit">
        <P>
          下面的域是从合约中读取的主网 USDC（<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>）：
          <C>name()</C> 返回 <C>USD Coin</C>，<C>version()</C> 返回 <C>2</C>。owner、spender、value、nonce 和
          deadline 只是示意：1 USDC（6 位小数）、nonce 为 0，deadline 为 2027-01-01 00:00 UTC。
        </P>
        <Pre label="输入">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
主类型   Permit
`}</Pre>
        <Pre label="输出">{`
域分隔符      0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
类型哈希      0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
结构体哈希    0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
摘要          0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          域分隔符与合约 <C>DOMAIN_SEPARATOR()</C> 的返回值相同，类型哈希与它的 <C>PERMIT_TYPEHASH()</C>{" "}
          相同，所以域是正确的。如果把 <C>version</C> 设为 <C>1</C>，或把 <C>chainId</C>{" "}
          设为某个测试网，结构体哈希保持不变，但域分隔符和摘要会改变，代币就会拒绝该签名。对于真实的 permit，请从{" "}
          <C>nonces(owner)</C> 读取 owner 当前的 nonce。要设置 Permit 的各个字段，请参阅{" "}
          <ToolLink id="erc20-permit-generator" locale="zh-Hans">ERC-20 Permit 生成器</ToolLink>
          ，然后把 domain 和 message 粘贴到这里检查哈希。
        </P>
      </Section>

      <Section title="调试无法验证的签名">
        <P>由外向内逐个检查哈希：如果域分隔符不同，问题出在域上；如果只有结构体哈希不同，问题出在 types 或 message 上。</P>
        <List>
          <Item>
            <strong>chainId 错误。</strong>在测试网上生成的签名无法在主网上验证，而连接到错误网络的钱包会对错误的域进行签名。
          </Item>
          <Item>
            <strong>verifyingContract 错误。</strong>在代理之后时，请使用代理地址（用户调用的那个），而不是实现合约地址。
          </Item>
          <Item>
            <strong>version 或 name 不匹配。</strong>请使用合约所哈希的确切字符串；主网上的 USDC 是 <C>USD Coin</C> 和{" "}
            <C>2</C>，而不是 <C>USDC</C> 和 <C>1</C>。
          </Item>
          <Item>
            <strong>域字段缺失或多余。</strong>带有 <C>salt</C> 或缺少 <C>verifyingContract</C>{" "}
            的域，其域类型字符串是不同的。
          </Item>
          <Item>
            <strong>字段顺序或类型与 Solidity 结构体不同。</strong>类型字符串必须与合约的类型哈希逐字符一致。
          </Item>
          <Item>
            <strong>nonce 已被使用或 deadline 已过。</strong>哈希可能都正确，但调用仍然会 revert。
          </Item>
        </List>
        <P>
          一旦摘要匹配，签名问题就出在签名本身。你可以用{" "}
          <ToolLink id="ecdsa-signature" locale="zh-Hans">ECDSA 签名解析器</ToolLink> 把签名拆分为 r、s、v
          来检查各个部分，或者用 <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink>{" "}
          工具单独计算类型哈希。
        </P>
      </Section>

      <Section title="在代码中计算">
        <P>viem 接受与本工具相同的四个部分：</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          在 ethers v6 中，<C>TypedDataEncoder.hash(domain, types, value)</C> 返回摘要。传入的 types 不要包含{" "}
          <C>EIP712Domain</C>：ethers 会根据 domain 对象构建域类型，并自行推断主类型。
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          在链上，OpenZeppelin 的 <C>EIP712</C> 合约根据 <C>name</C>、<C>version</C>、当前链 ID 和{" "}
          <C>address(this)</C> 构建域，<C>_hashTypedDataV4(structHash)</C> 返回摘要：
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          更多签名和合约相关的工具，请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何为 signTypedData 计算 EIP-712 摘要？",
      answer:
        "把 signTypedData 载荷中的 domain、types、message 和主类型粘贴到上方的计算器中，然后点击“计算哈希”。摘要是 0x1901、域分隔符和消息结构体哈希拼接后的 keccak256；在代码中，viem 的 hashTypedData 或 ethers 的 TypedDataEncoder.hash 会返回相同的值。",
    },
    {
      question: "什么是 EIP-712 域分隔符？",
      answer:
        "它是 EIP712Domain 结构体的 hashStruct，包含应用名称、版本、链 ID、验证合约和可选的盐值。它把签名绑定到某条链上的某个合约，因此签名无法在别处被重放。合约通常以 DOMAIN_SEPARATOR() 的形式公开它。",
    },
    {
      question: "为什么我的 EIP-712 签名无法在链上验证？",
      answer:
        "通常是域与合约的不一致：chainId 错误、用了实现合约地址而不是代理地址、name 或 version 字符串不同，或者域字段多了或少了。如果域分隔符一致，请比较类型字符串和结构体哈希，然后检查 nonce 和 deadline。",
    },
    {
      question: "0x1901 前缀是什么意思？",
      answer:
        "0x19 是 ERC-191 前缀，用来保证签名数据不可能是有效的以太坊交易；0x01 是结构化数据的版本字节，表示接下来的 32 字节是域分隔符。其后是消息的结构体哈希。",
    },
    {
      question: "EIP712Domain 中哪些字段是必需的？",
      answer:
        "单独来看没有一个是必需的：规范允许每个协议只从 name、version、chainId、verifyingContract 和 salt 中包含对自己有意义的字段。关键在于签名者和合约使用完全相同的字段集合，并且顺序一致。",
    },
    {
      question: "EIP-712 中嵌套结构体和数组是如何哈希的？",
      answer:
        "嵌套结构体字段被编码为该结构体的 hashStruct，其定义按名称排序后附加到父结构体的类型字符串之后。数组被编码为其各元素编码拼接结果的 keccak256，string 和 bytes 值则被编码为其内容的 keccak256。",
    },
  ],
};
