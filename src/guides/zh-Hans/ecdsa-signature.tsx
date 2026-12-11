import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0（偶）/ 1（奇）", "personal_sign、EIP-712，以及 Solidity 的 ecrecover 所期望的格式"],
  ["00 / 01", "0 / 1", "0（偶）/ 1（奇）", "原始 Y 奇偶性，见于类型化交易（EIP-2930、EIP-1559）"],
  ["25 / 26", "37 / 38", "0（链 ID：1）/ 1（链 ID：1）", "链 1 上的 EIP-155 传统交易"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA 签名解析器：拆分 r、s 和 v",
  features: [
    "将 65 字节的 Ethereum 签名拆分为 r、s 和 v",
    "v 为 27/28 和 0/1 时显示 Y 奇偶性，v 为 35 及以上的 EIP-155 值时显示 chain id",
    "其他任何 v 值都会被标记为无效，而不是去猜测 chain id",
    "将 64 字节的 EIP-2098 紧凑签名解码为 r、s、v 和 Y 奇偶性",
    "对高 s（EIP-2）签名发出警告，并给出等价的低 s 签名",
    "0x 前缀可选，首尾空白会被忽略",
    "边输入边解析，不发起网络请求",
  ],
  body: (
    <>
      <Section title="将签名拆分为 r、s 和 v">
        <P>
          把签名粘贴到 <strong>签名（hex 字符串）</strong> 中。工具会边输入边解析（
          <strong>解析</strong> 按钮会再执行一次同样的步骤），并显示四个字段：
          <strong>分量：r</strong>、<strong>分量：s</strong> 和{" "}
          <strong>分量：v</strong>（均为 hex），以及 <strong>Y 奇偶性</strong>。
          <strong>重置</strong> 会清空所有内容。
        </P>
        <P>
          下面是用演示私钥{" "}
          <C>{demoKey}</C>（地址 <C>{demoAddress}</C>）通过 <C>personal_sign</C> 对 <C>Hello World!</C> 签名的结果。这类私钥是极易被猜到的演示私钥：任何人都能用它签名，所以绝不要向它们的地址转入资金。
        </P>
        <Pre label="输入">{signature}</Pre>
        <Pre label="输出">{`
分量：r  ${r}
分量：s  ${s}
分量：v  0x1c (28)
Y 奇偶性  1（奇）
`}</Pre>
        <P>
          <C>0x</C> 前缀是可选的，首尾的空格和换行会被忽略。大写的 <C>0X</C> 或任何非 hex 字符会显示 <C>无效的 hex 字符串</C>；长度不是 128 或 130 个 hex 字符时会显示{" "}
          <C>签名必须为 64 或 65 字节（128 或 130 个 hex 字符）</C>。工具会检查 r 和 s 是否介于 1 和 n - 1 之间，并标记高 s，但不会检查签名属于哪条消息。
        </P>
      </Section>

      <Section title="r、s 和 v 是什么">
        <P>
          Ethereum 在{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>{" "}
          曲线上使用 ECDSA 签名。签名者选取一个一次性数 k，计算点 k·G，并取其 x 坐标（mod n）作为{" "}
          <strong>r</strong>。<strong>s</strong> 把 r 与消息哈希和私钥绑定在一起。两者各为 32 字节。仅凭 r 和 s，可能有两个公钥都能生成这个签名；
          <strong>v</strong> 指明是哪一个，它记录的是 k·G 的 y 坐标是偶数还是奇数（即 Y 奇偶性）。正因如此，<C>ecrecover</C> 才能根据哈希和签名返回一个地址。
        </P>
        <P>65 字节的形式依次是 r、s，然后是一个 v 字节。v 字节有三种风格：</P>
        <Table head={["v 字节", "十进制", "显示的 Y 奇偶性", "出现场景"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> 为传统交易规定{" "}
          <C>v = chainId × 2 + 35 + yParity</C>，所以只有 35 及以上的 v 才携带 chain id：
          <C>chainId = (v - 35) &gt;&gt; 1</C>，Y 奇偶性是 <C>v - 35</C> 的最低位。单个字节最多只能容纳到 110 的 chain id（v = 255），所以大多数网络的 EIP-155 值永远不会出现在 65 字节签名中。其他任何 v（2 到 26 以及 29 到 34）都不是有效的恢复值。此时工具会把 Y 奇偶性显示为{" "}
          <C>未知（无效的 v）</C>，并给出警告，例如 v = 29 时：{" "}
          <C>
            v = 29 不是有效的恢复值。应为 27 或 28、0 或 1，或不小于 35 的 EIP-155 值（chainId × 2 + 35 + Y 奇偶性）。
          </C>{" "}
          消息签名中出现这样的 v，通常意味着签名已损坏或拼接有误。
        </P>
      </Section>

      <Section title="64 字节紧凑签名（EIP-2098）">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> 去掉了 v 字节，把 Y 奇偶性存放在 s 的最高位，而在规范（低 s）签名中这一位总是 0。这样第二个 32 字节就称为 <C>yParityAndS</C>。不要把它和 v 为 0 或 1 的情况混淆：那是携带原始 Y 奇偶性的 65 字节签名，而不是紧凑签名。示例签名的紧凑形式是 r 后跟：
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          工具会把 64 字节的输入按 EIP-2098 解码。第二个字的最高位是 Y 奇偶性，清除它就得到 s：这里第一个 hex 数字 <C>d</C> 变成 <C>5</C>，所以{" "}
          <strong>分量：s</strong> 显示 <C>{s}</C>，<strong>分量：v</strong> 显示{" "}
          <C>0x1c (28)</C>（27 + Y 奇偶性，因为紧凑签名不存储 v），{" "}
          <strong>Y 奇偶性</strong> 显示 <C>1（奇）</C>：与 65 字节签名的值完全相同。字段上方的说明会再次给出原始的 <C>yParityAndS</C> 字。
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="低 s 与可延展性">
        <P>
          对每个有效签名 (r, s)，都存在另一个签名 (r, n − s)，其奇偶性相反，却能恢复出同一个地址。自{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext> 起，交易必须使用较小的那个值，即 s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>，OpenZeppelin 的 <C>ECDSA</C> 等库也会拒绝高 s。而原生的{" "}
          <C>ecrecover</C> 不会拒绝。
        </P>
        <P>
          工具会标记高 s。示例签名翻转后的孪生签名{" "}
          <C>{highS}</C> 会显示 s 为{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>，v 为{" "}
          <C>0x1b (27)</C>，Y 奇偶性为 <C>0（偶）</C>，并给出警告{" "}
          <C>
            高 s：s 大于 n/2。EIP-2 在交易中拒绝这种形式，OpenZeppelin 的 ECDSA 等库也会拒绝。其低 s 孪生签名（n - s，Y 奇偶性相反）可恢复出相同的签名者。
          </C>{" "}
          在字段下方，<strong>规范化的低 s 签名</strong> 以与输入相同的格式显示这个孪生签名，在这里就是原始签名本身。v 字节会在其所属风格内翻转：27 与 28 互换，0 与 1 互换，EIP-155 的 v 则加一或减一。如果 v 无效，奇偶性未知，就只会显示警告。
        </P>
      </Section>

      <Section title="常见错误与相关工具">
        <List>
          <Item>
            <strong>把 0/1 传给 ecrecover。</strong>Solidity 的 <C>ecrecover</C> 期望 27 或 28；请先给原始 Y 奇偶性加上 27。
          </Item>
          <Item>
            <strong>字节顺序错误。</strong>Ethereum 的 65 字节布局是 r、s、v。有些 API 会把三者作为单独的字段返回，而 Bitcoin 风格的消息签名会把恢复字节放在最前面；粘贴之前，请按 r、s、v 的顺序重新拼接字节。
          </Item>
          <Item>
            <strong>拆分位置错误。</strong>在{" "}
            <C>0x</C> 之后，r 是第 1 到 64 个 hex 字符，s 是第 65 到 128 个，v 是第 129 到 130 个。任何位置多出一个字节都会让所有字段错位，这也是工具拒绝其他长度的原因。
          </Item>
          <Item>
            <strong>指望解析器做验证。</strong>解析只是拆分字节。要检查消息是谁签名的，请使用{" "}
            <ToolLink id="signature-verifier" locale="zh-Hans">签名验证器</ToolLink>；要计算 EIP-712 摘要，请使用 <ToolLink id="eip712-hasher" locale="zh-Hans">EIP-712 哈希计算器</ToolLink>。
          </Item>
        </List>
        <P>
          工具在你的浏览器中运行，不发起任何网络请求。签名是公开数据，不会泄露私钥，所以在这里解析是安全的。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Ethereum 签名拆分为 r、s 和 v？",
      answer:
        "取 65 字节的 hex 签名：r 是前 32 字节，s 是接下来的 32 字节，v 是最后一个字节。把它粘贴到工具中，就会显示这三个部分以及 Y 奇偶性。在 viem 中，parseSignature 的作用相同。",
    },
    {
      question: "v = 27/28 和 v = 0/1 有什么区别？",
      answer:
        "两者编码的是同一个 Y 奇偶性位。27 和 28 是 personal_sign、EIP-712 和 Solidity 的 ecrecover 所用的约定；0 和 1 是类型化交易中使用的原始奇偶性。加上或减去 27 即可互相转换。",
    },
    {
      question: "什么是 EIP-2098 紧凑签名？",
      answer:
        "一种 64 字节的签名，它把 Y 奇偶性存放在 s 的最高位，而不是单独的 v 字节。工具可以解码它：最高位给出 Y 奇偶性，清除该位得到 s，v 则显示为 27 加上奇偶性。65 字节签名中为 0 或 1 的 v 是原始 Y 奇偶性，并不是 EIP-2098。",
    },
    {
      question: "这个工具会检查高 s 或无效签名吗？",
      answer:
        "部分会。当 s 大于 n/2（EIP-2 禁止）时它会发出警告并给出等价的低 s 签名，会标记超出 1 到 n - 1 范围的 r 或 s，也会标记不是 0、1、27、28 或 35 及以上的 v。它不会检查签名是否与某条消息匹配；这项检查请使用签名验证器。",
    },
  ],
};
