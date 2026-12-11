import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文本与十六进制互转工具",
  features: [
    "将文本编码为小写十六进制的 UTF-8 字节，每个字节两位",
    "将十六进制解码回 UTF-8 文本，对无效输入给出清晰的错误提示",
    "接受 0x 或 0X 前缀，以及字节之间的空格或换行",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="文本与十六进制互相转换">
        <P>
          选择 <strong>编码（文本 → Hex）</strong> 或 <strong>解码（Hex → 文本）</strong>，粘贴输入内容，然后点击 <strong>编码为 Hex</strong> 或{" "}
          <strong>解码为文本</strong>。结果显示在下方，并带有复制按钮。切换模式会清空结果，<strong>重置</strong> 会清空两个框。
        </P>
        <Table
          caption="十六进制转换示例"
          head={["模式", "输入", "结果"]}
          rows={[
            ["编码", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["编码", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["解码", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["解码", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["解码", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          编码输出为小写，没有分隔符，也没有 <C>0x</C> 前缀。解码时会先去掉空格、制表符和换行，所以按字节对或按行拆分的十六进制转储也能同样解码，开头的 <C>0x</C> 或 <C>0X</C> 同样可以接受。
        </P>
      </Section>

      <Section title="十六进制编码的原理">
        <P>
          十六进制是以 16 为基数的计数法：使用数字 <C>0-9</C> 和字母 <C>a-f</C>。一个十六进制数字表示 4 位，所以两个数字描述一个字节，范围从 <C>00</C> 到 <C>ff</C>。在 ASCII 中，每个字符占一个字节：<C>H</C> 是 72，十六进制为 <C>48</C>；{" "}
          <C>e</C> 是 101，十六进制为 <C>65</C>。把这些字节依次写出来，<C>Hello</C> 就是{" "}
          <C>48656c6c6f</C>。空格是 <C>20</C>，换行符是{" "}
          <C>0a</C>。
        </P>
        <P>
          完整的对照关系见 <ToolLink id="ascii-table" locale="zh-Hans">ASCII 表</ToolLink>，而{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> 是最初用于网络传输的 ASCII 标准。
        </P>
      </Section>

      <Section title="重音字母、其他文字和 emoji">
        <P>
          文本在写成十六进制之前会先转换为 UTF-8 字节，所以输出与 <C>xxd</C>、Node.js 和 viem 一致。ASCII 字符仍占一个字节；其他字符占两到四个字节，解码时会把字节按 UTF-8 读回：
        </P>
        <Table
          caption="非 ASCII 字符的 UTF-8 十六进制"
          head={["文本", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="解码器拒绝的输入">
        <P>以下情况下，解码会显示错误提示，结果保持为空：</P>
        <List>
          <Item>
            十六进制的位数为奇数，例如 <C>48656c6c6</C>，通常是漏掉了开头的 0，或者复制时被截断了；
          </Item>
          <Item>
            包含十六进制数字、空白和开头的 <C>0x</C> 或{" "}
            <C>0X</C> 以外的内容，例如 <C>48:65</C> 中的冒号或 <C>4G</C> 中的 <C>G</C>；
          </Item>
          <Item>
            字节不是有效的 UTF-8 文本，例如 <C>e9</C>（Latin-1 中的 <C>é</C>）或{" "}
            <C>d83d</C>（UTF-16 emoji 的一半）。
          </Item>
        </List>
      </Section>

      <Section title="Web3 中的十六进制字符串">
        <P>
          Ethereum 工具链把字节写成带 <C>0x</C> 前缀的十六进制，所以简短的文本经常以十六进制形式出现在 calldata、事件数据、存储槽和 <C>bytes32</C> 值中。把{" "}
          <C>0x48656c6c6f</C> 粘贴到这里会显示 <C>Hello</C>。在 Solidity 中，<C>bytes(&quot;Hello&quot;)</C>{" "}
          就是同一个 <C>0x48656c6c6f</C>。
        </P>
        <P>
          <C>bytes32</C> 值在右侧用零字节填充，这些零字节会被解码为不可见的 NUL 字符；请先去掉末尾的 <C>00</C> 对。在代码中，请使用支持 UTF-8 的辅助函数：
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert 消息是 ABI 编码的，而不是普通的十六进制文本；请用{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hans">Revert 原因解码器</ToolLink>解码。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          转换在你的浏览器中进行。工具不会通过网络发送任何内容，也不会存储任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="zh-Hans">二进制转文本</ToolLink>用 0 和 1 展示同样的字节，支持 UTF-8。
          </Item>
          <Item>
            <ToolLink id="number-base" locale="zh-Hans">数字进制转换器</ToolLink>，用于在十六进制、十进制和二进制之间转换单个数字。
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hans">Base64 编码器</ToolLink>，用于对字节进行更紧凑的文本编码。
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="zh-Hans">Keccak-256 哈希</ToolLink>，用于对文本或十六进制输入进行哈希。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把十六进制转换为文本？",
      answer:
        "选择“解码（Hex → 文本）”，粘贴十六进制，然后点击“解码为文本”。空格、换行和开头的 0x 都可以接受，所以 0x48656c6c6f 和 48 65 6c 6c 6f 都会解码为 Hello。",
    },
    {
      question: "Hello 的十六进制是什么？",
      answer: "48656c6c6f。每个 ASCII 字符占一个字节，写成两个十六进制数字：48 65 6c 6c 6f。",
    },
    {
      question: "支持重音字母和 emoji 吗？",
      answer:
        "支持。文本按 UTF-8 字节编码，所以 é 变成 c3a9，€ 变成 e282ac，😀 变成 f09f9880，与 xxd、Node.js 和 viem 的结果相同。解码时会把字节按 UTF-8 读回。",
    },
    {
      question: "为什么解码时显示错误？",
      answer:
        "输入的十六进制位数为奇数，包含 0-9、a-f、空白和开头的 0x 以外的字符，或者其字节不是有效的 UTF-8 文本。按钮下方的提示会说明是哪一种情况。",
    },
  ],
};
