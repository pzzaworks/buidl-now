import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "文本比较：找出两段文本之间的差异",
  features: [
    "单词级差异，适合普通文章、邮件和合同",
    "字符级差异，适合 ID、哈希和单个字母的拼写错误",
    "新增文本以绿色高亮，删除文本以红色加删除线显示",
    "新增、删除和未变的计数",
    "在浏览器中运行，无需注册账号",
  ],
  body: (
    <>
      <Section title="在线比较两段文本">
        <P>
          把原始文本粘贴到第一个框（<strong>原始文本</strong>），把改动后的版本粘贴到第二个框（
          <strong>修改后的文本</strong>），选择 <strong>单词级别</strong> 或{" "}
          <strong>字符级别</strong>，然后点击 <strong>比较文本</strong>。结果会把两个版本合并显示：新增文本为绿色，删除文本为红色并带删除线，其余部分保持不变。结果上方有三个计数器，分别显示新增、删除和未变部分的数量。
        </P>
        <P>
          它免费使用、无需账号，比较在你的浏览器中进行：工具不会发送或保存你粘贴的文本。
        </P>
      </Section>

      <Section title="如何比较两段文本">
        <List ordered>
          <Item>把原始文本粘贴到 <strong>原始文本</strong>。</Item>
          <Item>把改动后的文本粘贴到 <strong>修改后的文本</strong>。</Item>
          <Item>
            选择 <strong>单词级别</strong>（默认）或 <strong>字符级别</strong>。
          </Item>
          <Item>
            点击 <strong>比较文本</strong>。如果之后切换了模式，需要再次点击以重新计算。
          </Item>
          <Item>
            查看 <strong>差异</strong> 框（绿色为新增，红色带删除线为删除），以及{" "}
            <strong>新增</strong>、<strong>删除</strong> 和 <strong>未变</strong> 计数器。
          </Item>
        </List>
      </Section>

      <Section title="单词、字符还是逐行比较：该用哪一种">
        <P>
          模式决定了什么算作一个变更单位。请根据文本的结构选择合适的模式：
        </P>
        <Table
          caption="比较模式及其最适合的场景"
          head={["模式", "最适合", "示例"]}
          rows={[
            ["单词（本工具）", "普通文章、邮件、合同、发布说明", <C key="w">brown fox</C>],
            ["字符（本工具）", "ID、哈希、单个字母的拼写错误、拼写检查", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="zh-Hans">逐行（Diff 查看器）</ToolLink>,
              "源代码、配置文件、CSV、格式化后的 JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="单词模式">
          <P>
            单词模式把文本拆分成单词和连续的空白，再比较这些词元。被修改的单词会显示为删除旧词、新增新词，这也符合人们阅读句子修改的方式。标点会附着在所属的单词上，所以{" "}
            <C>grey.</C> 和 <C>gray.</C> 是两个不同的单词。
          </P>
        </SubSection>
        <SubSection title="字符模式">
          <P>
            字符模式逐个字符进行比较。当改动发生在单词内部时使用它：拼写错误、发票编号中的某个数字、哈希或地址中的某个字母。用在整句话上时结果可能比较杂乱，因为它也会匹配两个不同单词碰巧共有的单个字母。
          </P>
        </SubSection>
        <SubSection title="逐行模式（Diff 查看器）">
          <P>
            本工具没有逐行模式。代码和配置文件请使用{" "}
            <ToolLink id="diff-viewer" locale="zh-Hans">带行号的逐行比较</ToolLink>
            ：它会把每一行标记为新增 (+) 或删除 (-)，并为两个版本的行编号，当文件有几百行而只改了几行时，这正是你需要的。
          </P>
        </SubSection>
      </Section>

      <Section title="阅读结果">
        <P>
          绿色文本只存在于修改后的版本中（新增）。红色带删除线的文本只存在于原始版本中（删除）。其他所有内容都未变，只出现一次。当一个单词被替换时，先显示删除的单词，再显示新增的单词。
        </P>
        <P>
          下面是单词模式的一个完整示例。其中 <C>[-x-]</C> 表示红色带删除线的文本，
          <C>{"{+x+}"}</C> 表示绿色文本：
        </P>
        <Pre label="单词模式">{`
原始文本：The quick brown fox jumps over the lazy dog.
修改后的文本：The quick red fox jumped over the lazy dog.

结果：The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
统计  新增：2  删除：2  未变：15
`}</Pre>
        <P>
          计数器统计的是部分，而不是文本的行数或字符数。在单词模式下，一个部分是一个单词或一段连续空白，所以 15 个未变部分是 7 个单词加上它们之间的 8 个空格。在字符模式下，每个字符都是一个部分。同样一对短文本可以体现两种模式的区别：
        </P>
        <Pre label="单词与字符">{`
原始文本：The colour is grey.
修改后的文本：The color is gray.

单词级别：The [-colour-]{+color+} is [-grey.-]{+gray.+}
字符级别：The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          单词模式报告两个被替换的单词（2 个新增，2 个删除）。字符模式则精确定位到具体字母：删除了一个 <C>u</C>，一个 <C>e</C>{" "}
          被替换成了 <C>a</C>（1 个新增，2 个删除）。对于 <C>INV-2024-0042</C> 与{" "}
          <C>INV-2024-0043</C> 这样的 ID，字符模式会显示 <C>INV-2024-004[-2-]{"{+3+}"}</C>。
        </P>
      </Section>

      <Section title="比较文件、列表、代码和网页">
        <SubSection title="两个文本文件">
          <P>
            工具不会打开文件。在编辑器中打开每个文件，复制其内容并粘贴到两个输入框中即可。这适用于任何纯文本格式：.txt、.md、.csv、日志、字幕。Word 或 PDF 文档需要先把其中的文本复制出来。
          </P>
        </SubSection>
        <SubSection title="两个列表（顺序无关）">
          <P>
            文本比较会考虑顺序：相同的条目换了顺序也会显示为改动。要找出某个列表中缺少哪些邮箱、SKU 或地址，请改用{" "}
            <ToolLink id="list-comparer" locale="zh-Hans">列表比较器</ToolLink>
            。它会返回只在列表 1 中、只在列表 2 中以及两者都有的条目。
          </P>
        </SubSection>
        <SubSection title="代码和配置文件">
          <P>
            代码是按行组织的，所以逐行比较更便于审阅。请使用{" "}
            <ToolLink id="diff-viewer" locale="zh-Hans">Diff 查看器</ToolLink>。对于编译后的智能合约，
            <ToolLink id="bytecode-differ" locale="zh-Hans">字节码比较器</ToolLink>{" "}
            会比较 EVM 字节码，并把末尾的编译器元数据单独分开，因为即使逻辑相同，这部分也常常不同。
          </P>
        </SubSection>
        <SubSection title="两个网页">
          <P>
            工具不会抓取 URL。复制每个页面的可见文本（如果你关心标记，也可以复制页面源代码），然后粘贴两个版本即可。复制两次部署的页面源代码，是快速发现某个 meta 标签或脚本被改动的好办法。
          </P>
        </SubSection>
        <SubSection title="JSON 和 XML">
          <P>
            数据相同的两个 JSON 或 XML 文档，可能只是空格和换行不同。先用{" "}
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink> 或{" "}
            <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>{" "}
            处理两份文档，让它们采用相同的排版，再比较格式化后的输出，最好在 Diff 查看器中逐行比较。
          </P>
        </SubSection>
      </Section>

      <Section title="设计上保护隐私：在你的浏览器中处理">
        <P>
          比较由页面中运行的普通 JavaScript 完成。工具不会用你的文本发起任何网络请求，不会保存它，也不会创建分享链接，所以你粘贴的草稿、合同或客户数据既不会被发送给工具，也不会被它保存。无需登录，也无需安装任何东西。关闭或重新加载标签页会清空两个输入框。
        </P>
      </Section>

      <Section title="比较是如何进行的">
        <P>
          工具会计算两个词元列表的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            最长公共子序列
          </Ext>
          （LCS）：单词模式下是单词和连续空白，字符模式下是字符。属于这个公共子序列的词元是未变的。原始文本中不属于它的词元是删除，修改后文本中不属于它的词元是新增。这与经典的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>{" "}
          工具背后的思路相同，只是作用于单词或字符，而不是行。匹配是精确的，所以大小写和空格都会计入。
        </P>
      </Section>

      <Section title="值得了解的限制">
        <List>
          <Item>
            <strong>大小。</strong>LCS 会为每一对词元在表中填一个单元格，所以计算量随两边长度的乘积增长。字符模式下两段 5,000 个字符的文本意味着约 2500 万个单元格。几页文本没有问题；非常大的输入会变慢，甚至可能让标签页卡死。单词模式能处理的文本比字符模式更长。
          </Item>
          <Item>
            <strong>没有忽略选项。</strong>没有忽略大小写或忽略空白的开关：<C>Hello</C> 和{" "}
            <C>hello</C> 不同，一个空格和两个空格也不同。请先用{" "}
            <ToolLink id="case-converter" locale="zh-Hans">命名格式转换器</ToolLink> 或{" "}
            <ToolLink id="whitespace-remover" locale="zh-Hans">空白字符清除器</ToolLink>{" "}
            把两段文本规范化。
          </Item>
          <Item>
            <strong>不能合并或保存。</strong>工具只显示差异；它不会合并版本、保留历史记录或为比较结果创建链接。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线比较两段文本？",
      answer:
        "把原文粘贴到“原始文本”，把改动后的版本粘贴到“修改后的文本”，选择“单词级别”或“字符级别”，然后点击“比较文本”。新增文本显示为绿色，删除文本显示为红色并带删除线，计数器会显示新增、删除和未变部分的数量。",
    },
    {
      question: "比较时我的文本会被上传或保存吗？",
      answer:
        "不会。比较以 JavaScript 的形式在你的浏览器中运行。工具不会把你的文本发送到服务器，不会保存它，也不会创建分享链接。",
    },
    {
      question: "单词比较和字符比较有什么区别？",
      answer:
        "单词模式比较整个单词，所以被修改的单词会显示为删除一个单词、新增一个单词。字符模式比较单个字符，能精确定位被修改的字母或数字，适合 ID、哈希和拼写错误，但用在普通文章上会比较杂乱。",
    },
    {
      question: "可以在线比较两个文件吗？",
      answer:
        "可以，方法是粘贴它们的内容：打开每个文件，复制文本并粘贴到两个输入框中。工具本身不会上传或打开文件。对于代码或配置文件，Diff 查看器可以显示带行号的逐行比较。",
    },
    {
      question: "如何比较两个列表并找出缺少的条目？",
      answer:
        "使用列表比较器，它不考虑顺序，会返回只在列表 1 中、只在列表 2 中以及两者都有的条目。文本比较对顺序敏感，所以会把调整了顺序的条目报告为改动。",
    },
    {
      question: "可以比较两个网页吗？",
      answer:
        "不能通过 URL 比较：工具不会抓取页面。复制每个页面的可见文本或页面源代码，粘贴两个版本即可查看改动了什么。",
    },
    {
      question: "有大小限制吗？",
      answer:
        "没有固定的限制，但比较会在你的浏览器中构建一张表，其大小是两个输入长度的乘积。几页文本能很快比较完；非常长的输入，尤其是在字符模式下，会变慢甚至让标签页卡死。",
    },
    {
      question: "会忽略大小写或多余的空格吗？",
      answer:
        "不会。匹配是精确的，所以字母大小写或空格数量的变化都算作差异。如果这些变化对你不重要，请先用命名格式转换器或空白字符清除器把两段文本规范化。",
    },
  ],
};
