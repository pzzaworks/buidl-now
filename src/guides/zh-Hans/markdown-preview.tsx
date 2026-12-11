import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown 预览：边输入边查看渲染效果",
  features: [
    "每次按键都会更新的实时预览",
    "CommonMark 语法，外加表格、删除线和任务列表",
    "裸 URL 自动转换为链接",
    "单个换行保留为换行",
    "允许原始 HTML，并在渲染前进行净化",
    "生成的 HTML 输出，带复制按钮",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="实时预览 Markdown">
        <P>
          在 <strong>Markdown 输入</strong> 中输入或粘贴 Markdown。
          <strong>实时预览</strong> 面板会边输入边渲染，无需点击任何按钮；下方的 <strong>生成的 HTML</strong> 字段会显示预览背后的 HTML，可直接复制到网页、CMS 或电子邮件模板中。输入为空时，预览区会显示一条简短的占位提示。
        </P>
        <Pre label="Markdown 输入">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="生成的 HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          除了基本语法之外，还发生了三件事：单个换行变成了{" "}
          <C>{"<br>"}</C>，裸 URL 变成了链接，<C>~~one~~</C> 变成了带删除线的文本。
        </P>
      </Section>

      <Section title="支持哪些 Markdown">
        <P>
          工具使用{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext> 渲染，它遵循{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark 规范</Ext>，并加入了{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> 中的表格和删除线。工具在此之上还加入了 GFM 任务列表。markdown-it 的四个选项处于开启状态：
        </P>
        <Table
          caption="渲染选项及其效果"
          head={["选项", "效果", "示例"]}
          rows={[
            ["换行（breaks）", "段落中的单个换行会变成 <br>", "两行仍然是两行"],
            ["Linkify", "裸 URL 会变成链接", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "直引号变成弯引号，(c) 变成 ©，... 变成 …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "输入中的原始 HTML 标签会在净化后被渲染", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          标题、强调、链接、图片、引用块、有序和无序列表、行内代码、围栏代码块、水平分割线和管道表格都能渲染。带语言标识的围栏代码块（例如 <C>```js</C>）会在其{" "}
          <C>code</C> 元素上获得 <C>class=&quot;language-js&quot;</C>，方便你自己网站上的代码高亮工具识别；预览本身不会给代码着色。
        </P>
      </Section>

      <Section title="任务列表">
        <P>
          以 <C>[ ]</C> 或 <C>[x]</C>（或 <C>[X]</C>）开头并后跟一个空格的列表项会变成复选框，与 GitHub 相同。复选框处于禁用状态，因此它们显示的是 Markdown 中写明的状态，无法在预览中勾选。同一列表中没有标记的项会保留项目符号。
        </P>
        <Pre label="Markdown 输入">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="生成的 HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          这些类名与 GitHub 使用的相同，所以为 GitHub 风格任务列表编写的样式表同样适用于复制出去的 HTML。标记必须位于列表项的最前面，并且后跟一个空格：<C>- [ ]x</C> 仍是一个普通列表项，文本为 <C>[ ]x</C>。任务列表在有序列表、嵌套列表和松散列表中同样有效。
        </P>
      </Section>

      <Section title="与 GitHub 的差异">
        <P>
          预览与 GitHub 很接近，但并不完全相同，这一点在推送前检查 README 时很重要：
        </P>
        <Table
          caption="预览与 GitHub 的不同之处"
          head={["输入", "本预览", "GitHub README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "不支持脚注；带定义的 [^1] 会渲染为链接", "带编号的脚注"],
            ["单个换行", "<br> 换行", "一个空格；两行会连在一起"],
            [<C key="i">{'"quotes"'}</C>, "弯引号", "直引号"],
          ]}
        />
        <P>
          GitHub 在 issue 和 pull request 评论中确实会把单个换行转换为 <C>{"<br>"}</C>，所以在这些场景下预览是一致的。对于 README 文件，如果需要 GitHub 也会显示的硬换行，请在行尾加两个空格或一个反斜杠。
        </P>
      </Section>

      <Section title="原始 HTML 与安全">
        <P>
          Markdown 允许原始 HTML，所以粘贴进来的 README 可能包含标签。在显示任何内容之前，渲染出的 HTML 都会经过{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> 处理，它会移除脚本和事件处理属性。markdown-it 也会拒绝为 <C>javascript:</C> URL 生成链接，而是将其保留为纯文本：
        </P>
        <Pre label="Markdown 输入">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="生成的 HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          “生成的 HTML”就是这个净化后的版本。如果你把它粘贴到其他网站，那个网站仍应对不是它自己编写的内容进行净化。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          渲染在你的浏览器中进行；Markdown 不会被上传或存储。唯一的例外来自内容本身：像{" "}
          <C>![logo](https://example.com/logo.png)</C> 这样的图片，会像网页上的任何图片一样，由你的浏览器从该地址加载，以便在预览中显示。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          要在不需要实时预览的情况下把 Markdown 转换为 HTML，请使用{" "}
          <ToolLink id="markdown-html" locale="zh-Hans">Markdown 转 HTML</ToolLink>。用{" "}
          <ToolLink id="readme-generator" locale="zh-Hans">README 生成器</ToolLink>起草项目 README，然后在这里预览。用{" "}
          <ToolLink id="html-formatter" locale="zh-Hans">HTML 格式化工具</ToolLink>整理生成的标记，或者用 <ToolLink id="ascii-table" locale="zh-Hans">ASCII 表格生成器</ToolLink>根据数据生成 Markdown 表格。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线预览 Markdown？",
      answer:
        "在输入框中输入或粘贴 Markdown。“实时预览”会边输入边更新，下方的“生成的 HTML”字段会显示 HTML，你可以直接复制。",
    },
    {
      question: "预览支持 GitHub Flavored Markdown 吗？",
      answer:
        "大部分支持。表格、删除线、任务列表复选框和自动链接都能渲染。脚注不支持，单个换行会变成换行，GitHub 在评论中会这样处理，但在 README 文件中不会。",
    },
    {
      question: "可以在 Markdown 中使用 HTML 吗？",
      answer:
        "可以。原始 HTML 标签会被渲染，但输出会先经过净化，所以脚本、事件处理属性和 javascript: 链接会被移除或保留为文本。",
    },
    {
      question: "为什么 HTML 中的引号看起来不一样？",
      answer:
        "typographer 选项处于开启状态，所以直引号会变成弯引号，(c) 和 ... 之类的序列会变成 © 和 …。GitHub 不会这样做。",
    },
    {
      question: "我的 Markdown 会被发送到服务器吗？",
      answer:
        "不会。它在你的浏览器中渲染，也不会被存储。Markdown 中引用的图片会从其 URL 加载，以便预览能够显示它们。",
    },
  ],
};
