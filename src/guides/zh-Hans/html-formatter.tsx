import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 格式化工具：在线美化或压缩 HTML",
  features: [
    "使用 Prettier 格式化 HTML，每级嵌套缩进 2 个空格",
    "正确处理行内元素、pre 块以及内联脚本和样式",
    "删除注释和浏览器不会渲染的空白，压缩 HTML",
    "格式化时报告格式错误的标记及其行号和列号",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化或压缩 HTML">
        <P>
          在顶部选择一种模式，<strong>格式化</strong> 或 <strong>压缩</strong>，把标记粘贴到{" "}
          <strong>HTML 输入</strong> 中，然后点击 <strong>格式化 HTML</strong> 或{" "}
          <strong>压缩 HTML</strong>。结果会显示在下方的 <strong>格式化后的 HTML</strong> 或{" "}
          <strong>压缩后的 HTML</strong> 中，并带有复制按钮。切换模式会清除之前的结果，点击{" "}
          <strong>重置</strong> 会清空两个字段。
        </P>
        <P>
          格式化会用 <Ext href="https://prettier.io/">Prettier</Ext> 解析标记，并把子元素缩进两个空格。标题或列表项这样的短元素会保持在一行内。空元素，也就是{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML 标准
          </Ext>{" "}
          中定义为没有结束标签的元素（<C>meta</C>、<C>img</C>、<C>br</C>、<C>input</C>、
          <C>link</C> 等），会以 <C>{" />"}</C> 结尾，注释则会保留：
        </P>
        <Pre label="输入">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="格式化 HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>对同样的输入进行压缩，会删除注释和标签之间的空白，其余内容全部保留：</P>
        <Pre label="压缩 HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="格式化如何读取你的标记">
        <P>
          由于标记会被解析，格式化工具知道哪些元素是行内元素。带有链接和强调的文本会作为一个段落保持在一起，并在 80 个字符处换行，而不会改变浏览器显示空格的位置：
        </P>
        <Pre label="格式化 HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          当两个行内元素紧挨在一起、中间没有空格时，添加换行会多出一个可见的空格。因此 Prettier 改为在标签内部换行，于是 <C>{">"}</C>{" "}
          会移到下一行。这看起来不太寻常，但页面的渲染效果与之前完全一样：
        </P>
        <Pre label="格式化 HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          <C>{"<script>"}</C> 和 <C>{"<style>"}</C> 的内容会分别按 JavaScript 和 CSS 格式化，所以脚本中的{" "}
          <C>{"<"}</C> 是比较运算符，而不是标签。<C>{"<pre>"}</C>{" "}
          的内容会精确保留其空白；格式化工具只会在 <C>{"<pre>"}</C> 之后紧接着加一个换行，而浏览器会忽略它：
        </P>
        <Pre label="格式化 HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="格式化 HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          解析器无法读取的标记会被报告出来，而不会被格式化。对于{" "}
          <C>{"<div><span>x</div>"}</C>，错误信息以 <C>{'Unexpected closing tag "div".'}</C>{" "}
          开头，并以位置 <C>(1:13)</C> 结尾。不过，格式化工具并不是验证器：如需完整检查，请使用{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>。
        </P>
      </Section>

      <Section title="压缩会删除什么">
        <P>
          压缩把标记读取为标签、文本和原始文本。它会删除注释，把文本中每一段连续空白折叠为一个空格，并去掉紧挨块级标签（如{" "}
          <C>p</C>、<C>div</C>、<C>li</C> 或 <C>body</C>）的空白，以及位于 <C>head</C>{" "}
          各元素之间的空白，因为浏览器不会在这些位置渲染它们。行内元素之间的单个空格会保留，这样单词不会连在一起：
        </P>
        <Pre label="输入">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="压缩 HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          在标签内部，属性之间的空白会变成一个空格，而属性值保持原样。<C>pre</C>、<C>textarea</C>、
          <C>script</C>、<C>style</C> 和 <C>title</C> 的内容会原封不动地复制，所以一个包含{" "}
          <C>a</C>、一个换行和一个缩进的 <C>b</C> 的 <C>pre</C>{" "}
          块会保持原样。内联脚本和样式不会被压缩；如果需要，请先用{" "}
          <ToolLink id="js-formatter" locale="zh-Hans">JavaScript</ToolLink> 或{" "}
          <ToolLink id="css-formatter" locale="zh-Hans">CSS</ToolLink> 压缩工具处理它们。
        </P>
        <P>
          压缩不会检查标记，它根据标签名判断哪些元素是行内元素。如果你的 CSS 把行内元素变成了块级元素或者反过来，或者在 <C>pre</C>{" "}
          以外的元素上设置了 <C>white-space: pre</C>，请检查输出中的那一部分。
        </P>
      </Section>

      <Section title="何时格式化，何时压缩">
        <P>
          格式化适合阅读不是你写的标记：页面源代码、框架渲染出的模板、邮件模板，或者从浏览器开发者工具中复制的 HTML。在手动编辑之前，它也是快速查看哪个元素在哪里闭合的好办法。
        </P>
        <P>
          当体积比可读性更重要时就压缩，例如存储在 JSON 字符串或环境变量中的 HTML 片段。对于生产环境的页面，服务器的 gzip 或 Brotli 压缩通常比删除空白节省得更多，而且构建工具可以同时压缩内联脚本和样式。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          格式化和压缩都在你的浏览器中运行。工具不会把你的标记发送到任何地方，不会存储它，也没有分享链接，所以粘贴包含内部 URL 或客户数据的模板不会把它们公开。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          要在页面中把 HTML 显示为文本，请用 <ToolLink id="html-encoder" locale="zh-Hans">HTML 编码器/解码器</ToolLink>{" "}
          对其转义。要把 Markdown 转换为 HTML，请使用{" "}
          <ToolLink id="markdown-html" locale="zh-Hans">Markdown 转 HTML</ToolLink>，或者在{" "}
          <ToolLink id="markdown-preview" locale="zh-Hans">Markdown 预览</ToolLink> 中实时查看渲染效果。对于 XML 文档和订阅源，
          <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink> 还会检查输入是否格式良好。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线美化 HTML？",
      answer:
        "选择“格式化”，把 HTML 粘贴到输入框中，然后点击“格式化 HTML”。Prettier 会按每级嵌套两个空格进行缩进，让行内元素与其文本保持在一起，并格式化内联脚本和样式，你可以直接复制结果。",
    },
    {
      question: "HTML 格式化工具会验证我的 HTML 吗？",
      answer:
        "格式化会报告它无法解析的标记，例如不匹配的结束标签，并给出行号和列号。它不是完整的验证器；完整验证请使用 W3C Nu HTML Checker。压缩不会检查标记。",
    },
    {
      question: "HTML 压缩会删除哪些内容？",
      answer:
        "注释、块级标签旁边以及 head 各元素之间的空白、标签内部多余的空格，以及文本中连续的空白（会变成一个空格）。属性值以及 pre、textarea、script 和 style 的内容都会保留。",
    },
    {
      question: "压缩 HTML 会破坏我的页面吗？",
      answer:
        "它会保留浏览器默认会渲染的空白：行内元素之间的一个空格，以及 pre 和 textarea 中的全部内容。只有改变元素 display 或 white-space 的 CSS 才可能让被删除的空格产生影响。",
    },
    {
      question: "我的 HTML 会被发送到服务器吗？",
      answer: "不会。格式化和压缩都在你的浏览器中进行，工具不会上传或存储标记。",
    },
  ],
};
