import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "数字进制转换器：十进制、二进制、八进制和十六进制",
  features: [
    "在十进制、二进制、八进制和十六进制之间转换",
    "实时转换：可以编辑四个字段中的任意一个",
    "任意大小的整数都能得到精确结果",
    "所有进制都支持负数",
    "标出无效数字，而不是猜测",
    "十六进制以大写输出",
    "一键复制每个值",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="在不同进制之间转换数字">
        <P>
          工具有四个相互联动的字段：<strong>十进制（Base 10）</strong>、
          <strong>二进制（Base 2）</strong>、<strong>八进制（Base 8）</strong> 和{" "}
          <strong>十六进制（Base 16）</strong>。在其中任意一个中输入，其他三个会随着输入实时更新；没有转换按钮。每个字段都有复制按钮，
          <strong>重置</strong> 会把四个字段都恢复为 <C>0</C>。清空某个字段也有同样的效果。
        </P>
        <Table
          caption="转换示例"
          head={["十进制", "二进制", "八进制", "十六进制"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          十六进制以大写输出。你正在输入的字段会保持你输入的原样，所以 <C>ff</C>{" "}
          仍是小写，而十进制显示 <C>255</C>。每个字段也接受各自常用的前缀，大小写均可：二进制为{" "}
          <C>0b</C>，八进制为 <C>0o</C>，十六进制为 <C>0x</C>。二进制 <C>0b1010</C> 得到{" "}
          <C>10</C>，八进制 <C>0o755</C> 得到 <C>493</C>，十六进制 <C>0x1F</C> 得到 <C>31</C>。
        </P>
      </Section>

      <Section title="位值进制的原理">
        <P>
          在位值制中，每一位数字都要乘以基数的若干次幂，幂次就是它的位置，从右边的 0
          开始计数。同一个值在不同进制中的写法各不相同：
        </P>
        <Pre label="1000 在各进制中的表示">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          一位十六进制数字正好是四个比特，一位八进制数字是三个比特，这就是为什么字节、地址和颜色通常用十六进制书写，而八进制仍保留在{" "}
          <C>755</C> 这样的 Unix 文件权限中。工具把数字逐位读入 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>
          ，再用 <C>BigInt.prototype.toString(radix)</C> 输出结果。
        </P>
      </Section>

      <Section title="大数保持精确">
        <P>
          由于这些值是大整数而不是浮点数，所以没有上限，也不会舍入，即使超过{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>
          （2<sup>53</sup> - 1）也是如此：
        </P>
        <List>
          <Item>
            十进制 <C>9007199254740993</C> 转换为十六进制 <C>20000000000001</C>。
          </Item>
          <Item>
            十六进制 <C>ffffffffffffffff</C>（最大的 64 位无符号值）得到十进制{" "}
            <C>18446744073709551615</C>。
          </Item>
          <Item>
            六十四个 <C>F</C>（最大的 <C>uint256</C>）得到十进制{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>。
          </Item>
        </List>
        <P>
          因此，这个工具可以放心用于 64 位 ID、<C>uint256</C>{" "}
          值、哈希以及以数字形式书写的私钥。对于带小数位的代币数量，
          <ToolLink id="eth-unit-converter" locale="zh-Hans">ETH 单位转换器</ToolLink>{" "}
          会处理单位换算。
        </P>
      </Section>

      <Section title="负数">
        <P>
          每个字段都接受一个前导负号，结果在四种进制中都保留符号。十进制 <C>-255</C>{" "}
          显示为二进制 <C>-11111111</C>、八进制 <C>-377</C> 和十六进制 <C>-FF</C>；二进制{" "}
          <C>-101</C> 显示为 <C>-5</C>。负号写在前缀之前，例如 <C>-0x1F</C>。工具显示的是有符号值，而不是补码的位模式。
        </P>
      </Section>

      <Section title="无效输入">
        <P>
          每个字符都必须是该字段所用进制的数字。如果不是，工具会在字段下方指出该字符，清空其他三个字段，并保留你的文本，方便你修改：
        </P>
        <Table
          caption="无效输入时的信息"
          head={["字段", "你输入的内容", "信息"]}
          rows={[
            ["十进制", <C key="i">12abc</C>, <C key="m">“a”不是有效的 10 进制数字</C>],
            ["十进制", <C key="i">3.9</C>, <C key="m">“.”不是有效的 10 进制数字</C>],
            ["十进制", <C key="i">1e3</C>, <C key="m">“e”不是有效的 10 进制数字</C>],
            ["二进制", <C key="i">1012</C>, <C key="m">“2”不是有效的 2 进制数字</C>],
            ["十六进制", <C key="i">1G</C>, <C key="m">“G”不是有效的 16 进制数字</C>],
          ]}
        />
        <P>
          不支持小数和科学计数法，所以 <C>3.9</C> 和 <C>1e3</C> 会被拒绝，而不是被读作{" "}
          <C>3</C> 或 <C>1</C>。当你只输入了负号或 <C>0x</C>{" "}
          这样的前缀时，工具会等待你输入数字，不会报错。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>所有转换都在你的浏览器中运行。工具不会通过网络发送任何内容，也不会存储任何内容。</P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="hex-text" locale="zh-Hans">Hex 编码器/解码器</ToolLink> 和{" "}
            <ToolLink id="binary-text" locale="zh-Hans">二进制编码器/解码器</ToolLink>{" "}
            把文本转换为十六进制或二进制字节。
          </Item>
          <Item>
            用 <ToolLink id="chmod-calculator" locale="zh-Hans">chmod 计算器</ToolLink>{" "}
            计算 <C>755</C> 这样的八进制文件权限。
          </Item>
          <Item>
            用 <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>{" "}
            把十六进制颜色转换为 RGB 和 HSL。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把十进制转换为十六进制？",
      answer:
        "在“十进制（Base 10）”字段中输入数字。“十六进制（Base 16）”字段会随着输入以大写实时更新：255 变为 FF，1000 变为 3E8。",
    },
    {
      question: "可以粘贴带 0x 前缀的十六进制值吗？",
      answer:
        "可以。在十六进制字段中，0x1F 会被读作 31。二进制字段以同样方式接受 0b，八进制字段接受 0o。前缀会保留在你输入的字段中，其他字段显示转换后的值。",
    },
    {
      question: "能处理非常大的数字吗？",
      answer:
        "能。转换使用 BigInt，所以没有大小限制，也不会舍入：十六进制 ffffffffffffffff 正好得到 18446744073709551615，256 位的值也能精确转换。",
    },
    {
      question: "转换器支持负数或小数吗？",
      answer:
        "所有字段都支持负数：前导负号会在所有进制中得到有符号的结果，所以十进制 -255 变为十六进制 -FF，二进制 -101 变为 -5。它不会生成补码。不支持小数，3.9 会被报告为无效数字。",
    },
  ],
};
