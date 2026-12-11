import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL formatter: indent queries and schemas",
  features: [
    "Indent GraphQL queries, mutations and schema definitions by brace depth",
    "Line breaks after every opening brace, before every closing brace and at commas",
    "Normalized spacing after colons and inside parentheses",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format a GraphQL query">
        <P>
          Paste a query, mutation, subscription, fragment or schema into{" "}
          <strong>GraphQL Query / Schema</strong> and press <strong>Format GraphQL</strong>. The
          result appears as <strong>Formatted GraphQL</strong> with a copy button, and{" "}
          <strong>Reset</strong> clears both fields. It is most useful for one-line queries copied
          from a network log, a cURL command or a JSON request body:
        </P>
        <Pre label="Input">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Format GraphQL">{`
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

      <Section title="What the formatter changes">
        <P>
          The formatter works on the text, not on a parsed syntax tree. It first collapses all
          whitespace, including line breaks, into single spaces, then applies these rules:
        </P>
        <Table
          caption="Rules the GraphQL formatter applies"
          head={["Where", "What happens"]}
          rows={[
            [<C key="c">{"{"}</C>, "A line break after it, and the following lines are indented 2 more spaces"],
            [<C key="c">{"}"}</C>, "Goes on its own line, one level less indented"],
            [<C key="c">,</C>, "Replaced by a line break, at the same indentation"],
            [<C key="c">:</C>, "Exactly one space after it and none before it"],
            [<C key="c">( )</C>, "Spaces just inside the parentheses are removed"],
          ]}
        />
        <P>
          Commas are a good lever here. In GraphQL they are{" "}
          <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
            insignificant
          </Ext>
          , treated like whitespace, so adding them between fields never changes what a query
          means, and the formatter turns each one into a line break.
        </P>
      </Section>

      <Section title="Limits to know">
        <P>
          Because the rules are textual, a few inputs come out differently than a full GraphQL
          printer such as Prettier would produce. Check the output before you commit it.
        </P>
        <List>
          <Item>
            <strong>Fields separated only by spaces or new lines stay on one line.</strong>{" "}
            Line breaks are collapsed first, so an already indented query loses them, and a space
            before <C>{"{"}</C> becomes two:
          </Item>
        </List>
        <Pre label="Format GraphQL">{`
query {
  user(id: 1) {
    name
    email
  }
}

query  {
  user(id: 1)  {
    name email
  }
}
`}</Pre>
        <List>
          <Item>
            <strong>Arguments split at commas too.</strong>{" "}
            <C>{"posts(first: 5, orderBy: DATE) { title }"}</C> puts <C>orderBy: DATE)</C> on a
            new line under <C>posts(first: 5</C>.
          </Item>
          <Item>
            <strong>String values are not protected.</strong> The colon rule also applies inside
            quotes, so <C>{'"https://example.com"'}</C> becomes{" "}
            <C>{'"https: //example.com"'}</C>, and a comma or brace inside a string causes a line
            break. Queries that pass URLs, JSON or prose as literal strings need a manual check, or
            better, should pass them as variables.
          </Item>
          <Item>
            <strong>Comments swallow the next line.</strong> A <C>#</C> comment runs to the end of
            its line, and since line breaks are collapsed, <C># get user</C> followed by a query
            becomes <C>{"# get user query  {"}</C>. Remove comments before formatting.
          </Item>
          <Item>
            <strong>There is no validation.</strong> Unbalanced braces, misspelled keywords or
            text that is not GraphQL at all are formatted without an error. Your server or a
            GraphQL IDE reports syntax errors against the schema.
          </Item>
        </List>
      </Section>

      <Section title="GraphQL documents in brief">
        <P>
          The{" "}
          <Ext href="https://spec.graphql.org/October2021/">GraphQL specification</Ext> defines
          two kinds of documents that this tool can indent. Executable documents hold operations
          and fragments. The schema definition language (SDL) describes the types a server
          exposes.
        </P>
        <Table
          caption="Common GraphQL keywords"
          head={["Keyword", "Kind", "Purpose"]}
          rows={[
            [<C key="k">query</C>, "Operation", "Read data; the keyword can be omitted for an anonymous query"],
            [<C key="k">mutation</C>, "Operation", "Change data and return the result"],
            [<C key="k">subscription</C>, "Operation", "Receive a stream of results as events happen"],
            [<C key="k">fragment</C>, "Executable", "A reusable selection set, spread with ...Name"],
            [<C key="k">type</C>, "Schema", "An object type with fields"],
            [<C key="k">input</C>, "Schema", "An object type used as an argument"],
            [<C key="k">enum</C>, "Schema", "A fixed set of allowed values"],
            [<C key="k">interface</C>, "Schema", "Fields that several object types share"],
          ]}
        />
        <P>
          In SDL, fields are normally written one per line without commas, so a schema pasted
          here keeps each type&apos;s fields on one line. Add commas between them if you want one
          field per line.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting runs in your browser with a few string operations. The tool does not send
          your query to any GraphQL endpoint or anywhere else, and does not store it, so queries
          that contain IDs, tokens in arguments or internal field names stay on your device.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          GraphQL responses are JSON: format them with the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink> and pull out nested fields with
          the <ToolLink id="json-path">JSON path finder</ToolLink>. For database queries use the{" "}
          <ToolLink id="sql-formatter">SQL formatter</ToolLink>, and for resolver code the{" "}
          <ToolLink id="js-formatter">JavaScript formatter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format a GraphQL query online?",
      answer:
        "Paste the query into the input and press Format GraphQL. The tool adds a line break after each opening brace, before each closing brace and at each comma, indents by two spaces per level, and you can copy the result.",
    },
    {
      question: "Why are some of my fields still on one line?",
      answer:
        "The formatter only breaks lines at braces and commas, and it collapses existing line breaks first. Fields separated by spaces or new lines stay together. Commas are insignificant in GraphQL, so you can add them between fields to get one field per line.",
    },
    {
      question: "Does the GraphQL formatter validate my query?",
      answer:
        "No. It does not parse the query or check it against a schema, so syntax errors are formatted without a warning. Use your GraphQL server or IDE to validate.",
    },
    {
      question: "Can the formatter change my query?",
      answer:
        "It can change string literals and comments. A space is added after every colon, even inside strings, and a # comment ends up on the same line as the code after it. Check queries with literal strings or comments after formatting.",
    },
    {
      question: "Is my GraphQL query sent anywhere?",
      answer:
        "No. The query is formatted in your browser and is not sent to a GraphQL server or stored.",
    },
  ],
};
