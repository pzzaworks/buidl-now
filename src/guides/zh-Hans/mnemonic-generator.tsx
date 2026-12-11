import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39 助记词生成器与验证器",
  features: [
    "生成 12、15、18、21 或 24 个单词的 BIP39 助记词",
    "熵来自 crypto.getRandomValues",
    "完整的 2048 词 BIP39 英文词库",
    "验证单词数量、未知单词和 SHA-256 校验和",
  ],
  body: (
    <>
      <Section title="生成或验证 BIP39 助记词">
        <P>
          工具有两种模式。<strong>生成</strong> 用浏览器的 <C>crypto.getRandomValues</C>{" "}
          获取全新的随机熵，并把它编码成由官方 2048 词英文词库中的 12、15、18、21 或 24 个单词组成的短语。
          <strong>验证</strong> 会检查你粘贴的短语，并准确告诉你哪里有问题：
        </P>
        <List>
          <Item>
            <strong>单词数量</strong>：BIP39 只定义了 12、15、18、21 和 24 个单词，所以 13 个单词的短语会在其他检查之前就被拒绝。
          </Item>
          <Item>
            <strong>未知单词</strong>：每个单词都必须在英文词库中。像 <C>yelow</C>{" "}
            这样的拼写错误会被直接点名报告。
          </Item>
          <Item>
            <strong>校验和</strong>：当所有单词都存在时，工具会重新计算 SHA-256 校验和。把{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            的最后两个单词对调后，虽然全都是真实单词，却无法通过这项检查。
          </Item>
        </List>
        <P>
          大小写以及多余的空格或换行都会被忽略。短语在你的浏览器中处理；工具不会发送或保存它。即便如此，也要把你在网页中输入的任何内容视为已暴露：本页面只适合用于测试钱包、开发测试数据和学习，绝不要用于持有真实资金的助记词。
        </P>
      </Section>

      <Section title="BIP39 的工作原理">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          把随机字节转换成人可以手抄下来的单词：
        </P>
        <List ordered>
          <Item>生成 ENT 位熵，ENT 是 128 到 256 之间 32 的倍数。</Item>
          <Item>
            用 SHA-256 对熵做哈希，取前 ENT / 32 位作为校验和（128 位熵对应 4 位，256 位熵对应 8 位）。
          </Item>
          <Item>把校验和追加到熵后面，再把结果切成每组 11 位。</Item>
          <Item>
            每组是 0 到 2047 之间的一个数字，即词库中的索引：0 是 <C>abandon</C>，2047 是{" "}
            <C>zoo</C>。
          </Item>
        </List>
        <Table
          head={["单词数", "熵（ENT）", "校验和（CS）", "总位数"]}
          rows={[
            ["12", "128 位", "4 位", "132"],
            ["15", "160 位", "5 位", "165"],
            ["18", "192 位", "6 位", "198"],
            ["21", "224 位", "7 位", "231"],
            ["24", "256 位", "8 位", "264"],
          ]}
        />
        <P>
          校验和位于最后一个单词中。在 12 个单词的短语里，最后一个单词携带 7 位熵和 4 位校验和，所以前 11 个单词确定之后，2048 个单词中只有 2<sup>7</sup> ={" "}
          128 个能组成有效短语。在 24 个单词的短语里，最后一个单词有 3 位熵和 8 位校验和，只剩 8 个有效选择。这就是为什么手工挑选 12 个单词组成的短语几乎总是无效的，也是为什么全零测试向量以{" "}
          <C>about</C> 结尾，而不是第十二个 <C>abandon</C>：
        </P>
        <Pre label="BIP39 测试向量">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          随后，钱包用 PBKDF2-HMAC-SHA512 把短语拉伸成种子：密码是助记词，盐是字符串{" "}
          <C>mnemonic</C> 加上可选的密码短语，函数运行 2048 次迭代，生成 512 位（64 字节）的种子。本页面只处理到助记词为止；它不计算种子，也不接受密码短语。生成器的结果与参考实现的 24 个英文测试向量（
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ）一致，工具的测试会逐一检查它们。
        </P>
      </Section>

      <Section title="从助记词到地址">
        <P>
          助记词经由种子和派生路径变成地址。以太坊的常用路径是 <C>m/44&apos;/60&apos;/0&apos;/0/0</C>
          ：用途 44（BIP44）、币种类型 60（Ether）、账户 0、外部链 0、地址索引 0。撇号表示强化（hardened）派生步骤。把最后一个数字加一，就能得到同一钱包的下一个地址。
        </P>
        <Table
          head={["路径", "全零测试短语对应的地址"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          要<ToolLink id="multi-chain-address-deriver" locale="zh-Hans">从助记词派生地址</ToolLink>
          ，请使用多链地址派生器：它接受 12 或 24 个单词的短语和一条路径，并显示 EVM 地址，该地址在 Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche 和 Base 上都相同。它不验证校验和，所以请先在这里验证短语；一个拼错但恰好存在的单词仍然会给出地址，只不过是另一个钱包的地址。如果你已经有原始私钥，
          <ToolLink id="private-key-to-address" locale="zh-Hans">私钥转地址</ToolLink>{" "}
          工具可以跳过助记词这一步。
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="助记词的安全规则">
        <List>
          <Item>
            助记词就是钱包本身。任何看到它的人都能转走它派生出的每个地址上、每条链上的全部资产。
          </Item>
          <Item>
            只在网站（包括本站）中输入测试短语。真实钱包的助记词请在硬件钱包或离线电脑上生成，并写在纸上或金属板上，不要存进笔记应用或云文档。
          </Item>
          <Item>
            绝不要把助记词告诉客服人员、空投网站或浏览器弹窗。没有任何正规服务会索要它。
          </Item>
          <Item>
            不要自己挑选单词来编造助记词。人为选择的熵很低，而且最后一个单词几乎不可能通过校验和。
          </Item>
          <Item>
            粘贴到网页、聊天或截图中的助记词应视为已作废：请把资金转移到新钱包。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何检查助记词是否有效？",
      answer:
        "把工具切换到“验证”，粘贴短语并点击“验证助记词”。它会检查单词数量是否为 12、15、18、21 或 24 个，每个单词是否在 BIP39 英文词库中，以及 SHA-256 校验和是否匹配。只对测试短语这样做，绝不要用于持有真实资金的助记词。",
    },
    {
      question: "什么是 BIP39 校验和？",
      answer:
        "它是熵的 SHA-256 哈希的前 ENT/32 位，在把比特拆分成单词之前追加到熵后面：12 个单词的短语是 4 位，24 个单词的短语是 8 位。钱包在导入时会重新计算它，所以大多数拼写错误和单词顺序颠倒都能在你恢复出错误的钱包之前被发现。",
    },
    {
      question: "为什么 12 个单词的短语中只有部分最后单词有效？",
      answer:
        "最后一个单词包含 7 位熵和 4 位校验和，而校验和取决于它之前的全部熵。前 11 个单词确定后，2048 个单词中只有 128 个能得到匹配的校验和。在 24 个单词的短语中，最后一个单词携带 8 位校验和，所以只有 8 个单词符合。",
    },
    {
      question: "12 个单词和 24 个单词有什么区别？",
      answer:
        "12 个单词的短语编码 128 位熵加 4 位校验和，24 个单词的短语编码 256 位熵加 8 位校验和。以目前的算力，两者都远远无法被暴力破解；24 个单词的安全余量更大，代价是需要备份的单词更多。BIP39 还定义了 15、18 和 21 个单词，本工具五种长度都能生成。",
    },
    {
      question: "如何把助记词转换成以太坊地址？",
      answer:
        "先用 PBKDF2-HMAC-SHA512 把短语转换成 512 位种子，再沿一条路径派生 BIP32 密钥，第一个以太坊地址通常使用 m/44'/60'/0'/0/0。本页面不做这一步；本站的多链地址派生器会用 viem 的 mnemonicToAccount 完成它。",
    },
    {
      question: "在网上输入我的助记词安全吗？",
      answer:
        "不安全。本工具在你的浏览器中处理短语，不会发送或保存它，但任何网页、浏览器扩展或你电脑上的恶意软件仍可能读取你输入的内容。在线工具只能用于测试短语，真实的助记词请保存在硬件钱包中或离线保管。",
    },
  ],
};
