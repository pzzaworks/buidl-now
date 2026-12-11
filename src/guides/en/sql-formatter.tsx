import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query below is asserted in src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL formatter: put each clause on its own line",
  features: [
    "Start main clauses (SELECT, FROM, WHERE, JOIN, GROUP BY, ORDER BY and more) on new lines",
    "Uppercase common SQL keywords",
    "Break lists after commas",
    "Indent after an opening parenthesis at the end of a line",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format a SQL query">
        <P>
          Paste a query into <strong>SQL Input</strong> and press <strong>Format SQL</strong>.
          The result appears in <strong>Formatted SQL</strong> with a copy button;{" "}
          <strong>Reset</strong> clears both boxes. A one-line query from a log or an ORM becomes
          readable at a glance:
        </P>
        <Pre label="SQL Input">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="Formatted SQL">{`
SELECT status,
  count(*) AS total
FROM orders
GROUP BY status
HAVING count(*) > 5
ORDER BY total desc
`}</Pre>
      </Section>

      <Section title="What the formatter does">
        <List ordered>
          <Item>Collapses all whitespace, including line breaks, into single spaces.</Item>
          <Item>
            Uppercases a fixed set of keywords wherever they appear as whole words: among them{" "}
            <C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>, <C>AND</C>, <C>OR</C>, <C>JOIN</C>,{" "}
            <C>ON</C>, <C>AS</C>, <C>GROUP BY</C>, <C>ORDER BY</C>, <C>HAVING</C>,{" "}
            <C>LIMIT</C>, <C>INSERT INTO</C>, <C>VALUES</C>, <C>UPDATE</C>, <C>SET</C>,{" "}
            <C>CASE</C>, <C>WHEN</C>, <C>IN</C>, <C>LIKE</C>, <C>NULL</C> and <C>BETWEEN</C>.
            Other words, such as <C>desc</C>, <C>distinct</C> or function names, keep their case.
          </Item>
          <Item>
            Starts a new line before <C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C>, <C>HAVING</C>, <C>JOIN</C>, <C>UNION</C>,{" "}
            <C>INSERT INTO</C>, <C>UPDATE</C>, <C>DELETE FROM</C> and <C>CREATE TABLE</C>.
          </Item>
          <Item>Breaks the line after every comma.</Item>
          <Item>
            Indents by two spaces after a line that ends with <C>(</C>, which nests subqueries,
            and indents the line that follows a <C>SELECT</C> line.
          </Item>
        </List>
        <P>
          SQL keywords are case-insensitive, so uppercasing them changes nothing for the
          database; it only makes the structure easier to scan. See, for example, the{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL lexical structure
          </Ext>{" "}
          documentation.
        </P>
      </Section>

      <Section title="Limitations: read before you run the output">
        <P>
          The formatter works with text patterns, not a SQL parser. It knows no dialect, does not
          validate the query and never reports an error. That has consequences you should check
          for:
        </P>
        <List>
          <Item>
            <strong>String literals are not protected.</strong> Keywords and commas inside quotes
            are uppercased and split like code. <C>{`where body = 'where are you, and why'`}</C>{" "}
            comes out with <C>WHERE</C>, a line break and <C>AND</C> inside the string, which
            changes the value you are comparing against.
          </Item>
          <Item>
            <strong>Line comments can swallow code.</strong> Because line breaks are collapsed
            first, the code after a <C>--</C> comment moves onto the comment&apos;s line until the
            next clause that starts a new line. A comment followed by a line{" "}
            <C>and draft = 0</C> comes out as <C>-- comment AND draft = 0</C>, which disables
            that condition. Remove <C>--</C> comments, or turn them into <C>{"/* */"}</C>{" "}
            comments, before formatting.
          </Item>
          <Item>
            <strong>Two-word joins are split.</strong> <C>LEFT JOIN</C>, <C>RIGHT JOIN</C>,{" "}
            <C>INNER JOIN</C> and <C>OUTER JOIN</C> come out with the first word on one line and{" "}
            <C>JOIN</C> on the next. The SQL is still valid, but it reads oddly.
          </Item>
          <Item>
            <strong>Every comma breaks a line</strong>, also inside function calls and value
            lists: <C>IN (1, 2)</C> becomes <C>IN (1,</C> and <C>2)</C> on two lines.
          </Item>
          <Item>
            <strong>Indentation is approximate.</strong> Only the first item after{" "}
            <C>SELECT</C> gets the extra indent, so with three or more columns the later ones line
            up at the left edge, and with a single column the <C>FROM</C> line is indented
            instead.
          </Item>
        </List>
        <P>
          Use the output to read and review a query. Before running a formatted query, compare it
          with the original, especially string literals and comments. For formatting that keeps
          code intact, use a parser-based tool in your editor or CI.
        </P>
      </Section>

      <Section title="Reading a query faster">
        <P>
          Formatted SQL makes three things easy to check: which tables are joined and on what
          (one <C>JOIN</C> per line), which filters apply (the <C>WHERE</C> line, with{" "}
          <C>AND</C> and <C>OR</C> in capitals), and how the result is grouped, sorted and
          limited. Most slow or wrong queries show up as a missing join condition, an{" "}
          <C>OR</C> that needs parentheses, or a missing <C>LIMIT</C>.
        </P>
        <P>
          Queries logged by ORMs often use placeholders such as <C>$1</C> or <C>?</C>. They are
          left as they are, so you can format the query first and substitute values afterwards.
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
        "Paste the query and press Format SQL. Main clauses such as SELECT, FROM, WHERE, GROUP BY and ORDER BY start on new lines, common keywords are uppercased and lists are broken after commas.",
    },
    {
      question: "Does the SQL formatter validate my query?",
      answer:
        "No. It rearranges text with patterns and never reports errors, so invalid SQL is formatted too. Run the query in your database to check it.",
    },
    {
      question: "Can formatting change what my query does?",
      answer:
        "It can. Keywords and commas inside string literals are changed as well, and because line breaks are collapsed, code after a -- line comment can move onto the comment's line and be commented out. Check strings and comments before running the output.",
    },
    {
      question: "Which SQL dialects are supported?",
      answer:
        "The formatter is not dialect-aware. It uppercases a fixed list of standard keywords and breaks lines before the main clauses, which works the same way for PostgreSQL, MySQL, SQLite and SQL Server queries.",
    },
  ],
};
