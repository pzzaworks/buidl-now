import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL 格式化工具：每个子句单独一行",
  features: [
    "按标准 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server、Oracle PL/SQL、BigQuery、Snowflake 等方言格式化查询",
    "每个子句另起一行，其内容缩进 2 个空格",
    "SQL 关键字转为大写，LEFT JOIN 等多词关键字保持在一起",
    "字符串字面量、带引号的标识符和注释保持原样",
    "报告所选方言无法解析的查询",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化 SQL 查询">
        <P>
          在 <strong>SQL 方言</strong> 中选择你的数据库，把查询粘贴到{" "}
          <strong>SQL 输入</strong> 中，然后点击 <strong>格式化 SQL</strong>。结果会显示在{" "}
          <strong>格式化后的 SQL</strong> 中，并带有复制按钮；<strong>重置</strong>{" "}
          会清空两个输入框。来自日志或 ORM 的单行查询一眼就能看懂：
        </P>
        <Pre label="SQL 输入">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="格式化后的 SQL">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="格式化工具做了什么">
        <P>
          格式化由开源的{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>{" "}
          库完成，它会先按所选方言的规则把查询拆分为词法单元，然后才改动空白。
        </P>
        <List>
          <Item>
            每个子句关键字（<C>SELECT</C>、<C>FROM</C>、<C>WHERE</C>、<C>GROUP BY</C>、
            <C>ORDER BY</C> 等）另起一行，子句内容缩进两个空格，每行一个列或条件。
          </Item>
          <Item>
            <C>AS</C>、<C>DESC</C> 和 <C>TRUE</C> 等关键字会转为大写。<C>count</C>{" "}
            这样的函数名以及你的表名和列名保持原有大小写。
          </Item>
          <Item>
            连接与其条件保持在同一行，短列表保持在行内，子查询则在括号内缩进：
          </Item>
        </List>
        <Pre label="格式化后的 SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="格式化后的 SQL">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          用 <C>;</C> 分隔的多条语句会依次格式化，语句之间空一行。SQL 关键字不区分大小写，所以把它们转为大写对数据库没有任何影响；可参考{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL 词法结构
          </Ext>{" "}
          等文档。
        </P>
      </Section>

      <Section title="字符串和注释保持不变">
        <P>
          字符串字面量、带引号的标识符和注释都是单个词法单元，所以其中的单词和逗号永远不会被转为大写或拆开。与{" "}
          <C>{`'where are you, and why'`}</C> 进行比较的查询会原样保留这个值：
        </P>
        <Pre label="格式化后的 SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          <C>--</C> 行注释会保留其后的换行，所以注释之后的代码在下一行仍然有效：
        </P>
        <Pre label="SQL 输入">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="格式化后的 SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="选择方言">
        <P>
          不同数据库引用标识符和书写占位符的方式各不相同，所以请选择编写该查询时所针对的方言。<strong>标准 SQL</strong>{" "}
          接受 <C>?</C> 占位符，但不接受 PostgreSQL 的编号占位符 <C>$1</C>；选择{" "}
          <strong>PostgreSQL</strong> 时，<C>select * from t where id = $1 and x = ?</C>{" "}
          会被格式化为：
        </P>
        <Pre label="格式化后的 SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          MySQL 的反引号标识符（如 <C>`name`</C>）和 SQL Server 的方括号标识符（如{" "}
          <C>[name]</C>）在各自的方言下都能正常处理。占位符会保持原样，所以你可以先格式化 ORM 查询，之后再代入值。
        </P>
      </Section>

      <Section title="错误">
        <P>
          当所选方言无法解析查询时，本工具会显示带有行号和列号的错误，而不是结果。在 <strong>标准 SQL</strong>{" "}
          下，上面的 <C>$1</C> 查询会得到：
        </P>
        <Pre label="错误">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          未闭合的字符串或括号也会以同样的方式报告。不过，格式化工具并不是校验器：它只检查排版查询所需的内容，所以缺少表名或包含未知列的查询仍然可以被格式化。要检查查询，请在你的数据库中运行它。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          格式化在你的浏览器中进行。查询不会被发送到服务器，不会被执行，也不会被存储，所以其中的表名、列名和值都留在你的机器上。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>：处理以 JSON 形式返回的查询结果。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink>：处理导出的结果集。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hans">文本比较器</ToolLink>：将格式化后的查询与原始查询进行对比。
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink>：处理时间戳列。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何格式化 SQL 查询？",
      answer:
        "选择 SQL 方言，粘贴查询并点击“格式化 SQL”。SELECT、FROM、WHERE、GROUP BY 和 ORDER BY 等每个子句都会另起一行，其内容缩进两个空格，关键字转为大写。",
    },
    {
      question: "SQL 格式化工具会校验我的查询吗？",
      answer:
        "只会部分校验。所选方言无法解析的查询，例如未闭合的字符串或括号，或者来自其他数据库的语法，会连同行号和列号一起报告。缺少的表、未知的列以及其他由数据库才能发现的错误不会被检查。",
    },
    {
      question: "格式化会改变查询的行为吗？",
      answer:
        "不会。只有空白和关键字大小写会改变。字符串字面量、带引号的标识符和注释都会完全保持原样，-- 行注释也会保留其后的换行，所以注释之后的代码不会被注释掉。",
    },
    {
      question: "支持哪些 SQL 方言？",
      answer:
        "标准 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server (T-SQL)、Oracle PL/SQL、BigQuery、Snowflake、Amazon Redshift、DuckDB、Spark SQL、Trino / Presto、Hive 和 Db2。请选择编写该查询时所针对的方言，这样其标识符、占位符和关键字才能被正确识别。",
    },
  ],
};
