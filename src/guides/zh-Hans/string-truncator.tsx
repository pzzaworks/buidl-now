import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "字符串截断器：用省略号缩短文本",
  features: [
    "把文本截断到最大长度，省略号也计入长度",
    "省略号可放在末尾、中间或开头",
    "可选遵循单词边界，避免把单词切成两半",
    "可自定义省略字符，例如 …",
    "实时显示输入和输出长度，emoji 按一个字符计算",
    "一键复制结果",
  ],
  body: (
    <>
      <Section title="截断字符串">
        <P>
          把文本粘贴到<strong>文本输入</strong>中，并设置<strong>最大长度</strong>（默认 50）。输入时结果会即时显示在<strong>截断后的文本</strong>中，选项上方的一行会以字符为单位显示输入长度和输出长度。本来就没有超出长度的文本会原样返回。
        </P>
        <P>其他设置：</P>
        <List>
          <Item>
            <strong>省略字符</strong>：标记截断位置的内容，默认为 <C>...</C>。你可以使用单个字符 <C>…</C>（U+2026）来节省两个字符，也可以使用任何其他标记。字段为空时会回退为 <C>...</C>。
          </Item>
          <Item>
            <strong>省略位置</strong>：<strong>末尾</strong>保留开头部分，<strong>开头</strong>保留结尾部分，<strong>中间</strong>保留两端。
          </Item>
          <Item>
            <strong>遵循单词边界（避免切断单词）</strong>默认开启，它会把截断点移到空格处，这样就不会拆开任何单词。
          </Item>
        </List>
        <P>
          省略号计入长度限制，所以最大长度为 20 时，结果总是最多 20 个字符（包括标记在内）。<strong>重置</strong>会清空文本并恢复所有默认设置。
        </P>
      </Section>

      <Section title="末尾、中间和开头的对比">
        <P>
          下表每一行都把 <C>The quick brown fox jumps over the lazy dog</C>（43 个字符）缩短到最大长度 20，使用默认的 <C>...</C>：
        </P>
        <Table
          caption="按省略位置和单词边界设置划分的截断结果"
          head={["位置", "单词边界", "结果", "长度"]}
          rows={[
            ["末尾", "开启", <C key="r">The quick brown...</C>, "18"],
            ["末尾", "关闭", <C key="r">The quick brown f...</C>, "20"],
            ["中间", "开启或关闭", <C key="r">The quick...lazy dog</C>, "20"],
            ["开头", "开启", <C key="r">...the lazy dog</C>, "15"],
            ["开头", "关闭", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          开启单词边界时，结果可能比限制更短：工具宁可少用几个字符，也不会留下一个悬空的 <C>f...</C>。只有在空格离得足够近时，它才会移动截断点。在末尾截断时，最后一个空格必须位于限制长度的前 30% 之后；否则会直接在限制处切断单词，所以一个很长的单词或 URL 仍然会被截断。
        </P>
        <P>
          使用 <C>…</C> 作为省略号时，「末尾」的结果会变成 <C>The quick brown…</C>，共 16 个字符。
        </P>
      </Section>

      <Section title="各个位置的适用场景">
        <List>
          <Item>
            <strong>末尾</strong>适用于标题、预览、meta description 和表格单元格，这些内容的含义主要在开头。
          </Item>
          <Item>
            <strong>中间</strong>适用于两端都很重要的标识符，例如文件路径、交易哈希和钱包地址。
          </Item>
          <Item>
            <strong>开头</strong>适用于结尾最重要的值，例如长路径或日志行的末尾部分。
          </Item>
        </List>
        <P>
          把 42 个字符的以太坊地址在中间缩短到 13 个字符时，会保留 <C>0x</C> 前缀加上另外三个字符，以及最后五个字符：
        </P>
        <Pre label="地址，以及最大长度 13 时的「中间」结果">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          显示缩短的地址时，请保留完整的值以便复制，并且在转账之前比较的不要只是可见的那几个字符。仿冒地址正是为了让开头和结尾的几个字符相同而生成的。
        </P>
      </Section>

      <Section title="边界情况">
        <List>
          <Item>
            <strong>emoji 和带重音的字母都算作一个字符。</strong>长度按你看到的字符计算（即字素簇，通过 <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">Intl.Segmenter</Ext> 识别），而不是按 UTF-16 码元计算，所以 <C>Hi 😀😀😀 there</C> 显示为 12 个字符，截断点也永远不会落在 emoji 内部。在最大长度 7、位置为「末尾」、关闭单词边界时，它会变成 <C>Hi 😀...</C>。像 <C>👨‍👩‍👧</C> 这样由多个码点组成的家庭 emoji 也算作一个字符，并且整体保留或整体丢弃：<C>👨‍👩‍👧 family photo</C> 在最大长度 6 时得到 <C>👨‍👩‍👧 f...</C>。
          </Item>
          <Item>
            <strong>结果永远不会超过最大长度。</strong>当限制不超过省略号的长度时，已经没有放文本的空间，所以省略号本身会被裁剪到限制长度，就像 CSS 的 <C>text-overflow</C> 一样：最大长度 2 得到 <C>..</C>，3 得到 <C>...</C>。在「中间」模式下，多出的一个字符归开头，所以最大长度 4 得到 <C>T...</C>，5 得到 <C>T...g</C>。
          </Item>
          <Item>
            <strong>最大长度为 0 或为空时按 50 处理。</strong>字段会回退到默认值，而不是生成空字符串。
          </Item>
          <Item>
            <strong>字节限制是另一回事。</strong>数据库列、短信分段和一些 API 限制的是字节数而不是字符数。在 UTF-8 中，带重音的字母占 2 个字节，emoji 占 4 个字节，所以一个 50 个字符的字符串可能远超 50 个字节。
          </Item>
        </List>
      </Section>

      <Section title="在代码和 CSS 中截断">
        <P>如果只是为了显示，CSS 可以在不改变文本的情况下加上省略号：</P>
        <Pre label="CSS（单行）">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          请参阅 <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">MDN 上的 text-overflow</Ext>。当长度限制属于数据本身时，例如页面标题、通知或有最大长度限制的字段，就应该截断字符串本身。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          截断在你输入时由浏览器完成。工具不会发送或存储你的文本。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            在选择长度限制之前，先<ToolLink id="text-analyzer" locale="zh-Hans">统计字符数、单词数和行数</ToolLink>。
          </Item>
          <Item>
            根据标题<ToolLink id="slug-generator" locale="zh-Hans">生成 URL slug</ToolLink>。
          </Item>
          <Item>
            先<ToolLink id="whitespace-remover" locale="zh-Hans">合并多余的空白</ToolLink>，以免空格占用长度限制。
          </Item>
          <Item>
            在为显示而缩短以太坊地址之前，先<ToolLink id="address-checksum" locale="zh-Hans">检查它的校验和</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "省略号计入最大长度吗？",
      answer:
        "计入。最大长度为 20 且使用默认的三个点省略号时，最多保留 17 个字符的文本，所以结果永远不会超过 20 个字符。如果限制不大于省略号的长度，省略号本身会被缩短以适应限制。",
    },
    {
      question: "如何在截断时不把单词切成两半？",
      answer:
        "保持「遵循单词边界」开启。截断点会退回到最近的空格，所以结果可能比限制短几个字符。The quick brown fox jumps over the lazy dog 截断到 20 个字符时会变成 The quick brown...，而不是 The quick brown f...",
    },
    {
      question: "如何在中间缩短钱包地址或哈希？",
      answer:
        "把省略位置选为「中间」，并设置你想要的长度。以太坊地址在最大长度 13 时会变成前五个和后五个字符，中间用 ... 连接，例如 0x71C...8976F。",
    },
    {
      question: "emoji 和带重音的字母如何计数？",
      answer:
        "每个都算作一个字符。工具统计的是字素簇，也就是你看到的字符，所以一个 emoji、一面旗帜或一个带组合重音的字母都只算一次，并且永远不会被切成两半。而 JavaScript 的 String length 统计的是 UTF-16 码元，对 emoji 会得到更大的数字。",
    },
  ],
};
