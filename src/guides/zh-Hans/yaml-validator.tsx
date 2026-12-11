import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML 验证器：检查 YAML 并以 JSON 查看",
  features: [
    "检查 YAML 1.2，并以 JSON 显示解析结果",
    "支持映射、列表、映射列表和流式集合",
    "字面量块字符串和折叠块字符串（| 和 >）",
    "锚点、别名和 << 合并键",
    "以 --- 分隔的多个文档显示为 JSON 数组",
    "重复键和语法错误会附带行号和列号报告",
    "一键复制 JSON",
  ],
  body: (
    <>
      <Section title="验证 YAML">
        <P>
          把 YAML 粘贴到 <strong>YAML 输入</strong> 中，然后点击 <strong>验证 YAML</strong>。绿色的 <strong>有效的 YAML</strong> 横幅表示文本已成功解析，结果会以 <strong>解析为 JSON</strong> 的形式显示在下方，以 2 个空格缩进，可直接复制。红色的 <strong>无效的 YAML</strong> 横幅会附带一条注明行号和列号的消息，以及问题周围的几行内容。<strong>重置</strong> 会清空所有内容。
        </P>
        <Pre label="YAML 输入">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="解析为 JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          查看 JSON 是确认 YAML 是否符合你预期的最快方法：这里{" "}
          <C>8080</C> 变成了数字，<C>true</C> 变成了布尔值，<C>~</C> 变成了 null，而缩进让 <C>host</C>、<C>port</C> 和 <C>debug</C> 成为{" "}
          <C>server</C> 的子项。
        </P>
      </Section>

      <Section title="验证器支持哪些内容">
        <P>
          工具使用 js-yaml 进行解析，它完整实现了{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 规范</Ext>，使用核心 schema 并支持 <C>&lt;&lt;</C> 合并键。这涵盖了 Kubernetes 清单、GitHub Actions 工作流和 Docker Compose 文件所用的全部内容：
        </P>
        <List>
          <Item>
            <strong>列表</strong>：<C>hobbies:</C> 后跟 <C>{"  - reading"}</C> 和{" "}
            <C>{"  - coding"}</C> 得到 <C>{`"hobbies": ["reading", "coding"]`}</C>。映射列表、顶层列表以及与其键处于相同缩进的列表也都可以正常解析。
          </Item>
          <Item>
            <strong>流式集合</strong>：<C>tags: [a, b]</C> 得到一个数组，{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> 得到一个对象。
          </Item>
          <Item>
            <strong>注释</strong>：从空格后的 <C>#</C> 开始到行尾的所有内容都会被跳过，所以 <C>port: 8080 # comment</C> 得到数字 <C>8080</C>。
          </Item>
          <Item>
            <strong>块字符串</strong>：<C>|</C> 保留换行，<C>&gt;</C> 把多行折叠成一行，所以对 <C>line one</C> 和 <C>line two</C> 两行使用 <C>&gt;</C>{" "}
            会得到 <C>&quot;line one line two\n&quot;</C>。
          </Item>
          <Item>
            <strong>锚点和合并键</strong>：<C>&lt;&lt;: *base</C> 会复制以 <C>&amp;base</C> 标记为锚点的映射中的键，与它并列书写的键优先。
          </Item>
          <Item>
            <strong>多个文档</strong>：一行 <C>---</C> 表示开始一个新文档。单个文档会显示为它的 JSON 值；<C>a: 1</C>、<C>---</C>、<C>b: 2</C> 会显示为{" "}
            <C>{`[{"a": 1}, {"b": 2}]`}</C>，并附带提示{" "}
            <C>共 2 个文档，以 JSON 数组显示</C>。
          </Item>
        </List>
        <P>
          任何 YAML 值都是合法的文档，所以像 <C>just text</C> 这样的普通句子也是有效的，会被解析为字符串 <C>&quot;just text&quot;</C>。
        </P>
      </Section>

      <Section title="错误信息">
        <P>
          错误来自解析器，会以从 1 开始计数的行号和列号显示，随后是问题周围的几行内容，并在确切位置下方用脱字符标出。对于 <C>a: 1</C>{" "}
          后跟 <C>a: 2</C> 的情况：
        </P>
        <Pre label="无效的 YAML">{`第 2 行第 1 列：duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="常见错误信息及其原因"
          head={["输入", "信息"]}
          rows={[
            [
              <>
                <C>a: 1</C>，然后是 <C>a: 2</C>
              </>,
              <C key="m">第 2 行第 1 列：duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">第 1 行第 5 列：bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>、<C>{"  b: 1"}</C>，然后是 <C>{" c: 2"}</C>
              </>,
              <C key="m">第 3 行第 2 列：bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">第 2 行第 1 列：unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                第 2 行第 1 列：unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">第 1 行第 12 列：unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          重复键会被拒绝，因为 YAML 规范禁止重复键；许多解析器会悄悄保留最后一个值，这会掩盖长配置文件中的错误。如果消息指向输入末尾之后的位置，例如单行文件的第 2 行，说明解析器在某些内容尚未闭合时就到达了末尾，通常是括号或引号。
        </P>
      </Section>

      <Section title="需要留意的类型意外">
        <P>
          YAML 会根据值的外观猜测类型，而 JSON 输出让这些猜测一目了然。看起来像数字的未加引号的值会变成数字，这常常让那些实际上是文本的值出问题：
        </P>
        <Table
          caption="会改变类型的值"
          head={["YAML", "解析结果", "修复方法"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          与 YAML 1.2 一样，<C>yes</C>、<C>no</C>、<C>on</C> 和 <C>off</C> 这些词在这里仍是字符串，<C>2024-01-01</C> 这样的日期也仍是字符串。较旧的 YAML 1.1 解析器（在某些工具中仍很常见）会把它们读作布尔值和日期，所以如果文件会在多个工具之间共享，请给它们加上引号。引号只有包住整个值时才会被去掉：{" "}
          <C>title: &quot;It&apos;s fine&quot;</C> 得到 <C>&quot;It&apos;s fine&quot;</C>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          解析在你的浏览器中进行。YAML 不会被上传或存储，所以包含主机名、端口或凭据的配置会留在你的设备上。即便如此，在任何地方粘贴配置之前，也请先删除真实的密钥。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML 转换器</ToolLink>，边输入边双向转换。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>，用于校验和格式化 JSON 输出。
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="zh-Hans">TOML 转 JSON 转换器</ToolLink>，用于 TOML 配置文件。
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>，用于 XML 配置。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink>，用于比较配置的两个版本。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线验证 YAML？",
      answer:
        "粘贴 YAML，然后点击“验证 YAML”。如果解析成功，工具会显示“有效的 YAML”以及 JSON 形式的结果；否则会显示“无效的 YAML”，并给出问题所在的行号和列号以及周围的几行内容。",
    },
    {
      question: "验证器支持 YAML 列表吗？",
      answer:
        "支持。使用短横线的块列表、映射列表、顶层列表以及 [a, b] 这样的流式列表都会被解析，并显示为 JSON 数组。",
    },
    {
      question: "它能发现重复键吗？",
      answer:
        "能。同一映射中重复出现的键会被报告为 duplicated mapping key，并附带其行号和列号，因为 YAML 规范不允许重复键。",
    },
    {
      question: "为什么我的版本号从 1.10 变成了 1.1？",
      answer:
        "未加引号的 1.10 看起来像数字，所以会被解析为数字 1.1。请给实际上是文本的值加上引号，例如版本号、邮政编码和十六进制字符串。",
    },
    {
      question: "可以验证包含多个 YAML 文档的文件吗？",
      answer:
        "可以。以 --- 分隔的所有文档都会被解析，结果显示为一个 JSON 数组，每个文档对应一项。",
    },
  ],
};
