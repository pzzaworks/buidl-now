import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum 生成器：按段落、句子或单词生成占位文本",
  features: [
    "按段落、句子或单词生成占位文本",
    "可选择生成的数量，范围为 1 到 100",
    "可选的经典开头：Lorem ipsum dolor sit amet",
    "一键复制生成的文本",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="生成占位文本">
        <P>
          设置 <strong>数量</strong>，选择 <strong>类型</strong>（
          <strong>段落</strong>、<strong>句子</strong> 或 <strong>单词</strong>），然后点击{" "}
          <strong>生成 Lorem Ipsum</strong>。结果会显示在 <strong>生成的文本</strong>{" "}
          中，并带有复制按钮。页面打开时默认选中 3 个段落，并勾选了{" "}
          <strong>以 &quot;Lorem ipsum dolor sit amet&quot; 开头</strong>{" "}
          选项，所以点一下就能得到三个以熟悉方式开头的段落。
        </P>
        <P>
          每次点击都会生成新的文本。单词从经典段落的词汇表中随机挑选（共 62 个拉丁语单词，例如{" "}
          <C>dolor</C>、<C>tempor</C> 和 <C>exercitation</C>），所以输出看起来像 Lorem
          Ipsum，但不会逐字重复原文。
        </P>
      </Section>

      <Section title="段落、句子和单词">
        <Table
          caption="每种类型生成的内容"
          head={["类型", "数量的含义", "输出的形式"]}
          rows={[
            ["段落", "段落数", "每段 3 到 6 个句子，段落之间以空行分隔"],
            ["句子", "句子数", "每句 5 到 14 个单词，首字母大写，以句点结尾，句子之间以空格连接"],
            ["单词", "单词数", "单词之间以空格分隔，第一个单词首字母大写，末尾加句点"],
          ]}
        />
        <P>
          随机句子中不含逗号，同一个单词也可能连续出现两次。用来检查布局没有问题，但这意味着细看时文本不会像真正的文章。
        </P>
      </Section>

      <Section title="经典开头">
        <P>
          勾选 <strong>以 &quot;Lorem ipsum dolor sit amet&quot; 开头</strong>{" "}
          后，输出会以那句广为人知的第一句话开头。能得到多少取决于类型：
        </P>
        <List>
          <Item>
            <strong>句子</strong>：第一句始终是{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C>
            ，其余句子是随机的。数量为 1 时正好得到这一句。
          </Item>
          <Item>
            <strong>段落</strong>：第一段以同一句话开头，后面跟着三个随机句子。之后的段落完全随机。
          </Item>
          <Item>
            <strong>单词</strong>：前五个单词取自开头，并按数量截断，所以 3 个单词得到{" "}
            <C>Lorem ipsum dolor.</C>，5 个单词得到 <C>Lorem ipsum dolor sit amet.</C>。从 6
            个单词开始，随机单词会接在原句的逗号后面：
          </Item>
        </List>
        <Pre label="单词，数量 7（最后两个单词是随机的）">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          取消勾选该选项，就能得到从第一个单词起就随机的文本。当同一页面上有多处占位文本、不希望它们都以同样方式开头时，这很有用。
        </P>
      </Section>

      <Section title="数量限制">
        <P>
          数量必须是 1 到 100 之间的整数。输入框为空、<C>0</C>、负数、<C>2.5</C>{" "}
          这样的小数，或者手动输入大于 100 的数字时，输入框下方会显示{" "}
          <strong>请输入 1 到 100 之间的整数。</strong>，并且不会生成文本。如果需要超过 100
          个段落，可以生成两次后把结果合并。
        </P>
      </Section>

      <Section title="Lorem Ipsum 的来历">
        <P>
          Lorem Ipsum 是打乱的拉丁文，取自西塞罗的 <em>De finibus bonorum et malorum</em>（公元前
          45 年）。20 世纪 60 年代，它通过 Letraset 转印纸作为填充文本传播开来，之后又进入桌面排版软件，至今仍是许多设计工具中的默认占位文本。由于它无法阅读，人们会关注排版和布局，而不是内容。有关历史和原文，请参阅{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">维基百科上的 Lorem ipsum 条目</Ext>。
        </P>
        <P>
          占位文本也有局限。真实文案通常更长或更短，在某些语言中单词更长，还包含标题、列表和链接。上线之前，请替换所有占位文本：在线页面上遗留 Lorem
          Ipsum 是一个常见错误，屏幕阅读器还会把它当作无意义的内容读出来。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink>{" "}
            检查占位文本或真实文案的长度、字数和阅读时间。
          </Item>
          <Item>
            用 <ToolLink id="string-truncator" locale="zh-Hans">字符串截断器</ToolLink>{" "}
            把文本截断为固定的字符数。
          </Item>
          <Item>
            如果需要随机标识符或测试字符串而不是文章，请使用{" "}
            <ToolLink id="random-string-generator" locale="zh-Hans">随机字符串生成器</ToolLink>。
          </Item>
          <Item>
            把文本放进 Markdown 草稿，并用{" "}
            <ToolLink id="markdown-preview" locale="zh-Hans">Markdown 预览</ToolLink>{" "}
            查看效果。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          文本在你的浏览器中通过 JavaScript 的 <C>Math.random()</C>{" "}
          生成，不会发送到服务器，也不会被存储。<C>Math.random()</C>{" "}
          用来生成填充文本没有问题，但不适合任何需要保密的内容，例如密码或密钥。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何生成 Lorem Ipsum 文本？",
      answer:
        "输入数量，选择段落、句子或单词，然后点击“生成 Lorem Ipsum”。文本会显示在“生成的文本”中，并带有复制按钮。再次点击按钮即可得到新的随机版本。",
    },
    {
      question: "生成的段落有多长？",
      answer:
        "每个随机段落有 3 到 6 个句子，每个句子有 5 到 14 个单词。带经典开头的第一段有 4 个句子：Lorem ipsum dolor sit amet, consectetur adipiscing elit. 后面跟着三个随机句子。",
    },
    {
      question: "能生成不以 Lorem ipsum 开头的文本吗？",
      answer:
        "可以。生成前取消勾选“以 \"Lorem ipsum dolor sit amet\" 开头”，输出就会从第一个单词起随机生成。",
    },
    {
      question: "Lorem Ipsum 是什么意思？",
      answer:
        "它是打乱的拉丁文，取自西塞罗写于公元前 45 年的 De finibus bonorum et malorum。大部分单词是拉丁语，有些被截短了，生成的文本没有任何含义，而这正是目的所在：读者会关注布局，而不是内容。",
    },
  ],
};
