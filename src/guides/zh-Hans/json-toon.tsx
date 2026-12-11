import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "面向 LLM 提示词的 JSON 转 TOON 转换器",
  features: [
    "输入时即按 TOON 规范把 JSON 转换为 TOON",
    "键相同的对象数组写成一个表头加若干数据行",
    "把任意 TOON 文档转换回 JSON，并检查长度和行",
    "保持键的顺序，并把 \"007\" 这样带引号的值保留为字符串",
    "交换按钮可把输出变成输入，进行反向转换",
  ],
  body: (
    <>
      <Section title="把 JSON 转换为 TOON">
        <P>
          把 JSON 粘贴到 <strong>JSON</strong> 字段中，下方的 <strong>TOON</strong>{" "}
          字段会随着你的输入自动填充。反向转换同样可行：在下方字段中输入 TOON，JSON 就会被重建，并以 2 个空格缩进美化输出。圆形的 <strong>交换</strong>{" "}
          按钮会翻转转换方向：TOON 会移到上方作为输入，下方的 JSON 则会根据这段 TOON 重新转换。在字段下方，
          <strong>关于 TOON 格式</strong> 概括了这种格式背后的思路。
        </P>
        <P>
          节省最多的是所有对象都具有相同键的对象数组。它不会在每个对象中重复每个键，而是只声明一次键，然后每个对象对应一行值：
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> 是行数，<C>{`{id,name,role}`}</C> 列出了字段。上面的 JSON 即使压缩后也有 84 个字符；TOON 版本只有 50 个。token 并不等于字符，但对语言模型来说，JSON 中重复的键、引号和花括号在每一行都要消耗 token，而 TOON 去掉的正是这些。
        </P>
      </Section>

      <Section title="什么是 TOON">
        <P>
          TOON（Token-Oriented Object Notation，面向 token 的对象表示法）是 JSON 数据模型的一种文本编码，用于把结构化数据传给大型语言模型。它把类似 YAML 的对象缩进与类似 CSV 的统一数组行结合起来。该格式在{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON 规范</Ext>{" "}
          中有详细描述，本工具使用其参考实现{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext> 进行转换，该实现遵循规范的 4.4 版本。
        </P>
        <P>
          节省多少取决于数据的结构。由具有相同键的扁平记录组成的长数组缩减得最多。深度嵌套的对象，或者每一项的键都不同的数组，收益很小；对于这类数据，普通的压缩 JSON 也能同样紧凑。
        </P>
      </Section>

      <Section title="JSON 如何变成 TOON">
        <P>
          按照规范的要求，每个值的表示形式由它的结构决定。键保持在 JSON 中的顺序，表格的列遵循第一个对象的键顺序：
        </P>
        <Pre label="顶层数组">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON 结构以及本工具输出的 TOON"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: then - a: 1 and - b: 2`}</C>],
          ]}
        />
        <P>
          嵌套对象像 YAML 一样缩进 2 个空格。如果数组中各对象的键不同，它会变成一个列表，每个元素对应一个 <C>- </C>{" "}
          项，第一个字段写在短横线所在的行上：
        </P>
        <Pre label="键不同的对象">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          还有两种表格形式可以为结构化记录节省空间。当某一列中的对象都具有相同的键时，这些键会放进表头，行仍然保持扁平。如果一个对象的值都是结构统一的对象，它会变成带键的表格，以{" "}
          <C>[2:]</C> 中的冒号标记，每一行开头是条目的键：
        </P>
        <Pre label="嵌套字段与带键的行">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            只有当字符串不加引号会被理解成别的东西时，才会加引号：空字符串，看起来像数字或像 <C>true</C>、
            <C>false</C>、<C>null</C> 的字符串，包含逗号、冒号、引号、方括号或花括号的字符串，以及以{" "}
            <C>-</C> 或 <C>#</C> 开头的字符串。所以{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> 会得到行{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> 和 <C>&quot;008&quot;,&quot;&quot;</C>，而{" "}
            <C>{`{"flag":"true"}`}</C> 会得到 <C>flag: &quot;true&quot;</C>。
          </Item>
          <Item>按照规范的要求，空的 JSON 对象会得到一个空的 TOON 文档。</Item>
        </List>
      </Section>

      <Section title="把 TOON 转换回 JSON">
        <P>
          TOON 字段可以读取任意 TOON 文档：<C>name: Ada</C>{" "}
          这样的键值行、嵌套对象、内联数组、列表以及两种表格形式。不带引号的数字、<C>true</C>、
          <C>false</C> 和 <C>null</C> 会变成对应的 JSON 类型；其他内容都保持为字符串。
        </P>
        <Pre label="TOON 转 JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            带引号的值保持为字符串，带前导零的数字也是如此：行 <C>&quot;007&quot;,&quot;a, b&quot;</C>{" "}
            和 <C>008,</C> 会得到 <C>{`{"id": "007", "note": "a, b"}`}</C> 和{" "}
            <C>{`{"id": "008", "note": ""}`}</C>。
          </Item>
          <Item>
            按照规范的默认要求，读取器是严格模式。行依赖 2 个空格的缩进，并且会检查声明的长度和每行的宽度。
          </Item>
        </List>
        <Table
          caption="解析失败的 TOON 输入及其给出的信息"
          head={["输入", "信息"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: with 2 rows</C>,
              <C key="m">解析 TOON 失败：Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x under users[2]{"{id,name}"}:</C>,
              <C key="m">解析 TOON 失败：Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada then name: Bob</C>,
              <C key="m">解析 TOON 失败：Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="默认保护隐私">
        <P>
          转换在你的浏览器中运行，不发起任何网络请求，所以你为提示词准备的数据在你亲自把它粘贴到模型中之前，不会被发送到任何地方。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
            可以校验和压缩 JSON，作为与 TOON 对比的基准。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink>{" "}
            可以把电子表格导出的数据变成 TOON 压缩效果最好的对象数组。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 是处理嵌套数据时基于缩进的另一种选择。
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink> 可以统计结果中的字符数和单词数。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 TOON？",
      answer:
        "TOON（Token-Oriented Object Notation，面向 token 的对象表示法）是一种用于语言模型提示词的紧凑 JSON 数据文本编码。它把键相同的对象数组写成一个列出字段的表头，例如 users[2]{id,name,role}:，后面每个对象对应一行以逗号分隔的值。",
    },
    {
      question: "TOON 比 JSON 小多少？",
      answer:
        "这取决于数据。由键完全相同的扁平对象组成的大数组缩减得最多，因为键只写一次。在本页的示例中，84 个字符的压缩 JSON 变成了 50 个字符的 TOON。嵌套或不规则的数据节省得少得多。",
    },
    {
      question: "可以把 TOON 转换回 JSON 吗？",
      answer:
        "可以。在 TOON 字段中输入或粘贴 TOON，JSON 就会出现在它上方。读取器以严格模式遵循 TOON 规范，所以行数错误、某行单元格过多或键重复都会显示带行号的错误。",
    },
    {
      question: "输出与其他 TOON 解析器兼容吗？",
      answer:
        "兼容。本工具使用 TOON 规范 4.4 版本的参考实现，所以输出采用标准的表头形式，保持键的顺序，并把普通值组成的数组写成内联形式，例如 tags[2]: math,poetry。",
    },
  ],
};
