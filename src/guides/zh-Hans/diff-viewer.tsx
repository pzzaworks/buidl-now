import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff 查看器：逐行比较两段文本",
  features: [
    "逐行比较，两个版本都显示行号",
    "逐词比较，行内高亮显示差异",
    "新增、删除和未变的计数",
    "一键交换原始文本和修改后文本",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="比较同一文本的两个版本">
        <P>
          把旧版本粘贴到 <strong>原始文本</strong>，新版本粘贴到{" "}
          <strong>修改后文本</strong>。在 <strong>差异模式</strong> 下保持{" "}
          <strong>逐行</strong>（默认）或选择 <strong>逐词</strong>，然后点击{" "}
          <strong>比较</strong>。<strong>交换</strong> 会对调两个输入，<strong>重置</strong>{" "}
          会清空所有内容。结果显示出来之后，<strong>交换</strong>{" "}
          和模式按钮会立即重新计算，因此结果始终与当前输入和所选模式一致。
        </P>
        <P>
          结果分为两部分。<strong>统计</strong> 显示新增、删除和未变的条目数（逐行模式下按行计，逐词模式下按词计）。<strong>差异</strong>{" "}
          显示合并后的视图：新增内容为绿色，删除内容为红色，其余保持原样。
        </P>
        <P>
          逐行模式下每一行有四列：原始文本中的行号、修改后文本中的行号、<C>+</C> 或 <C>-</C>{" "}
          标记，以及该行内容。下面是一个小配置文件，其中一个值被修改，末尾追加了一行：
        </P>
        <Table
          caption="两个配置文件的逐行差异"
          head={["原始", "修改后", "", "行"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          这对文件的统计结果为 <strong>新增：2</strong>、<strong>删除：1</strong>、
          <strong>未变：2</strong>。
        </P>
      </Section>

      <Section title="差异是如何计算的">
        <P>
          工具会找出两个输入的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            最长公共子序列
          </Ext>
          （LCS）：即按相同顺序同时出现在两边的最大一组行（或词元）。原始文本中不属于它的内容都算删除，修改后文本中不属于它的内容都算新增。经典的 Unix{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>{" "}
          背后也是同样的思路。
        </P>
        <P>阅读输出时，有几个结论值得了解：</P>
        <List>
          <Item>
            没有“已修改行”这种类型。被改动的行会显示为一行删除加一行新增，就像上面的{" "}
            <C>port=8080</C> 和 <C>port=9090</C>。
          </Item>
          <Item>
            行按字符串精确比较。大小写、缩进和行尾空格都会计入，所以 <C>x</C> 与后面跟两个空格的{" "}
            <C>x</C> 会得到一次删除和一次新增。
          </Item>
          <Item>
            LCS 表为每一对行分配一个单元格，所以计算量随两边行数的乘积增长。几千行的文件没有问题；非常大的文件会让页面变慢。
          </Item>
        </List>
      </Section>

      <Section title="逐行与逐词">
        <P>
          <strong>逐行</strong> 适合代码、配置文件、CSV 以及其他以行为变更单位的内容。两边都会显示行号，便于在编辑器中定位改动。
        </P>
        <P>
          <strong>逐词</strong> 按连续的空白字符拆分两段文本，再对得到的词元做比较，因此适合普通文章、提交信息和单独的长行。结果是一整块文本：删除的词显示为红色并带删除线，新增的词显示为绿色。比较{" "}
          <C>the quick brown fox</C> 和 <C>the quick red fox</C> 时，<C>brown</C> 被标为删除，
          <C>red</C> 被标为新增。
        </P>
        <P>
          统计只计算词。这个例子的结果是 <strong>新增：1</strong>、<strong>删除：1</strong>{" "}
          和 <strong>未变：3</strong>，即 <C>the</C>、<C>quick</C> 和 <C>fox</C>。词与词之间的空白仍会参与比较并保留在输出中，所以仅有空格变化时会被高亮，但不会计入计数：用一个空格分隔的{" "}
          <C>a</C> 和 <C>b</C>，与用两个空格分隔的同样两个词相比，结果是 0 新增、0 删除、2 未变。逐词模式不显示行号。如果要比较字符级别的差异，例如哈希或 ID 中错了一个字母，请使用{" "}
          <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink> 的字符模式。
        </P>
      </Section>

      <Section title="边界情况和意外结果">
        <List>
          <Item>
            <strong>末尾换行。</strong>输入按换行符拆分，所以以换行结尾的文本会多出一个空的最后一行。把 <C>a</C>、<C>b</C>{" "}
            加末尾换行与不带末尾换行的同样两行比较，会得到一次删除：空的第 3 行。
          </Item>
          <Item>
            <strong>一侧为空。</strong>空的输入框没有任何行。原始文本为空、修改后文本为{" "}
            <C>hello</C> 时，只会得到一次新增，别无其他。
          </Item>
          <Item>
            <strong>换行符。</strong>浏览器会把文本框中的换行统一成 LF，所以使用 Windows CRLF 换行的文件与使用 Unix LF 换行的同一文件比较结果完全相同。要检查换行符，请在命令行使用{" "}
            <C>git diff</C> 或 <C>file</C>。
          </Item>
          <Item>
            <strong>比较之后再编辑。</strong>在任一输入框中输入不会更新结果，需要再次点击{" "}
            <strong>比较</strong>。<strong>交换</strong> 和模式按钮则会更新结果：把 <C>a</C> 与{" "}
            <C>a</C>、<C>b</C> 交换后，一次新增会变成一次删除。
          </Item>
          <Item>
            <strong>格式带来的噪音。</strong>重新格式化的 JSON 或调整了顺序的行会显示为大量改动。先用{" "}
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
            把两边格式化成一致的样式，用{" "}
            <ToolLink id="whitespace-remover" locale="zh-Hans">空白字符清除器</ToolLink>{" "}
            去掉多余的空格，或者在顺序无关紧要时用{" "}
            <ToolLink id="line-sorter" locale="zh-Hans">行排序器</ToolLink> 给两个列表排序。
          </Item>
        </List>
      </Section>

      <Section title="命令行中的同一份差异">
        <P>
          逐行视图包含的信息与{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            统一格式 diff
          </Ext>{" "}
          相同。对于上面的配置示例，<C>diff -u a.conf b.conf</C> 会在两行文件头之后输出这个片段：
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git 可以用 <C>--no-index</C> 比较任意两个文件，无论是否被跟踪；
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> 则能在终端中显示逐词视图：
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="隐私与相关工具">
        <P>
          比较完全在你的浏览器中进行。你粘贴的文本不会被上传或保存，因此可以放心比较私密的配置文件或尚未发布的草稿。
        </P>
        <P>
          如果要把两个列表当作集合比较（只在 A 中、只在 B 中或两者都有的条目），请使用{" "}
          <ToolLink id="list-comparer" locale="zh-Hans">列表比较器</ToolLink>。对于已部署的智能合约，
          <ToolLink id="bytecode-differ" locale="zh-Hans">字节码比较器</ToolLink> 可以比较编译后的代码。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何比较两段文本并查看改了什么？",
      answer:
        "把旧版本粘贴到“原始文本”，新版本粘贴到“修改后文本”，选择“逐行”或“逐词”，然后点击“比较”。删除的行或词显示为红色，新增的显示为绿色，“统计”框会计算新增、删除和未变的条目数。",
    },
    {
      question: "为什么修改过的一行会显示为一次删除和一次新增？",
      answer:
        "差异基于两段文本的最长公共子序列构建，两行要么完全相同，要么不同。被修改的行并不同时存在于两段文本中，所以会被列为从原始文本中删除、在修改后文本中新增。",
    },
    {
      question: "应该用逐行模式还是逐词模式？",
      answer:
        "代码、配置文件和数据适合用“逐行”，这样两个版本都有行号。普通文章或单独的长行适合用“逐词”，否则改动一个词就会让整行都被标为不同。",
    },
    {
      question: "为什么差异中会显示一个空行被删除？",
      answer:
        "文本按换行符拆分，所以以换行结尾的文本会有一个空的最后一行，而另一个版本可能没有。去掉其中一边的末尾换行，或者忽略这一行即可。",
    },
    {
      question: "我的文本会被发送到服务器吗？",
      answer:
        "不会。差异在你的浏览器中计算，文本不会被上传或保存。",
    },
  ],
};
