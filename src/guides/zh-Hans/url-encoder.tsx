import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL 编码器/解码器（百分号编码）",
  features: [
    "对文本进行百分号编码，以便用于 URL 组成部分",
    "把百分号编码的文本解码回可读字符",
    "对带重音的字母、中日韩字符和 emoji 使用 UTF-8 编码",
    "两个可编辑的文本框，可双向编码和解码",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="编码或解码 URL 组成部分">
        <P>
          在 <strong>解码后的文本</strong> 中输入内容，点击 <strong>编码</strong>，结果会填入{" "}
          <strong>URL 编码后的文本</strong>。把已编码的值粘贴到下方的文本框中，点击{" "}
          <strong>解码</strong>，上方的文本框中就会显示可读的文本。两个文本框都可以编辑；
          <strong>重置</strong> 会清空它们。
        </P>
        <Table
          caption="URL 编码示例"
          head={["解码后", "编码后"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          工具使用 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          和{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          。它的设计用途是一次处理 URL 的一个部分：一个查询参数值、一个路径片段或一个片段标识符。
        </P>
      </Section>

      <Section title="百分号编码的原理">
        <P>
          URL 只能包含有限的一组 ASCII 字符，其中一些字符（例如 <C>?</C>、<C>&amp;</C>、
          <C>=</C>、<C>/</C> 和 <C>#</C>）用于构成 URL 的结构。百分号编码由{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>{" "}
          定义，它把其他任何字节写成 <C>%</C> 加两位十六进制数字的形式。文本会先转换为 UTF-8
          字节，所以 <C>é</C>（2 个字节）变为 <C>%C3%A9</C>，emoji <C>😀</C>（4 个字节）变为{" "}
          <C>%F0%9F%98%80</C>。
        </P>
        <P>
          保持不变的字符有：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C> 和{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>。其他所有字符都会被编码，包括所有结构性字符，而这正是目的所在：像{" "}
          <C>a+b=c&amp;d</C> 这样的值会作为一个参数完整保留，而不会被拆成几个。
        </P>
        <P>
          RFC 3986 只把 <C>- _ . ~</C> 列为始终安全的字符。另外五个字符{" "}
          <C>{"! * ' ( )"}</C>{" "}
          在大多数位置都是允许的，但在某些 scheme 中有保留含义。如果某个 API 使用严格的 RFC 3986
          编码对请求签名（OAuth 1.0 和 AWS Signature Version 4 就是如此），请把这五个字符也进行编码。
        </P>
      </Section>

      <Section title="空格：%20 还是 +？">
        <P>
          本工具把空格写成 <C>%20</C>，并把 <C>+</C> 解码为字面意义上的加号：<C>a+b%20c</C>{" "}
          解码为 <C>a+b c</C>。这对路径和大多数 API 来说都是正确的。
        </P>
        <P>
          HTML 表单和 <C>URLSearchParams</C> 使用另一种格式，即{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          ，在这种格式中空格写成 <C>+</C>。要解码从表单提交中复制的查询字符串，请先把每个{" "}
          <C>+</C> 替换为空格，或者在代码中解码：
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>对整个 URL 进行编码。</strong>由于工具也会编码 <C>:</C>、<C>/</C> 和{" "}
            <C>?</C>，<C>https://example.com/a b?q=1</C> 会变成{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>，不再是一个可用的链接。只对你要插入的值进行编码，然后再拼出完整的
            URL。
          </Item>
          <Item>
            <strong>解码时输入格式错误。</strong>像 <C>100%</C> 中那样单独的 <C>%</C>、
            <C>%E0%A4%A</C> 这样被截断的序列，或者旧式 Latin-1 写法 <C>caf%E9</C>{" "}
            这样不是有效 UTF-8 的字节，都无法解码。此时“解码后的文本”框会被清空，而不是显示错误。
          </Item>
          <Item>
            <strong>重复编码。</strong>对已经编码的值再次编码，会把 <C>%20</C> 变成{" "}
            <C>%2520</C>。如果你在 URL 中看到 <C>%25</C>，先解码一次，再检查它是否被编码了两次。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          编码和解码都在你的浏览器中通过内置的 JavaScript
          函数完成。工具不会通过网络发送任何内容，也不会存储任何内容，这在 URL
          包含令牌、签名参数或电子邮件地址时尤为重要。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="zh-Hans">HTML 编码器/解码器</ToolLink>
            ，用于放在 HTML 中而不是 URL 中的文本。
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hans">Base64 文本</ToolLink>，用于二进制安全的文本。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hans">Punycode 编码器/解码器</ToolLink>
            ，用于国际化域名，这类域名使用自己的编码方式，而不是百分号编码。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="zh-Hans">Slug 生成器</ToolLink>
            ，用于生成完全不需要编码的可读 URL 路径。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何对字符串进行 URL 编码？",
      answer:
        "在“解码后的文本”中输入内容，然后点击“编码”。除字母、数字和 - _ . ! ~ * ' ( ) 之外的每个字符都会被替换为 % 加上其 UTF-8 字节的十六进制值，所以空格会变成 %20。",
    },
    {
      question: "为什么解码时 + 仍然是 +？",
      answer:
        "在百分号编码中，+ 就是字面意义上的加号。只有 HTML 表单编码才用 + 表示空格。解码表单数据前请先把 + 替换为空格，或者在代码中使用 URLSearchParams。",
    },
    {
      question: "应该用这个工具对整个 URL 进行编码吗？",
      answer:
        "不应该。它也会编码 : / ? & = 和 #，从而破坏 URL 的结构。请单独编码每个参数值或路径片段，然后再拼出 URL。",
    },
    {
      question: "为什么解码结果是空的？",
      answer:
        "输入不是有效的百分号编码：% 后面没有跟两位十六进制数字、序列被截断，或者字节不是有效的 UTF-8。修正输入后再次点击“解码”。",
    },
  ],
};
