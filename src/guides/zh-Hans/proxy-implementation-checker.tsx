import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["实现", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["管理员", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["信标", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 逻辑（PROXIABLE）", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "代理合约实现地址检查器",
  features: [
    "通过任意 EVM RPC 读取 EIP-1967 的实现、管理员和信标存储槽",
    "顺着信标代理找到它的实现合约",
    "根据字节码识别 ERC-1167 最小代理",
    "回退检查旧版 EIP-1822 PROXIABLE 存储槽和 implementation() 函数",
    "显示读取的每个存储槽及其原始值",
    "提供 Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 和 BNB Smart Chain 的区块浏览器链接",
  ],
  body: (
    <>
      <Section title="检查代理合约的实现">
        <P>
          粘贴代理地址，保留或替换 RPC URL，然后点击 <strong>检查代理</strong>。RPC 字段默认是{" "}
          <C>https://eth.llamarpc.com</C>，这是一个无需密钥的公共以太坊主网节点。对于其他 EVM 链，请粘贴该链的 RPC URL。读取请求从你的浏览器直接发往这个 URL，因此 RPC 服务商能看到你检查的地址。
        </P>
        <P>结果包括：</P>
        <List>
          <Item>工具检测到的代理类型，以及 RPC 报告的链 ID；</Item>
          <Item>实现地址，以及在对应存储槽已设置时的管理员地址和信标地址；</Item>
          <Item>读取的每个存储槽，以及其原始 32 字节值；</Item>
          <Item>
            根据链 ID 选出的 Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 和 BNB
            Smart Chain 区块浏览器链接（其他链不提供链接）；
          </Item>
          <Item>一段读取该代理实现存储槽的 viem 代码片段。</Item>
        </List>
        <P>
          其他合约工具，例如{" "}
          <ToolLink id="contract-storage-slot" locale="zh-Hans">合约存储槽计算器</ToolLink>，请查看{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 工具</PageLink> 分类。
        </P>
      </Section>

      <Section title="EIP-1967 存储槽">
        <P>
          代理合约保存自己的状态，并通过 <C>delegatecall</C>{" "}
          把每个调用转发给实现合约。实现地址必须存放在代理合约自己的存储中，并且位于实现合约的变量永远不会用到的存储槽里。
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          固定了这些存储槽，因此任何工具都能找到它们：
        </P>
        <Table
          caption="EIP-1967 和 EIP-1822 代理存储槽"
          head={["存储槽", "推导方式", "值"]}
          rows={slotRows}
        />
        <P>
          <C>- 1</C> 的作用是让该哈希没有已知的原像：如果直接使用{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>（它以 <C>...bbd</C> 而不是{" "}
          <C>...bbc</C> 结尾），理论上精心构造的 mapping 键可能会落到这个存储槽上。每个存储槽保存一个左侧补零到 32 字节的地址，所以地址是最后 20 个字节。信标存储槽只应在实现存储槽为空时使用。
        </P>
        <P>
          EIP-1967 还定义了记录变更的事件：<C>Upgraded(address indexed
          implementation)</C>、<C>BeaconUpgraded(address indexed beacon)</C> 和{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>。检查器只读取当前状态；要查看升级历史，请用{" "}
          <C>eth_getLogs</C> 或区块浏览器查询代理合约的 <C>Upgraded</C> 日志（topic 为{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>）。
        </P>
      </Section>

      <Section title="代理模式及其检测方式">
        <P>检查器按以下顺序执行各个步骤，并在第一次匹配时停止：</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>：没有代码说明该地址在这条链上不是合约。如果代码恰好是 ERC-1167 最小代理，则直接从字节码中返回实现地址。
          </Item>
          <Item>EIP-1967 实现存储槽和管理员存储槽。</Item>
          <Item>
            EIP-1967 信标存储槽，然后调用信标上的 <C>implementation()</C>。
          </Item>
          <Item>EIP-1822 <C>PROXIABLE</C> 存储槽。</Item>
          <Item>
            调用合约自身的 <C>implementation()</C>，适用于对外暴露该函数的自定义代理。
          </Item>
        </List>
        <P>如果这些步骤都没有找到地址，工具会提示该合约看起来不是代理合约。</P>
        <SubSection title="透明代理">
          <P>
            OpenZeppelin 的 <C>TransparentUpgradeableProxy</C> 把实现地址存放在 EIP-1967
            存储槽中，把管理员存放在管理员存储槽中。只有管理员可以升级，而且来自管理员的调用不会被转发给实现合约。在 OpenZeppelin Contracts 5.x 中，代理会部署自己的{" "}
            <C>ProxyAdmin</C> 合约，所以管理员存储槽保存的是这个合约，而它的 <C>owner()</C>{" "}
            才是可以升级的人。
          </P>
        </SubSection>
        <SubSection title="UUPS（ERC-1967 存储槽，ERC-1822 旧版存储槽）">
          <P>
            在 UUPS 代理中，升级函数位于实现合约而不是代理合约中。OpenZeppelin 的{" "}
            <C>UUPSUpgradeable</C> 把地址存放在 EIP-1967 实现存储槽中，只在升级时把 ERC-1822 的{" "}
            <C>proxiableUUID()</C> 用作兼容性检查，所以工具会在第 2 步找到它。基于最初的{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext>{" "}
            草案（状态：Stagnant）构建的旧代理把地址保存在 <C>keccak256(&quot;PROXIABLE&quot;)</C>{" "}
            处，由第 4 步读取。
          </P>
          <P>
            对于 EIP-1967 代理，工具会根据管理员存储槽给出提示：已设置通常意味着透明代理，为空则是 UUPS 的典型特征。这只是经验判断，不是证明；请阅读实现合约的代码，确认升级是如何授权的。
          </P>
        </SubSection>
        <SubSection title="信标代理">
          <P>
            <C>BeaconProxy</C> 保存一个信标合约的地址，并在每次调用时向它询问实现地址。升级一次信标，所有指向它的代理都会随之切换。工具会显示信标地址，以及信标的{" "}
            <C>implementation()</C> 函数返回的实现地址。
          </P>
        </SubSection>
        <SubSection title="最小代理（ERC-1167 克隆）：不可升级，实现地址写在字节码中">
          <P>
            <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext>{" "}
            克隆是一段 45 字节的代码，其中直接写入了实现地址：
          </P>
          <Pre label="ERC-1167 运行时代码">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            中间的 20 个字节（标准中写作 <C>bebebebe...</C>）就是实现地址。它们无法被修改，所以克隆合约不可升级，工具也不会为它读取任何存储。只有这种精确的 45 字节形式会被识别；ERC-1167 中描述的更短的靓号地址变体会继续交给其他检查处理。
          </P>
        </SubSection>
        <SubSection title="检查器无法检测的内容">
          <List>
            <Item>Diamond（EIP-2535），它会把每个函数路由到不同的 facet。</Item>
            <Item>
              Safe 代理，它把 singleton 地址保存在存储槽 0 中。可以自己用{" "}
              <C>cast storage $PROXY 0</C> 读取。
            </Item>
            <Item>早于 EIP-1967、使用自有存储槽的旧版 OpenZeppelin 代理。</Item>
            <Item>实现合约的升级历史和源代码验证。</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="自己读取存储槽">
        <P>
          任何节点都能响应带有代理地址、存储槽和区块标签的 <C>eth_getStorageAt</C>{" "}
          请求。先把 <C>PROXY</C> 设为代理地址：
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          返回值是一个 32 字节的字。结果为{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C>{" "}
          表示实现地址是 <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>：去掉 12 个零字节，再对剩余部分做校验和格式化。全零的字表示该存储槽为空。用 viem 实现：
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> 提供了快捷命令：
          <C>cast implementation</C> 读取 EIP-1967 实现存储槽（加上 <C>--beacon</C>{" "}
          则改为读取信标存储槽），<C>cast admin</C> 读取管理员存储槽，<C>cast storage</C>{" "}
          可以读取任意存储槽：
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          在使用{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades 插件
          </Ext>{" "}
          的 Hardhat 项目中，<C>upgrades.erc1967.getImplementationAddress(proxy)</C>、
          <C>getAdminAddress</C> 和 <C>getBeaconAddress</C> 能完成同样的工作，
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> 则可以顺着信标查找。
        </P>
      </Section>

      <Section title="为什么重要：升级风险">
        <P>
          控制升级的人可以替换该地址背后的代码，包括转移你代币的逻辑。在与某个代理合约集成或给它授权之前，先弄清楚这个人是谁：
        </P>
        <List>
          <Item>
            <strong>透明代理</strong>：看管理员存储槽。如果它是一个 <C>ProxyAdmin</C>{" "}
            合约，再顺着查它的 <C>owner()</C>。
          </Item>
          <Item>
            <strong>UUPS</strong>：看实现合约升级函数中的权限检查，通常是{" "}
            <C>owner()</C> 或某个角色。你可以根据角色和 owner 函数{" "}
            <ToolLink id="access-control-visualizer" locale="zh-Hans">查看谁可以升级</ToolLink>。
          </Item>
          <Item>
            <strong>信标代理</strong>：看谁能修改信标，通常是它的 <C>owner()</C>。
          </Item>
        </List>
        <P>
          然后看看那个地址是什么。外部账户（没有代码）意味着一把私钥就能随时升级。多签需要多个签名者，时间锁则会加入延迟，让用户在变更生效前有时间做出反应。如果你是执行升级的一方，可以{" "}
          <ToolLink id="timelock-transaction-builder" locale="zh-Hans">构建带时间锁的升级交易</ToolLink>
          ，或者用{" "}
          <ToolLink id="safe-batch-builder" locale="zh-Hans">Safe 批量交易构建器</ToolLink>{" "}
          为多签打包调用。
        </P>
        <P>
          在把代理指向新代码之前，请
          <ToolLink id="delegatecall-analyzer" locale="zh-Hans">在升级前检查存储布局</ToolLink>
          ：新的实现合约必须让现有变量保持在原来的存储槽中。升级之后，用本检查器再次读取实现地址，并{" "}
          <ToolLink id="bytecode-differ" locale="zh-Hans">比较实现合约的字节码</ToolLink>
          ，对照新旧两个地址。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何找到代理合约的实现地址？",
      answer:
        "用 eth_getStorageAt 读取 EIP-1967 实现存储槽 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc，取最后 20 个字节即可。上面的检查器就是这样做的，并且还能处理信标代理、ERC-1167 克隆、旧版 EIP-1822 存储槽以及带有 implementation() 函数的合约。",
    },
    {
      question: "什么是 EIP-1967 实现存储槽？",
      answer:
        "它是存储槽 bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)，即 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc。标准代理把逻辑合约的地址左侧补零到 32 字节后存放在这里。",
    },
    {
      question: "透明代理、UUPS 代理和信标代理有什么区别？",
      answer:
        "透明代理的升级函数位于代理合约本身，只有管理员可以调用。UUPS 代理把升级函数放在实现合约中。信标代理向一个单独的信标合约询问实现地址，所以升级一次信标就能同时切换多个代理。",
    },
    {
      question: "如何找出谁可以升级某个代理合约？",
      answer:
        "对于透明代理，读取管理员存储槽；如果其中是 ProxyAdmin 合约，再查看它的 owner()。对于 UUPS，检查实现合约升级函数上的访问控制，通常是 owner() 或某个角色。对于信标代理，查看信标归谁所有。然后弄清楚该地址是单个私钥、多签还是时间锁。",
    },
    {
      question: "为什么检查器说我的合约不是代理合约？",
      answer:
        "它的所有检查都没有找到地址：EIP-1967 实现存储槽和信标存储槽以及 EIP-1822 存储槽都为空，代码不是 ERC-1167 克隆，合约也没有 implementation() 函数。它可能是一个普通合约，也可能采用了工具无法读取的模式，例如 Diamond、Safe 代理或较老的自定义代理。另外请确认 RPC URL 属于合约所在的那条链。",
    },
    {
      question: "除了以太坊，其他链也能用吗？",
      answer:
        "能，适用于任何 EVM 链：把默认的以太坊主网 RPC URL 换成该链的 RPC URL 即可。各条链上的存储槽都相同。Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon 和 BNB Smart Chain 会显示区块浏览器链接；在其他链上你会得到地址，但没有链接。",
    },
  ],
};
