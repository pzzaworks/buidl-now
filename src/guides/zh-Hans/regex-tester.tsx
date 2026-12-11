import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "正则表达式测试器：在线测试 JavaScript 正则表达式",
  features: [
    "使用浏览器自带的 JavaScript 正则引擎，针对文本测试模式",
    "支持 g、i、m、s、u 以及 JavaScript 支持的其他标志",
    "列出每个匹配项及其位置和捕获组",
    "模式或标志无效时显示引擎的错误信息",
    "以文本形式复制所有匹配项",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="测试正则表达式">
        <P>
          在<strong>正则表达式模式</strong>中输入模式（不带两侧的斜杠），设置<strong>标志</strong>（默认是 <C>g</C>），然后把文本粘贴到<strong>测试字符串</strong>中。三个字段中任何一个发生变化，无论是输入、粘贴还是删除，结果都会立即刷新。
        </P>
        <P>
          在<strong>匹配项</strong>下方，你会看到匹配数量以及每个匹配的条目：匹配到的文本、它的<strong>位置</strong>（在测试字符串中从零开始的字符索引），如果模式含有捕获组，还会以 <C>$1</C>、<C>$2</C> 等形式显示<strong>分组</strong>。没有任何匹配时，你会看到<strong>未找到匹配项</strong>。
        </P>
        <Pre label="模式、标志和测试字符串">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="匹配项 (2)">{`
匹配 1: "alice@example.com"
位置： 0
分组： $1="alice", $2="example"
匹配 2: "bob@test.com"
位置： 19
分组： $1="bob", $2="test"
`}</Pre>
        <P>
          数量旁边的复制按钮会把整个列表复制到剪贴板，每行一个匹配：
        </P>
        <Pre label="复制的文本">{`
匹配 1: "alice@example.com" (位置： 0) [分组： $1="alice", $2="example"]
匹配 2: "bob@test.com" (位置： 19) [分组： $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="标志">
        <P>
          模式由 JavaScript 的 <C>RegExp</C> 编译，所以语法和标志都遵循 <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">JavaScript 正则表达式</Ext>，其定义见 <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">ECMAScript 规范</Ext>。在这里能用的模式，在 Node.js 和浏览器代码中的行为也完全相同。
        </P>
        <Table
          caption="正则标志及其作用，附本工具给出的结果"
          head={["标志", "作用", "示例"]}
          rows={[
            [
              <C key="f">g</C>,
              "查找所有匹配。没有它时，只列出第一个匹配。",
              "上面的邮箱模式带 g 时得到 2 个匹配，不带时得到 1 个。",
            ],
            [
              <C key="f">i</C>,
              "忽略大小写。",
              <span key="e">
                <C>error</C> 配合 <C>gi</C> 会匹配 Error、error 和 ERROR。
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> 和 <C>$</C> 在每个换行处都能匹配，而不仅仅是在开头和结尾。
              </span>,
              <span key="e">
                对两行文本使用 <C>^\w+</C>：带 <C>g</C> 时 1 个匹配，带 <C>gm</C> 时 2 个。
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> 也能匹配换行符。
              </span>,
              <span key="e">
                只有带 <C>s</C> 时，<C>a.c</C> 才能匹配 <C>a</C>、换行、<C>c</C>。
              </span>,
            ],
            [<C key="f">u</C>, "Unicode 模式：按码点处理，支持 \\u{...} 转义以及 \\p{L} 这样的属性转义。", "-"],
          ]}
        />
        <P>
          在支持它们的浏览器中，引擎还接受 <C>y</C>（粘性）、<C>d</C>（匹配索引）和 <C>v</C>（较新的 Unicode 集合模式）。不认识的字母会导致错误。
        </P>
      </Section>

      <Section title="错误和意外情况">
        <Table
          caption="无效的模式和标志及其显示的信息"
          head={["输入", "信息（Chromium、Node.js）"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          这些信息来自浏览器，所以 Firefox 和 Safari 的措辞会有所不同。另外还有几点值得了解：
        </P>
        <List>
          <Item>
            <strong>命名分组按编号显示。</strong>对 <C>v2024-05 and 2025-11</C> 使用 <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C>，会列出 <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>；不会显示分组名称。
          </Item>
          <Item>
            <strong>未参与匹配的分组</strong>会标记为 <C>（未匹配）</C>：对 <C>a ab</C> 使用 <C>(a)(b)?</C>，第一个匹配得到 <C>$1=&quot;a&quot;, $2 （未匹配）</C>，第二个匹配得到 <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C>。匹配到空字符串的分组显示为 <C>&quot;&quot;</C>，所以这两种情况能区分开。
          </Item>
          <Item>
            <strong>只转义一次。</strong>按照写在两个斜杠之间的方式输入模式：写 <C>\d+</C>，而不是源代码字符串中需要的双反斜杠 <C>\\d+</C>。
          </Item>
          <Item>
            <strong>空匹配也会列出。</strong>可以什么都不匹配的模式，例如 <C>a*</C> 或 <C>^</C>，也会匹配字符之间的空字符串。与 <C>String.prototype.matchAll</C> 一样，工具在每次空匹配后前进一个字符，所以对 <C>baac</C> 使用 <C>a*</C> 会得到 4 个匹配：位置 0 的 <C>&quot;&quot;</C>、位置 1 的 <C>&quot;aa&quot;</C>、位置 3 的 <C>&quot;&quot;</C> 和位置 4 的 <C>&quot;&quot;</C>。带 <C>u</C> 或 <C>v</C> 时，它会前进一整个码点，所以 emoji 永远不会被拆开。
          </Item>
          <Item>
            <strong>过长的结果会被截断。</strong>数量涵盖所有匹配，但只列出并复制前 1,000 个，并附有说明。
          </Item>
        </List>
      </Section>

      <Section title="适用于 Web3 数据的模式">
        <P>
          从日志、trace 或区块浏览器页面中提取十六进制值的快捷方法，是使用固定长度的字符类。<C>0x[0-9a-fA-F]{"{40}"}</C> 可以找到 EVM 地址：
        </P>
        <Pre label="测试字符串">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="匹配项 (1)">{`
匹配 1: "0x52908400098527886E0F7030069857D2E4169EE7"
位置： 3
`}</Pre>
        <P>
          交易哈希和存储槽请使用 <C>{"0x[0-9a-fA-F]{64}"}</C>，函数选择器请使用 <C>{"0x[0-9a-fA-F]{8}"}</C>。正则表达式只检查格式：要验证地址的校验和，请使用<ToolLink id="address-checksum" locale="zh-Hans">地址校验和工具</ToolLink>。
        </P>
      </Section>

      <Section title="相关工具与隐私">
        <P>
          需要邮箱、URL 或日期的起步模式？<ToolLink id="regex-generator" locale="zh-Hans">正则表达式生成器</ToolLink>可以生成常用模式并附带解释。要整理匹配到的行，可以用<ToolLink id="line-sorter" locale="zh-Hans">行排序工具</ToolLink>排序并去重。
        </P>
        <P>
          模式和测试字符串由你浏览器中的 JavaScript 引擎计算。工具不会携带它们发出网络请求，也不存储任何内容，所以你可以放心地用真实的日志行进行测试。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "这个测试器使用哪种正则表达式风格？",
      answer:
        "JavaScript。模式由浏览器的 RegExp 编译，所以语法、标志和错误信息都与浏览器 JavaScript 和 Node.js 中相同。后行断言、命名分组和 Unicode 属性转义在当前的浏览器中都可以使用。",
    },
    {
      question: "为什么我的正则只找到第一个匹配？",
      answer:
        "缺少 g 标志。没有 g 时，只会列出第一个匹配。「标志」字段默认是 g，请检查它是否被删掉了。",
    },
    {
      question: "如何跨多行匹配？",
      answer:
        "添加 m，让 ^ 和 $ 匹配每一行的开头和结尾；再添加 s，让点号也能匹配换行符。",
    },
    {
      question: "结果中的「位置」是什么意思？",
      answer:
        "它是匹配的第一个字符在测试字符串中从零开始的索引。位置 0 就是第一个字符。",
    },
    {
      question: "我的测试字符串会被发送到服务器吗？",
      answer:
        "不会。匹配由你浏览器自带的正则引擎完成，工具不会发送或存储你输入的内容。",
    },
  ],
};
