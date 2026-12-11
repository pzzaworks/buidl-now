import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "行排序器：按字母顺序排序并去除重复行",
  features: [
    "按升序（A 到 Z）或降序（Z 到 A）排序各行",
    "不区分大小写或区分大小写比较",
    "去除重复行，保留第一次出现的那一行",
    "去除空行和只含空白的行",
    "一键复制排序结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="对一列行进行排序">
        <P>
          把列表粘贴到 <strong>输入文本（每行一项）</strong> 中，选择 <strong>排序方式</strong>，设置三个选项，然后点击{" "}
          <strong>排序行</strong>。结果会出现在 <strong>排序结果</strong>{" "}
          中，并带有复制按钮。在你点击按钮之前不会有任何变化，所以你可以随意更改选项并多次重新排序。
          <strong>重置</strong> 会同时清空输入和输出。
        </P>
        <List>
          <Item>
            <strong>升序（A → Z）</strong> 或 <strong>降序（Z → A）</strong>{" "}
            决定排序方向。页面打开时默认选中升序。
          </Item>
          <Item>
            <strong>区分大小写</strong>（默认关闭）决定 <C>Apple</C> 和 <C>apple</C>{" "}
            是否算作相同的文本，对排序和去重都有效。
          </Item>
          <Item>
            <strong>移除重复项</strong>（默认关闭）只保留每一行第一次出现的那一行。
          </Item>
          <Item>
            <strong>移除空行</strong>（默认开启）会删除空行以及只包含空格或制表符的行。
          </Item>
        </List>
        <P>
          这些步骤总是按相同的顺序执行：先移除空行，再移除重复项，最后才对剩下的行排序。
        </P>
      </Section>

      <Section title="选项如何影响结果">
        <P>下面四个结果都来自同样的六行输入，其中一行是空行：</P>
        <Pre label="输入">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="每种选项组合的排序结果"
          head={["选项", "排序结果"]}
          rows={[
            ["默认（升序，不区分大小写）", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["移除重复项", <C key="o">Apple, banana, cherry</C>],
            ["移除重复项 + 区分大小写", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["移除重复项 + 降序（Z → A）", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          输出是每项一行；表格中用逗号连接只是为了节省空间。有几个细节值得了解：
        </P>
        <List>
          <Item>
            关闭“区分大小写”时，只有大小写不同的行被视为相等，所以它们保持在输入中的顺序：<C>Apple</C>{" "}
            在 <C>apple</C> 之前，<C>banana</C> 在 <C>Banana</C> 之前。
          </Item>
          <Item>
            去重时保留最先遇到的写法。输入中 <C>banana</C> 出现在 <C>Banana</C>{" "}
            之前，所以保留的是小写的那一个。
          </Item>
          <Item>
            开启“区分大小写”时，如果两行除大小写外完全相同，小写的那一行排在首字母大写的那一行之前。这是字典顺序，而不是普通{" "}
            <C>sort</C> 命令使用的 ASCII 顺序，在 ASCII 顺序中所有大写字母都排在所有小写字母之前。
          </Item>
        </List>
      </Section>

      <Section title="排序顺序与排序规则">
        <P>
          各行使用 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          进行比较，它遵循浏览器语言的排序规则。这些规则来自{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>
          ，所以带重音的字母会排在其基本字母旁边（<C>é</C> 靠近 <C>e</C>），而不是排在 <C>z</C>{" "}
          之后。有些语言有自己的规则，例如瑞典语把 <C>å</C> 排在 <C>z</C>{" "}
          之后，所以非英文文本的确切顺序可能取决于浏览器的语言设置。
        </P>
      </Section>

      <Section title="常见的意外情况">
        <List>
          <Item>
            <strong>数字按文本排序。</strong>比较是逐字符进行的，所以 <C>10</C>、<C>9</C>、
            <C>100</C>、<C>2</C> 会变成 <C>10</C>、<C>100</C>、<C>2</C>、<C>9</C>。如果需要按数值排序，请给数字补上前导零（
            <C>002</C>、<C>009</C>、<C>010</C>）。
          </Item>
          <Item>
            <strong>开头的空格会被计入。</strong>各行不会被去除首尾空白，而空格排在字母之前，所以{" "}
            <C>{"  zebra"}</C> 会排在 <C>apple</C> 上面。如果缩进没有意义，请先去掉它。
          </Item>
          <Item>
            <strong>末尾的空格会让去重失效。</strong><C>apple</C> 和 <C>{"apple "}</C>{" "}
            （末尾有一个空格）是不同的行，所以两者都会保留。
          </Item>
          <Item>
            <strong>空行会排到最上面。</strong>如果关闭“移除空行”，升序排序时空行会排在所有内容之前：
            <C>b</C>、空行、<C>a</C> 会得到第一行为空行，后面是 <C>a</C> 和 <C>b</C>。
          </Item>
          <Item>
            <strong>空输入不会产生任何结果。</strong>对空的输入框排序不会显示任何输出，移除空行后变为空的输入也是如此。
          </Item>
        </List>
      </Section>

      <Section title="相关文本工具">
        <List>
          <Item>
            要找出哪些行只出现在一个列表中而不在另一个列表中，请使用{" "}
            <ToolLink id="list-comparer" locale="zh-Hans">列表比较器</ToolLink>。
          </Item>
          <Item>
            要查看文件两个版本之间的变化，请使用{" "}
            <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink> 或{" "}
            <ToolLink id="diff-viewer" locale="zh-Hans">Diff 查看器</ToolLink>。先对两边排序可以隐藏仅仅是顺序调整的变化。
          </Item>
          <Item>
            要统计每个单词在文本中出现的次数，请使用{" "}
            <ToolLink id="word-frequency" locale="zh-Hans">词频统计器</ToolLink>。
          </Item>
          <Item>
            要在排序前统一大小写，请先用{" "}
            <ToolLink id="case-converter" locale="zh-Hans">命名格式转换器</ToolLink> 处理各行。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          排序、去重和移除空行都在你的浏览器中完成。本工具不会把你的列表发送到任何地方，也不会存储它，所以只要你信任当前使用的设备，用它处理邮箱地址、主机名或钱包地址列表都没问题。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何按字母顺序排序各行？",
      answer:
        "粘贴每行一项的文本，保持选中“升序（A → Z）”，然后点击“排序行”。选择“降序（Z → A）”可以倒序排列。结果会出现在“排序结果”中，并带有复制按钮。",
    },
    {
      question: "如何去除重复行？",
      answer:
        "在点击“排序行”之前勾选“移除重复项”。每一行第一次出现的那一行会被保留。关闭“区分大小写”时，只有大小写不同的行也算作重复。",
    },
    {
      question: "为什么 10 排在 2 前面？",
      answer:
        "排序器把各行当作文本逐字符比较，而字符 1 排在 2 之前。要用本工具按数值排序，请给数字补上前导零，让它们长度相同。",
    },
    {
      question: "为什么两行看起来一样却都被保留了？",
      answer:
        "各行按原样精确比较，所以末尾的空格、制表符或另一种空格都会让它们不同。开启“区分大小写”时，大小写的差异也会让两行都被保留。",
    },
  ],
};
