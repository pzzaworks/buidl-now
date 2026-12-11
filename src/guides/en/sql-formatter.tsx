import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL formatter: put each clause on its own line",
  features: [
    "Format queries for standard SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake and more",
    "Start each clause on its own line and indent its contents by 2 spaces",
    "Uppercase SQL keywords and keep multi-word keywords such as LEFT JOIN together",
    "Leave string literals, quoted identifiers and comments exactly as written",
    "Report queries the chosen dialect cannot read",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format a SQL query">
        <P>
          Pick your database in <strong>SQL dialect</strong>, paste a query into{" "}
          <strong>SQL Input</strong> and press <strong>Format SQL</strong>. The result appears
          in <strong>Formatted SQL</strong> with a copy button; <strong>Reset</strong> clears
          both boxes. A one-line query from a log or an ORM becomes readable at a glance:
        </P>
        <Pre label="SQL Input">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="Formatted SQL">{`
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

      <Section title="What the formatter does">
        <P>
          Formatting is done by the open-source{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>{" "}
          library, which splits the query into tokens using the rules of the selected dialect
          before it changes any whitespace.
        </P>
        <List>
          <Item>
            Each clause keyword (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>, <C>GROUP BY</C>,{" "}
            <C>ORDER BY</C> and so on) starts a line, and the clause contents are indented by two
            spaces, one column or condition per line.
          </Item>
          <Item>
            Keywords such as <C>AS</C>, <C>DESC</C> and <C>TRUE</C> are uppercased. Function
            names like <C>count</C> and your table and column names keep their case.
          </Item>
          <Item>
            Joins stay on one line with their condition, short lists stay inline, and subqueries
            are indented inside their parentheses:
          </Item>
        </List>
        <Pre label="Formatted SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="Formatted SQL">{`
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
          Several statements separated by <C>;</C> are formatted one after the other with a
          blank line between them. SQL keywords are case-insensitive, so uppercasing them
          changes nothing for the database; see, for example, the{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL lexical structure
          </Ext>{" "}
          documentation.
        </P>
      </Section>

      <Section title="Strings and comments are left alone">
        <P>
          String literals, quoted identifiers and comments are single tokens, so words and
          commas inside them are never uppercased or split. A query that compares against{" "}
          <C>{`'where are you, and why'`}</C> keeps that value as it is:
        </P>
        <Pre label="Formatted SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          A <C>--</C> line comment keeps its line break, so the code after it stays active on
          the next line:
        </P>
        <Pre label="SQL Input">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="Formatted SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Choosing a dialect">
        <P>
          Databases differ in how they quote identifiers and write placeholders, so pick the
          dialect the query was written for. <strong>Standard SQL</strong> accepts{" "}
          <C>?</C> placeholders, but not PostgreSQL&apos;s numbered <C>$1</C>; with{" "}
          <strong>PostgreSQL</strong> selected, <C>select * from t where id = $1 and x = ?</C>{" "}
          formats to:
        </P>
        <Pre label="Formatted SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          MySQL backtick identifiers such as <C>`name`</C> and SQL Server bracket identifiers
          such as <C>[name]</C> work with their own dialects. Placeholders are kept as they are,
          so you can format an ORM query first and substitute values afterwards.
        </P>
      </Section>

      <Section title="Errors">
        <P>
          When the selected dialect cannot read the query, the tool shows an error with the
          line and column instead of a result. In <strong>Standard SQL</strong>, the{" "}
          <C>$1</C> query above gives:
        </P>
        <Pre label="Error">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          An unclosed string or parenthesis is reported the same way. The formatter is not a
          validator, though: it checks only what it needs to lay the query out, so a query with
          a missing table name or an unknown column can still be formatted. Run the query in
          your database to check it.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting runs in your browser. The query is not sent to a server, not executed and
          not stored, so table names, column names and values in it stay on your machine.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> for query results returned as
            JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json">CSV to JSON</ToolLink> for exported result sets.
          </Item>
          <Item>
            <ToolLink id="text-comparer">Text comparer</ToolLink> to check the formatted query
            against the original.
          </Item>
          <Item>
            <ToolLink id="epoch-converter">Epoch converter</ToolLink> for timestamp columns.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format a SQL query?",
      answer:
        "Pick the SQL dialect, paste the query and press Format SQL. Each clause such as SELECT, FROM, WHERE, GROUP BY and ORDER BY starts a line, its contents are indented by two spaces and keywords are uppercased.",
    },
    {
      question: "Does the SQL formatter validate my query?",
      answer:
        "Only partly. A query the selected dialect cannot read, such as an unclosed string or parenthesis or syntax from another database, is reported with its line and column. Missing tables, unknown columns and other mistakes the database would catch are not checked.",
    },
    {
      question: "Can formatting change what my query does?",
      answer:
        "No. Only whitespace and keyword case change. String literals, quoted identifiers and comments are kept exactly as written, and a -- line comment keeps its line break, so the code after it is not commented out.",
    },
    {
      question: "Which SQL dialects are supported?",
      answer:
        "Standard SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive and Db2. Pick the one the query was written for so its identifiers, placeholders and keywords are recognized.",
    },
  ],
};
