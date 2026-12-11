import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL formatter: indent queries and schemas",
  features: [
    "Format GraphQL queries, mutations, fragments and schema definitions with Prettier",
    "One field per line, indented 2 spaces per level",
    "Strings and # comments kept exactly as written",
    "Syntax errors reported with line and column",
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
          The tool parses the document and prints it again with{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>&apos;s GraphQL printer, so the
          layout depends on the structure of the query, not on how it was typed:
        </P>
        <List>
          <Item>
            every field of a selection set goes on its own line, whether the input separated
            them with spaces, line breaks or{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              insignificant commas
            </Ext>
            ;
          </Item>
          <Item>each level of braces is indented by 2 spaces;</Item>
          <Item>
            arguments and variable definitions stay on one line with <C>, </C> between them
            while they fit in 80 characters, and get one line each when they do not;
          </Item>
          <Item>
            colons get one space after them, and the opening brace one space before it.
          </Item>
        </List>
        <Pre label="Input">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Format GraphQL">{`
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
          String values and comments are kept as written. A colon or comma inside a string is
          part of the value, and a <C>#</C> comment stays on its own line, or at the end of the
          line it was written on:
        </P>
        <Pre label="Input">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Format GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Format GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Syntax errors">
        <P>
          A document that is not valid GraphQL syntax is not formatted. The error names the
          problem with its line and column instead, for example{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> for the unfinished{" "}
          <C>{"query { user {"}</C>, or <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> for an
          extra closing brace. A field selection on its own, such as{" "}
          <C>{"posts(first: 5) { title }"}</C>, is not a document either; wrap it in{" "}
          <C>{"query { ... }"}</C> first.
        </P>
        <P>
          The tool only checks syntax. It does not know your schema, so a misspelled field or a
          missing argument is formatted without a warning. Your server or a GraphQL IDE checks
          queries against the schema.
        </P>
      </Section>

      <Section title="GraphQL documents in brief">
        <P>
          The{" "}
          <Ext href="https://spec.graphql.org/October2021/">GraphQL specification</Ext> defines
          two kinds of documents that this tool can format. Executable documents hold operations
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
        <P>Schema definitions get one field per line, like selection sets:</P>
        <Pre label="Format GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting runs in your browser. The tool does not send your query to any GraphQL
          endpoint or anywhere else, and does not store it, so queries that contain IDs, tokens
          in arguments or internal field names stay on your device.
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
        "Paste the query into the input and press Format GraphQL. The tool parses it and prints one field per line, indented by two spaces per level, and you can copy the result.",
    },
    {
      question: "Why are my arguments on one line?",
      answer:
        "Arguments and variable definitions stay on one line while the line fits in 80 characters. Longer lists are split with one argument per line.",
    },
    {
      question: "Does the GraphQL formatter validate my query?",
      answer:
        "It checks the syntax: invalid documents show an error with the line and column instead of a result. It does not check fields or arguments against a schema; use your GraphQL server or IDE for that.",
    },
    {
      question: "Can the formatter change my query?",
      answer:
        "Only its layout. Strings, comments, names and values are kept as written, so the formatted query means exactly the same as the original.",
    },
    {
      question: "Is my GraphQL query sent anywhere?",
      answer:
        "No. The query is formatted in your browser and is not sent to a GraphQL server or stored.",
    },
  ],
};
