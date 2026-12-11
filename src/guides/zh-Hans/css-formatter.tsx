import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 格式化与压缩工具",
  features: [
    "用 Prettier 格式化 CSS：每条声明各占一行，嵌套块自动缩进",
    "通过删除注释和 CSS 会忽略的空白来压缩 CSS",
    "字符串、url() 值以及有意义的选择器空格保持不变",
    "格式化时报告语法错误，并给出行号和列号",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化或压缩 CSS">
        <P>
          在顶部选择 <strong>格式化</strong> 或 <strong>压缩</strong>，把样式表粘贴到 <strong>CSS 输入</strong>{" "}
          中，然后点击下方与当前模式同名的按钮。结果会显示在 <strong>格式化后的 CSS</strong> 或{" "}
          <strong>压缩后的 CSS</strong> 中，并带有复制按钮。切换模式会清除结果，<strong>重置</strong> 会清空两个文本框。
        </P>
        <Pre label="CSS 输入">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="格式化后的 CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="格式化的工作方式">
        <P>
          格式化会用 <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          解析样式表并重新输出：选择器列表中的每个选择器各占一行，每条声明各占一行，冒号后加一个空格，末尾加分号，每深一层嵌套就多缩进两个空格。这也包括 <C>@media</C> 和{" "}
          <C>@supports</C> 内部的规则，以及原生 CSS 嵌套：
        </P>
        <Pre label="格式化后的 CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="格式化后的 CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          注释会被保留。字符串和 <C>url()</C> 值保持原样，所以 <C>{`content: "a;b"`}</C>{" "}
          或 data URL 中的分号都会留在原处：
        </P>
        <Pre label="格式化后的 CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          由于样式表会被解析，无效的 CSS 会报错而不会被格式化：{" "}
          <C>{".a { color: red"}</C> 会显示 <C>CssSyntaxError: Unclosed block (1:1)</C>。
        </P>
      </Section>

      <Section title="压缩会删除什么">
        <P>
          压缩会逐个词法单元读取样式表。它会删除注释（包括用 <C>{"/*!"}</C>{" "}
          标记的许可证注释）、换行和缩进，并去掉 <C>{"{"}</C>、<C>{"}"}</C>、<C>;</C>、<C>,</C>、<C>{">"}</C> 和{" "}
          <C>~</C> 两侧的空白、<C>:</C> 和 <C>(</C> 之后的空白，以及 <C>)</C> 和 <C>!</C>{" "}
          之前的空白。其他连续的空白会变成一个空格，所以 <C>4px 8px</C> 这样的值，以及 <C>calc()</C> 在 <C>+</C> 和{" "}
          <C>-</C> 两侧需要的空格，都会保留分隔符。
        </P>
        <Pre label="CSS 输入">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="压缩后的 CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          字符串、<C>url()</C> 值和转义字符会原样复制。冒号前的空格会被保留，因为在选择器中它是后代组合器：{" "}
          <C>.list :first-child</C>（<C>.list</C> 内的任意第一个子元素）与{" "}
          <C>.list:first-child</C> 并不相同。
        </P>
        <Pre label="压缩后的 CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          压缩不检查语法，也不改写值：颜色、单位、零值以及规则中的最后一个分号都保持原样，重复的规则也不会合并。像{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> 或{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext>{" "}
          这样的构建工具做得更多，通常也能节省更多体积。在此基础上，服务器还会用 gzip 或 Brotli 压缩 CSS，这对重复的空白压缩效果很好，所以压缩最有意义的场景是内联样式和对体积有限制的环境。
        </P>
      </Section>

      <Section title="CSS 中的空白规则">
        <P>
          在字符串之外，CSS 把任意连续的空格、制表符和换行都视为一个空格，而在花括号、分号和逗号两侧，空白是可选的。这就是两种模式都可以随意调整排版而不改变含义的原因。例外情况是后代组合器（选择器中的空格本身就是一个运算符），以及{" "}
          <C>calc()</C> 中的 <C>+</C> 和 <C>-</C> 运算符，它们两侧必须有空格。相关规则见{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          格式化和压缩都在你的浏览器中运行。本工具不会通过网络发送任何内容，也不会存储任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="html-formatter" locale="zh-Hans">HTML 格式化工具</ToolLink> 和{" "}
            <ToolLink id="js-formatter" locale="zh-Hans">JavaScript/TypeScript 格式化工具</ToolLink> 处理页面的其余部分。
          </Item>
          <Item>
            用 <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink> 处理 HEX、RGB 和 HSL 值。
          </Item>
          <Item>
            用 <ToolLink id="box-shadow-generator" locale="zh-Hans">Box Shadow 生成器</ToolLink>、
            <ToolLink id="gradient-generator" locale="zh-Hans">渐变生成器</ToolLink> 和{" "}
            <ToolLink id="border-radius-generator" locale="zh-Hans">Border Radius 生成器</ToolLink>{" "}
            以可视化方式编写声明。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线格式化 CSS？",
      answer:
        "选择“格式化”，粘贴 CSS，然后点击“格式化”。Prettier 会让每条声明各占一行，把嵌套块缩进 2 个空格，并保持注释、字符串和 url() 值原样不变。",
    },
    {
      question: "如何压缩 CSS？",
      answer:
        "选择“压缩”，粘贴 CSS，然后点击“压缩”。注释、换行和 CSS 会忽略的空白都会被删除，而字符串、url() 值和后代选择器中的空格会被保留。",
    },
    {
      question: "格式化工具会校验我的 CSS 吗？",
      answer:
        "格式化会：它会解析样式表，并显示语法错误（例如未闭合的块）及其行号和列号。压缩不检查语法。",
    },
    {
      question: "压缩会破坏我的 CSS 吗？",
      answer:
        "它的设计目标就是不会。它只删除注释和 CSS 会忽略的空白，并保留字符串、url() 值、伪类前的后代组合器以及 calc() 需要的空格。",
    },
  ],
};
