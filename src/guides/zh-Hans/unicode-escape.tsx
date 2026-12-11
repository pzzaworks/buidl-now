import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode 转义与反转义：\\u、\\U、CSS 和 HTML",
  features: [
    "把文本转义为 JavaScript \\uXXXX、Python \\u / \\U、CSS \\XXXX 或 HTML &#x...; 序列",
    "把同样四种格式解码回文本",
    "支持 emoji 及其他 U+FFFF 以上的字符，在 JavaScript 中以代理对表示",
    "可选择转义所有字符，包括 ASCII",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="转义或反转义 Unicode 文本">
        <P>
          选择 <strong>编码</strong> 或 <strong>解码</strong>，选择一种{" "}
          <strong>转义格式</strong>（<strong>JavaScript</strong>、<strong>Python</strong>、
          <strong>CSS</strong> 或 <strong>HTML</strong>），粘贴文本，然后点击输入框下方的{" "}
          <strong>编码</strong> 或 <strong>解码</strong>{" "}
          按钮。格式按钮下方的一行会显示所选格式的语法。结果显示在 <strong>转义输出</strong> 或{" "}
          <strong>解码后的文本</strong> 中，并带有复制按钮。
        </P>
        <P>
          编码时，可打印的 ASCII 字符（从空格到 <C>~</C>，即 U+0020 到 U+007E）保持原样，其他所有字符都会被转义，包括换行和制表符。勾选{" "}
          <strong>编码所有字符（包括 ASCII）</strong> 可以转义每一个字符。
        </P>
        <Table
          caption="文本 café 😀 加一个换行，在各格式下的转义结果"
          head={["格式", "转义输出"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          勾选“编码所有字符”后，<C>Hi!</C> 在 JavaScript 中变成{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C>，在 CSS 中变成 <C>{"\\48 \\69 \\21 "}</C>，在 HTML 中变成{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C>。
        </P>
      </Section>

      <Section title="四种格式">
        <List>
          <Item>
            <strong>JavaScript</strong>：<C>{"\\u"}</C> 加上恰好四位十六进制数字，这是{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript 字符串字面量
            </Ext>{" "}
            和 JSON 字符串（
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>
            ）的语法。U+FFFF 以上的字符无法用四位数字表示，所以会写成它的 UTF-16 代理对：😀 (U+1F600) 变成{" "}
            <C>{"\\ud83d\\ude00"}</C>。
          </Item>
          <Item>
            <strong>Python</strong>：基本多文种平面内的字符用 <C>{"\\u"}</C> 加四位数字，平面以上的字符用{" "}
            <C>{"\\U"}</C> 加八位数字，详见{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              Python 的转义序列
            </Ext>
            。😀 变成 <C>{"\\U0001f600"}</C>。
          </Item>
          <Item>
            <strong>CSS</strong>：一个反斜杠加一到六位十六进制数字，后面跟一个结束转义的空格，遵循{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>
            。这个空格属于转义的一部分，不会被显示出来。因此在 <C>café 😀</C> 中，工具输出的{" "}
            <C>{"\\e9"}</C> 转义后面跟着两个空格：一个用来结束转义，另一个是文本中原有的空格。
          </Item>
          <Item>
            <strong>HTML</strong>：十六进制数字字符引用，即 <C>{"&#x"}</C>{" "}
            加上码位再加 <C>;</C>，定义见{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML 标准
            </Ext>
            。
          </Item>
        </List>
        <P>四种格式在编码时都用小写书写十六进制数字，解码时大小写均可接受。</P>
      </Section>

      <Section title="解码接受哪些内容">
        <Table
          caption="解码示例"
          head={["格式", "转义输入", "解码后的文本"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          JavaScript 输入中的代理对会被重新合并成一个字符。HTML 模式同时支持十六进制（
          <C>{"&#x48;"}</C>）和十进制（<C>{"&#105;"}</C>）引用。所选格式无法识别的内容都会保持不变：
        </P>
        <List>
          <Item>
            JavaScript 的 <C>{"\\u{1F600}"}</C> 和 <C>{"\\x41"}</C> 形式，以及 <C>{"\\n"}</C>{" "}
            这类转义。
          </Item>
          <Item>
            Python 的命名转义，例如 <C>{"\\N{BULLET}"}</C>。
          </Item>
          <Item>
            HTML 命名实体，例如 <C>{"&amp;"}</C> 或 <C>{"&eacute;"}</C>；常见实体请使用{" "}
            <ToolLink id="html-encoder" locale="zh-Hans">HTML 编码器/解码器</ToolLink> 解码。
          </Item>
        </List>
        <P>
          指向 U+10FFFF 以上码位的序列，例如 CSS 转义 <C>{"\\110000"}</C>，无法被解码，输出会显示{" "}
          <C>错误：无效输入</C>。
        </P>
      </Section>

      <Section title="典型用途">
        <List>
          <Item>
            <strong>找出不可见字符。</strong>对一个怎么也匹配不上的字符串进行编码，零宽空格会显示为{" "}
            <C>{"\\u200b"}</C>，不换行空格会显示为 <C>{"\\u00a0"}</C>。
          </Item>
          <Item>
            <strong>纯 ASCII 的源文件。</strong>某些构建工具、Java properties 文件和较老的系统要求把非 ASCII 文本写成{" "}
            <C>{"\\uXXXX"}</C> 转义。
          </Item>
          <Item>
            <strong>CSS 图标和内容。</strong>图标字体和 <C>content</C>{" "}
            属性经常按码位引用字符，例如用 <C>{'content: "\\2192"'}</C> 表示 →。
          </Item>
          <Item>
            <strong>阅读日志和 JSON。</strong>序列化工具经常会转义非 ASCII 文本；解码后即可读到原文。
          </Item>
        </List>
        <P>
          编码只转义可打印 ASCII 范围之外的字符。它不会转义引号或反斜杠，所以输出本身并不是一个完整的字符串字面量；如需完整的字面量，请再配合使用{" "}
          <ToolLink id="escape-unescape" locale="zh-Hans">转义 / 反转义</ToolLink> 工具。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          转义和反转义都在你的浏览器中运行。工具不通过网络发送任何内容，也不保存任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>：处理百分号编码的 UTF-8 字节。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hans">Punycode 编码器/解码器</ToolLink>：处理国际化域名。
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="zh-Hans">Hex 编码器/解码器</ToolLink> 和{" "}
            <ToolLink id="binary-text" locale="zh-Hans">二进制编码器/解码器</ToolLink>：查看字节级别的表示。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把文本转换成 \\u 转义序列？",
      answer:
        "选择“编码”和 JavaScript 格式，粘贴文本并点击“编码”。可打印 ASCII 范围之外的字符会变成 \\uXXXX，例如 é 变成 \\u00e9。",
    },
    {
      question: "JavaScript 中的 emoji 是怎么转义的？",
      answer:
        "转义为由两个 \\u 转义组成的 UTF-16 代理对，因为 \\u 只能接恰好四位十六进制数字。😀 (U+1F600) 变成 \\ud83d\\ude00。在 Python 中则是 \\U0001f600。",
    },
    {
      question: "如何解码 \\u0048\\u0069？",
      answer:
        "选择“解码”以及 JavaScript 或 Python 格式，粘贴转义后的文本并点击“解码”。\\u0048\\u0069 解码后是 Hi。",
    },
    {
      question: "为什么 CSS 输出中每个转义后面都有一个空格？",
      answer:
        "在 CSS 中，十六进制转义最多可以有六位数字，其后的一个空格用来结束转义。这个空格是转义的一部分，不会显示在页面上。",
    },
  ],
};
