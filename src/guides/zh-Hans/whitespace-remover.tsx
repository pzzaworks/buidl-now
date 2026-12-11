import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "空白字符清除器：修剪、合并或删除空格",
  features: [
    "去除每一行开头和结尾的空白字符",
    "删除所有空白字符，包括制表符和换行符",
    "标准化：把连续的空白合并为一个，并删除空行",
    "能处理制表符和不换行空格",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="清理空白字符的三种方式">
        <P>
          把文本粘贴到 <strong>输入文本</strong>{" "}
          中，然后点击三个按钮之一。每个按钮都从你的原始输入开始处理，所以你可以依次尝试并比较结果。结果会出现在{" "}
          <strong>输出</strong> 中并带有复制按钮；<strong>重置</strong> 会清空所有内容。
        </P>
        <Table
          caption="每个按钮的作用"
          head={["按钮", "改变什么", "保留什么"]}
          rows={[
            [
              <strong key="b">修剪行</strong>,
              "移除每一行开头和结尾的空格和制表符",
              "换行、空行以及行内的空白",
            ],
            [
              <strong key="b">全部移除</strong>,
              "删除每一个空白字符：空格、制表符和换行符",
              "只保留可见字符，全部连在一起",
            ],
            [
              <strong key="b">标准化</strong>,
              "修剪每一行，把任何连续的空白变成一个空格，并移除空行",
              "每个非空输入行对应一行，单词之间只有一个空格",
            ],
          ]}
        />
      </Section>

      <Section title="每种模式的示例">
        <P>
          下面的输入中，单词之间有四个连续的空格，行尾有空格，有一个空行，第三行的开头和中间各有一个制表符。为了让不可见的字符显示出来，<C>·</C>{" "}
          表示空格，<C>→</C> 表示制表符：
        </P>
        <Pre label="输入">{visible(whitespaceExample.input)}</Pre>
        <Pre label="修剪行">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="全部移除">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="标准化">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          修剪行没有改动那四个空格和行内的制表符，并保留了空行。标准化把两者都替换成了一个空格，并删除了空行。全部移除则把所有内容连成了一个词。
        </P>
      </Section>

      <Section title="哪些字符算作空白">
        <P>
          本工具使用 JavaScript 自身的定义：行首和行尾用 <C>trim()</C>，其他部分用正则表达式的{" "}
          <C>\s</C>{" "}
          字符类。两者都涵盖空格、制表符、换行符、回车符、换页符、垂直制表符、不换行空格（U+00A0）以及其他 Unicode 空格分隔符。完整列表见{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript 空白字符表</Ext> 和{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN 的字符类页面
          </Ext>
          。
        </P>
        <P>
          从网页或文字处理软件复制的文本无法匹配，常见原因之一就是不换行空格：它们看起来像普通空格，却是另一个字符。三种模式都把它们当作空白处理，所以标准化会把两个连续的不换行空格变成一个普通空格。
        </P>
        <P>
          零宽空格（U+200B）在 JavaScript 中<strong>不算</strong>空白，任何模式都会把它原样保留。如果某个值在清理后仍然无法匹配，很可能就是这类不可见字符造成的；
          <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink>{" "}
          可以把它显示为 <C>{"​"}</C>。
        </P>
      </Section>

      <Section title="什么时候用哪一种">
        <List>
          <Item>
            <strong>修剪行</strong>{" "}
            适用于复制时带有多余缩进或行尾空格的列表和配置值，且行结构必须保持原样的情况。
          </Item>
          <Item>
            <strong>标准化</strong>{" "}
            适用于文章和复制来的段落：双空格、制表符和空行都没了，但单词之间仍然分开。
          </Item>
          <Item>
            <strong>全部移除</strong>{" "}
            适用于本不应包含任何空白的值，例如十六进制字符串、Base64 数据块或被拆成多行的钱包地址。不要对句子使用它，因为单词会连在一起。
          </Item>
        </List>
        <P>
          这些模式都不会智能地处理代码缩进：标准化和修剪行会移除开头的缩进，这会破坏 Python 或 YAML。处理代码请改用格式化工具。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          三种操作都在你的浏览器中运行。本工具不会携带你的文本发起任何网络请求，也不会存储它。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            修剪之后用 <ToolLink id="remove-duplicates" locale="zh-Hans">去除重复行</ToolLink>{" "}
            处理，这样只在行尾空格上有差别的行会合并为一行。
          </Item>
          <Item>
            在清理前后用 <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink>{" "}
            统计字符数和单词数。
          </Item>
          <Item>
            用 <ToolLink id="slug-generator" locale="zh-Hans">Slug 生成器</ToolLink>{" "}
            把标题转换为 URL slug，它同样会替换空格。
          </Item>
          <Item>
            用 <ToolLink id="case-converter" locale="zh-Hans">命名格式转换器</ToolLink>{" "}
            改变清理后文本的大小写。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何删除单词之间多余的空格？",
      answer:
        "粘贴文本，然后点击“标准化”。每一串连续的空格或制表符都会变成一个空格，每一行都会被修剪，空行会被移除。",
    },
    {
      question: "如何删除包括换行在内的所有空白字符？",
      answer:
        "点击“全部移除”。它会删除每一个空白字符，包括空格、制表符、换行符和不换行空格，并把剩下的内容连成一行。",
    },
    {
      question: "“修剪行”会移除空行吗？",
      answer:
        "不会。“修剪行”只移除每一行开头和结尾的空白，并保留空行。“标准化”才会移除空行。",
    },
    {
      question: "为什么清理后我的文本里仍然有不可见字符？",
      answer:
        "它很可能是零宽空格（U+200B）或类似的格式字符。JavaScript 不把这些字符算作空白，所以任何模式都不会移除它们。",
    },
  ],
};
