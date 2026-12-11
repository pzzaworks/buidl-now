import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL 格式化工具：缩进查询和 Schema",
  features: [
    "用 Prettier 格式化 GraphQL 查询、mutation、fragment 和 Schema 定义",
    "每行一个字段，每层缩进 2 个空格",
    "字符串和 # 注释保持原样",
    "报告语法错误并给出行号和列号",
    "一键复制结果",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化 GraphQL 查询">
        <P>
          把查询、mutation、subscription、fragment 或 Schema 粘贴到 <strong>GraphQL 查询 / Schema</strong> 中，然后点击<strong>格式化 GraphQL</strong>。结果会显示在<strong>格式化后的 GraphQL</strong> 中，并带有复制按钮；<strong>重置</strong>会清空两个字段。它最适合处理从网络日志、cURL 命令或 JSON 请求体中复制出来的单行查询：
        </P>
        <Pre label="输入">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="格式化 GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="格式化工具会改动什么">
        <P>
          工具会解析文档，再用 <Ext href="https://prettier.io/docs/">Prettier</Ext> 的 GraphQL 打印器重新输出，所以布局取决于查询的结构，而不是它当初的书写方式：
        </P>
        <List>
          <Item>
            选择集中的每个字段都单独占一行，无论输入中是用空格、换行还是<Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">无意义的逗号</Ext>分隔的；
          </Item>
          <Item>每一层大括号缩进 2 个空格；</Item>
          <Item>
            参数和变量定义在不超过 80 个字符时保持在一行，彼此之间用 <C>, </C> 分隔，超出时则每个占一行；
          </Item>
          <Item>
            冒号后面加一个空格，左大括号前面加一个空格。
          </Item>
        </List>
        <Pre label="输入">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="格式化 GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          字符串值和注释保持原样。字符串中的冒号或逗号属于值的一部分，<C>#</C> 注释会保留在单独的一行，或者保留在它原来所在行的末尾：
        </P>
        <Pre label="输入">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="格式化 GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="格式化 GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="语法错误">
        <P>
          语法不是有效 GraphQL 的文档不会被格式化。错误信息会指出问题及其所在的行和列，例如未写完的 <C>{"query { user {"}</C> 会得到 <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C>，多出一个右大括号会得到 <C>{'Syntax Error: Unexpected "}". (1:32)'}</C>。单独的字段选择，例如 <C>{"posts(first: 5) { title }"}</C>，也不是一个文档；请先用 <C>{"query { ... }"}</C> 把它包起来。
        </P>
        <P>
          工具只检查语法。它不了解你的 Schema，所以拼错的字段或缺少的参数会被照常格式化，不会有任何警告。查询是否符合 Schema 要由你的服务器或 GraphQL IDE 来检查。
        </P>
      </Section>

      <Section title="GraphQL 文档简介">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">GraphQL 规范</Ext>定义了本工具可以格式化的两类文档。可执行文档包含操作和 fragment。Schema 定义语言（SDL）描述服务器公开的类型。
        </P>
        <Table
          caption="常见的 GraphQL 关键字"
          head={["关键字", "类别", "用途"]}
          rows={[
            [<C key="k">query</C>, "操作", "读取数据；匿名查询可以省略该关键字"],
            [<C key="k">mutation</C>, "操作", "修改数据并返回结果"],
            [<C key="k">subscription</C>, "操作", "在事件发生时接收结果流"],
            [<C key="k">fragment</C>, "可执行", "可复用的选择集，用 ...Name 展开"],
            [<C key="k">type</C>, "Schema", "带有字段的对象类型"],
            [<C key="k">input</C>, "Schema", "用作参数的对象类型"],
            [<C key="k">enum</C>, "Schema", "一组固定的允许值"],
            [<C key="k">interface</C>, "Schema", "多个对象类型共享的字段"],
          ]}
        />
        <P>Schema 定义和选择集一样，每行一个字段：</P>
        <Pre label="格式化 GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="默认保护隐私">
        <P>
          格式化在你的浏览器中完成。工具不会把你的查询发送到任何 GraphQL 端点或其他任何地方，也不会存储它，所以包含 ID、参数中的 token 或内部字段名的查询都会留在你的设备上。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          GraphQL 响应是 JSON：可以用 <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>格式化，并用 <ToolLink id="json-path" locale="zh-Hans">JSON 路径查找器</ToolLink>提取嵌套字段。数据库查询请使用 <ToolLink id="sql-formatter" locale="zh-Hans">SQL 格式化工具</ToolLink>，resolver 代码请使用 <ToolLink id="js-formatter" locale="zh-Hans">JavaScript 格式化工具</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线格式化 GraphQL 查询？",
      answer:
        "把查询粘贴到输入框中，然后点击「格式化 GraphQL」。工具会解析查询，输出为每行一个字段、每层缩进两个空格的格式，你可以复制结果。",
    },
    {
      question: "为什么我的参数都在一行上？",
      answer:
        "只要该行不超过 80 个字符，参数和变量定义就会保持在一行。更长的列表会被拆开，每个参数占一行。",
    },
    {
      question: "GraphQL 格式化工具会校验我的查询吗？",
      answer:
        "它会检查语法：无效的文档会显示带有行号和列号的错误，而不是结果。它不会对照 Schema 检查字段或参数；这一点请使用你的 GraphQL 服务器或 IDE。",
    },
    {
      question: "格式化工具会改变我的查询吗？",
      answer:
        "只会改变布局。字符串、注释、名称和值都保持原样，所以格式化后的查询与原始查询的含义完全相同。",
    },
    {
      question: "我的 GraphQL 查询会被发送到任何地方吗？",
      answer:
        "不会。查询在你的浏览器中格式化，不会发送到 GraphQL 服务器，也不会被存储。",
    },
  ],
};
