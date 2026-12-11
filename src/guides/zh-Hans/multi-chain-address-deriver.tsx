import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "默认；第一个地址（Hardhat 账户 #0）"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "第二个地址（账户 #1）"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "第三个地址（账户 #2）"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "第二个账户，第一个地址"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "旧式四层结构"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "多链 EVM 地址派生器",
  features: [
    "从 12、15、18、21 或 24 个单词的助记词或私钥派生 EVM 地址",
    "派生前根据 BIP-39 英文词表和校验和检查短语",
    "忽略短语中的大小写以及多余的空格或换行",
    "自定义 BIP-32 派生路径，默认为 m/44'/60'/0'/0/0",
    "一键使用常见的 Ethereum 路径",
    "显示 Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche 和 Base 上的地址，并附带区块浏览器链接",
    "私钥输入框内容被遮盖",
    "在浏览器中运行，不发起网络请求",
  ],
  body: (
    <>
      <Section title="从种子短语或私钥派生 EVM 地址">
        <P>
          选择 <strong>输入类型</strong>：<strong>助记词短语</strong>（默认）或{" "}
          <strong>私钥</strong>。如果使用短语，输入单词，必要时修改{" "}
          <strong>派生路径</strong>；如果使用私钥，把 64 个十六进制字符（带或不带 <C>0x</C>{" "}
          均可）粘贴到被遮盖的输入框中。然后点击 <strong>派生地址</strong>。
        </P>
        <P>
          工具会在 <strong>跨链地址</strong> 下列出 Ethereum（chain ID 1）、BSC（56）、Polygon（137）、Arbitrum（42161）、Optimism（10）、Avalanche
          C-Chain（43114）和 Base（8453）。每张卡片都有一个复制按钮和一个{" "}
          <strong>在区块浏览器中查看</strong> 链接。卡片下方的 <strong>常见派生路径</strong>{" "}
          提供四条路径，每条都带有 <strong>使用</strong>{" "}
          按钮；它只会填入路径字段，所以要再次点击 <strong>派生地址</strong>{" "}
          才能看到新地址。<strong>重置并清除数据</strong> 会清空输入和结果。
        </P>
        <P>
          七张卡片显示的始终是同一个地址。工具只派生一个 Ethereum 风格的地址，并列出使用该地址的链；它不会生成 Bitcoin、Solana、Cosmos
          或其他非 EVM 地址。账户在每条链上都相同，但余额、nonce 和合约状态是相互独立的。
        </P>
      </Section>

      <Section title="使用公开测试短语的示例">
        <P>
          下面的短语是 Hardhat 和 Anvil 的默认助记词。它到处都公开了，在公共网络上发送到其地址的任何资产都会在几秒内被取走，所以只能用于学习和测试。
        </P>
        <Pre label="公开测试助记词">{testPhrase}</Pre>
        <Table head={["路径", "地址", "说明"]} rows={pathRows} />
        <P>
          这个短语能通过词表和校验和检查。切换到 <strong>私钥</strong>{" "}
          并粘贴账户 #0 的私钥（Hardhat 和 Anvil 启动时打印的第一个私钥），得到的地址与默认路径相同，都是{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>，因为该私钥正是通过这条路径从短语派生出来的。
        </P>
      </Section>

      <Section title="短语如何变成地址">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            使用 PBKDF2-HMAC-SHA512 将短语扩展为 64 字节的种子，迭代 2048 轮，盐为{" "}
            <C>mnemonic</C> 加上可选的密码短语。
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            把种子转换为主密钥，并沿着路径逐层推导。撇号表示硬化层级。
          </Item>
          <Item>
            路径末端的密钥决定地址：secp256k1 公钥，经 Keccak-256 哈希后取最后 20 个字节。
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          规定了每一层的含义：<C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>
          。purpose 为 44，在{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          注册表中，coin type 60 代表 Ether。BSC 和 Polygon 等 EVM 网络沿用 coin type
          60，这就是同一个短语在所有这些链上得到相同地址的原因。
        </P>
        <SubSection title="我的钱包使用哪条路径？">
          <P>
            大多数钱包（包括 MetaMask 以及 Hardhat 和 Anvil 的测试账户）在最后一层对地址计数：
            <C>m/44&apos;/60&apos;/0&apos;/0/i</C>。Ledger Live 则在第三层对账户计数：
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>。较早的 Ledger 和 MyEtherWallet 配置使用四层结构：
            <C>m/44&apos;/60&apos;/0&apos;/i</C>。如果恢复的钱包显示为空账户，先试试这几种结构，再断定短语有误。
          </P>
          <P>
            该字段接受任何 BIP-32 路径，包括其他 coin type。使用{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C>（Bitcoin 的 coin
            type）时，工具仍然输出 Ethereum 地址，对测试短语来说是{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>，而不是 Bitcoin 地址。
          </P>
        </SubSection>
      </Section>

      <Section title="输入规则和错误信息">
        <List>
          <Item>
            <strong>12、15、18、21 或 24 个单词。</strong>其他数量会得到类似{" "}
            <C>助记词必须为 12、15、18、21 或 24 个单词（当前 3 个）</C> 的错误。
          </Item>
          <Item>
            <strong>大小写和空格不影响结果。</strong>短语会经过 Unicode NFKD
            规范化并转为小写，任意连续的空格、制表符或换行都算作一个分隔符。首字母大写的{" "}
            <C>Test test test ... junk</C>、全部大写的短语、每行一个单词或末尾带空格，都会派生出账户 #0，即{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>。手机键盘自动把第一个单词首字母大写也没有影响。
          </Item>
          <Item>
            <strong>每个单词都必须在 BIP-39 英文词表中。</strong>未知单词会在错误中列出，所以用{" "}
            <C>junky</C> 代替 <C>junk</C> 会得到{" "}
            <C>不在 BIP-39 英文词表中：junky</C>。
          </Item>
          <Item>
            <strong>校验和必须匹配。</strong>最后一个单词携带了根据其他单词计算的几位 SHA-256
            校验和，可以发现大多数顺序颠倒或错误的单词。十二个 <C>test</C>{" "}
            只使用了有效单词，但无法通过校验：{" "}
            <C>BIP-39 校验和无效：所有单词都在词表中，但整个短语校验不通过。请检查是否有拼错、顺序颠倒或缺失的单词。</C>{" "}
            仍能通过校验和的拼写错误（12 个单词时约为 1/16）会派生出另一个钱包，所以请把结果与你预期的地址进行比对。
          </Item>
          <Item>
            <strong>不支持密码短语。</strong>受 BIP-39 密码短语（“第 25
            个单词”）保护的钱包会派生出不同的地址，本工具无法复现。
          </Item>
          <Item>
            <strong>路径错误。</strong>不以 <C>m</C> 开头的路径会得到{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>。私钥模式下会忽略路径。
          </Item>
          <Item>
            <strong>私钥错误。</strong>输入框为空会得到 <C>需要私钥</C>，长度不对会得到{" "}
            <C>私钥长度无效（应为 64 个十六进制字符）</C>，包含非十六进制字符则会得到库给出的{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>。
          </Item>
        </List>
      </Section>

      <Section title="安全与隐私">
        <P>
          工具使用 viem 的 <C>mnemonicToAccount</C> 和 <C>privateKeyToAccount</C>{" "}
          在你的浏览器中完成所有派生。它不发起任何网络请求，也不存储任何内容。只有在你点击{" "}
          <strong>在区块浏览器中查看</strong>{" "}
          链接时，才会在新标签页中打开区块浏览器，发送给它的只有地址，绝不会包含短语或私钥。
        </P>
        <P>
          种子短语控制着每条路径、每条链上的所有地址。切勿把存有真实资金的短语输入到你没有审计过的网站中，包括本站：浏览器扩展和恶意软件都能读取页面内容。在这里请使用测试短语，真实地址请在硬件钱包上或离线用库来派生。任何曾被粘贴到网页中的短语都应视为已经泄露。
        </P>
        <P>
          相关工具：处理单个私钥可以用{" "}
          <ToolLink id="private-key-to-address" locale="zh-Hans">私钥转地址</ToolLink>
          ，检查复制来的地址可以用{" "}
          <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink> 转换器。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "我的地址在每条 EVM 链上都一样吗？",
      answer:
        "是的。Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche C-Chain 和 Base 都以相同的方式从同一个密钥派生地址，所以一个私钥或短语在所有这些链上对应同一个地址。不过余额、nonce 和合约状态在每条链上仍是独立的。",
    },
    {
      question: "MetaMask 使用什么派生路径？",
      answer:
        "MetaMask 使用 m/44'/60'/0'/0/i，其中 i 对第一个地址为 0，第二个为 1，依此类推。这也是本工具的默认路径。Ledger Live 则使用 m/44'/60'/i'/0/0。",
    },
    {
      question: "为什么我的种子短语得到的地址和钱包里的不一样？",
      answer:
        "通常是钱包使用了另一条派生路径，或者设置了 BIP-39 密码短语。工具会拒绝未知单词和未通过 BIP-39 校验和的短语，但恰好通过校验和的拼写错误仍会派生出另一个看起来有效的钱包。大小写和空格不会造成任何差别。",
    },
    {
      question: "这个工具能派生 Bitcoin 或 Solana 地址吗？",
      answer:
        "不能。它只派生一个 EVM 地址，并在七条 EVM 链上列出。修改路径中的 coin type 仍然会生成 Ethereum 风格的地址。",
    },
    {
      question: "在这里输入助记词安全吗？",
      answer:
        "工具在你的浏览器中运行，不发起网络请求，但存有真实资金的短语永远不应输入到任何网站中。在这里请使用测试短语，真实地址请在硬件钱包上或离线派生。",
    },
  ],
};
