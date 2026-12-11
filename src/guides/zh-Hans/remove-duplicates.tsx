import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "去除列表中的重复行",
  features: [
    "移除重复的行，保留第一次出现的那一行",
    "保持原有的行顺序",
    "默认不区分大小写，可选“区分大小写”",
    "统计原始行数、唯一行数和已移除的重复项",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="移除重复行">
        <P>
          把列表粘贴到 <strong>输入文本（每行一项）</strong>，然后点击{" "}
          <strong>移除重复项</strong>。每一行是一个条目。工具从上到下逐行处理，第一次遇到某行时保留它，之后的所有副本都会被丢弃。不做任何排序，所以结果保持原列表的顺序。
        </P>
        <P>
          结果上方会显示三个计数：<strong>原始行数</strong>、<strong>唯一行数</strong> 和{" "}
          <strong>已移除重复项</strong>。清理后的列表显示在{" "}
          <strong>输出（已移除重复项）</strong> 中，并带有复制按钮。<strong>重置</strong>{" "}
          会清空两个字段。
        </P>
        <Pre label="输入">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="输出（默认，不区分大小写）">{`
apple
banana
cherry
`}</Pre>
        <P>
          这里的计数为 6 个原始行、3 个唯一行、移除了 3 个重复项。注意第 3 行的 <C>Apple</C>{" "}
          被丢弃了，因为 <C>apple</C> 先出现：当两行只有大小写不同时，保留的是先出现的那种写法。
        </P>
      </Section>

      <Section title="是否区分大小写">
        <P>
          默认情况下比较会忽略大小写，所以 <C>Apple</C>、<C>apple</C> 和 <C>APPLE</C>{" "}
          算作同一个条目。勾选 <strong>区分大小写</strong>{" "}
          后，它们会被当作不同的行。修改该选项会清空当前结果，之后需要再次点击按钮。
        </P>
        <Table
          caption="同一输入在区分与不区分大小写时的结果"
          head={["模式", "输出", "原始", "唯一", "已移除"]}
          rows={[
            ["默认", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["区分大小写", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          忽略大小写时，会在比较前对每一行调用 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>
          。这只是简单的小写映射，而不是完整的 Unicode 大小写折叠，所以有几组人们认为相同的写法仍会被视为不同：
          <C>Straße</C> 和 <C>STRASSE</C> 是两个不同的行，土耳其语的 <C>İstanbul</C> 和{" "}
          <C>istanbul</C> 也是如此。
        </P>
      </Section>

      <Section title="什么算重复">
        <P>
          除了大小写选项之外，两行必须逐字符完全一致。最常见的意外来自空白字符：
        </P>
        <List>
          <Item>
            <strong>行首和行尾的空格也算数。</strong><C>apple</C>、
            <C>{"apple "}</C>（带行尾空格）和 <C>{" apple"}</C>（带行首空格）是三个不同的行，所以什么都不会被移除。请先用{" "}
            <ToolLink id="whitespace-remover" locale="zh-Hans">空白字符清除器</ToolLink>{" "}
            清理列表并点击“修剪行”，然后再去除重复项。
          </Item>
          <Item>
            <strong>空行也是行。</strong>第一个空行会被保留，之后的空行会像其他重复项一样被移除。输入{" "}
            <C>a</C>、空行、<C>b</C>、空行、<C>c</C> 会得到 <C>a</C>、空行、<C>b</C>、<C>c</C>
            ：5 个原始行、4 个唯一行、移除 1 个。
          </Item>
          <Item>
            <strong>只比较整行。</strong>行内的逗号、制表符和其他分隔符都是该行的一部分。要对逗号分隔的列表去重，请先把每个条目放到单独的一行。
          </Item>
        </List>
      </Section>

      <Section title="用代码完成同样的工作">
        <P>
          当列表存放在文件或脚本中时，下面的写法与本工具一样，会保留第一次出现的行和原有顺序：
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> 也能去除重复项，但它同时会对行进行排序；而单独使用{" "}
          <C>uniq</C> 只会移除相邻的重复行。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          行的比较在你的浏览器中进行。工具不会用你的文本发起任何网络请求，也不会保存它，所以可以放心处理不想上传的邮箱列表、钱包地址列表或日志行。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            列表去重后，可以用 <ToolLink id="line-sorter" locale="zh-Hans">行排序器</ToolLink>{" "}
            按 A 到 Z 或 Z 到 A 排序。
          </Item>
          <Item>
            用 <ToolLink id="list-comparer" locale="zh-Hans">列表比较器</ToolLink>{" "}
            找出只在一个列表中、不在另一个列表中的条目。
          </Item>
          <Item>
            如果你想知道每个条目重复了多少次，而不只是移除重复项，请使用{" "}
            <ToolLink id="word-frequency" locale="zh-Hans">词频统计器</ToolLink>。
          </Item>
          <Item>
            用 <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink>{" "}
            逐行比较两段文本，查看改动了什么。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何去除列表中的重复行？",
      answer:
        "粘贴每行一项的列表，然后点击“移除重复项”。工具会保留每行第一次出现的位置，移除之后的副本，并保持原有顺序。",
    },
    {
      question: "比较区分大小写吗？",
      answer:
        "默认不区分：Apple 和 apple 算作同一行，保留先出现的写法。勾选“区分大小写”后，只有大小写不同的行会被当作不同的条目。",
    },
    {
      question: "为什么有些重复项没有被移除？",
      answer:
        "各行必须逐字符完全一致，所以行首或行尾的一个空格就会让两行变得不同。请先用空白字符清除器修剪各行，然后再去除一次重复项。",
    },
    {
      question: "去除重复项会改变行的顺序吗？",
      answer:
        "不会。各行保持原有顺序，只有后面出现的重复行会被移除。如果需要排序，请另外对结果进行排序。",
    },
  ],
};
