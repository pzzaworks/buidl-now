import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "C 语言中的字符串结束符"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "制表符"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Linux 和 macOS 上的换行符"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "在 Windows 和 HTTP 头中与 LF 配对使用（CR LF）"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "终端颜色和光标控制序列的开头"],
  ["127", "0x7F", "DEL", "", "删除"],
];

export const guide: ToolGuide = {
  heading: "ASCII 表：十进制、十六进制、八进制和二进制编码",
  features: [
    "全部 128 个 ASCII 字符，附十进制、十六进制、八进制和 8 位二进制值",
    "33 个控制字符的名称和缩写",
    "按十进制、十六进制、字符或描述搜索",
    "按十进制范围筛选",
    "只显示可打印字符或只显示控制字符",
  ],
  body: (
    <>
      <Section title="查找字符编码">
        <P>
          表格逐行列出全部 128 个 ASCII 字符，列依次为{" "}
          <strong>十进制</strong>、<strong>十六进制</strong>、<strong>八进制</strong>、<strong>二进制</strong>、
          <strong>字符</strong> 和 <strong>描述</strong>。可以用三种方式缩小范围，并且可以组合使用：
        </P>
        <List>
          <Item>
            <strong>搜索</strong> 会匹配十进制值、十六进制值、字符本身以及控制字符的名称，不区分大小写。带前缀的十六进制、八进制和二进制值（例如 <C>0x41</C>）会精确查找。
          </Item>
          <Item>
            <strong>按范围筛选（十进制）</strong> 保留从起始到结束（含两端）的行。48 到 57 就是十个数字。
          </Item>
          <Item>
            <strong>全部 (128)</strong>、<strong>可打印 (95)</strong> 和{" "}
            <strong>控制 (33)</strong> 用于在字符分组之间切换。<strong>重置</strong> 会清除所有筛选条件。
          </Item>
        </List>
        <P>搜索 <C>65</C> 会返回两行，因为 65 既是十进制值，也是十六进制值：</P>
        <Table
          caption="搜索 65 的结果"
          head={["十进制", "十六进制", "八进制", "二进制", "字符", "描述"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "字符“A”"],
            ["101", "0x65", "145", "01100101", "e", "字符“e”"],
          ]}
        />
      </Section>

      <Section title="搜索技巧">
        <List>
          <Item>
            <strong>带前缀的数字精确匹配。</strong><C>0x41</C> 或 <C>\x41</C>（十六进制）、
            <C>0o101</C>（八进制）和 <C>0b1000001</C>（二进制）都只返回 65 那一行，即{" "}
            <C>A</C>。
          </Item>
          <Item>
            <strong>不带前缀的数字会在十进制或十六进制列中任意位置匹配。</strong><C>41</C> 会同时找到 41（
            <C>)</C>）和 0x41（<C>A</C>）。
          </Item>
          <Item>
            <strong>单个字符会找到该字符。</strong><C>a</C>（或带引号的{" "}
            <C>&apos;a&apos;</C>）会返回 <C>A</C> 和 <C>a</C>，因为搜索不区分大小写。单个数字还会匹配十进制值等于它的编码：<C>5</C> 会返回 ENQ (5) 和数字 <C>5</C> (53)。
          </Item>
          <Item>
            <strong>按名称搜索控制字符。</strong><C>LF</C> 会找到换行符 (10)，
            <C>del</C> 会找到 127，<C>esc</C> 会同时找到 ESC (27) 和 DLE (16)，因为后者的名称是 Data Link Escape。可打印字符行的描述标签（字符“X”）不参与搜索，所以搜索 <C>character</C> 这样的单词什么也找不到。
          </Item>
          <Item>
            <strong>查询前后的空格会被忽略。</strong>粘贴 <C> 65 </C> 与 <C>65</C> 效果相同。
          </Item>
          <Item>
            <strong>起始值必须小于结束值。</strong>例如 90 到 65 这样的范围不会显示任何行。
          </Item>
        </List>
      </Section>

      <Section title="ASCII 的编排方式">
        <P>
          ASCII 是 7 位编码：共 128 个值，从 0 到 127，标准化为 ANSI X3.4，并在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> 中描述了其网络用途。本工具的二进制列显示 8 位数字，因为该值存放在一个字节中，最高位为 0。
        </P>
        <Table
          caption="ASCII 范围"
          head={["范围（十进制）", "Hex", "内容"]}
          rows={[
            ["0-31 和 127", "0x00-0x1F, 0x7F", "控制字符（33 个）"],
            ["32", "0x20", "空格，在字符列中显示为 ␣"],
            ["48-57", "0x30-0x39", "数字 0-9"],
            ["65-90", "0x41-0x5A", "大写字母 A-Z"],
            ["97-122", "0x61-0x7A", "小写字母 a-z"],
            ["33-126 中的其余部分", "", "标点和符号"],
          ]}
        />
        <P>这种编排有几个实用的特性：</P>
        <List>
          <Item>
            大写字母与对应的小写字母相差 32（<C>0x20</C>，只有一个比特）：
            <C>A</C> 是 65，<C>a</C> 是 97，所以翻转这个比特就能切换大小写。
          </Item>
          <Item>
            数字的值等于其编码减去 48：<C>7</C> 是 55。
          </Item>
          <Item>
            可打印分组（32 到 126）包含空格。控制分组是 0 到 31 再加上 127 (DEL)，所以共有 33 个。
          </Item>
        </List>
      </Section>

      <Section title="你会遇到的控制字符">
        <Table
          caption="常见控制字符"
          head={["Dec", "Hex", "名称", "转义", "常见场景"]}
          rows={controlRows}
        />
        <P>
          换行符是最常见的麻烦来源：在 Windows 上写的文件每行以 CR LF (13 10) 结尾，而 Unix 工具只认 LF。行尾多出来的 <C>\r</C> 会让 shell 脚本出错，也会让字符串比较失败。{" "}
          <ToolLink id="hex-text" locale="zh-Hans">Hex 编码器/解码器</ToolLink> 可以显示文本的原始字节，方便你找出 <C>0d 0a</C> 这样的字节对。
        </P>
      </Section>

      <Section title="代码中的 ASCII">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="127 以上">
        <P>
          表格止于 127，因为 ASCII 本身就到此为止。128 到 255 的值不属于 ASCII：所谓的扩展 ASCII 表其实是各自独立的代码页，例如 ISO-8859-1 或 Windows 1252，彼此并不一致。如今的文本几乎都是{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>，它让 0 到 127 与 ASCII 完全一致，并把其他所有字符编码为两到四个字节，每个字节都大于等于 128。因此任何 ASCII 文件同时也是有效的 UTF-8。
        </P>
        <P>
          处理非 ASCII 字符，请使用{" "}
          <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink>；转换整个字符串，请使用{" "}
          <ToolLink id="binary-text" locale="zh-Hans">二进制编码器/解码器</ToolLink>；转换任意进制的单个数值，请使用{" "}
          <ToolLink id="number-base" locale="zh-Hans">数字进制转换器</ToolLink>。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          表格在你的浏览器中生成，搜索也始终在页面内完成。你输入的任何内容都不会发送到服务器。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "A 的 ASCII 码是多少？",
      answer:
        "大写 A 的十进制是 65，十六进制是 0x41，八进制是 101，二进制是 01000001。小写 a 是 97 (0x61)，正好大 32，所有字母都是如此。",
    },
    {
      question: "ASCII 一共有多少个字符？",
      answer:
        "128 个，编号 0 到 127。其中 95 个是可打印字符（32 到 126，包括空格），33 个是控制字符（0 到 31，再加上 127 的 DEL）。",
    },
    {
      question: "LF 和 CR 有什么区别？",
      answer:
        "LF（line feed，换行，10，\\n）在 Linux 和 macOS 上表示一行结束。CR（carriage return，回车，13，\\r）在 Windows 以及 HTTP 等协议中与 LF 一起以 CR LF 的形式使用。两者混用是脚本出错和文本比较失败的常见原因。",
    },
    {
      question: "如何按十六进制编码查找字符？",
      answer:
        "输入带前缀的编码，例如 0x41 或 \\x41，表格就只显示那一行（65，A）。不带前缀时，41 会在十进制和十六进制两列中任意位置匹配，因此会同时返回 41 和 0x41。八进制（0o101）和二进制（0b1000001）前缀的用法相同。",
    },
    {
      question: "包含扩展 ASCII（128 到 255）吗？",
      answer:
        "不包含。ASCII 只定义了 0 到 127。更大的值属于其他编码，例如 ISO-8859-1、Windows 1252 或 UTF-8，而且在每种编码中代表不同的字符，所以表格不列出它们。",
    },
  ],
};
