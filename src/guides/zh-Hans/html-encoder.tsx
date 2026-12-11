import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 实体编码器和解码器",
  features: [
    "将 & < > \" ' 和 / 转义为 HTML 实体",
    "将同样的实体（外加 &apos;）解码回字符，每次解开一层",
    "两个可编辑文本框，可双向编码和解码",
    "非 ASCII 文本保持不变",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="编码或解码 HTML 实体">
        <P>
          本工具有两个文本框。在 <strong>纯文本</strong> 中输入或粘贴内容，点击{" "}
          <strong>编码</strong>，<strong>HTML 编码后的文本</strong> 中就会填入转义后的版本。把转义后的文本粘贴到下方的文本框并点击{" "}
          <strong>解码</strong>，上方文本框中就会得到还原的字符。两个文本框都可以随时编辑，所以可以来回转换；
          <strong>重置</strong> 会清空两者。
        </P>
        <Pre label="纯文本">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML 编码后的文本">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          把编码后的版本粘贴到页面中，显示出来的是作为文本的标记，而不会生成链接。文档就是这样展示 HTML 源码的，模板也是这样防止用户输入变成标签的。
        </P>
      </Section>

      <Section title="哪些字符会被编码">
        <Table
          caption="编码器替换的字符"
          head={["字符", "实体", "为什么重要"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "每个实体都以它开头，所以字面上的 & 必须最先转义"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "标签的开始"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "标签的结束"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "结束双引号包裹的属性值"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "结束单引号包裹的属性值"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML 并不要求转义它；出于额外谨慎而转义，没有副作用"],
          ]}
        />
        <P>
          其他所有内容都原样保留，包括带重音的字母、符号和 emoji：<C>café © 2024 →</C>{" "}
          会保持原样。对于以 UTF-8 提供的页面来说这是正确的做法，而如今几乎所有页面都是 UTF-8。本工具不会把字符转换成{" "}
          <C>{"&copy;"}</C> 或 <C>{"&eacute;"}</C> 这样的命名实体。
        </P>
        <P>
          实体（也称为字符引用）的规则见{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          。
        </P>
      </Section>

      <Section title="解码能识别哪些实体">
        <P>
          解码恰好还原编码器生成的实体，外加 <C>{"&apos;"}</C>：<C>{"&amp;"}</C>、<C>{"&lt;"}</C>、
          <C>{"&gt;"}</C>、<C>{"&quot;"}</C>、<C>{"&#39;"}</C>、<C>{"&#x2F;"}</C> 和 <C>{"&apos;"}</C>。因此{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> 会变成{" "}
          <C>{"<p>Fish & Chips</p>"}</C>。
        </P>
        <P>它不是完整的 HTML 实体解码器。以下内容会保持原样：</P>
        <List>
          <Item>
            其他命名实体，例如 <C>{"&copy;"}</C>、<C>{"&nbsp;"}</C> 或 <C>{"&eacute;"}</C>。
          </Item>
          <Item>
            其他写法的数字引用，例如 <C>{"&#60;"}</C>、<C>{"&#x27;"}</C> 或小写的 <C>{"&#x2f;"}</C>。
          </Item>
          <Item>
            大小写不同的实体，例如 <C>{"&QUOT;"}</C>。
          </Item>
        </List>
        <P>
          解码每次恰好去掉一层转义，因此它是编码的逆操作。被转义了两次的文本 <C>{"&amp;lt;b&amp;gt;"}</C>{" "}
          会变成 <C>{"&lt;b&gt;"}</C>；再解码一次结果，才得到 <C>{"<b>"}</C>。这样就很容易看出一个值被转义了多少次。对于任意字符的数字引用，
          <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink> 在其 HTML 模式下可以解码{" "}
          <C>{"&#x...;"}</C> 和 <C>{"&#...;"}</C> 形式。
        </P>
      </Section>

      <Section title="转义与 XSS">
        <P>
          当用户输入以标记的形式进入页面时，就会发生跨站脚本攻击（XSS）。对输入进行编码后，
          <C>{"<script>alert(1)</script>"}</C> 会变成{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>，浏览器会把它显示为文本，永远不会执行。
        </P>
        <P>
          这种转义只保护两个位置：标签之间的文本，以及引号内的属性值。它不能让输入在以下位置变得安全：
          <C>{"<script>"}</C> 块、<C>onclick</C> 之类的事件处理器、URL（<C>javascript:</C>{" "}
          链接根本不需要任何特殊字符）、CSS，或没有引号的属性。{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          列出了每种上下文对应的规则。
        </P>
        <P>
          在应用代码中，请优先使用框架自带的转义：React、Vue、Angular、Svelte 和大多数服务端模板引擎默认都会转义插值。本工具适合一次性的任务，例如在文档中编写 HTML 示例、为 CMS 字段准备代码片段，或查看某个值转义后的样子。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          编码和解码只是在你的浏览器中进行的简单文本替换。本工具不会通过网络发送任何内容，也不会存储任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>，用于放入 URL 或查询字符串中的值。
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="zh-Hans">转义 / 反转义</ToolLink>，处理{" "}
            <C>{"\\n"}</C> 和 <C>{'\\"'}</C> 这类反斜杠序列，就像字符串字面量中那样。
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="zh-Hans">HTML 格式化工具</ToolLink>，在转义之前先缩进标记。
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="zh-Hans">Markdown 转 HTML</ToolLink>，用来生成标记本身。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何转义 HTML 特殊字符？",
      answer:
        "把文本粘贴到“纯文本”中并点击“编码”。字符 & < > \" ' 和 / 会被替换为 &amp; &lt; &gt; &quot; &#39; 和 &#x2F;，其他内容保持不变。",
    },
    {
      question: "如何解码 HTML 实体？",
      answer:
        "把编码后的文本粘贴到“HTML 编码后的文本”中并点击“解码”。它会解码 &amp; &lt; &gt; &quot; &#39; &#x2F; 和 &apos;。其他命名实体和数字实体，例如 &copy; 或 &#60;，会保持原样。",
    },
    {
      question: "HTML 编码能防止 XSS 吗？",
      answer:
        "它能防止标签之间的文本和带引号的属性值中的 XSS。但在 script 块、事件处理器属性、URL、CSS 或没有引号的属性中，仅靠它是不够的，这些位置各自需要专门的编码或校验。",
    },
    {
      question: "为什么带重音的字母和 emoji 不会被编码？",
      answer:
        "它们在 HTML 中没有特殊含义。在以 UTF-8 提供的页面上，它们可以原样出现，所以本工具只转义可能改变标记结构的字符。",
    },
  ],
};
