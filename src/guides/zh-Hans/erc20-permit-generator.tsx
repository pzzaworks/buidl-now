import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit（EIP-2612）类型化数据生成器",
  features: [
    "以 eth_signTypedData_v4 JSON 格式构建 EIP-2612 Permit 类型化数据",
    "计算域分隔符、Permit 结构体哈希和 EIP-712 摘要",
    "逐字段校验地址（含 EIP-55 校验和）、uint256 数值和链 ID",
    "一键加载 Ethereum 上的 USDC 示例",
    "将截止时间设为 24 小时后",
    "提供在钱包中签名并调用 permit() 的 viem 代码片段",
    "绝不索要私钥",
  ],
  body: (
    <>
      <Section title="构建待签名的 permit">
        <P>
          填写代币的域（<strong>代币名称</strong>、<strong>版本</strong>、<strong>链 ID</strong>、
          <strong>代币合约地址（verifyingContract）</strong>）和授权信息（<strong>所有者地址</strong>、
          <strong>被授权者地址</strong>、<strong>数量（原始单位）</strong>、<strong>Nonce</strong>、
          <strong>截止时间（Unix 秒）</strong>），然后点击 <strong>生成类型化数据和摘要</strong>。
          <strong>加载 USDC 示例</strong> 会填入 Ethereum 上的 USDC，以及对 Uniswap 的 Permit2 的授权，并立即完成构建。
        </P>
        <P>工具会返回：</P>
        <List>
          <Item>
            <strong>EIP-712 摘要（所有者签名的内容）</strong>，即钱包实际签名的 32 字节值；
          </Item>
          <Item>
            <strong>域分隔符</strong>，用于与代币的 <C>DOMAIN_SEPARATOR()</C> 对比；
          </Item>
          <Item>
            <strong>Permit 结构体哈希</strong>，即授权内容本身的哈希；
          </Item>
          <Item>
            <strong>类型化数据（eth_signTypedData_v4 JSON）</strong>，可直接用于钱包请求；
          </Item>
          <Item>一段 viem 代码片段，请求已连接的钱包签名，然后调用 <C>permit()</C>。</Item>
        </List>
        <P>
          本工具不会签名任何内容，也没有私钥输入框。所有者在自己的钱包中对类型化数据签名，代码片段会把签名拆分为{" "}
          <C>v</C>、<C>r</C> 和 <C>s</C>，供合约调用使用。
        </P>
      </Section>

      <Section title="EIP-2612 permit 的工作原理">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> 为 ERC-20 增加了{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C>。所有者无需发送 <C>approve</C>{" "}
          交易，而是对一条 <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>{" "}
          消息签名，任何人都可以提交它。代币合约会重建摘要、恢复出签名者、确认其为所有者、检查截止时间、消耗 nonce 并设置授权额度。摘要的计算方式为：
        </P>
        <Pre label="EIP-2612 摘要">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          对于 <strong>加载 USDC 示例</strong>（名称 <C>USD Coin</C>，版本 <C>2</C>，链 1，所有者{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>，被授权者{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>，数量 <C>1000000000</C>（1,000 USDC），nonce
          0，截止时间 <C>1893456000</C>），工具输出：
        </P>
        <Table
          caption="USDC 示例的哈希"
          head={["输出", "值"]}
          rows={[
            ["Permit 类型哈希", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["域分隔符", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit 结构体哈希", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 摘要", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          该域分隔符与 USDC 自己的 <C>DOMAIN_SEPARATOR()</C> 在 Ethereum 主网上返回的值相同。要查看任意结构体的每一步 EIP-712 计算，请使用{" "}
          <ToolLink id="eip712-hasher" locale="zh-Hans">EIP-712 消息哈希器</ToolLink>。
        </P>
      </Section>

      <Section title="确保域完全正确">
        <P>
          名称和版本按字节逐一参与哈希，工具不会去除首尾空白。只要错一个字符，域分隔符就会不同，签名会恢复出另一个地址，
          <C>permit()</C> 也会 revert。以 USDC 示例为例：
        </P>
        <Table
          caption="USDC 域值错误时的域分隔符"
          head={["改动", "域分隔符"]}
          rows={[
            ["正确（USD Coin、2、链 1）", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["版本用 1 而不是 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["名称用 USDC 而不是 USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["链 ID 用 8453 而不是 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          请从合约读取这些值，而不是从代币列表中获取：<C>name()</C>、代币提供时的 <C>version()</C>，或{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext> 中的 <C>eip712Domain()</C>（较新的
          OpenZeppelin 代币都实现了它）。大多数 OpenZeppelin <C>ERC20Permit</C> 代币使用版本 <C>1</C>；USDC 使用{" "}
          <C>2</C>。如果工具算出的域分隔符与代币的 <C>DOMAIN_SEPARATOR()</C> 一致，说明域是正确的。
        </P>
      </Section>

      <Section title="字段规则和错误信息">
        <List>
          <Item>
            <strong>数量</strong> 以代币的最小单位表示：1 USDC（6 位小数）为 <C>1000000</C>。可以用{" "}
            <ToolLink id="token-decimals-converter" locale="zh-Hans">代币精度转换器</ToolLink>{" "}
            换算人类可读的金额。最大值{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            （2^256 - 1）表示无限额授权。
          </Item>
          <Item>
            <strong>Nonce</strong> 必须等于代币当前的 <C>nonces(owner)</C>。每次 permit 成功后它都会加一，所以使用旧 nonce 的签名将不再有效。
          </Item>
          <Item>
            <strong>截止时间</strong> 是以秒为单位的 Unix 时间；<strong>设为 24 小时后</strong>{" "}
            会自动填入一个值。毫秒值也会被接受，但它表示的是遥远未来的某个日期。可以用{" "}
            <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink> 检查。
          </Item>
          <Item>
            <strong>地址</strong> 可以是小写（工具会为其加上校验和），也可以是带有效 EIP-55 校验和的大小写混合形式。校验和错误的地址会被拒绝。
          </Item>
        </List>
        <P>每条错误信息都会指明对应字段，例如：</P>
        <Pre label="错误信息">{`
被授权者地址：请输入有效的地址（0x 后跟 40 位十六进制数字；如大小写混合，校验和必须正确）。
数量（原始单位）：请输入 0 到 2^256 - 1 之间的整数。
链 ID：请输入正整数，例如 Ethereum 为 1。
`}</Pre>
      </Section>

      <Section title="不遵循 EIP-2612 的代币">
        <P>
          并非每个 ERC-20 都有 <C>permit</C>，有些代币使用的消息也不同。Ethereum 主网上的 DAI 签名的是{" "}
          <C>Permit(holder, spender, nonce, expiry, allowed)</C>，而 UNI 的域没有 version 字段。本工具不支持这两种。对于没有 permit 的代币，Uniswap 的 Permit2 需要先向 Permit2 合约做一次普通的 approve，之后再使用它自己的签名消息。依赖 permit 之前，请先查看代币的源码。
        </P>
      </Section>

      <Section title="隐私与安全">
        <P>
          所有计算都在你的浏览器中完成；工具不发出任何网络请求，也不从链上读取任何数据。这也意味着它无法替你检查 nonce 或域，请自行与合约进行对比。
        </P>
        <P>
          permit 签名的效力等同于一笔 approve 交易，而且所有者签名不花任何费用，因此它是常见的钓鱼目标。签名前，请在钱包弹窗中核对被授权者、数量和截止时间。事后要检查某个签名，可以{" "}
          <ToolLink id="ecdsa-signature" locale="zh-Hans">将其拆分为 r、s 和 v</ToolLink>，或{" "}
          <ToolLink id="signature-verifier" locale="zh-Hans">验证签名者</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-2612 permit 签名包含哪些内容？",
      answer:
        "所有者在代币的域（名称、版本、链 ID 和地址）中，对 Permit(owner, spender, value, nonce, deadline) 的 EIP-712 摘要签名。代币的 permit 函数会重建该摘要并恢复出签名者；如果签名者是所有者、nonce 匹配且截止时间未过，就会设置授权额度。",
    },
    {
      question: "为什么 permit() 因签名无效而 revert？",
      answer:
        "通常是域或 nonce 错了。把工具给出的域分隔符与代币的 DOMAIN_SEPARATOR() 对比；如果不同，说明名称、版本、链 ID 或代币地址有误。然后检查 nonce 是否等于 nonces(owner)，以及截止时间是否仍在未来。",
    },
    {
      question: "USDC 的 permit 使用哪个版本？",
      answer:
        "Ethereum 上的 USDC 使用名称 USD Coin 和版本 2。配合链 ID 1 和 USDC 地址，得到的域分隔符是 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335，与 USDC 的 DOMAIN_SEPARATOR() 返回值相同。",
    },
    {
      question: "这个工具需要我的私钥吗？",
      answer:
        "不需要。它只构建类型化数据和摘要。所有者在自己的钱包中通过 eth_signTypedData_v4 签名，附带的 viem 代码片段展示了如何请求该签名并提交 permit()。",
    },
    {
      question: "可以用它生成 DAI 的 permit 吗？",
      answer:
        "Ethereum 主网上的 DAI 不行。它使用一种较旧的 permit，包含 holder、spender、nonce、expiry 和一个布尔值 allowed，所以类型化数据和摘要都与 EIP-2612 不同。",
    },
  ],
};
