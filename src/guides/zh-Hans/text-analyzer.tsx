import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文本分析器：字数统计、字符统计和阅读时间",
  features: [
    "统计含空白和不含空白的字符数",
    "统计行数和段落数",
    "统计单词总数和唯一单词数",
    "平均单词长度和平均句子长度",
    "类符/形符比（词汇多样性）",
    "可统计任何语言的单词，包括带重音的字母和不用空格分词的文本",
    "最长单词和最短单词",
    "按每分钟 200 个单词估算阅读时间",
    "出现频率最高的 15 个字母和数字",
    "输入时实时更新，在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="分析一段文本">
        <P>
          在 <strong>输入要分析的文本</strong> 中输入或粘贴内容。只要有文本，统计结果就会立即出现在输入框下方，并且每次按键都会更新；无需点击任何按钮。结果分为三组：
        </P>
        <List>
          <Item>
            <strong>基本计数</strong>：字符数、字符数（不含空格）、行数和段落数。
          </Item>
          <Item>
            <strong>单词统计</strong>：单词总数、唯一单词数、平均单词长度、类符/形符比、最长单词、最短单词、平均句子长度和阅读时间。
          </Item>
          <Item>
            <strong>字符频率分布</strong>：最常见的 15 个字母和数字，每个都带有一个条形图、出现次数，以及在所有字母和数字中所占的比例。
          </Item>
        </List>
        <P>下面是工具对一段两个段落的短文本给出的结果：</P>
        <Pre label="输入要分析的文本">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="示例文本的统计结果"
          head={["指标", "值"]}
          rows={[
            ["字符数", "81"],
            ["字符数（不含空格）", "66"],
            ["行数", "3"],
            ["段落数", "2"],
            ["单词总数", "15"],
            ["唯一单词数", "12"],
            ["平均单词长度", "4.20"],
            ["类符/形符比", "80.0%"],
            ["最长单词", "paragraph（9 字符）"],
            ["最短单词", "a（1 字符）"],
            ["平均句子长度", "5.0 单词"],
            ["阅读时间", "1 分钟"],
            ["最常见的字母", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="每个数字是如何统计的">
        <Table
          caption="统计规则"
          head={["指标", "规则"]}
          rows={[
            ["字符数", "按你看到的样子统计每个字符，包括空格和换行；一个 emoji 计为 1"],
            ["字符数（不含空格）", "字符数减去空格、制表符和换行"],
            ["行数", "换行数加一，所以末尾的换行会多出一个空行"],
            ["段落数", "由至少一个空行分隔的文本块"],
            ["单词", "Unicode 分词：任何文字中的字母和数字，单词内部的撇号、连字符和小数点会保留在单词中"],
            ["唯一单词数", "不重复的单词，不区分大小写：The 和 the 算作同一个单词"],
            ["句子", "Unicode 分句，所以 3.14、e.g. 以及 Mr. 和 Dr. 这样的称谓不会结束句子"],
            ["阅读时间", "单词总数除以 200，向上取整到整分钟"],
            ["字符频率", "任何文字中的字母和数字，统一大小写后取前 15 个"],
          ]}
        />
        <P>
          <strong>类符/形符比</strong> 是唯一单词数（类符）除以单词总数（形符），以百分比表示。它是衡量{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">词汇多样性</Ext>{" "}
          的一个简单指标，与{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">词汇密度</Ext>{" "}
          不同，后者统计的是实词（名词、动词、形容词）在全部单词中的占比。文本越长，这个比值越低，因为常用词会反复出现：同一个单词重复 201 次只得到 0.5%。只在长度相近的文本之间比较它。
        </P>
      </Section>

      <Section title="任何语言中的单词、句子和字符">
        <P>
          单词和句子通过{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          按照{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 文本分段</Ext>{" "}
          规则识别，浏览器在选词和换行时用的也是这套规则。字符也按同样的方式统计，即读者看到的字符。一些例子：
        </P>
        <Table
          caption="常见输入的统计方式"
          head={["输入", "结果", "原因"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "单词总数 2，最长单词 e-mail", "单词内部的撇号和连字符不会拆开单词"],
            [<C key="i">café</C>, "单词总数 1，最长单词 café（4 字符）", "带重音的字母也是字母，无论是预组合形式还是加了组合重音符号"],
            [<C key="i">Привет мир</C>, "单词总数 2，阅读时间 1 分钟", "任何文字都会被统计"],
            [<C key="i">你好世界，我是学生</C>, "单词总数 4", "中文、日文和泰文在没有空格的情况下也会被切分成单词"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "单词总数 5，平均句子长度 5.0 单词", "小数点或缩写不会结束句子"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "单词总数 7，平均句子长度 3.5 单词", "Mr. 和 Dr. 这样的称谓不会结束句子"],
            [<C key="i">😀 👍🏽</C>, "字符数 3，字符数（不含空格）2", "一个 emoji 即使带有肤色修饰，也算一个字符"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "行数 3", "末尾的换行开始了第三行"],
          ]}
        />
        <P>
          由于字符是按屏幕上显示的样子统计的，这些数字可能低于 JavaScript 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          或 HTML <C>maxlength</C> 限制，它们统计的是 UTF-16 码元，一个 emoji 占 2 个或更多。分句功能认识常见的英文缩写；不常见的缩写后面如果跟着大写字母，仍可能被当作新句子的开始。
        </P>
      </Section>

      <Section title="阅读时间">
        <P>
          阅读时间按每分钟 200 个单词计算，并且总是向上取整，所以 1 到 200 个单词显示{" "}
          <strong>1 分钟</strong>，201 个单词显示 <strong>2 分钟</strong>。没有可统计单词的文本显示{" "}
          <strong>0 分钟</strong>。英语成年读者阅读非虚构类文本的速度通常略快于每分钟 200 个单词，所以请把这个数字当作博客文章或 README 的保守估计，而不是精确测量。
        </P>
      </Section>

      <Section title="相关文本工具">
        <List>
          <Item>
            要查看每个单词出现次数的完整表格，请使用{" "}
            <ToolLink id="word-frequency" locale="zh-Hans">词频统计器</ToolLink>。
          </Item>
          <Item>
            要把文本截断到指定的字符数，请使用{" "}
            <ToolLink id="string-truncator" locale="zh-Hans">字符串截断器</ToolLink>。
          </Item>
          <Item>
            要对列表排序或去重，请使用{" "}
            <ToolLink id="line-sorter" locale="zh-Hans">行排序器</ToolLink>。
          </Item>
          <Item>
            要用已知长度的示例文本填充版面，请使用{" "}
            <ToolLink id="lorem-ipsum" locale="zh-Hans">Lorem Ipsum 生成器</ToolLink>。
          </Item>
          <Item>
            要比较两份草稿，请使用 <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          所有统计都在你输入时于浏览器中完成。工具不会用你的文本发起任何网络请求，也不会保存它，所以草稿、合同和内部文档都只留在你的设备上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何统计一段文本的单词数和字符数？",
      answer:
        "把文本粘贴到“输入要分析的文本”。字符数、字符数（不含空格）、行数、段落数和单词总数会立即显示在输入框下方，并随着你的编辑实时更新。",
    },
    {
      question: "阅读时间是怎么计算的？",
      answer:
        "单词总数除以每分钟 200 个单词，再向上取整到整分钟，所以 1 到 200 个单词的任何文本都显示 1 分钟。",
    },
    {
      question: "什么是类符/形符比？",
      answer:
        "它是唯一单词数除以单词总数，以百分比表示，用来衡量词汇的多样性。文本越长它越低，所以只在长度相近的文本之间比较。",
    },
    {
      question: "为什么我的单词数和文字处理软件统计的不一样？",
      answer:
        "本工具使用 Unicode 分词，而不是按空格拆分，所以单独出现的标点、破折号和符号不算单词，而 don't 和 e-mail 各算一个单词。中文和日文文本会被切分成词典中的词，而有些文字处理软件会把每个字符都算作一个单词。",
    },
    {
      question: "emoji 是怎么统计的？",
      answer:
        "每个算一个字符。工具统计的是你看到的字符（字素簇），所以一个 emoji、一面旗帜或一个带肤色的 emoji 都只算一次，尽管 JavaScript 的 String length 会把它算作两个或更多。",
    },
  ],
};
