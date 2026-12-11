import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "字符串反转：在线把文本倒过来",
  features: [
    "边输入边逐字符反转文本",
    "emoji、旗帜和带重音的字母保持完整",
    "支持多行文本",
    "可把反转后的文本换回输入框",
    "统计输入的字符数和单词数",
    "一键复制反转后的文本",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="反转任意文本">
        <P>
          在 <strong>输入文本</strong> 中输入或粘贴内容，反转后的版本会边输入边出现在{" "}
          <strong>反转后的文本</strong> 中，并带有复制按钮。无需点击任何按钮。两个字段下方的 <strong>字符数</strong> 和 <strong>单词数</strong> 显示输入的统计数据。
        </P>
        <Pre label="输入文本 → 反转后的文本">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          这里 <strong>字符数</strong> 显示 13，<strong>单词数</strong> 显示 2。单词按被空格、制表符或换行分隔的文本片段计数，所以标点符号会算作紧挨着它的单词的一部分。
        </P>
        <List>
          <Item>
            <strong>交换输入/输出</strong> 会把反转后的文本复制到输入框中，于是它会被再次反转。对 <C>stressed</C> 进行交换后，输入框中是 <C>desserts</C>，输出中又回到{" "}
            <C>stressed</C>。没有可交换的内容时，该按钮处于禁用状态。
          </Item>
          <Item>
            <strong>重置</strong> 会清空输入，输出和统计数据也随之清空。
          </Item>
        </List>
      </Section>

      <Section title="哪些内容会被反转">
        <P>
          整个输入作为一个字符串被反转，包括空格、标点和换行。这意味着不仅每行中的字母会倒过来，行的顺序也会翻转，单词的顺序同样会翻转。它不会在保持每个单词可读的同时只反转单词顺序。
        </P>
        <Table
          caption="反转文本示例"
          head={["输入文本", "反转后的文本", "说明"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "标点和空格也会移动"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "回文：字母相同，但空格落在别处"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "反向词：倒过来是另一个单词"],
            [<C key="i">first / second（两行）</C>, <C key="o">dnoces / tsrif</C>, "第二行排在前面"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "按字符反转，而不是按字节"],
          ]}
        />
        <P>
          最后一行对十六进制数据很重要。逐字符反转 <C>0x1234</C> 得到{" "}
          <C>4321x0</C>，这并不是字节交换：字节 <C>12 34</C> 倒序后是{" "}
          <C>34 12</C>。如果你要在大端序和小端序之间转换，请改为以两个十六进制数字为一组反转字节。
        </P>
      </Section>

      <Section title="emoji 与带重音的字母">
        <P>
          工具反转的是字素簇，即读者眼中的单个字符，其定义见{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 文本分段</Ext>{" "}
          规则。许多字符由不止一个码元存储，直接反转原始码元会把它们拆散。保持字素簇完整意味着：
        </P>
        <List>
          <Item>
            <strong>emoji 保持完整。</strong><C>a😀b</C> 反转为 <C>b😀a</C>。旗帜、用连接符组合的家庭 emoji 以及带肤色的 emoji 各自都是一个字素簇，所以{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> 会变成 <C>👍🏽 👨‍👩‍👧 🇹🇷</C>。
          </Item>
          <Item>
            <strong>重音符号留在所属字母上。</strong>如果 <C>café</C> 是用 <C>e</C>{" "}
            加组合重音符 U+0301 输入的，重音符会随 <C>e</C> 一起移动，结果是{" "}
            <C>éfac</C>，与预组合的 <C>é</C>（U+00E9）相同。
          </Item>
          <Item>
            <strong>字符数统计的是你看到的字符。</strong>一个 emoji 计为 1，所以{" "}
            <C>a😀b</C> 显示 3，<C>🇹🇷 👨‍👩‍👧 👍🏽</C> 显示 5（包括空格）。
          </Item>
        </List>
        <P>
          要在你自己的代码中实现同样的效果，请用{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          而不是 <C>split(&quot;&quot;)</C> 拆分文本：
        </P>
        <Pre label="JavaScript：按字素簇反转">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="反转文本的用途">
        <List>
          <Item>检查一个单词或短语是否为回文。</Item>
          <Item>为解析器、搜索索引和排序程序生成测试字符串。</Item>
          <Item>谜题、文字游戏和简单的镜像文字效果。</Item>
        </List>
        <P>
          反转不是加密，也不是混淆：任何人都能用同样的工具还原它。
        </P>
      </Section>

      <Section title="相关文本工具">
        <P>
          想试试另一种简单的字母变换，可以使用{" "}
          <ToolLink id="rot13" locale="zh-Hans">ROT13 密码</ToolLink>。要查看 emoji 或重音字符背后的码元和转义序列，请使用{" "}
          <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink>或{" "}
          <ToolLink id="hex-text" locale="zh-Hans">Hex 编码器</ToolLink>。要更改大小写，请使用{" "}
          <ToolLink id="case-converter" locale="zh-Hans">命名格式转换器</ToolLink>；要统计单词、句子和阅读时间，请使用 <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          文本会在你输入时于浏览器中反转。工具不会带着你的输入发起网络请求，也不会存储它。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线反转字符串？",
      answer:
        "在“输入文本”中输入或粘贴文本。反转后的版本会立即出现在“反转后的文本”中，并带有复制按钮。“交换输入/输出”会把结果移回输入框。",
    },
    {
      question: "它反转的是单词还是字母？",
      answer:
        "字母。整个文本按字符逐个反转，包括空格和换行，所以每个单词内的字母和单词的顺序都会翻转。",
    },
    {
      question: "支持 emoji 和带重音的字母吗？",
      answer:
        "支持。工具反转的是字素簇，而不是 UTF-16 码元，所以 emoji、旗帜、肤色和带组合重音符的字母都会保持完整。a😀b 反转为 b😀a，而这个 emoji 计为一个字符。",
    },
    {
      question: "如何检查一个单词是不是回文？",
      answer:
        "粘贴后比较输入和反转后的文本：racecar 反转后仍是 racecar。对于短语，请先去掉空格和标点并统一大小写，因为文本是严格按书写内容反转的，所以 never odd or even 反转后是 neve ro ddo reven。",
    },
  ],
};
