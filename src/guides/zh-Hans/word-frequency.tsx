import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "词频统计工具",
  features: [
    "边输入边统计每个单词出现的次数",
    "按排名列出，附带次数、百分比和条形图",
    "可选过滤 119 个常见英文停用词",
    "默认不区分大小写，也可以选择区分大小写",
    "最小单词长度过滤",
    "支持带重音的字母和任何文字",
    "显示前 1 到 500 个单词",
  ],
  body: (
    <>
      <Section title="统计词频">
        <P>
          把文本粘贴到 <strong>文本输入</strong> 中。统计结果会边输入边更新。两个方框分别显示 <strong>单词总数</strong> 和 <strong>唯一单词数</strong>，{" "}
          <strong>词频</strong> 列表按从最常见到最少见的顺序为单词排名，每个单词都附有出现次数、占总数的比例，以及一个以排名第一的单词为基准缩放的条形。
        </P>
        <P>有四项设置会影响结果：</P>
        <List>
          <Item>
            <strong>显示前 N 个单词</strong>：列出多少行，默认为 25，最多 500。上方的总数始终涵盖所有单词。
          </Item>
          <Item>
            <strong>最小单词长度</strong>：跳过短于该长度的单词，默认为 1。
          </Item>
          <Item>
            <strong>忽略常见词（the、and、is 等）</strong>，默认开启：排除 119 个常见英文停用词。
          </Item>
          <Item>
            <strong>区分大小写</strong>，默认关闭：关闭时，<C>Cat</C> 和 <C>cat</C>{" "}
            会合并计数并以小写列出。开启时，它们会分别计数，并按原样列出。
          </Item>
        </List>
      </Section>

      <Section title="完整示例">
        <Pre label="文本">{wordFrequencySample}</Pre>
        <P>使用默认设置时，结果为 16 个单词，其中 12 个唯一单词：</P>
        <Table
          caption="默认设置下的高频单词"
          head={["排名", "单词", "次数", "占比"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>从中可以看出单词计数的几个特点：</P>
        <List>
          <Item>
            <strong>百分比是相对于参与计数的单词而言的。</strong>停用词会先被移除，所以 16 个中的 2 个是 12.5%。取消勾选停用词选项后，<C>the</C> 会以 26 个单词中的 5 个、19.2% 排在第一位。
          </Item>
          <Item>
            <strong>次数相同时保持首次出现的顺序。</strong><C>cat</C>、<C>hat</C>、
            <C>cats</C> 和 <C>42</C> 都出现了两次，按它们首次出现的顺序列出。
          </Item>
          <Item>
            <strong>不做词干提取。</strong><C>cat</C>、<C>cats</C> 和 <C>cat&apos;s</C>{" "}
            是三个不同的单词，<C>hat</C> 和 <C>hats</C> 也是如此。
          </Item>
          <Item>
            <strong>数字也算作单词</strong>，所以 <C>42</C> 会出现在列表中。把最小单词长度提高到 4，就只剩下 <C>cats</C>（2）、<C>cat&apos;s</C>、
            <C>cat-lovers</C>、<C>rule</C> 和 <C>hats</C>：共 6 个单词，5 个唯一单词。
          </Item>
        </List>
      </Section>

      <Section title="如何切分单词">
        <P>
          单词通过 Unicode 单词分段来识别，这与浏览器在双击时选中一个单词所用的规则相同。任何文字中的字母和数字都属于单词，其余内容都是分隔符。因此：
        </P>
        <List>
          <Item>
            缩写和所有格保持完整：<C>cat&apos;s</C>、<C>don&apos;t</C>。
          </Item>
          <Item>
            带连字符的复合词保持完整：<C>Cat-lovers</C> 是一个单词，列为{" "}
            <C>cat-lovers</C>。
          </Item>
          <Item>
            逗号、句号、冒号和双引号等标点永远不会附着在单词上。
          </Item>
          <Item>
            <strong>带重音的字母和其他文字都是单词的一部分。</strong>
            <C>Café naïve résumé café</C> 得到 <C>café</C>（2）、<C>naïve</C> 和 <C>résumé</C>，
            <C>Привет мир, привет</C> 得到 <C>привет</C>（2）和 <C>мир</C>。以单独的组合符号输入的重音，与预组合字母算作同一个单词。
          </Item>
        </List>
      </Section>

      <Section title="停用词与大小写">
        <P>
          停用词是简短而高频的词，例如冠词、代词、介词和助动词（<C>the</C>、<C>and</C>、<C>is</C>、<C>of</C>、<C>you</C>、
          <C>would</C>）。把它们过滤掉，文本的主题词就会排到前面，这通常正是关键词检查和内容分析所需要的。该列表仅包含英文。
        </P>
        <P>
          停用词匹配时不区分大小写，即使开启了 <strong>区分大小写</strong>{" "}
          也是如此，所以句首大写的 <C>The</C> 会像{" "}
          <C>the</C> 一样被过滤。在上面的示例中，区分大小写模式下仍然统计出 16 个单词、12 个唯一单词；唯一的区别是 <C>Cat-lovers</C> 保留了大写字母。当你需要把人名或缩写词与普通单词区分开时，请开启区分大小写。
        </P>
      </Section>

      <Section title="适用场景">
        <List>
          <Item>找出草稿、README 或发布说明中用得过多的词。</Item>
          <Item>检查着陆页或文章实际强调了哪些术语。</Item>
          <Item>
            找出粘贴进来的一列数据中最常见的值，例如状态码、标签或事件名称。
          </Item>
        </List>
        <P>
          所有处理都在你输入时于浏览器中完成；文本不会被发送到任何地方，也不会被存储。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink>，用于统计字符数、单词数、句子数和行数。
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="zh-Hans">去除重复行</ToolLink>，用于获取列表中不重复的值。
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="zh-Hans">行排序</ToolLink>，按 A 到 Z 或 Z 到 A 排序。
          </Item>
          <Item>
            如果你想对大小写统一的文本进行区分大小写的统计，可以先用{" "}
            <ToolLink id="case-converter" locale="zh-Hans">转换文本大小写</ToolLink>处理。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何统计每个单词出现的次数？",
      answer:
        "把文本粘贴到输入框中。工具会列出每个单词及其出现次数和占总数的百分比，最常见的排在最前面，并且会边输入边更新。",
    },
    {
      question: "什么是停用词？",
      answer:
        "停用词是非常常见的词，例如 the、and、is 和 of。开启“忽略常见词”后，119 个英文停用词会被排除在计数和百分比之外，让有意义的词更加突出。",
    },
    {
      question: "cat 和 cats 会被算作同一个单词吗？",
      answer:
        "不会。工具不做词干提取，所以单数和复数形式、cat's 这样的所有格以及其他变体都会分别计数。",
    },
    {
      question: "词频统计支持带重音的字母吗？",
      answer:
        "支持。单词通过 Unicode 单词分段来识别，所以 café、naïve 以及西里尔文、希腊文或其他文字中的单词都会被完整计数。停用词列表仅包含英文。",
    },
  ],
};
