import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV 转 JSON 转换器，也能把 JSON 转回 CSV",
  features: [
    "边输入边把 CSV 转换为由对象组成的 JSON 数组",
    "把由对象组成的 JSON 数组转换回 CSV",
    "支持逗号、分号或制表符分隔",
    "首行作为表头，或自动生成 column1、column2 这样的列名",
    "支持包含分隔符、双写引号和换行的带引号字段",
    "交换按钮可反转转换方向",
  ],
  body: (
    <>
      <Section title="把 CSV 转换为 JSON">
        <P>
          把 CSV 粘贴到 <strong>CSV</strong> 字段中，<strong>JSON</strong>{" "}
          字段会边输入边出现一个 JSON 数组，每行一个对象，以 2 个空格缩进格式化。编辑 JSON 字段则会反向转换。字段上方有两组选项：
        </P>
        <List>
          <Item>
            <strong>分隔符</strong>：<strong>逗号（,）</strong>、<strong>分号（;）</strong>{" "}
            或 <strong>制表符</strong>。它对两个方向都生效。
          </Item>
          <Item>
            <strong>首行</strong>：<strong>包含表头</strong> 把第一行用作属性名；
            <strong>无表头</strong> 把第一行当作数据，并把列命名为 <C>column1</C>、<C>column2</C>{" "}
            等等。
          </Item>
        </List>
        <P>
          更改选项时，会从你最后编辑的那个字段重新转换。圆形的 <strong>交换</strong>{" "}
          按钮会反转方向：原来在下方的字段移到上方作为源数据并重新转换，因此下方字段总是与上方字段保持一致。交换{" "}
          <C>{`name,note`}</C> 和 <C>{`Ada," hi, there "`}</C> 后，JSON 数组会到上方，下方则写回同样的两行 CSV。
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV 引号规则">
        <P>
          CSV 没有严格的标准，但大多数工具遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>
          ：包含分隔符或双引号的字段要用双引号括起来，字段内的引号要写两次。本转换器按这种方式读写字段，如上例所示：
          <C>&quot;Turing, Alan&quot;</C> 保持为一个值，而{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> 会变成 <C>says &quot;hi&quot;</C>。
        </P>
        <P>
          分号选项适用于来自以逗号作为小数分隔符的地区的电子表格文件。选择 <strong>分号（;）</strong>{" "}
          后，小数逗号会留在各自的值中：
        </P>
        <Pre label="分号（;）">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="边界情况">
        <Table
          caption="转换器如何处理特殊的 CSV"
          head={["输入", "结果"]}
          rows={[
            ["所有值", <span key="s">都是字符串，数字也一样：<C>&quot;1815&quot;</C></span>],
            ["未加引号的值两侧的空格", "去除"],
            ["带引号的值内部的空格", <span key="q">保留：<C>&quot; Ada &quot;</C> 仍是 <C>&quot; Ada &quot;</C></span>],
            ["单元格比表头少的行", <span key="f">缺失的单元格变成 <C>&quot;&quot;</C></span>],
            ["单元格比表头多的行", <span key="m">按位置保留在 <C>column3</C>、<C>column4</C> 等列下</span>],
            ["带引号字段内的换行", "保留在值中"],
            ["空行和 Windows（CRLF）换行符", "跳过空行，CRLF 与 LF 效果相同"],
            ["从未闭合的引号", <C key="u">引号未闭合：从第 2 行开始的带引号字段没有结束</C>],
            ["空输入或只有空白的输入", <C key="e">CSV 输入为空</C>],
          ]}
        />
        <P>
          对于带有备注、地址等自由文本列的导出文件，换行很重要。带引号的字段可以跨越多行，仍然只算一个值：
        </P>
        <Pre label="带引号的换行">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          超出表头的单元格不会被丢弃。表头为 <C>a,b</C> 时，行 <C>1,2,3</C> 会得到{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>，这样含有未加引号分隔符的行会很显眼，而不是悄悄丢失数据。如果一个引号开始了某个字段却从未闭合，转换器会停下来并指出引号开始的行，而不是把文件剩余部分读成一个值。
        </P>
      </Section>

      <Section title="把 JSON 转换为 CSV">
        <P>
          把由对象组成的 JSON 数组粘贴到 JSON 字段中。表头行列出任意对象中出现过的每个键，按首次出现的顺序排列，缺少某个键的对象在对应位置得到空单元格。包含分隔符、双引号、换行或两端有空格的值会被加上引号，因此把 CSV 读回来时会得到相同的字符串。
        </P>
        <Pre label="JSON 转 CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          嵌套的数组和对象会以紧凑的 JSON 文本写入一个单元格，因此不会丢失数据；把这样的 CSV 读回来时，会得到作为字符串的 JSON 文本。不是对象的数组元素，例如{" "}
          <C>[1,&quot;two&quot;,null]</C>，会放进 <C>value</C>{" "}
          列，每个元素一行；单列文件中的空值会写成 <C>&quot;&quot;</C>，以免该行被误认为空行。选择{" "}
          <strong>制表符</strong> 时，<C>{`[{"name":"Ada","born":1815}]`}</C> 会得到以制表符分隔的表头{" "}
          <C>name</C>、<C>born</C> 和行 <C>Ada</C>、<C>1815</C>，可以直接粘贴到电子表格的单元格中。
        </P>
        <P>
          不是数组的 JSON 值会显示 <C>JSON 必须是由对象组成的数组</C>，空数组会显示{" "}
          <C>JSON 数组为空</C>，无效的 JSON 会显示浏览器解析器给出的消息。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          解析和转换都在你的浏览器中运行。本工具不会上传或存储数据，所以在你信任的设备上，它适合处理包含客户记录或内部数据的导出文件。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="zh-Hans">JSON 转表格/CSV</ToolLink>{" "}
            是一个单向转换器，带有转换按钮，输出以逗号分隔。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
            可以在转换前校验 JSON，<ToolLink id="json-path" locale="zh-Hans">JSON Path 查找器</ToolLink>{" "}
            可以从更大的响应中提取数组。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 和{" "}
            <ToolLink id="json-toon" locale="zh-Hans">JSON 转 TOON</ToolLink>{" "}
            会把同样的记录写成其他格式。
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="zh-Hans">去除重复行</ToolLink> 和{" "}
            <ToolLink id="line-sorter" locale="zh-Hans">行排序器</ToolLink> 可以整理一列值。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 CSV 转换为 JSON？",
      answer:
        "把 CSV 粘贴到 CSV 字段中。选择“包含表头”时，第一行提供属性名，之后的每一行都成为 JSON 数组中的一个对象。如果你的文件使用其他分隔符，请选择“分号（;）”或“制表符”。",
    },
    {
      question: "为什么 JSON 输出中的数字是字符串？",
      answer:
        "CSV 没有数据类型，所以转换器把每个值都保留为字符串，例如 \"1815\"。请在你自己的代码中把需要的字段转换为数字。",
    },
    {
      question: "如果我的 CSV 没有表头行怎么办？",
      answer:
        "选择“无表头”。这样第一行会被当作数据，属性会被命名为 column1、column2 等等，直到最宽的那一行。",
    },
    {
      question: "转换器能处理值中的逗号和引号吗？",
      answer:
        "能。用双引号括起来的值可以包含分隔符，其中两个连续的双引号表示一个双引号。带引号的值还可以跨越多行，仍然算作一个值。",
    },
    {
      question: "这里也能把 JSON 转换为 CSV 吗？",
      answer:
        "能。把由对象组成的 JSON 数组粘贴到 JSON 字段中。表头列出任意对象中的每个键，缺失的值为空，嵌套的数组和对象写成 JSON 文本，并使用所选的分隔符。“交换”会把 JSON 字段移到上方。",
    },
  ],
};
