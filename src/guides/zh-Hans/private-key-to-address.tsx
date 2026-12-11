import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "私钥转 Ethereum 地址",
  features: [
    "从 secp256k1 私钥派生出带校验和的 Ethereum 地址",
    "接受 64 个十六进制字符，带不带 0x 前缀均可",
    "私钥输入框内容以掩码显示",
    "使用 crypto.getRandomValues 生成随机的 32 字节私钥",
    "说明格式无效和超出范围的私钥",
    "在浏览器中运行，不发出任何网络请求",
  ],
  body: (
    <>
      <Section title="获取私钥对应的地址">
        <P>
          将私钥粘贴到 <strong>私钥（hex）</strong> 中，然后点击{" "}
          <strong>转换为地址</strong>。地址会以 EIP-55 校验和格式显示在{" "}
          <strong>公开地址</strong> 中，并带有复制按钮。私钥输入框是密码框，所以私钥在屏幕上以掩码显示。
        </P>
        <P>
          <strong>随机生成</strong> 会用浏览器的 <C>crypto.getRandomValues</C>{" "}
          生成 32 个随机字节填入输入框。它不会自动转换：要查看地址，请点击{" "}
          <strong>转换为地址</strong>。<strong>重置</strong> 会清空私钥和结果。
        </P>
        <P>
          可以用演示私钥 1 试一试，它是最小的有效私钥。这是一个极易被猜到的演示私钥：任何人都能用它签名，发送到其地址的任何资金都会在几秒内被机器人转走，所以绝不能在其中存放资金。它只能用于学习和测试。
        </P>
        <Pre label="演示私钥 1（切勿向其发送资金）">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="地址是如何派生的">
        <P>
          Ethereum 私钥是一个 256 位的数 <C>k</C>，满足 <C>1 ≤ k &lt; n</C>，其中{" "}
          <C>n</C> 是{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 曲线（SEC 2）的阶。地址通过三个步骤得出：
        </P>
        <List ordered>
          <Item>
            <strong>公钥。</strong>用曲线的生成点乘以 <C>k</C>。结果是一个点 (x, y)，通常以非压缩形式写作 <C>0x04</C>{" "}
            后接 32 字节的 x 和 32 字节的 y。
          </Item>
          <Item>
            <strong>哈希。</strong>对 x 和 y 这 64 个字节（不含 <C>0x04</C> 前缀）计算 Keccak-256。
          </Item>
          <Item>
            <strong>地址。</strong>保留哈希的最后 20 个字节，并按{" "}
            <ToolLink id="address-checksum" locale="zh-Hans">EIP-55 校验和</ToolLink> 格式书写。
          </Item>
        </List>
        <Pre label="私钥 1 的逐步计算">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          当 <C>k = 1</C> 时，公钥就是生成点本身，这也是为什么它的 x 坐标{" "}
          <C>79be667e...</C> 会出现在 secp256k1 规范中。
        </P>
        <P>
          每一步都是单向的。你可以从私钥得到地址，但不能反推回去：地址既不会泄露公钥（直到该账户签署了某些内容），也不会泄露私钥。本工具使用 viem 的 <C>privateKeyToAddress</C> 完成全部三个步骤。
        </P>
      </Section>

      <Section title="工具接受的输入及显示的错误">
        <Table
          head={["输入", "结果"]}
          rows={[
            ["64 个十六进制字符，带不带 0x 均可，数字可为小写或大写", "地址"],
            ["空输入框", <C key="e">错误: 请输入私钥</C>],
            [
              "长度错误、含非十六进制字符、大写的 0X 前缀或开头有空格",
              <C key="e">
                错误: 无效的私钥格式。必须为 64 个十六进制字符（带或不带 0x 前缀）
              </C>,
            ],
            ["零，或者大于等于曲线阶 n 的数", "库抛出的范围错误，见下文"],
          ]}
        />
        <P>
          并不是每个 64 字符的十六进制字符串都是私钥。全零，或者从 <C>n</C> 到{" "}
          <C>0xff...ff</C> 之间的任何值，都会被底层 secp256k1 库以如下错误拒绝，其中 n 以十进制显示：
        </P>
        <Pre label="私钥 0x00...00">{`
错误: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          n 的十六进制形式是{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>。一个随机的 32 字节值落在范围之外的概率约为 2<sup>128</sup>{" "}
          分之一，所以实际上只有手工构造的值才会遇到这个错误。
        </P>
        <SubSection title="不接受的输入">
          <P>
            本工具只接受原始私钥。助记词需要先经过 BIP-32 派生；这种情况请使用{" "}
            <ToolLink id="multi-chain-address-deriver" locale="zh-Hans">多链地址派生器</ToolLink>。不支持加密的 keystore JSON 文件、Bitcoin WIF 私钥和扩展密钥（
            <C>xprv</C>），并且本工具只显示地址，不显示公钥。
          </P>
        </SubSection>
      </Section>

      <Section title="私钥安全">
        <List>
          <Item>
            谁拥有私钥，谁就控制该账户在所有 EVM 链上的资产。没有重置功能，也没有客服热线。
          </Item>
          <Item>
            切勿把存有真实资金的私钥粘贴到任何你没有审计过的网站中，包括本站。本工具在你的浏览器中运行，不会发送任何内容，但浏览器扩展、剪贴板管理器和恶意软件都能读取你粘贴的内容。
          </Item>
          <Item>
            对于真实的私钥，请离线派生地址：在你信任的机器上，用 viem 等库在代码中完成，并从环境变量读取私钥，而不是写在源代码里。
          </Item>
          <Item>
            输入到网页、聊天、截图或 git 提交中的私钥都应视为已泄露：请把资金转移到新账户。
          </Item>
          <Item>
            <strong>随机生成</strong> 得到的私钥可以用于测试账户，但它们只存在于当前页面中，不会被保存。
          </Item>
        </List>
        <Pre label="TypeScript（viem）">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="隐私与相关工具">
        <P>
          派生过程完全在你的浏览器中进行。本工具不发出任何网络请求，不存储私钥，也不会在任何链上查询该地址。
        </P>
        <P>
          要用测试账户签名和验证消息，请参阅{" "}
          <ToolLink id="signature-verifier" locale="zh-Hans">签名验证器</ToolLink>。要生成测试用的助记词，请使用{" "}
          <ToolLink id="mnemonic-generator" locale="zh-Hans">助记词生成器/验证器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何从私钥得到 Ethereum 地址？",
      answer:
        "计算私钥的 secp256k1 公钥，用 Keccak-256 对其 64 个字节做哈希，并保留最后 20 个字节。粘贴一个 64 字符的十六进制私钥并点击“转换为地址”，本工具就会完成这些步骤，并以 EIP-55 校验和格式输出结果。",
    },
    {
      question: "把私钥粘贴到这个工具里安全吗？",
      answer:
        "本工具在你的浏览器中运行，不发出任何网络请求，但你仍然不应把存有真实资金的私钥粘贴到任何你没有审计过的网站中。这里请使用测试私钥，真实地址请在可信的机器上用库离线派生。",
    },
    {
      question: "为什么我的私钥被拒绝？",
      answer:
        "本工具要求恰好 64 个十六进制字符，可带一个可选的小写 0x 前缀，且不能有空格。全零的私钥，或者大于等于 secp256k1 曲线阶的值也会被拒绝，因为它不是有效的私钥。",
    },
    {
      question: "能从地址反推出私钥吗？",
      answer:
        "不能。地址是一连串单向步骤的终点：椭圆曲线乘法和 Keccak-256 哈希。两者在实践中都无法逆向。",
    },
  ],
};
