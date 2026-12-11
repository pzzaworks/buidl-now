import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML 转 JSON，以及 JSON 转回 XML",
  features: [
    "使用浏览器的 XML 解析器，边输入边将 XML 转换为 JSON",
    "属性映射到 @attributes 对象，与属性或子元素并存的文本映射到 #text",
    "重复的子元素会被归入数组",
    "将 JSON 转回带缩进并经过转义的 XML",
    "对格式错误的 XML 显示解析器的报告",
    "交换按钮可反转转换方向",
  ],
  body: (
    <>
      <Section title="将 XML 转换为 JSON">
        <P>
          把 XML 粘贴到 <strong>XML</strong> 字段中，下方的 <strong>JSON</strong> 字段会边输入边填充，并以 2 个空格缩进美化。反过来同样可行：编辑 JSON，XML 就会重新生成。两个字段之间的圆形 <strong>交换</strong> 按钮会反转方向：原本在下方的字段会移到上方作为源，并重新转换，所以下方的字段始终与上方的字段对应。
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML 如何映射为 JSON">
        <P>
          XML 和 JSON 的数据模型并不相同：XML 有属性、混合文本以及可以重名的有序元素，而 JSON 有对象、数组和带类型的值。两者之间没有统一的标准映射。本工具使用以下规则：
        </P>
        <Table
          caption="XML 到 JSON 的映射规则"
          head={["XML", "JSON"]}
          rows={[
            ["根元素", "只有一个键的对象，键为根元素的名称"],
            ["只含文本的元素", <span key="t">一个字符串：<C>{`"title": "Dune"`}</C></span>],
            ["空元素", <span key="e">一个空字符串：<C>{`<b/>`}</C> 得到 <C>{`"b": ""`}</C></span>],
            ["属性", <span key="a">一个由字符串组成的 <C>@attributes</C> 对象</span>],
            ["带有属性或子元素的元素中的文本", <span key="x">一个 <C>#text</C> 键</span>],
            ["只出现一次的子元素", "一个保存其值的键"],
            ["重复出现的子元素", "一个保存值数组的键"],
          ]}
        />
        <Pre label="与属性并存的文本">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          每个值都是字符串，包括 <C>&quot;9.99&quot;</C> 和{" "}
          <C>&quot;42&quot;</C> 这样的数字，因为 XML 没有数字类型。如果需要数字，请在你自己的代码中进行转换。
        </P>
      </Section>

      <Section title="需要注意的边界情况">
        <List>
          <Item>
            <strong>一项还是多项。</strong>只出现一次的子元素是一个值，同一个子元素出现两次就是数组。读取 JSON 的代码应同时接受这两种形式，否则只有一个 <C>&lt;tag&gt;</C> 的数据源就会让它出错。
          </Item>
          <Item>
            <strong>混合内容。</strong>子元素之间的文本会放在{" "}
            <C>#text</C> 下，每一段都会去掉首尾空白并用一个空格连接：{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> 会变成{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>。文本相对于子元素的位置不会被保留，所以这种映射更适合数据型 XML，而不太适合 XHTML 这类文档。
          </Item>
          <Item>
            <strong>注释和 CDATA。</strong>注释会被忽略。CDATA 内容会作为普通文本保留：<C>{`<a><![CDATA[x < y]]></a>`}</C> 得到 <C>{`"a": "x < y"`}</C>。
          </Item>
          <Item>
            <strong>空白。</strong>文本两端的空白会被去掉。
          </Item>
          <Item>
            <strong>命名空间。</strong><C>soap:Body</C> 这类带前缀的名称会按原样保留，<C>xmlns</C> 声明会显示为普通属性。
          </Item>
          <Item>
            <strong>格式错误的 XML。</strong>提示信息以 <C>无效的 XML：</C> 开头，后面跟着浏览器自己的报告，其中会指出问题，例如未闭合的标签。Chrome、Firefox 和 Safari 的措辞各不相同。
          </Item>
        </List>
        <P>
          解析器是浏览器在 XML 模式下的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>，它会按照{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext> 的定义强制检查格式是否良好。要找到语法错误所在的确切行，请用{" "}
          <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>处理文档。
        </P>
      </Section>

      <Section title="将 JSON 转换为 XML">
        <P>
          在 JSON 字段中输入内容，会以 2 个空格缩进重新生成 XML，规则与上面相反：<C>@attributes</C> 变成属性，<C>#text</C> 变成文本，数组变成重复的元素，<C>null</C> 变成自闭合标签。在文本中，
          <C>&amp;</C>、<C>&lt;</C> 和 <C>&gt;</C> 会写成 <C>&amp;amp;</C>、
          <C>&amp;lt;</C> 和 <C>&amp;gt;</C>，属性值还会把 <C>&quot;</C> 转义为{" "}
          <C>&amp;quot;</C>，所以结果始终是格式良好的。
        </P>
        <Pre label="JSON 转 XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="转义后的文本和属性">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML 只有一个根元素。顶层只有一个键的 JSON 对象会把该键用作根元素。如果顶层有多个键，或者唯一的键保存的是数组，这些元素会被包在 <C>&lt;root&gt;</C> 中：<C>{`{"a":1,"b":2}`}</C> 得到包含 <C>{`<a>1</a>`}</C> 和 <C>{`<b>2</b>`}</C> 的{" "}
            <C>{`<root>`}</C>。顶层数组也会以同样的方式包装，每一项对应一个 <C>&lt;item&gt;</C>。
          </Item>
          <Item>
            与子元素并存的 <C>#text</C> 会单独写在子元素之前的一行中：{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> 得到 <C>{`<p>`}</C>，其中先是一行{" "}
            <C>Hello !</C>，然后是 <C>{`<b>world</b>`}</C>。
          </Item>
          <Item>键必须是合法的 XML 名称；包含空格的键会生成无效的标签。</Item>
        </List>
      </Section>

      <Section title="在浏览器中运行">
        <P>
          两个方向的转换都在你的浏览器中进行；XML 由浏览器内置的解析器解析，不会有任何内容被发送到服务器或被存储。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>可以缩进 XML 并检查它是否格式良好。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>校验 JSON 一侧，{" "}
            <ToolLink id="json-path" locale="zh-Hans">JSON Path</ToolLink> 可以从结果中提取单个值。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 和{" "}
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink> 涵盖其他数据格式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 XML 转换为 JSON？",
      answer:
        "把 XML 粘贴到 XML 字段中，JSON 会边输入边显示在下方。属性会放进 @attributes 对象，重复的元素会变成数组，只含文本的元素会变成字符串。",
    },
    {
      question: "XML 属性在 JSON 中如何表示？",
      answer:
        "以字符串形式放在元素对象的 @attributes 键下。如果元素还包含文本，文本会放在旁边的 #text 键下。",
    },
    {
      question: "为什么 JSON 输出中的数字都是字符串？",
      answer:
        "XML 的元素内容和属性都没有数据类型，所以每个值都是文本。转换器把它们保留为字符串，而不是去猜测哪些是数字。",
    },
    {
      question: "为什么某个字段有时是数组，有时不是？",
      answer:
        "只出现一次的子元素会变成单个值，出现多次的则会变成数组。读取 JSON 的代码应能处理这两种形式。",
    },
    {
      question: "可以把 JSON 转回 XML 吗？",
      answer:
        "可以。在 JSON 字段中输入或粘贴 JSON，或者点击“交换”把 JSON 放到上方。顶层的单个键会成为根元素，多个键会被包在 <root> 元素中，值中的 &、< 和 > 会被转义，以确保 XML 格式良好。",
    },
  ],
};
