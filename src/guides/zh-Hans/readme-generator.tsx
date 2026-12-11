import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README.md 文件生成器",
  features: [
    "三种模板样式：极简、标准和详细",
    "项目名称、作者、描述和特性列表字段",
    "自定义安装命令和使用命令",
    "可选许可证：MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、ISC 或 Unlicense",
    "详细样式包含目录和许可证徽章",
    "一键复制 Markdown",
  ],
  body: (
    <>
      <Section title="生成 README.md">
        <P>
          选择一种 <strong>模板样式</strong>，填写各字段，然后点击{" "}
          <strong>生成 README</strong>。Markdown 会显示在{" "}
          <strong>生成的 README.md</strong> 中，并带有复制按钮；把它保存为仓库根目录下的 <C>README.md</C>。<strong>项目名称 *</strong> 是唯一的必填字段。如果它为空，点击“生成 README”会清空输出，而不是生成文件。
        </P>
        <P>
          <strong>安装命令</strong> 和 <strong>使用命令</strong> 的初始值分别为{" "}
          <C>npm install</C> 和 <C>npm start</C>，<strong>许可证</strong> 默认为 MIT。在 <strong>特性（每行一项）</strong> 中每行写一个特性：每一行都会变成一个 Markdown 列表项，首尾空格会被去掉，空行会被跳过。下面是一个小型索引器使用极简样式的结果：
        </P>
        <Pre label="极简">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          输出是一份快照。切换样式或编辑字段都不会改变它，直到你再次点击“生成 README”。<strong>重置</strong> 会把各字段恢复为默认值并清空输出，但会保留当前选中的样式。
        </P>
      </Section>

      <Section title="极简、标准还是详细">
        <Table
          caption="每种模板样式包含的章节"
          head={["样式", "标题和描述之后的章节", "是否使用作者和特性"]}
          rows={[
            ["极简", "Installation、Usage、License", "否"],
            ["标准", "Features、Installation、Usage、Contributing、License、Author", "是"],
            [
              "详细",
              "许可证徽章、Table of Contents、Features、Prerequisites、Installation、Usage、Configuration、API Reference、Contributing、Testing、License、Author",
              "是",
            ],
          ]}
        />
        <P>
          极简样式适合脚本和小型包。标准样式对大多数开源项目来说是合理的默认选择。详细样式是一副完整的骨架：它会根据项目名称生成 clone 和 <C>cd</C> 步骤（转为小写，空格变成连字符，所以“Transfer Indexer”会变成 <C>transfer-indexer</C>），加入一个链接到各个标题的 Table of Contents，以及一套带编号的贡献流程。
        </P>
      </Section>

      <Section title="需要替换的占位内容">
        <P>
          标准和详细样式会用示例文本填补空缺，让结构保持完整。发布之前，请在输出中搜索以下内容：
        </P>
        <List>
          <Item>
            “特性”字段为空时的 <C>- Feature 1</C>、<C>- Feature 2</C>、<C>- Feature 3</C>，以及“作者”为空时的 <C>Your Name</C>。
          </Item>
          <Item>
            详细样式中：clone URL 里的 <C>github.com/username/...</C>、GitHub 和 Twitter 账号 <C>@username</C>、前置条件 <C>Node.js &gt;= 18.0.0</C> 和 <C>npm &gt;= 9.0.0</C>
            、示例 <C>.env</C> 变量，以及示例端点{" "}
            <C>GET /api/example</C>。删除不适用的章节；没有 HTTP API 的库不需要 API Reference。
          </Item>
          <Item>
            无论你的安装和使用命令是什么，Testing 章节始终写的是 <C>npm test</C>。
          </Item>
        </List>
        <P>
          字段值会按原样插入，不做转义，所以描述中的 Markdown（链接、<C>**bold**</C>、行内代码）在查看 README 时会被渲染。这很有用，但行首多出的 <C>#</C> 或 <C>*</C> 会变成标题或列表项。
        </P>
      </Section>

      <Section title="详细样式中的许可证徽章">
        <P>
          详细样式以一个根据许可证名称生成的{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io 静态徽章</Ext>开头：
        </P>
        <Pre label="选择 Apache 2.0 时">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields 会把路径读作以单个连字符分隔的 <C>label-message-color</C>，所以许可证名称中的连字符必须写成 <C>--</C>（下划线则写成{" "}
          <C>__</C>）。生成器会替你处理：<C>Apache-2.0</C> 变成{" "}
          <C>Apache--2.0</C>，<C>BSD-3-Clause</C> 变成 <C>BSD--3--Clause</C>，而徽章上显示的仍是“license: Apache-2.0”。MIT、ISC 和 Unlicense 不含连字符，按原样使用。
        </P>
      </Section>

      <Section title="怎样的 README 才有用">
        <P>
          GitHub 会在仓库页面上显示 README，并且{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            说明了 README 应该涵盖哪些内容
          </Ext>
          ：项目做什么、为什么有用、如何上手、在哪里获得帮助，以及由谁维护。生成的各章节与这份清单一一对应。有几件事模板无从得知，需要你自己补充：一行真实输出的示例、支持的版本或链，以及项目的状态。
        </P>
        <P>
          该文件使用{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>，它在{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> 的基础上加入了表格和围栏代码块。要在推送前查看渲染效果，请把它粘贴到 <ToolLink id="markdown-preview" locale="zh-Hans">Markdown 预览</ToolLink>中，或者用 <ToolLink id="markdown-html" locale="zh-Hans">Markdown 转 HTML</ToolLink> 把它转换为 HTML。
        </P>
      </Section>

      <Section title="搭配 LICENSE 和 .gitignore 使用">
        <P>
          README 只写明许可证的名称。法律文本应放在单独的{" "}
          <C>LICENSE</C> 文件中，详细样式已经链接到该文件：请用{" "}
          <ToolLink id="license-generator" locale="zh-Hans">许可证生成器</ToolLink>创建它。对于新仓库，
          <ToolLink id="gitignore-generator" locale="zh-Hans">.gitignore 生成器</ToolLink>可以生成大多数项目起步时的第三个文件。
        </P>
        <P>
          所有内容都由你浏览器中的 JavaScript 生成。你输入的项目信息不会被发送到服务器或被存储，关闭标签页即被丢弃。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何创建 README.md 文件？",
      answer:
        "选择一种模板样式，至少填写项目名称，再添加描述、特性和命令，然后点击“生成 README”。复制 Markdown，并把它保存为仓库根目录下的 README.md。",
    },
    {
      question: "应该选择哪种 README 样式？",
      answer:
        "极简样式只包含安装、使用和许可证。标准样式增加了特性、贡献和作者章节。详细样式又增加了徽章、目录、前置条件、配置、API 参考和测试，其中带有需要你替换的占位文本。",
    },
    {
      question: "为什么徽章 URL 中包含 Apache--2.0？",
      answer:
        "Shields.io 用单个连字符分隔徽章的标签、消息和颜色，所以许可证名称中的连字符必须写两次。生成器会把 Apache-2.0 写成 Apache--2.0，把 GPL-3.0 写成 GPL--3.0，把 BSD-3-Clause 写成 BSD--3--Clause，而徽章上显示的名称仍使用单个连字符。",
    },
    {
      question: "README 生成器也会创建 LICENSE 文件吗？",
      answer:
        "不会。它只在 README 中提及许可证。请使用许可证生成器来创建 LICENSE 文件本身。",
    },
  ],
};
