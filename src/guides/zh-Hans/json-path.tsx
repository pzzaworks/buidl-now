import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON Path 查找器：用 JSONPath 提取值",
  features: [
    "支持用点号和方括号表示法访问属性",
    "支持数组索引，包括从末尾计数的负索引",
    "用通配符匹配每个元素或属性",
    "用 .. 进行递归下降",
    "支持 [start:end:step] 数组切片以及 [0,2] 这样的并集",
    "支持 RFC 9535 过滤表达式和函数，例如 [?@.price < 10]",
    "路径无效时给出明确的错误，而不是空结果",
    "显示匹配数量，并以格式化的 JSON 输出结果",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="从 JSON 中提取值">
        <P>
          把文档粘贴到 <strong>JSON 数据</strong>中，在<strong>路径表达式</strong>中输入表达式，然后点击<strong>提取值</strong>。工具会报告匹配到多少个值，例如<strong>找到 3 个匹配</strong>，并把它们显示在<strong>提取的值</strong>下方，附带复制按钮。只有一个匹配时直接输出该值本身；有多个匹配时输出为 JSON 数组。<strong>重置</strong>会清空所有内容。
        </P>
        <P>本页的示例都使用下面这个文档：</P>
        <Pre label="JSON 数据">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="支持的路径语法">
        <P>
          JSONPath 最初是 Stefan Goessner 提出的一个非正式提案，后来在 <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext> 中被标准化。工具使用 <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext> 计算路径，它完整实现了该标准，包括并集、带步长的切片、过滤器以及标准过滤函数：
        </P>
        <Table
          caption="JSONPath 语法，以及对示例文档的结果"
          head={["语法", "含义", "示例", "结果"]}
          rows={[
            [<C key="s">$</C>, "根节点；开头可以省略", <C key="e">$</C>, "整个文档"],
            [<C key="s">.name</C>, "一个属性", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "用方括号表示法写的属性", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "数组元素，从 0 开始计数", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "从末尾开始计数的元素", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "每个元素或属性值", <C key="e">$.store.books[*].title</C>, "3 个匹配"],
            [<C key="s">[start:end]</C>, "切片；不包含 end", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "一直到末尾的切片", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "每隔 step 取一个元素的切片", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "负步长会倒序遍历", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "多个选择器的并集", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "多个属性的并集", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "任意深度上的该属性", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "过滤条件为真的元素", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          如果键中含有点号、空格或其他会提前结束名称的字符，请使用方括号表示法，例如 <C>$[&apos;content-type&apos;]</C>。递归下降会把 <C>$..price</C> 列为三本书的价格，后面跟着自行车的价格。
        </P>
      </Section>

      <Section title="过滤表达式">
        <P>
          过滤器会保留条件为真的数组元素或对象成员值。在过滤器内部，<C>@</C> 表示当前被检测的元素。条件可以用 <C>==</C>、<C>!=</C>、<C>&lt;</C>、<C>&lt;=</C>、<C>&gt;</C> 和 <C>&gt;=</C> 进行比较，用 <C>&amp;&amp;</C>、<C>||</C> 和 <C>!</C> 组合，也可以用括号包起来，所以旧式的 <C>[?(@.price &lt; 10)]</C> 写法同样有效。
        </P>
        <Table
          caption="在示例文档上的过滤示例"
          head={["路径", "结果"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          标准函数有 <C>length()</C>、<C>count()</C>、<C>match()</C>（整个字符串都必须匹配正则表达式）、<C>search()</C>（任意部分匹配即可）和 <C>value()</C>。JavaScript 表达式不会被求值，所以路径无法在页面中执行代码。
        </P>
      </Section>

      <Section title="错误和空结果">
        <P>
          不符合 RFC 9535 的路径会被拒绝，并显示<strong>无效的路径表达式：</strong>和原因，而不是悄悄地什么都不返回。用点号表示法写数组索引就是一个例子；请写 <C>$.store.books[0]</C>，而不是 <C>$.store.books.0</C>，后者会显示：
        </P>
        <Pre label="错误">{`无效的路径表达式：expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          未知函数，例如 <C>first()</C>，会得到 &quot;unknown function &apos;first&apos;&quot;；在需要真假结果的地方使用函数，例如 <C>[?count(@.price)]</C>，会得到 &quot;result of count() must be compared&quot;。
        </P>
        <P>
          JSON 由浏览器的 <C>JSON.parse</C> 解析，所以无效输入会显示解析器自己的提示信息。例如，在基于 Chromium 的浏览器中，使用单引号会得到：
        </P>
        <Pre label="错误">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          如果 JSON 无法解析，请先用 <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>修复它。JSON 字段为空时显示<strong>请输入 JSON 数据</strong>，路径为空时显示<strong>请输入路径表达式</strong>。有效但没有指向任何内容的路径，例如 <C>$.missing</C>，并不是错误：它会显示<strong>找到 0 个匹配</strong>。属性名区分大小写，所以 <C>$.Store</C> 在示例中什么也找不到。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          解析和路径计算都在你的浏览器中完成。工具不会携带你的 JSON 发出任何网络请求，也不会存储它，所以包含 token、用户记录或内部标识符的 API 响应都会留在你的设备上。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          要把对象数组以行和列的形式查看，请使用 <ToolLink id="json-to-table" locale="zh-Hans">JSON 转表格</ToolLink>。可以用 <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 或 <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink> 转换提取出的数据，或者用<ToolLink id="text-comparer" locale="zh-Hans">文本比较工具</ToolLink>比较两个响应。对于合约元数据，<ToolLink id="nft-metadata-validator" locale="zh-Hans">NFT 元数据校验器</ToolLink>会检查交易市场读取的字段。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何用 JSONPath 从 JSON 中获取值？",
      answer:
        "粘贴 JSON，输入 $.store.books[0].title 这样的路径，然后点击「提取值」。工具会显示匹配数量，并以格式化的 JSON 显示匹配到的值。",
    },
    {
      question: "JSONPath 中的 $.. 是什么意思？",
      answer:
        "两个点表示递归下降：$..price 会在文档的任意深度上查找每个 price 属性。在示例文档上，它会先列出三本书的价格，再列出自行车的价格。",
    },
    {
      question: "这个工具支持 JSONPath 过滤表达式吗？",
      answer:
        "支持。过滤器遵循 RFC 9535：$.store.books[?@.price < 10].title 返回 Dune 和 Neuromancer，带括号的旧式写法 [?(@.price < 10)] 同样有效。可以使用标准函数 length、count、match、search 和 value。无效的过滤器会显示错误，而不是空结果。",
    },
    {
      question: "路径必须以 $ 开头吗？",
      answer:
        "不必。开头的 $ 是可选的，所以 store.bicycle.color 和 $.store.bicycle.color 的结果相同。",
    },
    {
      question: "我的 JSON 会被发送到服务器吗？",
      answer: "不会。JSON 在你的浏览器中解析和查询，不会被上传或存储。",
    },
  ],
};
