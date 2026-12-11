import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON 转 YAML 转换器，也能把 YAML 转回 JSON",
  features: [
    "输入时即把 JSON 转换为块样式 YAML",
    "以 2 个空格缩进把 YAML 转换回 JSON",
    "双向编辑：在任一字段中输入均可",
    "给否则会被读成数字、布尔值、null 或日期的字符串加上引号",
    "完整读取 YAML 1.2：映射列表、流样式、注释、块字符串、锚点和合并键",
    "带行号和列号的错误信息",
    "交换按钮可翻转方向并进行转换",
  ],
  body: (
    <>
      <Section title="在 JSON 和 YAML 之间转换">
        <P>
          页面上有两个字段，上方是 <strong>JSON</strong>，下方是 <strong>YAML</strong>。在任意一个字段中输入或粘贴内容，另一个字段都会随着你的输入更新。JSON 转换为 YAML 时每级缩进 2 个空格；YAML 转换为 JSON 时以 2 个空格美化输出。
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          对象会变成缩进的 <C>key: value</C> 块，数组会变成由 <C>- </C>{" "}
          项组成的列表。数组中的对象从短横线所在的行开始：
        </P>
        <Pre label="对象数组">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          两个字段之间的圆形按钮 <strong>交换</strong>{" "}
          会翻转转换方向：YAML 字段移到上方，下方的 JSON 则会根据这段 YAML 重新转换。再按一次即可把 JSON 放回上方。无论哪种方向，两个字段都可以编辑。
        </P>
      </Section>

      <Section title="JSON 与 YAML 简介">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext>{" "}
          使用花括号、方括号和带引号的字符串。<Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>{" "}
          用缩进描述同样的数据，并被设计为 JSON 的超集，所以大多数 YAML 解析器也能读取 JSON。块样式 YAML 是人们在配置文件中手写时通常使用的形式。下表展示了主要部分之间的对应关系：
        </P>
        <Table
          caption="JSON 以及本工具输出的 YAML"
          head={["JSON", "工具输出的 YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="字符串保持其类型">
        <P>
          普通字符串不加引号输出。如果某个字符串会被 YAML 解析器读成别的类型，或者其中包含 YAML 语法，就会用单引号括起来，这样在读回 YAML 时它仍然是字符串：
        </P>
        <Pre label="需要引号的字符串">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            不加引号的话，<C>&apos;1.0&apos;</C> 会变成数字 1；<C>&apos;yes&apos;</C> 和{" "}
            <C>&apos;2024-01-01&apos;</C> 加上引号，是因为仍被许多工具使用的 YAML 1.1 解析器会把它们读成布尔值和日期。
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> 加上引号，是因为冒号后面跟一个空格会开始一个新的映射。
          </Item>
          <Item>
            空字符串、空数组和空对象分别写成 <C>&apos;&apos;</C>、<C>[]</C> 和 <C>{`{}`}</C>，这样它们不会变成{" "}
            <C>null</C>。
          </Item>
        </List>
        <P>包含换行的字符串会变成字面量块：</P>
        <Pre label="多行字符串">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          无效的 JSON 会显示浏览器解析器给出的信息，例如在基于 Chromium 的浏览器中，
          <C>{`{"name": "Ada",}`}</C> 会得到{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>。
        </P>
      </Section>

      <Section title="读取 YAML">
        <P>
          YAML 转 JSON 方向使用完整的 YAML 1.2 解析器（采用 core schema 的 js-yaml）。映射列表、流式集合以及值后面的注释都能正常处理：
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="块字符串、锚点和合并键">
          <P>
            <C>|</C> 保留换行，<C>&gt;</C> 把多行折叠成一行，所以对 <C>one</C> 和 <C>two</C>{" "}
            这两行使用 <C>folded: &gt;</C> 会得到 <C>&quot;one two\n&quot;</C>，而{" "}
            <C>literal: |</C> 会得到 <C>&quot;one\ntwo\n&quot;</C>。Docker Compose 和 CI 文件中常见的锚点、别名和{" "}
            <C>&lt;&lt;</C> 合并键都会被解析：
          </P>
          <Pre label="合并键">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="值的类型如何确定">
          <List>
            <Item>
              只有包住整个值的引号才会被去掉，所以 <C>title: &quot;It&apos;s fine&quot;</C> 会得到{" "}
              <C>&quot;It&apos;s fine&quot;</C>。
            </Item>
            <Item>
              不带引号的数字就是数字：<C>version: 1.10</C> 会得到 <C>1.1</C>。如果要保留原文，请加上引号写成{" "}
              <C>&quot;1.10&quot;</C>。
            </Item>
            <Item>
              工具使用 YAML 1.2 core schema，所以 <C>yes</C>、<C>no</C>、<C>on</C> 和 <C>off</C>{" "}
              保持为字符串，<C>2024-01-01</C> 这样的日期也保持为字符串，而不会被转换为时间戳。
            </Item>
            <Item>
              <C>.inf</C> 和 <C>.nan</C> 在 JSON 中没有对应的值，会变成 <C>null</C>。
            </Item>
          </List>
        </SubSection>
        <SubSection title="错误">
          <P>
            语法错误会给出行号和列号，并在下方打印出出错的行。按照 YAML 规范的要求，同一个映射中重复的键属于错误：
            <C>a: 1</C> 后面跟着 <C>a: 2</C> 会得到 <C>第 2 行第 1 列：duplicated mapping key</C>。JSON 字段只能容纳一个值，所以包含多个由 <C>---</C>{" "}
            分隔的文档的文件会得到 <C>expected a single document in the stream, but found more</C>；
            <ToolLink id="yaml-validator" locale="zh-Hans">YAML 验证器</ToolLink> 会把这类文件读取为数组。
          </P>
        </SubSection>
      </Section>

      <Section title="默认保护隐私">
        <P>
          两个方向的转换都在你的浏览器中运行。工具不会带着你的输入发起网络请求，也不会存储它，所以包含主机名或内部设置的配置文件会留在你的设备上。尽管如此，在共用电脑上把文件粘贴到任何地方之前，仍应先去掉 API 密钥之类的机密信息。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink> 可以校验并美化 JSON 一侧的内容。
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="zh-Hans">YAML 验证器</ToolLink>{" "}
            可以检查 YAML 文件，包括含有多个文档的文件。
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="zh-Hans">TOML 转 JSON</ToolLink> 处理另一种常见的配置格式。
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="zh-Hans">XML 转 JSON</ToolLink> 和{" "}
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink> 可以转换其他格式的数据。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink> 可以显示配置的两个版本之间有哪些变化。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 JSON 转换为 YAML？",
      answer:
        "把 JSON 粘贴到 JSON 字段中。YAML 字段会随着你的输入自动填充，使用 2 个空格缩进，对象写成 key: value 块，数组写成短横线列表。会改变类型的字符串（例如 \"1.0\" 或 \"yes\"）会加上引号。",
    },
    {
      question: "可以用这个工具把 YAML 转换为 JSON 吗？",
      answer:
        "可以。在 YAML 字段中输入或粘贴 YAML，或者点击“交换”把它放到上方。工具使用完整的 YAML 1.2 解析器，所以映射列表、[a, b] 这样的流样式、注释、| 和 > 块字符串、锚点以及合并键都能正常处理。重复的键和语法错误会连同行号和列号一起报告。",
    },
    {
      question: "为什么我的字符串在 YAML 中加了引号？",
      answer:
        "不加引号的话，YAML 解析器会把它读成其他类型或 YAML 语法：\"1.0\" 读成数字，\"yes\" 在 YAML 1.1 中读成布尔值，\"2024-01-01\" 读成日期，\"a: b\" 读成嵌套映射。引号能保证读回 YAML 时它仍然是字符串。",
    },
    {
      question: "YAML 是 JSON 的超集吗？",
      answer:
        "YAML 1.2 的设计使有效的 JSON 同时也是有效的 YAML，所以大多数 YAML 解析器可以直接读取 JSON。转换为块样式 YAML 主要是为了可读性。",
    },
  ],
};
