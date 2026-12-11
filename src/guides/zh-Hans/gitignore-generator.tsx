import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore 生成器",
  features: [
    "16 个模板，涵盖语言、框架、操作系统、编辑器和工具",
    "可将任意数量的模板合并为一个 .gitignore",
    "自动移除多个模板之间重复的规则",
    "提供「全选」和「清除全部」快捷操作",
    "每个模板都保留一个注明来源的注释标题",
    "一键复制结果",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="生成 .gitignore 文件">
        <P>
          在<strong>选择模板</strong>下勾选与你的项目匹配的模板，然后点击<strong>生成 .gitignore</strong>。结果会显示在<strong>生成的 .gitignore</strong> 中，并带有复制按钮；把它保存为仓库根目录下名为 <C>.gitignore</C> 的文件。页面打开时默认勾选了 Node.js、macOS 和 VS Code，适合 Mac 上一个典型的 JavaScript 项目。
        </P>
        <P>
          每个模板都以 <C># Node.js</C> 这样的注释开头，模板之间用空行分隔，所以你仍然可以看出每条规则来自哪里。它们按你勾选的顺序排列，而不是按屏幕上的顺序。先点「清除全部」，再依次勾选 VS Code 和 Linux，会得到：
        </P>
        <Pre label="生成的 .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          输出不会随复选框实时更新。更改选择后，请再次点击「生成 .gitignore」。如果什么都没有勾选，输出会被清空。
        </P>
      </Section>

      <Section title="可用的模板">
        <Table
          caption="按类别列出的模板"
          head={["类别", "模板"]}
          rows={[
            ["语言", "Node.js, Python, Java, Go, Rust"],
            ["框架", "React, Vue, Next.js"],
            ["操作系统", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["工具", "Docker, Terraform"],
          ]}
        />
        <P>
          这些模板是精简、经过挑选的列表，借鉴了 GitHub 的 <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> 合集的思路，但并非照搬，并且在哪些文件应保留跟踪的问题上与它的选择一致：Rust 不忽略 <C>Cargo.lock</C>，Go 不忽略 <C>vendor/</C>。比较好的组合是：一种语言、所用的框架（如果有）、团队使用的操作系统以及各自的编辑器。操作系统和编辑器相关的文件也很适合放进全局忽略文件（见下文），这样就不必在每个仓库里都写一遍。
        </P>
      </Section>

      <Section title="提交之前检查结果">
        <P>
          生成的文件只是一个起点。请通读一遍，因为有些规则可能并不适合你的项目：
        </P>
        <List>
          <Item>
            <strong>Rust 只忽略构建输出。</strong><C>/target/</C> 和 <C>/debug/</C> 锚定在仓库根目录，与 <C>cargo new</C> 写入的方式一致，所以名为 <C>src/debug</C> 的模块文件夹不会被匹配。<C>Cargo.lock</C> 保持跟踪：<Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">Cargo FAQ</Ext> 建议默认提交它，库和应用都是如此。位于 workspace 之外、拥有自己 <C>target</C> 文件夹的 crate 需要单独的规则。
          </Item>
          <Item>
            <strong>Docker 只忽略本地的 Compose 覆盖文件</strong>：<C>compose.override.yaml</C>、<C>docker-compose.override.yml</C> 以及它们对应的 <C>.yml</C>/<C>.yaml</C> 版本。Compose 会自动把覆盖文件合并到 <C>compose.yaml</C> 中，因此它通常用来存放每位开发者各自的端口和挂载配置。你的 <C>compose.yaml</C> 或 <C>docker-compose.yml</C> 仍保持跟踪。如果你的团队会提交共享的覆盖文件，请删除这几行。
          </Item>
          <Item>
            <strong>Python 会忽略 <C>lib/</C>、<C>build/</C> 和 <C>dist/</C>。</strong>如果你的源代码放在名为 <C>lib</C> 的文件夹中，这些文件会悄无声息地被排除在 Git 之外。
          </Item>
          <Item>
            <strong>Java 会忽略归档文件</strong>，例如 <C>*.jar</C>、<C>*.zip</C> 和 <C>*.tar.gz</C>，但会重新包含 Gradle wrapper 所需的 <C>gradle-wrapper.jar</C>。
          </Item>
          <Item>
            <strong>重叠的模板会去重。</strong>前面的模板已经添加过的规则会被省略，规则全部重复的注释块也会被省略；每个模板都保留自己的 <C># Name</C> 标题。使用「全选」时，<C>.idea/</C>、<C>/build</C>、<C>.DS_Store</C> 和 <C>*~</C> 各只出现一次。由于 Git 采用最后一条匹配的规则，如果两份副本之间有一条 <C>!</C> 规则可能匹配相同的文件，重复项就会被保留：先勾选 Vue 再勾选 VS Code 时，<C>.vscode/*</C> 和 <C>!.vscode/extensions.json</C> 都会出现两次，其效果与保留每一行完全相同。
          </Item>
        </List>
        <P>
          Node.js 和 Python 模板会忽略 <C>.env</C> 文件，Node.js 还会忽略 <C>.env.local</C> 以及按环境区分的 <C>.local</C> 变体。请保留这些行：它们能防止凭据进入你的提交历史。如果你共享 <C>.env.example</C> 这样的模板文件，它不会被这些模式匹配，因此会被提交。
        </P>
      </Section>

      <Section title=".gitignore 模式的工作原理">
        <P>
          这些规则定义在 <Ext href="https://git-scm.com/docs/gitignore">gitignore 文档</Ext>中。生成的文件里会遇到的有：
        </P>
        <Table
          caption="gitignore 模式语法"
          head={["模式", "含义", "模板中的示例"]}
          rows={[
            [<C key="p">*</C>, "除 / 以外的任意字符", <C key="e">*.log</C>],
            [<C key="p">**</C>, "任意层级的目录", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "除 / 以外的恰好一个字符", "无；适用于 log?.txt 这样的名称"],
            [<C key="p">[abc]</C>, "集合或范围中的一个字符", <C key="e">*.py[cod]</C>],
            ["末尾的 /", "只匹配目录", <C key="e">node_modules/</C>],
            ["开头的 /", "锚定到 .gitignore 所在的文件夹", <C key="e">/build</C>],
            [<C key="p">!</C>, "重新包含被前面规则排除的文件", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "注释行", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          如果某个文件的父目录已被忽略，<C>!</C> 规则就无法把它找回来，因为 Git 从不查看被排除目录的内部。这就是 VS Code 模板忽略 <C>.vscode/*</C>（目录内容）而不是 <C>.vscode/</C>（文件夹本身）的原因：这样共享的设置文件才能被重新包含。
        </P>
      </Section>

      <Section title="已经被跟踪的文件">
        <P>
          <C>.gitignore</C> 只影响未被跟踪的文件。如果某个文件在你添加规则之前就已提交，Git 会继续跟踪它。请把它从索引中移除但保留在磁盘上，然后提交：
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          如果该文件包含密钥，现在移除它并不会把它从历史中删除：请轮换该密钥。对于任何仓库都不应包含的个人文件，可以用 <C>git config --global core.excludesFile ~/.gitignore_global</C> 设置一个全局忽略文件；对于只有你在某个仓库中需要的规则，请使用 <C>.git/info/exclude</C>。
        </P>
      </Section>

      <Section title="隐私且可离线使用">
        <P>
          模板随页面一起打包，并由你浏览器中的 JavaScript 合并。你的选择不会发送到任何服务器。搭建新仓库时，你可能还需要 <ToolLink id="readme-generator" locale="zh-Hans">README 生成器</ToolLink>和 <ToolLink id="license-generator" locale="zh-Hans">LICENSE 文件生成器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何创建 .gitignore 文件？",
      answer:
        "勾选与你的语言、框架、操作系统和编辑器对应的模板，点击「生成 .gitignore」，复制结果，然后把它保存为仓库根目录下的 .gitignore。",
    },
    {
      question: "为什么把文件加入 .gitignore 后它仍然被跟踪？",
      answer:
        ".gitignore 只对未被跟踪的文件生效。对该文件运行 git rm --cached（对文件夹运行 git rm -r --cached），然后提交；文件会保留在磁盘上，但 Git 不再跟踪它。",
    },
    {
      question: "应该提交 .env 文件吗？",
      answer:
        "不应该。它们通常包含凭据。Node.js 和 Python 模板会忽略 .env，Node.js 还会忽略 .env.local 及其变体。请改为提交一个只包含示例值的 .env.example。",
    },
    {
      question: "可以合并多个模板吗？",
      answer:
        "可以。需要多少就勾选多少。它们按你勾选的顺序合并，每个模板都有自己的注释标题；前面的模板已经添加过的规则会被省略，除非中间有一条取反规则使这个重复项有意义。",
    },
  ],
};
