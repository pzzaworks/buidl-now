import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML 格式化工具：在线美化并检查 XML",
  features: [
    "每级缩进 2 个空格来格式化 XML",
    "用浏览器的 XML 解析器检查格式是否良好",
    "格式错误的 XML 不输出结果，而是显示解析器的错误信息",
    "文本、CDATA 段、注释和混合内容都按原样保留",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="在线格式化 XML">
        <P>
          把 XML 粘贴到 <strong>XML 输入</strong>，然后点击 <strong>格式化 XML</strong>。如果文档格式良好，
          <strong>格式化后的 XML</strong>{" "}
          框会以每级 2 个空格的缩进显示它，可以直接复制。如果格式不正确，你会看到浏览器 XML 解析器给出的错误信息，而不是输出结果，所以有问题的文档永远不会被悄悄“修好”。
        </P>
        <P>
          格式化工具只改变标签之间的空白。只包含子元素的元素会被拆成带缩进的多行。包含文本、CDATA 段或完全为空的元素会按原样复制在一行上，这样像{" "}
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C>{" "}
          这样的混合内容也能保持完整。注释、处理指令、XML 声明和 DOCTYPE 都会逐字复制，属性保持原有的顺序和引号，<C>&amp;amp;</C>{" "}
          这样的实体也不会被解码。
        </P>
      </Section>

      <Section title="如何格式化 XML">
        <List ordered>
          <Item>把压缩过的或缩进混乱的 XML 粘贴到“XML 输入”。</Item>
          <Item>点击 <strong>格式化 XML</strong>。</Item>
          <Item>
            从“格式化后的 XML”中复制结果，或者阅读错误信息并修正它指出的位置。
            <strong>重置</strong> 会清空两个框。
          </Item>
        </List>
        <P>一个单行 SOAP 请求格式化前后的对比：</P>
        <Pre label="输入">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="格式化后的 XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="格式良好与有效的 XML">
        <P>
          这两个词在{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 规范</Ext>{" "}
          中含义不同，本工具只检查前者。
        </P>
        <SubSection title="“格式良好”是什么意思">
          <P>
            格式良好的文档遵循 XML 语法规则：只有一个根元素，每个开始标签都有按正确顺序匹配的结束标签（或者写成{" "}
            <C>{"<item/>"}</C> 这样的空标签），属性值带引号，同一个标签上没有重复的属性，文本中的{" "}
            <C>&amp;</C> 和 <C>&lt;</C> 都已转义。工具在格式化之前会用浏览器内置的{" "}
            <C>DOMParser</C> 检查这些规则。
          </P>
        </SubSection>
        <SubSection title="Schema 验证（XSD/DTD）还会检查什么">
          <P>
            有效的文档首先是格式良好的，并且还符合某个 schema（XSD 或 DTD），schema 定义了可以出现哪些元素和属性、以什么顺序出现以及使用什么数据类型。本工具不会根据 XSD 或 DTD 进行验证：即使你的 schema 要求一个十进制数，格式良好的{" "}
            <C>{"<price>cheap</price>"}</C> 也能通过。这一步请使用支持 schema 的验证器，例如{" "}
            <C>xmllint --schema</C> 或你的 IDE。
          </P>
        </SubSection>
      </Section>

      <Section title="常见的 XML 错误及修复方法">
        <P>
          错误文本来自你浏览器的 XML 解析器，所以不同浏览器的措辞不同。例如标签不匹配，在某些浏览器中报告为 &quot;mismatched
          tag&quot;，在另一些浏览器中则报告为 &quot;opening and ending tag mismatch&quot;；而{" "}
          &quot;not well-formed&quot;{" "}
          是一个通用提示，表示解析器在该位置无法接受某个字符，通常是未转义的 <C>&amp;</C> 或{" "}
          <C>&lt;</C>。大多数提示都包含行号和列号；查看该位置及其前面的内容即可。
        </P>
        <Table
          caption="常见的 XML 错误、原因及修复方法"
          head={["错误", "示例", "修复方法"]}
          rows={[
            [
              "标签不匹配或未闭合",
              <C key="e">{"<a><b></a>"}</C>,
              "先关闭内层元素再关闭外层元素，顺序与打开时相反",
            ],
            [
              "未转义的 & 符号",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                写成 <C>&amp;amp;</C>
              </>,
            ],
            [
              "未转义的小于号",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                写成 <C>&amp;lt;</C>，或者把文本放进 CDATA 段
              </>,
            ],
            [
              "HTML 实体",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML 只预定义了 5 个实体；请使用数字引用，例如{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "缺少唯一的根元素",
              <C key="e">{"<a/><b/>"}</C>,
              "用一个根元素包裹所有内容",
            ],
            [
              "属性值没有引号",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                给每个值加上引号：<C>{'x="1"'}</C>
              </>,
            ],
            [
              "重复的属性",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "只保留其中一个",
            ],
            [
              "XML 声明之前有文本",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "声明必须位于最开头；删除它之前的所有空格或空行",
            ],
          ]}
        />
      </Section>

      <Section title="示例">
        <P>下面每个输入都是单独一行；输出与“格式化 XML”返回的结果完全一致。</P>
        <Pre label="简单 XML 文档">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="带属性的 XML">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="嵌套结构">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>一个 RSS 条目。CDATA 段中的 HTML 保持原样：</P>
        <Pre label="RSS 条目">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>一个 Maven 风格的构建文件。注释会单独占一行并带缩进：</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="把 XML 转换为 JSON 或 YAML">
        <P>
          XML 格式良好之后，你可以用{" "}
          <ToolLink id="xml-json" locale="zh-Hans">XML 转 JSON</ToolLink>{" "}
          把它转换成 JSON，再用 <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink>{" "}
          把 JSON 转成 YAML。如果你直接处理 JSON，
          <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
          会以同样的方式格式化并验证它。要查看文件两个版本之间的改动，先把两者都格式化，再{" "}
          <ToolLink id="diff-viewer" locale="zh-Hans">逐行比较两个 XML 文件</ToolLink>
          ：两边缩进相同，就只会显示真正的改动。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          解析和格式化都在你的浏览器中通过内置的 <C>DOMParser</C>{" "}
          和普通 JavaScript 完成。工具不会用你的 XML 发起任何网络请求，也不会保存它，所以只要你信任当前使用的设备，就可以放心处理包含内部主机名的配置、SOAP 报文或构建文件。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线格式化 XML？",
      answer:
        "把 XML 粘贴到“XML 输入”，然后点击“格式化 XML”。如果格式良好，“格式化后的 XML”框会以 2 个空格的缩进显示它，并带有复制按钮；如果格式不正确，你会看到解析器的错误信息。",
    },
    {
      question: "这个 XML 格式化工具会根据 XSD 进行验证吗？",
      answer:
        "不会。它用浏览器的 XML 解析器检查 XML 是否格式良好，但不会根据 XSD 或 DTD schema 进行验证。这一步请使用支持 schema 的验证器，例如 xmllint 或你的 IDE。",
    },
    {
      question: "格式良好的 XML 和有效的 XML 有什么区别？",
      answer:
        "格式良好的 XML 遵循语法规则：一个根元素、标签匹配且正确嵌套、属性带引号、特殊字符已转义。有效的 XML 首先格式良好，并且还符合定义了允许的元素、属性和类型的 schema（XSD 或 DTD）。",
    },
    {
      question: "为什么会出现 'mismatched tag' 或 'not well-formed' 错误？",
      answer:
        "mismatched tag 表示某个结束标签与最近打开的元素不匹配，通常是因为标签关闭的顺序错了或者缺了一个。not well-formed 通常指向解析器在该位置无法接受的字符，最常见的是文本中未转义的 & 或 <；请改写成 &amp; 和 &lt;。",
    },
    {
      question: "我的 XML 会被上传到任何地方吗？",
      answer:
        "不会。XML 由你的浏览器解析和格式化。工具不会把它发送到服务器，也不会保存它。",
    },
    {
      question: "如何把 XML 转换成 JSON？",
      answer:
        "先在这里格式化并检查 XML，然后把它粘贴到 XML 转 JSON 转换器中。得到 JSON 之后，还可以用 JSON 转 YAML 工具继续转换成 YAML。",
    },
  ],
};
