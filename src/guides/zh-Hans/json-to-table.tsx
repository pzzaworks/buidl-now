import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON 转 CSV：把 JSON 数组变成表格",
  features: [
    "将由对象组成的 JSON 数组转换为逗号分隔的 CSV",
    "表头由任意对象中出现过的所有键构成",
    "缺失的键和 null 值写为空单元格",
    "包含逗号、双引号或换行的值会加引号并转义",
    "嵌套的数组和对象写为 JSON 文本，普通值写入 value 列",
    "输入无效时显示 JSON 解析器的错误信息",
    "一键复制 CSV",
  ],
  body: (
    <>
      <Section title="将 JSON 数组转换为 CSV">
        <P>
          把由对象组成的 JSON 数组粘贴到 <strong>JSON 数组</strong> 中，然后点击{" "}
          <strong>转换为 CSV</strong>。每个对象成为一行，每个键成为一列。结果显示在{" "}
          <strong>CSV 输出</strong> 中并带有复制按钮，可以直接粘贴到电子表格、数据库导入或工单中。
          <strong>重置</strong> 会清空两个字段。
        </P>
        <P>
          表头是所有对象的键的并集，按首次出现的顺序排列。缺少某个键的对象会在该列得到一个空单元格，所以结构不同的记录依然能对齐：
        </P>
        <Pre label="JSON 数组">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV 输出">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada 没有 <C>field</C>，Alan 没有 <C>languages</C>，所以两行各有一个空单元格。值{" "}
          <C>English, French</C> 中含有逗号，因此被双引号包裹，以保持在同一列中。
        </P>
      </Section>

      <Section title="值是如何写出的">
        <P>
          输出遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>{" "}
          中描述的常见 CSV 约定：字段之间用逗号分隔；包含逗号、双引号、换行或首尾有空格的字段会用双引号包裹；这类字段内部的双引号会被写成两个。表头名称遵循同样的规则。行与行之间用单个换行符（LF）分隔。
        </P>
        <Table
          caption="JSON 值在 CSV 输出中的样子"
          head={["JSON 值", "CSV 单元格"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "空单元格"],
            ["对象中缺失的键", "空单元格"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">加引号，换行保留在引号内</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          数字和布尔值以文本形式写出，所以导入文件时由电子表格决定如何解读它们。字符串写出时不带外层引号，除非确实需要。
        </P>
      </Section>

      <Section title="错误和边界情况">
        <List>
          <Item>
            <strong>不是数组。</strong>像 <C>{`{"name":"Ada"}`}</C> 这样的单个对象会显示{" "}
            <C>输入必须是 JSON 数组</C>。用方括号把它包起来，就能得到一个只有一行的表格。
          </Item>
          <Item>
            <strong>空数组。</strong><C>[]</C> 会显示 <C>数组为空</C>，因为没有任何行可以用来构建表头。
          </Item>
          <Item>
            <strong>无效的 JSON。</strong>工具会显示浏览器自身解析器给出的信息。对于{" "}
            <C>{`[{"name": "Ada",}]`}</C>，基于 Chromium 的浏览器会报告{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>。
            如果原因不明显，可以先用 <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
            检查一遍。
          </Item>
          <Item>
            <strong>嵌套的对象和数组。</strong>工具不会把嵌套数据拆分成额外的列。每个嵌套值都会以紧凑的 JSON 文本写入其单元格，所以不会丢失任何内容，程序也能把它解析回来。要让某个嵌套字段单独成列，请先用{" "}
            <ToolLink id="json-path" locale="zh-Hans">JSON Path 查找器</ToolLink> 把它提取出来。
          </Item>
          <Item>
            <strong>值中的换行。</strong>包含换行符的字符串会加上引号，这样电子表格或 CSV 解析器读取文件时，换行会保留在同一个单元格内。
          </Item>
          <Item>
            <strong>键中的逗号。</strong>表头名称会像值一样加引号，所以{" "}
            <C>{`[{"city, country":"London, UK"}]`}</C> 会得到表头{" "}
            <C>&quot;city, country&quot;</C> 和数据行 <C>&quot;London, UK&quot;</C>。
          </Item>
          <Item>
            <strong>由普通值组成的数组。</strong>像 <C>[1,2,3]</C> 这样的数组会得到一个单独的{" "}
            <C>value</C> 列，每个元素一行。在 <C>{`[{"name":"Ada"},"Alan"]`}</C>{" "}
            这样的混合数组中，对象填入各自的列，普通值进入 <C>value</C> 列：先是 <C>name,value</C>，然后是{" "}
            <C>Ada,</C> 和 <C>,Alan</C>。
          </Item>
        </List>
        <Pre label="嵌套值、引号和换行">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="由普通值组成的数组">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="在电子表格中打开 CSV">
        <P>
          输出始终以逗号分隔。在以逗号作为小数分隔符的地区（例如欧洲的大部分地区），Excel 直接打开{" "}
          <C>.csv</C> 文件时会期望使用分号。这种情况下，请使用导入对话框（数据 → 从文本/CSV）并选择逗号分隔符，或者用{" "}
          <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink>{" "}
          转换，它可以从同样的 JSON 输出以分号或制表符分隔的结果。
        </P>
        <P>
          Google Sheets 和 LibreOffice 在粘贴或导入文本时会自动识别逗号。
        </P>
      </Section>

      <Section title="在浏览器中运行">
        <P>
          解析和转换都在你的浏览器中通过内置的 <C>JSON.parse</C> 完成。工具不会携带你的数据发出任何网络请求，也不会存储数据，所以在你信任的设备上，用它处理包含客户记录或内部字段的导出数据也没有问题。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink>{" "}
            支持双向转换，并可选择逗号、分号或制表符作为分隔符。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
            可以在转换之前校验并美化输入。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 和{" "}
            <ToolLink id="json-toon" locale="zh-Hans">JSON 转 TOON</ToolLink>{" "}
            可以把同样的数据转换为其他文本格式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何将 JSON 转换为 CSV？",
      answer:
        "把由对象组成的 JSON 数组粘贴到“JSON 数组”字段中，然后点击“转换为 CSV”。每个对象成为一行，任意对象中出现过的每个键都成为一列。从“CSV 输出”中复制结果即可。",
    },
    {
      question: "为什么工具提示“输入必须是 JSON 数组”？",
      answer:
        "输入能被解析为 JSON，但不是数组，通常是单个对象。用方括号把它包起来，例如 [{\"name\":\"Ada\"}]，或者先从更大的响应中取出那个数组。",
    },
    {
      question: "嵌套的对象和数组会怎样处理？",
      answer:
        "它们会以紧凑的 JSON 文本写入一个单元格，例如 {\"x\":1}，外面加引号，内部的引号写成两个。不会丢失任何内容，但也不会拆分成单独的列；如果需要让嵌套字段单独成列，请先把它们提取出来。",
    },
    {
      question: "如果我的对象键不一样怎么办？",
      answer:
        "表头包含任意对象中出现过的每个键，按首次出现的顺序排列。缺少某个键的行会在该列得到空单元格，null 值同样写为空单元格。",
    },
  ],
};
