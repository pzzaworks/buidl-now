"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";
import { formatWithPrettier, prettierErrorMessage } from "@/lib/prettier";

/**
 * Formats a GraphQL document (operations, fragments or schema definitions) with
 * Prettier's GraphQL printer. The document is parsed first, so strings and comments
 * are kept as written and invalid input is rejected with a syntax error.
 */
export function formatGraphql(query: string): Promise<string> {
  return formatWithPrettier(query, "graphql");
}

export function GraphqlFormatterTool() {
  const t = useTranslations("toolUI.graphql-formatter");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  // Formatting is asynchronous; a newer run or Reset makes older results stale.
  const runId = useRef(0);

  const handleFormat = async () => {
    const id = ++runId.current;
    if (!input.trim()) {
      setOutput("");
      setError("");
      return;
    }

    try {
      const result = await formatGraphql(input);
      if (id !== runId.current) return;
      setOutput(result);
      setError("");
    } catch (e) {
      if (id !== runId.current) return;
      setError(prettierErrorMessage(e) ?? t("failedToFormat"));
      setOutput("");
    }
  };

  const handleReset = () => {
    runId.current++;
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="query { user(id: 1) { name email posts { title } } }"
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleFormat} variant="primary" className="flex-1">
            {t("formatGraphql")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div role="alert" className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-start gap-1 break-words">
            <MdClose className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="min-w-0">{error}</span>
          </div>
        </div>
      )}

      {/* Output Section */}
      {output && !error && (
        <Textarea
          label={t("formattedGraphql")}
          value={output}
          readOnly
          showCopy
          className="bg-[var(--color-gray-0)] font-mono text-sm"
          rows={10}
        />
      )}
    </div>
  );
}

export const graphqlFormatterConfig: ToolConfig = {
  id: "graphql-formatter",
  name: "GraphQL Formatter",
  description: "Format and beautify GraphQL queries and schemas",
  category: "formatters",
  component: GraphqlFormatterTool,
  sections: [
    {
      title: "What is GraphQL?",
      content:
        "GraphQL is a query language for APIs and a runtime for executing those queries. It provides a complete description of the data in your API, gives clients the power to ask for exactly what they need, and makes it easier to evolve APIs over time.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            This tool parses GraphQL queries and schemas and prints them again with
            Prettier&apos;s GraphQL printer, one field per line and two spaces per nesting level.
            Strings and comments are kept as written, and invalid documents are reported with
            the line and column of the syntax error. It handles queries, mutations,
            subscriptions, fragments and type definitions.
          </p>

          <h4 className="text-base font-semibold mb-2">GraphQL Operations</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>
              <strong>query:</strong> Read data from the server
            </li>
            <li>
              <strong>mutation:</strong> Modify data on the server
            </li>
            <li>
              <strong>subscription:</strong> Real-time data updates
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Schema Types</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>
              <strong>type:</strong> Object type definition
            </li>
            <li>
              <strong>input:</strong> Input type for mutations
            </li>
            <li>
              <strong>enum:</strong> Enumeration type
            </li>
            <li>
              <strong>interface:</strong> Interface definition
            </li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple query",
      content: "query { user(id: 1) { name email } }",
      type: "code",
    },
    {
      title: "Mutation",
      content: 'mutation { createUser(name: "John", email: "john@example.com") { id name } }',
      type: "code",
    },
    {
      title: "Type definition",
      content: "type User { id: ID! name: String! email: String posts: [Post!]! }",
      type: "code",
    },
  ],
  codeSnippet: `// npm install prettier

import { format } from 'prettier/standalone';
import * as graphqlPlugin from 'prettier/plugins/graphql';

async function formatGraphql(query: string): Promise<string> {
  // Throws a syntax error with line and column for invalid documents.
  return format(query, { parser: 'graphql', plugins: [graphqlPlugin] });
}

// Example usage
const query = 'query { user(id: 1) { name email posts { title } } }';

console.log(await formatGraphql(query));

// Output:
// query {
//   user(id: 1) {
//     name
//     email
//     posts {
//       title
//     }
//   }
// }`,
  references: [
    {
      title: "GraphQL Official Documentation",
      url: "https://graphql.org/learn/",
    },
    {
      title: "GraphQL Specification",
      url: "https://spec.graphql.org/",
    },
    {
      title: "Apollo GraphQL",
      url: "https://www.apollographql.com/docs/",
    },
  ],
};
