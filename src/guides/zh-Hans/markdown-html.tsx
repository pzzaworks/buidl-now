import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown 转 HTML 转换器，也能把 HTML 转回 Markdown",
  features: [
    "边输入边把 Markdown 转换为 HTML，支持 GitHub Flavored Markdown 表格和删除线",
    "边输入边把 HTML 转换为 Markdown，使用 ATX 标题和围栏代码块",
    "由 Markdown 生成的 HTML 会经过清理：脚本、事件处理属性和 javascript: 链接都会被移除",
    "交换按钮可以互换两个字段的内容",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="Markdown 与 HTML 双向转换">
        <P>
          页面上有两个字段，上方是 <strong>Markdown</strong>，下方是 <strong>HTML</strong>。在任意一个中输入或粘贴内容，另一个会在每次按键时被重写，所以没有转换按钮。两者之间的圆形{" "}
          <strong>交换</strong>{" "}
          按钮会原样互换两段文本，而不会重新转换；当你想把结果移到另一个字段并从那里继续编辑时，它很方便。
        </P>
        <P>
          清空一个字段时，另一个字段也会被清空，所以它不会显示一个已经不再对应的结果。如果解析器抛出异常，另一个字段会被清空，错误消息会显示在两个字段之间的红色框中。
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="它读取哪种 Markdown 方言">
        <P>
          Markdown 转 HTML 使用 <Ext href="https://marked.js.org/">marked</Ext>{" "}
          解析器的默认设置，遵循 <Ext href="https://spec.commonmark.org/">CommonMark</Ext> 以及{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>{" "}
          扩展。实际效果是：
        </P>
        <List>
          <Item>
            管道表格会变成带有 <C>{"<thead>"}</C> 和 <C>{"<tbody>"}</C> 的 <C>{"<table>"}</C>。
          </Item>
          <Item>
            <C>~~old~~ new</C> 会变成 <C>{"<p><del>old</del> new</p>"}</C>。
          </Item>
          <Item>
            带语言的代码围栏，例如 <C>```js</C>，会给 <C>{"<code>"}</C> 元素加上{" "}
            <C>class=&quot;language-js&quot;</C>，方便语法高亮工具直接使用。
          </Item>
          <Item>
            段落内的单个换行在 HTML 中保留为换行符，而不会变成 <C>{"<br>"}</C>：分两行写的{" "}
            <C>line one</C> 和 <C>line two</C> 仍在同一个 <C>{"<p>"}</C>{" "}
            中。要换行，请在行末加两个空格或一个反斜杠，或者留一个空行。
          </Item>
        </List>
      </Section>

      <Section title="HTML 转 Markdown">
        <P>
          反方向使用 <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>，配置为输出{" "}
          <C>#</C> 风格的标题、围栏代码块，并用 <C>*</C> 表示强调。列表使用 <C>*</C>{" "}
          加三个空格，所有 Markdown 渲染器都能识别。
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          在 Markdown 中有特殊含义的字符出现在普通文本中时会被转义：
          <C>{"<p>Use * and _ literally</p>"}</C> 会变成 <C>Use \* and \_ literally</C>。
        </P>
      </Section>

      <Section title="哪些内容在往返转换中会丢失">
        <P>
          Markdown 的功能比 HTML 少，所以把 HTML 转换为 Markdown 时，任何没有 Markdown 对应形式的内容都会丢失。以下情况直接来自转换器：
        </P>
        <Table
          caption="转换为 Markdown 时会发生变化的 HTML"
          head={["HTML 输入", "Markdown 输出", "原因"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "每个单元格各成一个段落",
              "这里使用的 HTML 转 Markdown 规则不包含表格",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "粗体和斜体会保留，删除线会被丢弃",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "没有 Markdown 形式的标签只保留其文本",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "脚本和样式块属于代码，所以会被完全去掉",
            ],
          ]}
        />
      </Section>

      <Section title="Markdown 中的原始 HTML 会被清理">
        <P>
          Markdown 允许原始 HTML，解析器会按 CommonMark 的要求原样传递它。由于 HTML 字段的内容是要粘贴到页面中的，生成的 HTML 在显示之前会经过{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>{" "}
          处理，字段下方的说明也提到了这一点。脚本、<C>iframe</C> 元素、<C>onerror</C>{" "}
          之类的事件处理属性以及 <C>javascript:</C> 链接目标都会被移除；<C>{"<kbd>"}</C>、
          <C>{"<details>"}</C> 和 <C>{"<img>"}</C> 这类无害的标签会保留。
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          如果 Markdown 字段中只有 <C>{"<script>alert(1)</script>"}</C>，HTML 字段会是空的。清理还会规范化标记：属性值总是加上引号，被解析器转义的 <C>&quot;</C>{" "}
          等字符在 HTML 允许的地方会写成普通字符。你自己在 HTML 字段中输入或粘贴的内容不会被清理，因为这些文本只会被转换为 Markdown。
        </P>
      </Section>

      <Section title="常见用途">
        <List>
          <Item>把 README 或 changelog 条目转换成 HTML，用于网站、邮件简报或 CMS 字段。</Item>
          <Item>
            把 CMS 或富文本编辑器中的页面迁移为 Markdown，放进文档仓库。
          </Item>
          <Item>
            检查一段 Markdown 会被如何解析，例如某个列表或代码围栏是否被识别。
          </Item>
        </List>
        <P>
          要查看渲染效果而不是 HTML 源码，请使用{" "}
          <ToolLink id="markdown-preview" locale="zh-Hans">Markdown 预览</ToolLink>。要给生成的 HTML 加上缩进，请把它粘贴到{" "}
          <ToolLink id="html-formatter" locale="zh-Hans">HTML 格式化工具</ToolLink>{" "}
          中；要在页面上把 HTML 显示为字面文本，请用{" "}
          <ToolLink id="html-encoder" locale="zh-Hans">HTML 编码器/解码器</ToolLink>{" "}
          对它进行转义。要从零开始写 README？
          <ToolLink id="readme-generator" locale="zh-Hans">README 生成器</ToolLink>{" "}
          会为你生成 Markdown。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          两个转换器都是在你的浏览器中运行的 JavaScript 库。本工具不会携带你的文本发起任何网络请求，也不会存储它，所以草稿、内部文档和未发布的文章都会留在你的设备上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Markdown 转换为 HTML？",
      answer:
        "把 Markdown 粘贴到 Markdown 字段中。HTML 会边输入边出现在 HTML 字段中，使用 CommonMark 规则，并支持 GitHub Flavored Markdown 的表格和删除线。",
    },
    {
      question: "可以把 HTML 转回 Markdown 吗？",
      answer:
        "可以。把 HTML 粘贴到 HTML 字段中，Markdown 字段会边输入边被重写，使用 # 标题、围栏代码块，并用 * 表示强调和列表项。",
    },
    {
      question: "为什么转换为 Markdown 时我的 HTML 表格不见了？",
      answer:
        "这里使用的 HTML 转 Markdown 规则不支持表格，所以每个单元格的文本都会成为单独的段落。删除线和 span 之类的样式标签也会被丢弃，只保留其文本。",
    },
    {
      question: "转换器会移除 Markdown 中的 script 标签吗？",
      answer:
        "会。由 Markdown 生成的 HTML 会经过 DOMPurify 清理，所以 script 标签、iframe、onerror 之类的事件处理属性以及 javascript: 链接都会被移除。kbd、details 和 img 这类无害的 HTML 会保留。",
    },
    {
      question: "我的文本会被上传到某处吗？",
      answer:
        "不会。两种转换都在你的浏览器中运行，本工具不会发送或存储你的输入。",
    },
  ],
};
