"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { format, type SqlLanguage } from "sql-formatter";
import { MdClose } from "react-icons/md";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

const selectClassName =
  "flex h-11 w-full rounded-[var(--radius-12)] bg-[var(--color-gray-0)] px-4 text-sm text-[var(--color-gray-950)] border border-[var(--color-gray-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue-500)]/20 focus-visible:border-[var(--color-blue-500)]";

// Dialects offered in the picker. Product names are not translated; "sql" is the
// generic standard dialect and gets a translated label.
const dialects: { value: SqlLanguage; label?: string }[] = [
  { value: "sql" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "mariadb", label: "MariaDB" },
  { value: "sqlite", label: "SQLite" },
  { value: "transactsql", label: "SQL Server (T-SQL)" },
  { value: "plsql", label: "Oracle PL/SQL" },
  { value: "bigquery", label: "BigQuery" },
  { value: "snowflake", label: "Snowflake" },
  { value: "redshift", label: "Amazon Redshift" },
  { value: "duckdb", label: "DuckDB" },
  { value: "spark", label: "Spark SQL" },
  { value: "trino", label: "Trino / Presto" },
  { value: "hive", label: "Hive" },
  { value: "db2", label: "Db2" },
];

/**
 * Formats SQL with the sql-formatter library, which tokenizes the query for the
 * chosen dialect. String literals, quoted identifiers and comments are kept as
 * tokens, so their contents are never rewritten. Throws on input the dialect's
 * parser cannot read.
 */
export function formatSql(sql: string, language: SqlLanguage): string {
  if (!sql.trim()) return "";
  return format(sql, { language, keywordCase: "upper", tabWidth: 2 });
}

/** The library's parse errors carry a long grammar trace; the first line names the problem and its position. */
function firstLine(message: string): string {
  return message.split("\n", 1)[0];
}

export function SqlFormatterTool() {
  const t = useTranslations("toolUI.sql-formatter");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<SqlLanguage>("sql");

  const handleFormat = () => {
    try {
      setOutput(formatSql(input, language));
      setError("");
    } catch (e) {
      setOutput("");
      setError(e instanceof Error ? firstLine(e.message) : String(e));
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Dialect */}
      <div>
        <Label htmlFor="sql-formatter-dialect" className="mb-2 block text-sm">
          {t("dialectLabel")}
        </Label>
        <select
          id="sql-formatter-dialect"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value as SqlLanguage);
            setOutput("");
            setError("");
          }}
          className={selectClassName}
        >
          {dialects.map((dialect) => (
            <option key={dialect.value} value={dialect.value}>
              {dialect.label ?? t("standardSql")}
            </option>
          ))}
        </select>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("sqlInputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("placeholder")}
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleFormat} variant="primary" className="flex-1">
            {t("formatSql")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div
          role="alert"
          className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]"
        >
          <div className="text-sm font-medium flex items-center gap-1">
            <MdClose className="w-4 h-4 shrink-0" /> {error}
          </div>
        </div>
      )}

      {/* Output Section */}
      {output && !error && (
        <Textarea
          label={t("formattedLabel")}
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

export const sqlFormatterConfig: ToolConfig = {
  id: "sql-formatter",
  name: "SQL Formatter",
  description: "Format and beautify SQL queries with proper indentation",
  category: "formatters",
  component: SqlFormatterTool,
  sections: [
    {
      title: "What is SQL?",
      content:
        "SQL (Structured Query Language) is a standard language for managing and manipulating relational databases. Proper formatting makes SQL queries more readable and easier to maintain.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">Pick your SQL dialect, paste the query and click Format SQL. The query is tokenized for that dialect, so string literals, quoted identifiers and comments are kept exactly as written.</p>

          <h4 className="text-base font-semibold mb-2">Formatting Features</h4>
          <p className="text-sm">Each clause starts on its own line with its contents indented by two spaces, keywords are uppercased, and multi-word keywords such as LEFT JOIN stay together. A query the dialect cannot read is reported as an error instead of being formatted.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple SELECT query",
      content: "select id, name, email from users where active = true",
      type: "code",
    },
    {
      title: "Query with JOIN",
      content: `select u.name, o.total
from users u
join orders o on u.id = o.user_id`,
      type: "code",
    },
    {
      title: "Complex query",
      content: `select id, name
from users
where status = 'active'
  and created_at > '2024-01-01'
order by name`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install sql-formatter
import { format } from 'sql-formatter';

// The library tokenizes the query for the chosen dialect, so string literals,
// quoted identifiers and comments are never rewritten.
const sql =
  "select id, name from users where note = 'where, and' -- active only\\nand active = true";

try {
  console.log(format(sql, { language: 'postgresql', keywordCase: 'upper', tabWidth: 2 }));
} catch (error) {
  // Thrown when the dialect's parser cannot read the query
  console.error((error as Error).message.split('\\n')[0]);
}

// Output:
// SELECT
//   id,
//   name
// FROM
//   users
// WHERE
//   note = 'where, and' -- active only
//   AND active = TRUE`,
  references: [
    {
      title: "SQL Tutorial - W3Schools",
      url: "https://www.w3schools.com/sql/",
    },
    {
      title: "SQL Style Guide",
      url: "https://www.sqlstyle.guide/",
    },
  ],
};
