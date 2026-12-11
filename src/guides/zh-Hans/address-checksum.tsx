import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["全大写", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["全大写", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["全小写", "0xde709f2102306220921060314715629080e2fb77"],
  ["全小写", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["大小写混合", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["大小写混合", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["大小写混合", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["大小写混合", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 地址校验和转换器",
  features: [
    "把任意有效的 Ethereum 地址转换为 EIP-55 大小写混合的校验和格式",
    "告诉你粘贴的地址是否本来就带有正确的校验和",
    "标记校验和错误的大小写混合地址，这往往意味着输入有误",
    "接受小写、大写和大小写混合的输入，并去除前后的空格",
    "拒绝不是 0x 加 40 个十六进制字符的输入",
    "校验和结果带有复制按钮",
    "在浏览器中使用 viem 的 getAddress 运行，不发出网络请求",
  ],
  body: (
    <>
      <Section title="为 Ethereum 地址计算校验和">
        <P>
          把地址粘贴到 <strong>以太坊地址</strong> 中，然后点击{" "}
          <strong>转换为校验和格式</strong>。工具会给出以下四种信息之一：
        </P>
        <List>
          <Item>
            <strong>已是正确的校验和格式（EIP-55）</strong>：你粘贴的内容与校验和格式逐字符完全一致。
          </Item>
          <Item>
            <strong>已转换为校验和格式（EIP-55）</strong>：你粘贴的是全小写或全大写的地址，它不带校验和。校验和格式会显示在{" "}
            <strong>校验和地址（EIP-55）</strong> 中，并带有复制按钮。
          </Item>
          <Item>
            <strong>校验和无效：大小写与 EIP-55 不符</strong>：你粘贴的是大小写混合的地址，但它的大小写不是 EIP-55 格式。工具仍会显示你所输入字符的 EIP-55 形式，并附带警告，提醒你在使用前先确认该地址。
          </Item>
          <Item>
            <strong>无效的以太坊地址</strong>：输入不是 <C>0x</C> 后面跟正好 40 个十六进制字符。
          </Item>
        </List>
        <P>
          地址前后的空格和换行会被去除。除此之外，输入必须是小写的 <C>0x</C> 后面跟 40 个十六进制字符：缺少前缀、使用大写的{" "}
          <C>0X</C>、地址被截断，或者输入 <C>vitalik.eth</C> 这样的 ENS 名称，都会显示{" "}
          <strong>无效的以太坊地址</strong>。编辑输入框会清除上一次的结果，<strong>重置</strong> 会清空所有内容。
        </P>
      </Section>

      <Section title="解读结果：没有校验和与校验和错误">
        <P>
          下面三个输入都是同样的 20 个字节，每个都会显示{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> 作为 EIP-55 形式。区分它们的是提示信息：
        </P>
        <Table
          head={["输入", "提示信息"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "已转换为校验和格式（EIP-55）"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "已转换为校验和格式（EIP-55）"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "校验和无效：大小写与 EIP-55 不符"],
          ]}
        />
        <P>
          前两个完全不带校验和，所以转换它们是正常情况。按照 EIP-55，它们是有效的，只是没有保护。第三个是大小写混合的，但最后一个字母的大小写被翻转了，这正是校验和要捕获的情况：地址可能有输入错误，或者被手动编辑过。在从原始来源确认之前，不要向它转账；也不要把警告下方显示的 EIP-55 形式当作修正结果复制使用，因为它只是把你输入的字符重新调整了大小写。
        </P>
      </Section>

      <Section title="EIP-55 的工作原理">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext>{" "}
          把校验和藏在十六进制地址的字母大小写中，因此地址长度不变，也能兼容忽略大小写的软件：
        </P>
        <List ordered>
          <Item>把 40 个十六进制字符写成小写，不带 <C>0x</C>。</Item>
          <Item>用 Keccak-256 对这段文本（ASCII 字符，而不是那 20 个字节）求哈希。</Item>
          <Item>
            逐个位置检查：如果地址字符是字母 <C>a</C> 到 <C>f</C>，并且哈希在同一位置的半字节大于等于 8，就把这个字母写成大写。数字永远不变。
          </Item>
        </List>
        <P>以该 EIP 的测试向量 <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> 为例：</P>
        <Pre label="前 10 个字符">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          平均每个地址有 15 个字母，也就是 15 个校验位。该 EIP 给出的数据是：输错的地址仍能通过校验的概率为 0.0247%。由于只有字母承载校验信息，如果某个地址的哈希恰好让所有字母都是小写或都是大写，那么它的校验和依然是正确的；该 EIP 自己的测试向量中就包含这样的例子，本工具会把它们全部报告为已带有校验和：
        </P>
        <Table head={["类型", "EIP-55 测试向量"]} rows={vectors} />
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>认为小写就是错误的。</strong>全小写的地址是有效的，只是没有校验和来保护它。转换之后，下一个复制它的人就能得到这层保护。
          </Item>
          <Item>
            <strong>以为大小写是地址的一部分。</strong>校验和在链上不改变任何东西。<C>0x5aaeb6...</C> 和 <C>0x5aAeb6...</C> 是同一个账户。
          </Item>
          <Item>
            <strong>把硬编码的地址直接粘贴到 Solidity 中。</strong>编译器会拒绝不是校验和格式的地址字面量，所以请先在这里转换。
          </Item>
          <Item>
            <strong>用错了库函数做校验。</strong>在 viem 中，<C>isAddress</C>{" "}
            默认是严格模式，对校验和错误的大小写混合地址返回 false，而 <C>getAddress</C>{" "}
            会悄悄返回修正后的形式。本工具会把你的输入与 <C>getAddress</C> 的结果比较，并标记出不一致之处。ethers v6 的 <C>getAddress</C>{" "}
            在遇到校验和错误的大小写混合输入时会抛出异常。
          </Item>
          <Item>
            <strong>特定链的校验和。</strong>少数网络使用{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>，它会把 chain id 混入哈希。本工具只计算普通的 EIP-55。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="隐私与相关工具">
        <P>
          转换在你的浏览器中通过 viem 的 <C>getAddress</C> 完成。本工具不发出网络请求，也不存储你粘贴的内容，因此它从不检查某个地址是否存在或是否持有资金。
        </P>
        <P>
          如果要自己计算 Keccak-256 哈希，请使用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink> 工具。要得到某个私钥对应的地址，请使用{" "}
          <ToolLink id="private-key-to-address" locale="zh-Hans">私钥转地址</ToolLink>
          ；要把 ENS 名称解析为地址，请使用{" "}
          <ToolLink id="ens-resolver" locale="zh-Hans">ENS 名称解析器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 EIP-55 校验和地址？",
      answer:
        "它是用大小写混合形式书写的 Ethereum 地址，每个字母的大小写编码了一个校验和。如果小写地址的 Keccak-256 哈希中对应位置的半字节大于等于 8，该字母就写成大写。钱包用它在转账前发现输入错误。",
    },
    {
      question: "如何检查 Ethereum 地址的校验和是否有效？",
      answer:
        "把地址粘贴到工具中，点击“转换为校验和格式”。“已是正确的校验和格式”表示大小写正确。“校验和无效”表示大小写混合的地址大小写不对，请向来源确认。“已转换为校验和格式”表示输入是全小写或全大写，本身没有可检查的校验和。",
    },
    {
      question: "小写的 Ethereum 地址有效吗？",
      answer:
        "有效。小写形式和校验和形式指向同一个账户。小写只是不带校验和，所以其中的输入错误无法被发现。本工具会把它转换为校验和形式。",
    },
    {
      question: "为什么我的地址显示为无效？",
      answer:
        "本工具要求小写的 0x 前缀后面跟正好 40 个十六进制字符。地址前后的空格会被去除，但缺少前缀、使用大写的 0X 前缀、地址被缩短或输入 ENS 名称都会被拒绝。",
    },
  ],
};
