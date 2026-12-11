import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML 转 JSON 转换器，也能把 JSON 转回 TOML",
  features: [
    "输入时实时把 TOML 转为 JSON，使用 2 个空格缩进",
    "输入时实时把 JSON 转为 TOML，支持表和表数组",
    "支持 TOML 1.0 解析，包括混合类型数组、本地时间和 64 位整数",
    "解析错误会引用出错的行，并用插入符号标出问题位置",
    "“交换”按钮可对调两个字段的内容",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="TOML 与 JSON 双向转换">
        <P>
          把 TOML 粘贴到 <strong>TOML</strong> 字段，下方的 <strong>JSON</strong>{" "}
          字段会随着输入实时填充，使用 2 个空格缩进。反过来也可以：编辑 JSON，TOML 就会被重写。圆形的{" "}
          <strong>交换</strong>{" "}
          按钮会对调两段文本，但不做转换。当你正在输入的文本无法解析时，错误会显示在两个字段之间，另一侧则保留上一次成功的结果。
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          每个 <C>[table]</C> 表头都会变成一个嵌套的 JSON 对象，像{" "}
          <C>{"{ version = \"1.0\" }"}</C> 这样的内联表也会变成对象。表数组（写成重复的{" "}
          <C>[[servers]]</C> 表头）会变成由对象组成的 JSON 数组。
        </P>
      </Section>

      <Section title="JSON 转 TOML">
        <P>
          简单值排在最前面，然后每个嵌套对象对应一个 <C>[section]</C>，由对象组成的数组会变成{" "}
          <C>[[array]]</C> 块：
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          数字按普通数字书写，所以 <C>8080</C> 仍然是 <C>8080</C>。TOML 没有 null，所以 JSON 中任何位置出现{" "}
          <C>null</C> 都会让转换停止，并给出指明它位置的提示，例如{" "}
          <C>TOML 没有 null 值。请删除 servers[0].ip 或为其赋值。</C>
          请删除该键，或者给它一个值，例如空字符串。
        </P>
      </Section>

      <Section title="TOML 类型如何映射到 JSON">
        <P>
          TOML 的类型比 JSON 多，所以有些值在转换时会改变形式。解析器是{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>，它实现了{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>，包括像{" "}
          <C>{`a = [1, "x"]`}</C> 这样混合类型的数组。
        </P>
        <Table
          caption="TOML 值以及本工具生成的 JSON"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          日期和时间会变成保留原始形式的字符串：带偏移量的日期时间保留其偏移量，本地日期时间、日期和时间仍为本地形式，并补上毫秒。
          <C>inf</C> 和 <C>nan</C> 在 JSON 中没有对应形式，会输出为 <C>null</C>。
        </P>
        <P>
          TOML 整数是 64 位的，所以像 <C>-9223372036854775808</C>{" "}
          这样的值会以完整的每一位数字写入 JSON。许多 JSON 读取器（包括 JavaScript 的{" "}
          <C>JSON.parse</C>）会对超过 2^53 的整数进行舍入，所以请用能保留大整数的解析器读取这类值，或把它们当作文本处理。
        </P>
      </Section>

      <Section title="错误和边界情况">
        <P>
          TOML 错误会先给出问题，然后引用其周围的行及行号，并在对应列下方标出插入符号：
        </P>
        <Pre label="TOML 错误">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          把同一个键定义两次，例如 <C>a = 1</C> 之后又写 <C>a = 2</C>，会得到{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>。
        </P>
        <List>
          <Item>
            <strong>顶层结构。</strong>TOML 文档始终是一个表，所以 JSON 必须是对象。
            <C>[1,2]</C> 会得到{" "}
            <C>TOML 文档是一个表，因此 JSON 必须是对象。</C>
          </Item>
          <Item>
            <strong>看起来是整数的浮点数。</strong><C>{`{"n":1.0}`}</C> 会变成整数 <C>n = 1</C>
            ，因为 JSON 不区分 1.0 和 1。
          </Item>
          <Item>
            <strong>点号键。</strong><C>a.b.c = 1</C> 会展开为嵌套对象：
            <C>{`{"a": {"b": {"c": 1}}}`}</C>。
          </Item>
        </List>
        <P>
          无效的 JSON 会显示浏览器自带解析器的提示，例如{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>。
          <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>{" "}
          可以帮你找到出错的位置。
        </P>
      </Section>

      <Section title="TOML 出现在哪里">
        <P>
          Rust 的 <C>Cargo.toml</C>、Python 的 <C>pyproject.toml</C>、Foundry 的{" "}
          <C>foundry.toml</C>，以及 Hugo 和 Netlify 的配置都是 TOML。把它们转换成 JSON，可以快速看清真实的结构，检查像{" "}
          <C>a.b.c = 1</C>{" "}
          这样的点号键会展开成什么，或者把这些值交给只能读取 JSON 的脚本。对于 YAML 配置，请使用{" "}
          <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink>，或用{" "}
          <ToolLink id="yaml-validator" locale="zh-Hans">YAML 验证器</ToolLink> 检查语法。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          解析和转换都在你的浏览器中运行。工具不通过网络发送任何内容，也不保留任何内容，所以包含主机名或密钥的配置文件都只留在你的设备上。在把配置粘贴到任何你无法掌控的地方之前，请先移除其中真实的机密信息。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 TOML 转换成 JSON？",
      answer:
        "把 TOML 粘贴到 TOML 字段中。JSON 会随着输入实时显示在下方，表会变成嵌套对象，表数组会变成由对象组成的数组。",
    },
    {
      question: "转换器支持哪个版本的 TOML？",
      answer:
        "TOML 1.0。像 [1, \"x\"] 这样的混合类型数组、像 07:32:00 这样的本地时间以及 64 位整数都能读取，超过 2^53 的整数在 JSON 中会保留每一位数字。",
    },
    {
      question: "把 JSON 转换成 TOML 时，null 值会怎样？",
      answer:
        "TOML 没有 null，所以转换会停止，并给出指明第一个 null 位置的提示，例如 servers[0].ip。删除该键或给它一个值后，TOML 就会显示出来。",
    },
    {
      question: "TOML 日期如何转换成 JSON？",
      answer:
        "它们会变成保留原始形式的字符串。像 1979-05-27T00:32:00-07:00 这样带偏移量的日期时间会得到 1979-05-27T00:32:00.000-07:00，而普通日期仍为 1979-05-27。",
    },
    {
      question: "我的配置文件会被发送到服务器吗？",
      answer: "不会。转换在你的浏览器中运行，工具不会上传或保存你的输入。",
    },
  ],
};
