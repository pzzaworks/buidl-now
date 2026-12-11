import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "以太坊签名验证器（personal_sign）",
  features: [
    "从 EIP-191 personal_sign 消息签名中恢复签名者地址",
    "可选：与期望的签名者地址进行比较",
    "接受 v 为 27/28 或 0/1 的 65 字节签名，以及 64 字节的 EIP-2098 紧凑签名",
    "对格式错误的签名和无效的期望地址给出明确的错误信息",
    "支持多行消息，例如 Sign-In with Ethereum 文本",
    "在浏览器中通过 viem 的 recoverMessageAddress 运行，不发出网络请求",
  ],
  body: (
    <>
      <Section title="验证已签名的消息">
        <P>
          把被签名的原文一字不差地粘贴到<strong>原始消息</strong>中，把签名粘贴到<strong>签名（65 或 64 字节 hex）</strong>中，然后点击<strong>验证签名</strong>。工具会恢复出生成该签名的地址，并显示在<strong>恢复出的签名者地址</strong>中。
        </P>
        <P>
          如果你还填写了<strong>期望的签名者地址（可选）</strong>，工具会检查它是否为有效地址，在忽略大小写的情况下比较两者，并显示<strong>签名与期望地址匹配</strong>或<strong>签名与期望地址不匹配</strong>。只有再次点击按钮时结果才会更新；<strong>重置</strong>会清空所有字段。
        </P>
        <P>
          可以用演示私钥 <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> 生成的签名来试一试。这是一个极易猜到的演示私钥，任何人都能用它签名，所以它的地址绝不能存放资金：
        </P>
        <Pre label="示例">{`
消息       Hello, Ethereum!
签名       ${signature}
恢复结果   ${signer}
`}</Pre>
      </Section>

      <Section title="签名的对象：EIP-191 personal_sign">
        <P>
          工具检查的是用 <C>personal_sign</C> 生成的签名（在 viem 中是 <C>signMessage</C>，在 ethers 中是 <C>signer.signMessage</C>）。它们遵循 <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext> 的 <C>0x45</C> 版本：钱包并不直接对你的文本签名，而是对加了前缀的文本的 Keccak-256 哈希签名。
        </P>
        <Pre label="EIP-191 0x45 版本">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" 为 16 字节，因此钱包哈希的是
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          长度是 UTF-8 字节数，以十进制书写。这个前缀确保已签名的消息永远不会成为一笔有效的交易。根据哈希和签名，在 <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 上进行 ECDSA 恢复即可得到公钥，再由公钥得到地址。
        </P>
        <SubSection title="恢复总会返回一个地址">
          <P>
            消息不对时，ECDSA 恢复并不会失败，而是返回一个不同的地址。多一个末尾空格或一个字母改成小写就足以造成这种情况：
          </P>
          <Table
            head={["消息", "恢复出的地址"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C>（末尾有空格）
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            所以仅凭恢复出的地址证明不了任何事情。请始终填写期望地址，或者自己把结果与你期望的账户进行比较。
          </P>
        </SubSection>
      </Section>

      <Section title="接受的格式和错误信息">
        <List>
          <Item>
            <strong>签名：</strong>65 字节，即 130 个 hex 字符，依次为 r、s、v。v 可以是 27/28（<C>1b</C>/<C>1c</C>）或 0/1。high-s 签名也会被接受，并恢复出相同的签名者，尽管许多合约会拒绝它。<C>0x</C> 前缀可选，签名前后的空格或换行会被忽略。
          </Item>
          <Item>
            <strong>紧凑签名：</strong>64 字节（128 个 hex 字符）会被当作 <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> 紧凑签名读取，即 r 后接 <C>yParityAndS</C>，其中第二个字的最高位是 y 奇偶性。工具会在恢复出的地址下方注明 <C>已按 64 字节 EIP-2098 紧凑签名读取：Y 奇偶性取自后 32 字节的最高位。</C>用演示私钥对 <C>Hello World!</C> 签名得到的紧凑形式是 <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>，可以恢复出 <C>{signer}</C>。
          </Item>
          <Item>
            <strong>期望地址：</strong>必须是有效地址。全小写可以，但 EIP-55 校验和错误的大小写混合地址，或其他任何无效文本，都会被拒绝，并显示 <C>期望的签名者地址不是有效地址。请使用 0x 加 40 个 hex 字符；如果大小写混合，EIP-55 校验和必须正确。</C>
          </Item>
        </List>
        <P>其他任何情况都会显示错误而不是结果：</P>
        <Table
          head={["输入", "错误"]}
          rows={[
            ["消息为空", <C key="e">请输入被签名的消息。</C>],
            ["签名为空", <C key="e">请输入签名。</C>],
            [<C key="i">0x1234zz</C>, <C key="e">签名不是 hex 字符串。</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                签名必须是 65 字节（130 个 hex 字符）或 64 字节的 EIP-2098 紧凑签名（128 个 hex 字符），但当前有 4 个 hex 字符。
              </C>,
            ],
            [
              "v = 37（EIP-155 交易中的值）",
              <C key="e">不支持的 v 值 37：消息签名使用 27 或 28（或 0 或 1）。</C>,
            ],
            [
              "r 或 s 超出曲线阶",
              <span key="e">
                <C>无法恢复签名者：</C>后接具体原因
              </span>,
            ],
          ]}
        />
        <P>
          要查看签名的各个组成部分，可以用 <ToolLink id="ecdsa-signature" locale="zh-Hans">ECDSA 签名解析器</ToolLink>把它拆分为 r、s 和 v。
        </P>
        <SubSection title="消息始终按文本处理">
          <P>
            消息字段会按 UTF-8 文本逐字节进行哈希，包括换行符。像 <C>0x1234</C> 这样的消息是六个字符，而不是两个字节。如果应用签名的是原始字节（viem 的 <C>signMessage({"{ message: { raw } }"})</C>），工具会恢复出一个不同的地址：对于演示私钥签名的字节 <C>0x1234</C>，它会显示 <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="本工具不验证的内容">
        <List>
          <Item>
            <strong>EIP-712 类型化数据</strong>（<C>eth_signTypedData_v4</C>、permit、订单）。它的哈希构造方式不同；请用 <ToolLink id="eip712-hasher" locale="zh-Hans">EIP-712 哈希计算器</ToolLink>计算。
          </Item>
          <Item>
            <strong>对原始 32 字节哈希的签名</strong>，即不带 EIP-191 前缀的签名。
          </Item>
          <Item>
            <strong>智能合约钱包</strong>，例如 Safe。它们需要在链上通过 <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext> 的 <C>isValidSignature</C> 检查，这需要一次 RPC 调用。本工具离线运行，所以合约钱包的签名不会恢复出钱包地址。
          </Item>
          <Item>
            <strong>Sign-In with Ethereum 规则。</strong>SIWE 消息是普通的 <C>personal_sign</C> 文本，所以只要你连同换行符粘贴完整消息，工具就能恢复出它的签名者，但不会检查域名、nonce 或过期时间。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="隐私">
        <P>
          恢复过程在你的浏览器中通过 viem 的 <C>recoverMessageAddress</C> 完成。工具不发出任何网络请求，也不存储任何内容。签名会暴露签名者的公钥，但不会暴露私钥，所以在这里检查签名不会泄露任何机密信息。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何验证以太坊签名消息？",
      answer:
        "粘贴原文完全一致的消息和 65 字节签名（或 64 字节的 EIP-2098 紧凑签名），填入你期望的地址，然后点击「验证签名」。工具会根据 EIP-191 personal_sign 哈希恢复出签名者，并告诉你它是否与期望地址匹配。",
    },
    {
      question: "为什么恢复出的地址对不上？",
      answer:
        "最常见的原因是消息差了一个字符、一个空格或一个换行，这会让恢复返回一个不同的地址。其他原因包括：签名针对的是 EIP-712 类型化数据或原始字节，或者签名来自智能合约钱包，这些情况本工具都不验证。",
    },
    {
      question: "验证器接受哪些签名格式？",
      answer:
        "v 为 27、28、0 或 1 的 65 字节 r、s、v 签名，或者 64 字节的 EIP-2098 紧凑签名。0x 前缀可选，前后的空白会被忽略。其他任何长度、非 hex 字符或其他 v 值都会显示一条说明问题所在的错误。",
    },
    {
      question: "这个工具能验证 EIP-712 或智能合约钱包的签名吗？",
      answer:
        "不能。它只处理普通账户的 personal_sign（EIP-191）签名。类型化数据使用不同的哈希，合约钱包则需要在链上通过 EIP-1271 验证。",
    },
  ],
};
