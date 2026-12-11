import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "开源许可证生成器",
  features: [
    "八种许可证：MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、BSD 2-Clause、ISC、Unlicense 和 MPL 2.0",
    "汇总每种许可证的权限、条件和限制",
    "完整、逐字的许可证文本，来自 gnu.org、mozilla.org、apache.org 和 GitHub 的模板",
    "按各许可证要求的位置填入年份和版权所有者",
    "为 Apache 2.0、GPL 3.0 和 MPL 2.0 提供逐文件声明",
    "一键复制 LICENSE 文本",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="生成 LICENSE 文件">
        <P>
          在 <strong>选择许可证</strong> 下选择一种许可证，确认 <strong>年份</strong>{" "}
          （默认是当前年份），并填写 <strong>作者 / 版权所有者</strong>，然后点击{" "}
          <strong>生成许可证</strong>。文本会显示在 <strong>生成的 LICENSE</strong>{" "}
          中，并带有复制按钮。把它保存为仓库根目录下的 <C>LICENSE</C>（或{" "}
          <C>LICENSE.md</C>、<C>LICENSE.txt</C>），GitHub 和各包管理仓库都会在那里查找它。
        </P>
        <Pre label="MIT License，开头几行">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          每种许可证都是发布方分发的完整原文，并以换行结尾，因此 GitHub 和许可证扫描工具能够识别它。两个字段都会按输入原样插入，所以像{" "}
          <C>2019-2024</C> 这样的年份范围会得到{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C>。如果作者留空，文本中会显示{" "}
          <C>[Author Name]</C>；年份留空则回退为当前年份。修改许可证或字段不会更新已经生成的文本，需要再次点击“生成许可证”。
          <strong>重置</strong> 会恢复为 MIT、当前年份和空的作者。
        </P>
      </Section>

      <Section title="比较各许可证">
        <P>
          在字段上方，工具会用三个列表汇总所选许可证：<strong>权限</strong>、
          <strong>条件</strong> 和 <strong>限制</strong>。下表把同样的数据并排列出：
        </P>
        <Table
          caption="提供的许可证及其主要条款"
          head={["许可证", "SPDX ID", "类型", "条件", "专利授权"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "宽松型", "保留许可证和版权声明", "否"],
            ["ISC License", <C key="s">ISC</C>, "宽松型", "保留许可证和版权声明", "否"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "宽松型", "保留许可证和版权声明", "否"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "宽松型", "同 2-Clause，另外不得用你的名义背书", "否"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "宽松型", "保留声明，注明变更", "是"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "弱 copyleft（按文件）", "以 MPL 共享修改过的文件", "是"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "强 copyleft", "以 GPL 共享完整源代码，注明变更", "是"],
            ["The Unlicense", <C key="s">Unlicense</C>, "贡献给公有领域", "无", "否"],
          ]}
        />
        <P>
          列表中的每种许可证都免除了担保和责任。Apache 2.0 和 MPL 2.0 还把商标使用列为限制：许可证涵盖的是代码，而不是你的项目名称或标志。准确的条款请阅读{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> 或{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>{" "}
          上的完整文本，<Ext href="https://choosealicense.com/">choosealicense.com</Ext>{" "}
          则用通俗的语言解释了其中的取舍。
        </P>
      </Section>

      <Section title="年份和作者填在哪里">
        <P>
          文本均来自发布方：
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>、
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>、
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>
          ，简短的许可证则采用 GitHub 在{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>{" "}
          上使用的模板。只有这些模板标出的字段会被填写，其他内容一律不改动。
        </P>
        <List>
          <Item>
            <strong>MIT、ISC、BSD 2-Clause 和 BSD 3-Clause</strong> 在开头附近有一行版权声明，年份和作者会填到这里。
          </Item>
          <Item>
            <strong>Apache 2.0</strong> 是包含附录 &quot;How to apply the Apache License to your
            work&quot; 在内的完整文本。附录要求你替换其中的 <C>[yyyy]</C> 和{" "}
            <C>[name of copyright owner]</C> 字段，所以它们会填入年份和作者，与 GitHub 的做法相同。
          </Item>
          <Item>
            <strong>GPL 3.0 和 MPL 2.0</strong> 必须原样分发，所以年份和作者不会写进正文，而是放在许可证文本下方的声明中。
          </Item>
          <Item>
            <strong>The Unlicense</strong> 根本没有版权声明行。
          </Item>
        </List>
        <P>
          对于 Apache 2.0、GPL 3.0 和 MPL 2.0，第二个框 <strong>放在每个源文件开头的声明</strong>{" "}
          中是许可证本身要求你以注释形式放在每个源文件开头的声明。它复制自许可证自带的附录（MPL 为 Exhibit A），并填入了你的年份和名称。对于 GPL 3.0，第一行仍然是许可证留给你填写程序名称和一句话描述的提示，请替换成你自己的内容。
        </P>
        <Pre label="GPL 3.0 声明，开头几行">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 声明">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL 的 Exhibit A 本身没有版权声明行，但允许添加 &quot;additional accurate notices of
          copyright ownership&quot;（其他准确的版权归属声明），第一行就是由此而来。
        </P>
      </Section>

      <Section title="容易出错的细节">
        <List>
          <Item>
            <strong>不同许可证的版权声明行写法不同。</strong>MIT 和 ISC 写作{" "}
            <C>Copyright (c) 2024 Example Labs</C>；两种 BSD 变体多一个逗号，写作{" "}
            <C>Copyright (c) 2024, Example Labs</C>；Apache 写作{" "}
            <C>Copyright 2024 Example Labs</C>；GPL 声明则写作{" "}
            <C>Copyright (C) 2024  Example Labs</C>，中间有两个空格。请保留许可证本身使用的写法。
          </Item>
          <Item>
            <strong>Unlicense 会忽略年份和作者。</strong>它把作品贡献给公有领域，因此没有需要填写的版权声明行。有些司法管辖区不承认公有领域贡献声明；如果这一点对你很重要，MIT 或{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> 是常见的替代选择。
          </Item>
          <Item>
            <strong>谁是版权所有者？</strong>填写拥有代码的个人或组织。为雇主完成的工作通常归雇主所有。
          </Item>
          <Item>
            <strong>日后更换许可证</strong> 需要代码的所有版权持有人同意，贡献者越多就越难做到。请在接受外部贡献之前就选好许可证。
          </Item>
        </List>
        <P>
          本页面只生成许可证文本，不构成法律建议。对于商业代码或公司拥有的代码，请咨询负责你法律事务的人员。
        </P>
      </Section>

      <Section title="在项目中声明许可证">
        <P>
          除了 LICENSE 文件，包管理器和扫描工具还会读取{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX 标识符</Ext>。使用上表中的 ID 即可：
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="源文件头部（Solidity、JavaScript、Rust...）">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          如果源文件中没有 <C>SPDX-License-Identifier</C>{" "}
          注释，Solidity 编译器会发出警告，所以智能合约仓库通常会在每个 <C>.sol</C>{" "}
          文件的第一行写上它。也请在 README 中注明许可证；
          <ToolLink id="readme-generator" locale="zh-Hans">README 生成器</ToolLink> 会添加 License 一节，
          <ToolLink id="gitignore-generator" locale="zh-Hans">.gitignore 生成器</ToolLink>{" "}
          则负责大多数新仓库需要的另一个文件。
        </P>
      </Section>

      <Section title="在浏览器中运行">
        <P>
          所有许可证文本都随页面一起打包，并由你浏览器中的 JavaScript 填写。你输入的名称和年份不会被发送到服务器，也不会被保存。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何为项目添加许可证？",
      answer:
        "选择一种许可证，填写年份和版权所有者，点击“生成许可证”，然后把文本保存为仓库根目录下的 LICENSE。对于 Apache 2.0、GPL 3.0 和 MPL 2.0，还要把生成的声明以注释形式复制到每个源文件的开头。",
    },
    {
      question: "MIT 和 Apache 2.0 有什么区别？",
      answer:
        "两者都是宽松型许可证。MIT 很简短，只要求保留版权和许可证声明。Apache 2.0 额外包含贡献者的明确专利授权，要求修改过的文件注明已被更改，并声明许可证不授予商标权。",
    },
    {
      question: "哪种许可证要求别人共享他们的修改？",
      answer:
        "GPL 3.0 要求任何分发该软件或其衍生作品的人以 GPL 3.0 公开完整源代码。MPL 2.0 较弱：只有原本采用 MPL 许可且被修改过的文件必须继续采用 MPL。MIT、BSD、ISC、Apache 2.0 和 Unlicense 都不要求共享修改。",
    },
    {
      question: "为什么 Unlicense 中没有我的名字？",
      answer:
        "Unlicense 把作品贡献给公有领域，因此没有版权声明行。对于它，工具会忽略年份和作者字段。",
    },
  ],
};
