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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 地址计算器",
  features: [
    "根据部署者、salt 和 init code 计算 CREATE2 合约地址（EIP-1014）",
    "支持输入 init code 或预先算好的 init code hash",
    "salt 可以是 32 字节十六进制，也可以是补齐到 32 字节的十进制数",
    "带编号的计算步骤：init code hash、85 字节的打包输入、keccak256 和最后 20 字节",
    "EIP-55 校验和格式的结果",
    "在 salt 0 到 99,999 范围内搜索靓号前缀",
  ],
  body: (
    <>
      <Section title="计算 CREATE2 地址">
        <P>
          输入三个值，然后点击 <strong>计算地址</strong>。<strong>部署者</strong>{" "}
          是执行 <C>CREATE2</C> 的合约，通常是工厂合约，而不是发送交易的钱包。<strong>Salt</strong>{" "}
          是 32 字节的十六进制（<C>0x</C> 加 64 位数字）或一个十进制数，工具会把十进制数在左侧补齐到 32 字节，与{" "}
          <C>bytes32(uint256(n))</C> 相同。第三个输入是 <strong>Init Code</strong>（创建字节码），如果勾选了{" "}
          <strong>我已有 init code hash（更快）</strong>，则输入它的 keccak256 哈希。
        </P>
        <P>
          结果是以 <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink>{" "}
          （EIP-55）格式显示的预测地址，后面是每个中间值的编号列表：init code hash、部署者、补齐后的 salt、85 字节的打包输入、它的 keccak256 哈希以及最后 20 字节。你可以用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink>{" "}
          工具手动核对每一步。计算在你的浏览器中进行，不发起网络请求；工具不会发送或存储你的输入。
        </P>
      </Section>

      <Section title="CREATE2 地址是如何计算的">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> 把地址定义为：
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="逐字节拆解公式">
          <Table
            head={["部分", "字节数", "含义"]}
            rows={[
              [<C key="c">0xff</C>, "1", "固定前缀"],
              ["address", "20", "部署者（运行 CREATE2 的合约）"],
              ["salt", "32", "部署者选择的任意 32 字节值"],
              [<C key="c">keccak256(init_code)</C>, "32", "创建字节码的哈希"],
              ["参与哈希的总长度", "85", "keccak256 输出 32 字节；地址是最后 20 字节"],
            ]}
          />
          <P>
            EIP 中的示例 4，部署者为 <C>0x00000000000000000000000000000000deadbeef</C>，salt 为{" "}
            <C>3405691582</C>（以十进制输入，会变成 <C>0x...cafebabe</C>），init code 为{" "}
            <C>0xdeadbeef</C>，展示了工具打印的每一步：
          </P>
          <Pre label="计算步骤">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
打包结果 (85 B) 0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
取最后 20 字节  0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code 与 init code hash">
          <P>
            Init code 是创建字节码：构造函数逻辑加上它返回的运行时代码，末尾再追加 ABI 编码的构造参数。它不是部署后在区块浏览器上看到的运行时字节码。如果某个脚本或库已经给出了{" "}
            <C>keccak256(initCode)</C>，直接粘贴这个哈希即可；结果完全相同，还省去了粘贴一长串字节码的麻烦。
          </P>
        </SubSection>
        <SubSection title="为什么是 0xff">
          <P>
            CREATE 哈希的是 <C>[sender, nonce]</C> 的 RLP 编码。EIP-1014 解释说，<C>0xff</C>{" "}
            只可能出现在长达数 PB 的数据的 RLP 编码开头，所以 CREATE2 的输入永远不会与 CREATE 的输入冲突，两种方案也不会产生相同的地址。
          </P>
        </SubSection>
      </Section>

      <Section title="完整示例：核对 EIP-1014 测试向量">
        <P>
          把任意一行粘贴到工具中进行比较。这些是 EIP 中的示例 0、1 和 2，工具返回的正是这些地址：
        </P>
        <Table head={["#", "部署者", "Salt", "Init code", "地址"]} rows={vectorRows} />
        <P>
          每个输入都会单独影响结果。第 0 行和第 1 行只有部署者不同，第 1 行和第 2 行只有 salt 不同。EIP 中的示例 3 保留第 0 行的部署者和 salt，但使用 init code{" "}
          <C>0xdeadbeef</C>，地址就变成了 <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>。
        </P>
      </Section>

      <Section title="CREATE 与 CREATE2 对比">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "地址来源",
              <>
                <C>keccak256(rlp([sender, nonce]))</C> 的最后 20 字节
              </>,
              <>
                <C>0xff</C>、部署者、salt 和 <C>keccak256(init_code)</C>
              </>,
            ],
            ["是否依赖部署顺序", "是，通过 nonce", "否"],
            ["部署前能否得知", "只有在知道未来 nonce 的情况下", "能，仅凭输入即可"],
            ["相同输入是否得到相同地址", "否，nonce 只增不减", "是；但该地址上已有代码时部署会失败"],
          ]}
        />
        <P>本页只计算 CREATE2 地址；不计算基于 nonce 的 CREATE 地址。</P>
      </Section>

      <Section title="导致地址算错的常见错误">
        <List>
          <Item>
            <strong>把自己的钱包当成部署者。</strong>由工厂合约部署时，参与哈希的是工厂合约的地址，而不是签名交易的地址。
          </Item>
          <Item>
            <strong>用了运行时字节码而不是创建代码。</strong>请使用编译器输出的 <C>bytecode</C>，而不是{" "}
            <C>deployedBytecode</C> 或从链上读取的代码。
          </Item>
          <Item>
            <strong>漏掉了构造参数。</strong>它们是 init code 的一部分，所以请用{" "}
            <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink>{" "}
            对构造参数进行 ABI 编码，并追加到字节码后面。参数不同，地址也不同。
          </Item>
          <Item>
            <strong>salt 不是 32 字节。</strong><C>0x1234</C>{" "}
            会被拒绝；要么以十进制输入数字，要么自己把它补齐到 64 位十六进制数字。注意{" "}
            <C>0x00...01</C>（在左侧补齐）和 <C>0x01...00</C> 是不同的 salt。
          </Item>
          <Item>
            <strong>以为每条链上的地址都一样。</strong>只有在同一个工厂合约部署在相同地址上、且 init code 逐字节相同（相同的编译器设置、相同的构造参数）的链上，地址才相同。
          </Item>
          <Item>
            <strong>使用自有虚拟机的链。</strong>在 ZKsync Era 上，为 EraVM 编译的合约使用另一套公式计算地址（它还会哈希一个{" "}
            <C>zksyncCreate2</C> 前缀和构造函数输入），详见{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync 文档
            </Ext>
            。本工具只实现 Ethereum 的公式。
          </Item>
        </List>
        <P>
          非常大的 init code 还可能根本无法部署；你可以用{" "}
          <ToolLink id="contract-size-calculator" locale="zh-Hans">合约大小计算器</ToolLink>{" "}
          对照 24 KB 上限检查合约大小。
        </P>
      </Section>

      <Section title="确定性部署工厂">
        <P>
          由于部署者参与哈希，要在多条链上得到相同的地址，就需要每条链上相同地址处都有同一个工厂合约。常见的工厂有两个：
        </P>
        <List>
          <Item>
            位于 <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C> 的{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>
            。它的 calldata 是 32 字节的 salt 后跟 init code。它是 Foundry 默认的{" "}
            <C>create2_deployer</C>：执行广播的 <C>forge script</C> 会通过它路由{" "}
            <C>new Contract{"{salt: ...}"}()</C>，而 <C>cast create2</C> 在你不传{" "}
            <C>--deployer</C> 时也会使用它。
          </Item>
          <Item>
            位于 <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C> 的{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> 单例工厂，提供{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>。该 EIP 的状态为 Stagnant。
          </Item>
        </List>
        <P>
          依赖其中任何一个之前，请先确认目标链上该地址确实有代码。本工具不会检查链上状态，也不会部署任何东西。
        </P>
      </Section>

      <Section title="通过搜索 salt 找到靓号地址">
        <P>
          切换到 <strong>靓号模式</strong>，输入部署者、init code（或其哈希）和一个十六进制前缀，然后点击{" "}
          <strong>查找靓号 Salt</strong>。工具会在你的浏览器中依次尝试 salt 0、1、2……直到 99,999，并在找到第一个以该前缀开头的地址时停止（不区分大小写）。匹配的 salt 会被显示并复制到 salt 字段中，所以你可以切换回去查看完整的计算过程。以 deterministic deployment proxy 为部署者、init code 为{" "}
          <C>0x00</C>、前缀为 <C>cafe</C> 时，它会找到 salt 22486（<C>0x...57d6</C>）和{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>。
        </P>
        <P>
          每多一个十六进制字符，匹配的概率就降低到原来的 1/16：4 个字符的前缀平均需要尝试 65,536 次，5 个字符则需要 1,048,576 次。在 100,000 个 salt 中，3 个字符的前缀几乎一定能找到，4 个字符的前缀约有 78% 的概率找到，5 个字符的前缀约为 9%。只支持匹配前缀。对于更长的模式或后缀，请使用专门的多线程或 GPU salt 挖掘工具，例如下面的{" "}
          <C>cast create2</C>。
        </P>
      </Section>

      <Section title="在代码中计算">
        <P>在 Solidity 中，工厂合约可以预测自己的部署地址（与工具显示的代码相同）：</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext> 时，传入{" "}
          <C>bytecode</C> 或 <C>bytecodeHash</C> 之一：
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          使用 Foundry 时，<C>cast compute-address</C> 接受 <C>--salt</C> 加上{" "}
          <C>--init-code</C> 或 <C>--init-code-hash</C>，而 <C>cast create2</C> 可以用{" "}
          <C>--starts-with</C>、<C>--ends-with</C> 或 <C>--matching</C> 挖掘 salt：
        </P>
        <Pre label="Shell（Foundry）">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          更多类似的计算器，请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">所有 Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何计算 CREATE2 合约地址？",
      answer:
        "把 0xff、20 字节的部署者地址、32 字节的 salt 和 init code 的 keccak256 拼接在一起（共 85 字节）做 keccak256 哈希，取最后 20 字节。上面的计算器根据部署者、salt 和 init code（或其哈希）完成这一过程，并列出每个中间值。",
    },
    {
      question: "CREATE 和 CREATE2 有什么区别？",
      answer:
        "CREATE 根据发送者及其 nonce 推导地址，所以它取决于之前部署过多少个合约。CREATE2 使用部署者、salt 和 init code hash，所以地址在部署前就能得知，并且每次使用相同输入时都相同。",
    },
    {
      question: "构造参数会改变 CREATE2 地址吗？",
      answer:
        "会。ABI 编码的构造参数被追加到创建字节码后面，整个 init code 会被哈希。改变一个参数，init code hash 就会改变，地址也随之改变。",
    },
    {
      question: "CREATE2 地址在每条链上都一样吗？",
      answer:
        "只有当同一个工厂合约部署在每条链的相同地址上、并且 init code 逐字节相同时才一样。使用自有虚拟机的链（例如 ZKsync Era 上的 EraVM 合约）使用不同的推导方式，所以那里的地址不同。",
    },
    {
      question: "CREATE2 中的 salt 是什么，必须多长？",
      answer:
        "salt 是由部署者选择的 32 字节值，这样一个工厂就能把相同的代码部署到许多不同的地址上。它必须恰好是 32 字节；本工具也接受十进制数并在左侧补齐，所以 1 会变成 0x00...01。",
    },
    {
      question: "可以用 CREATE2 得到靓号合约地址吗？",
      answer:
        "可以，方法是不断尝试 salt，直到地址符合你想要的模式。工具的靓号模式会针对十六进制前缀尝试 salt 0 到 99,999，这对 3 个字符足够，对 4 个字符也常常够用。每多一个字符就需要多尝试 16 倍，所以更长的前缀需要专门的 salt 挖掘工具。",
    },
  ],
};
