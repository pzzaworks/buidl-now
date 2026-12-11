import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00（bytes32 零值）" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "智能合约访问控制可视化工具",
  features: [
    "根据函数名把 ABI 归类为 AccessControl、Ownable 或基于角色的模式",
    "将特权函数归入 OWNER、DEFAULT_ADMIN_ROLE 和约定俗成的角色下",
    "针对单步所有权转移、renounceOwnership 和无保护函数给出警告",
    "无需 ABI 或 API 密钥即可分析已部署的合约，并会顺着代理找到实现合约",
    "在链上读取所有者、待定所有者、默认管理员、暂停状态、角色管理员和角色成员",
  ],
  body: (
    <>
      <Section title="分析谁控制着一个合约">
        <P>
          工具有两种输入模式。在 <strong>直接输入 ABI</strong> 模式下，把合约的 ABI 粘贴到{" "}
          <strong>合约 ABI（JSON）</strong> 中。在 <strong>合约地址</strong> 模式下，输入地址，并保留或替换{" "}
          <strong>RPC URL</strong>。然后点击 <strong>分析访问控制</strong>。
        </P>
        <P>结果会显示：</P>
        <List>
          <Item>
            <strong>访问控制类型</strong>：函数中包含 <C>hasRole</C> 和 <C>getRoleAdmin</C> 时为{" "}
            <C>AccessControl</C>，包含 <C>owner</C> 和 <C>transferOwnership</C> 时为 <C>Ownable</C>，只有{" "}
            <C>hasRole</C> 时为 <C>Roles</C>，否则为 <C>Unknown</C>；
          </Item>
          <Item><strong>安全警告</strong>（如有适用的警告）；</Item>
          <Item>
            <strong>角色层级</strong>，每个角色缩进显示在其管理员角色之下；
          </Item>
          <Item>
            <strong>角色与函数</strong>，即归入各个角色的函数；
          </Item>
          <Item>
            <strong>改变状态的函数</strong>，即名称中包含 <C>set</C>、<C>change</C>、<C>update</C>、
            <C>withdraw</C>、<C>transfer</C>、<C>grant</C> 或 <C>revoke</C> 的函数，作为需要手动核实的清单。
          </Item>
        </List>
        <P>
          ABI 模式完全在你的浏览器中运行。地址模式会从你的浏览器向字段中的 RPC URL 发送只读 JSON-RPC 请求，该字段默认是一个公共的以太坊主网端点（
          <C>https://ethereum-rpc.publicnode.com</C>），因此该服务商会看到这个地址。如需检查其他 EVM 链，请粘贴那条链的 RPC URL。
        </P>
      </Section>

      <Section title="解读 ABI：一个 Ownable 示例">
        <P>
          ABI 分析依据的是函数名和可变性，而不是代码。一个包含 <C>owner</C>、<C>transferOwnership</C>、
          <C>renounceOwnership</C>、<C>mint</C>、<C>setFee</C> 和 <C>withdraw</C> 的 ABI 会得到：
        </P>
        <Pre label="结果">{`
访问控制类型       Ownable
安全警告           检测到单步所有权转移 - 建议使用两步转移
                   存在 renounceOwnership() - 请确认允许放弃合约是有意为之
角色与函数         OWNER: transferOwnership(), renounceOwnership()
                   MINTER_ROLE: mint()
改变状态的函数     transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          这里的 <C>MINTER_ROLE</C> 只是一个标签，并不是链上角色：名称中包含 <C>mint</C>、<C>pause</C>、
          <C>burn</C> 或 <C>upgrade</C> 的函数会被归入对应的约定角色名下。只有在 <C>AccessControl</C>{" "}
          合约中，这些角色才会被假定以 <C>DEFAULT_ADMIN_ROLE</C> 为管理员，从而在层级中位于它的下一级。参数名中包含{" "}
          <C>role</C> 的函数还会被收集到 <C>ROLE_BASED_ACCESS</C> 分组下。
        </P>
        <P>
          由于基于名称判断，ABI 模式无法确定 <C>setFee</C> 是否真的受 <C>onlyOwner</C> 保护，而 ERC-20 的{" "}
          <C>transfer</C> 这类普通函数也会出现在改变状态的函数列表中。请阅读源码逐一确认。ABI 必须是一个 JSON 数组；像{" "}
          <C>{`{"abi": [...]}`}</C> 这样的完整编译产物会被拒绝，因此请只粘贴其中的 <C>abi</C> 值。
        </P>
      </Section>

      <Section title="通过地址分析已部署的合约">
        <P>
          地址模式不需要 ABI，也不需要区块浏览器的 API 密钥。它首先判断该地址是否为代理（ERC-1167 克隆、EIP-1967 实现槽或信标槽、EIP-1822
          槽、<C>implementation()</C> 函数，或者较旧的 OpenZeppelin <C>org.zeppelinos.proxy.implementation</C>{" "}
          槽），然后读取实现合约的代码。Solidity 的函数分发器会把调用的 4 字节选择器与压入栈中的常量进行比较，所以工具会在字节码中扫描一份固定的已知函数列表的选择器：Ownable
          和 Ownable2Step 的函数、带可枚举 getter 的 AccessControl 函数、<C>defaultAdmin</C>、
          <C>DEFAULT_ADMIN_ROLE</C>、<C>MINTER_ROLE</C>、<C>PAUSER_ROLE</C>、<C>BURNER_ROLE</C> 和{" "}
          <C>UPGRADER_ROLE</C> 的 getter，以及 <C>paused</C>、<C>pause</C>、<C>unpause</C>、<C>mint</C>、
          <C>burn</C>、<C>burnFrom</C>、<C>upgradeTo</C> 和 <C>upgradeToAndCall</C>。
        </P>
        <P>
          接着，它会通过代理调用找到的读取函数，并在 <strong>链上状态</strong> 下显示结果：代理类型和实现合约、代理管理员，
          <C>owner()</C>、<C>pendingOwner()</C> 和 <C>defaultAdmin()</C> 地址，<C>paused()</C>{" "}
          的值，以及每个已知角色通过 <C>getRoleAdmin</C> 得到的管理员；在 AccessControlEnumerable
          合约上，还会显示其成员数量和最多 10 个成员。从链上读到的管理员会替换层级中假定的管理员。
        </P>
        <P>
          名称不同或参数类型不同的函数不在这份列表中，不会被报告；名称不同的自定义角色也不会被读取。若要获得完整的情况，请同时在直接输入 ABI
          模式下粘贴经过验证的 ABI。
        </P>
      </Section>

      <Section title="角色标识符">
        <P>
          在{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>{" "}
          中，角色是一个 <C>bytes32</C>，通常是其名称的 keccak256 哈希。每个角色都有一个管理员角色，持有该管理员角色的地址可以授予和撤销它，而{" "}
          <C>DEFAULT_ADMIN_ROLE</C> 是所有角色（包括它自己）的默认管理员。下面是工具使用的标识符：
        </P>
        <Table caption="可视化工具使用的角色标识符" head={["角色", "推导方式", "标识符"]} rows={roleRows} />
        <P>
          要计算任何其他角色名的标识符，请用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink> 工具对它进行哈希。
        </P>
      </Section>

      <Section title="各条警告的含义">
        <List>
          <Item>
            <strong>单步所有权转移</strong>：合约有 <C>transferOwnership</C>，但没有{" "}
            <C>acceptOwnership</C>。新所有者地址里的一个笔误就会把合约交给一个无人控制的地址。OpenZeppelin 的 Ownable2Step
            要求新所有者先进行确认。
          </Item>
          <Item>
            <strong>存在 renounceOwnership()</strong>：所有者可以永久放弃所有权，这也会让所有{" "}
            <C>onlyOwner</C> 函数失效。
          </Item>
          <Item>
            <strong>检测到特权函数，但未找到访问控制</strong>：存在名称中带有 <C>mint</C>、<C>burn</C>、
            <C>pause</C>、<C>upgrade</C> 或 <C>withdraw</C> 的函数，但没有任何东西保护它：没有 <C>owner</C>、
            <C>hasRole</C>、<C>getRoleAdmin</C> 或 <C>defaultAdmin</C>，没有接受角色参数的函数，没有 <C>onlyX</C>{" "}
            辅助函数，也没有 <C>isMinter</C> 这样的 OpenZeppelin 2.x 角色函数。约定的角色分组（<C>mint</C> 对应
            MINTER_ROLE 等）只是按名称分组，不算作访问控制，所以只有一个 <C>mint</C> 的 ABI 也会收到这条警告。ERC20Burnable
            的标准 <C>burn(uint256)</C> 和 <C>burnFrom(address,uint256)</C> 不算作特权函数，因为它们只会销毁调用者自己的代币或已授权的代币。
          </Item>
          <Item>
            <strong>改变状态的函数</strong>：名称中带有 <C>set</C>、<C>change</C> 或 <C>update</C>{" "}
            的函数超过五个。
          </Item>
        </List>
        <P>
          知道所有者或管理员之后，要查清它是什么。如果是普通账户，就意味着一把密钥控制着合约；多签或时间锁则会增加签名者或延迟。对于代理合约，
          <ToolLink id="proxy-implementation-checker" locale="zh-Hans">代理实现检查器</ToolLink>{" "}
          会显示实现槽和管理员槽，而{" "}
          <ToolLink id="timelock-transaction-builder" locale="zh-Hans">Timelock 交易构建器</ToolLink>{" "}
          可以帮你准备需要经过时间锁执行的管理员调用。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何查出一个智能合约的所有者是谁？",
      answer:
        "调用它的 owner() 函数，或者使用本工具的“合约地址”模式：它会先顺着代理找到实现合约，然后在字节码中检测 owner()、pendingOwner() 和 defaultAdmin()，通过你提供的 RPC URL 调用它们并显示地址。",
    },
    {
      question: "什么是 DEFAULT_ADMIN_ROLE？",
      answer:
        "在 OpenZeppelin AccessControl 中，它是标识符为 0x00 的角色。它是所有角色（包括它自己）的默认管理员，所以持有它的地址可以授予和撤销所有未设置其他管理员的角色。",
    },
    {
      question: "分析已部署的合约需要 ABI 吗？",
      answer:
        "不需要。地址模式会在已部署的字节码中查找已知访问控制函数的选择器，并读取链上状态。其他名称的函数无法被找到，所以在“直接输入 ABI”模式下粘贴经过验证的 ABI 可以得到更完整的列表。",
    },
    {
      question: "为什么工具显示了合约并不存在的角色？",
      answer:
        "在 ABI 模式下，角色是根据函数名推断出来的：即使在一个没有角色的 Ownable 合约中，包含 mint 的函数也会被归入 MINTER_ROLE。请把这些角色名看作特权函数的分组，并在源码中确认真正的检查。",
    },
    {
      question: "可视化工具会把我的数据发送到别处吗？",
      answer:
        "“直接输入 ABI”模式只在你的浏览器中运行。“合约地址”模式会从你的浏览器向表单中的 RPC URL 发送只读 JSON-RPC 请求，默认是一个公共的以太坊主网端点。",
    },
  ],
};
