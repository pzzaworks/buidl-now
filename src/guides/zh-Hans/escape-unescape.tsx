import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "为 JSON 和 JavaScript 转义与反转义字符串",
  features: [
    "JSON 字符串模式：输出可被 JSON.parse 接受，单引号保持不变",
    "JavaScript 字符串模式：输出可直接放进 '...' 或 \"...\" 字面量",
    "反转义是转义的严格逆操作，任何字符串都能往返还原",
    "两种模式都能反转义 \\uXXXX，JavaScript 模式还支持 \\xHH、\\u{...} 和 \\0",
    "对无效转义序列给出清晰的错误提示及其位置",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="转义或反转义字符串">
        <P>
          在顶部选择 <strong>JSON 字符串</strong> 或 <strong>JavaScript 字符串</strong>，把文本粘贴到{" "}
          <strong>输入文本</strong>，然后点击 <strong>转义</strong> 把特殊字符变成反斜杠序列，或点击{" "}
          <strong>反转义</strong> 把这些序列还原成真实字符。结果显示在 <strong>输出</strong>{" "}
          中，并带有复制按钮。切换模式会清空结果；<strong>重置</strong> 会清空两个字段。
        </P>
        <P>
          当你要把文本放进带引号的字符串时就需要转义：JSON 测试数据中的一行日志、JavaScript 常量中的多行消息，或配置值中的 Windows 路径。反转义则相反，适用于你从 JSON 文件、源代码或日志中复制出一个字符串，想看到它真实换行效果的场景。
        </P>
        <Pre label="输入文本">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="输出（JSON 字符串，转义）">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="输出（JavaScript 字符串，转义）">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          换行变成了 <C>\n</C>，制表符变成了 <C>\t</C>，双引号前加了反斜杠，路径中的单个反斜杠被加倍。只有 JavaScript 模式会转义单引号：JSON 没有{" "}
          <C>\&apos;</C> 这种转义，JSON 解析器会拒绝它。
        </P>
      </Section>

      <Section title="两种模式">
        <Table
          caption="每种模式转义的内容"
          head={["字符", "JSON 字符串", "JavaScript 字符串"]}
          rows={[
            ["反斜杠", <C key="j">\\</C>, <C key="s">\\</C>],
            ["双引号", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["单引号", "不变", <C key="s">\&apos;</C>],
            ["换行、回车、制表符", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["退格、换页", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["垂直制表符", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["其他控制字符，例如 U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["行分隔符和段落分隔符（U+2028、U+2029）", "不变", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON 模式遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>，结果与去掉外层引号的{" "}
          <C>JSON.stringify</C> 相同。JavaScript 模式遵循{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>{" "}
          中的字符串字面量规则，输出在单引号和双引号中都能使用。两种模式下其他所有字符都原样通过：
          <C>café 🚀 `tick`</C> 转义后得到完全相同的文本。对于模板字面量，反引号和{" "}
          <C>{"${"}</C> 不会被转义。
        </P>
      </Section>

      <Section title="反转义">
        <P>
          反转义从左到右只读取一遍文本，因此被转义的反斜杠始终作为一个整体处理。这使它成为转义的严格逆操作：
          <C>C:\new</C> 转义后是 <C>C:\\new</C>，而对 <C>C:\\new</C> 反转义会还原为{" "}
          <C>C:\new</C>，而不是一个换行。输入中真实的换行和其他未转义的字符都会保留。
        </P>
        <Pre label="输入文本（反转义）">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="输出">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          两种模式都会解码 <C>\uXXXX</C>，所以 <C>caf\u00e9</C> 变成 <C>café</C>，代理对{" "}
          <C>\ud83d\ude80</C> 变成 <C>🚀</C>。JavaScript 模式还接受{" "}
          <C>\xHH</C>、<C>{"\\u{...}"}</C>、<C>\v</C>、<C>\0</C> 和 <C>\&apos;</C>：
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> 变成 <C>A é 🚀</C>。
        </P>
        <P>
          所选语法未定义的序列会连同位置一起报错，而不是去猜测它的含义。在 JSON 模式下，
          <C>\x41</C> 会显示 <C>第 1 个位置的转义序列 \x 无效。</C>，<C>{"it\\'s"}</C> 会显示{" "}
          <C>第 3 个位置的转义序列 \&apos; 无效。</C>不完整的 <C>\u00e</C>、末尾孤立的反斜杠，以及 JavaScript 模式下{" "}
          <C>\1</C> 这类旧式八进制转义，也会同样报错。
        </P>
      </Section>

      <Section title="限制">
        <List>
          <Item>
            <strong>非 ASCII 文本不会被转义。</strong>两种模式都会原样保留带重音的字母和 emoji，这在 UTF-8 编码的 JSON 和 JavaScript 中是合法的。如果要把它们变成{" "}
            <C>\uXXXX</C> 序列，请使用{" "}
            <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink>。
          </Item>
          <Item>
            <strong>不适用于 HTML 或 URL。</strong>反斜杠转义对浏览器没有任何意义。标记语言请使用{" "}
            <ToolLink id="html-encoder" locale="zh-Hans">HTML 编码器/解码器</ToolLink>，查询字符串请使用{" "}
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          要检查含转义字符串的 JSON 文档是否有效，把它粘贴到{" "}
          <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
          中即可。要查看字符串的原始字节（包括不可见字符），可以用{" "}
          <ToolLink id="hex-text" locale="zh-Hans">Hex 编码器/解码器</ToolLink>{" "}
          转换；要为传输而编码整个字符串，请使用{" "}
          <ToolLink id="base64-text" locale="zh-Hans">Base64 文本</ToolLink>。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          转义和反转义都在你的浏览器中运行。工具不会发送或保存你的文本，所以包含内部细节的日志行和配置值都只留在你的设备上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何为 JSON 转义字符串？",
      answer:
        "选择“JSON 字符串”，把文本粘贴到“输入文本”，然后点击“转义”。反斜杠会被加倍，双引号前会加反斜杠，换行等控制字符会变成 \\n 或 \\uXXXX。单引号保持不变，因此结果可以直接放进 JSON 字符串中。",
    },
    {
      question: "如何为 JavaScript 转义字符串？",
      answer:
        "选择“JavaScript 字符串”并点击“转义”。反斜杠、两种引号和控制字符都会被转义，因此结果可以放进单引号或双引号包裹的字符串字面量中。",
    },
    {
      question: "如何把 \\n 变成真正的换行？",
      answer:
        "粘贴转义后的文本并点击“反转义”。每个转义序列都会被替换为它所代表的字符，而被转义的反斜杠后跟 n 则仍是一个反斜杠加字母 n。",
    },
    {
      question: "为什么反转义会报告无效的转义序列？",
      answer:
        "文本中包含所选模式未定义的反斜杠序列，例如 JSON 模式下的 \\x41 或 \\'。如果文本来自 JavaScript 源代码，请切换到“JavaScript 字符串”，否则请修正报告位置上的序列。",
    },
  ],
};
