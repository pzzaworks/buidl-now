import yaml from "js-yaml";

/**
 * The `<<` merge key (https://yaml.org/type/merge.html), as defined by js-yaml's own
 * default schema. Declared here because the published typings do not expose `types`.
 */
const MERGE_TYPE = new yaml.Type("tag:yaml.org,2002:merge", {
  kind: "scalar",
  resolve: (data: string | null) => data === "<<" || data === null,
});

/**
 * Reading uses the YAML 1.2 core schema plus merge keys. Timestamps, `!!binary`, `!!set`
 * and the other YAML 1.1 types of js-yaml's default schema are left out on purpose: a date
 * such as `2024-01-01` stays the string it was written as instead of becoming a JavaScript
 * Date that JSON would print as a UTC timestamp.
 */
const LOAD_SCHEMA = yaml.CORE_SCHEMA.extend({ implicit: [MERGE_TYPE] });

/** Duplicate keys are errors, as the YAML spec requires (js-yaml's default). */
const LOAD_OPTIONS: yaml.LoadOptions = { schema: LOAD_SCHEMA };

/** Parses one YAML document. An empty or comment-only document is `null`, as in YAML. */
export function parseYamlDocument(text: string): unknown {
  return yaml.load(text, LOAD_OPTIONS) ?? null;
}

/** Parses every document of a YAML stream (documents separated by `---`). */
export function parseYamlStream(text: string): unknown[] {
  return yaml.loadAll(text, undefined, LOAD_OPTIONS).map((doc) => doc ?? null);
}

/**
 * Writes block-style YAML with 2-space indentation and no line folding. Writing checks
 * strings against js-yaml's wider default schema, so any string that a YAML 1.1 or 1.2
 * parser would read as a number, boolean, null or date (`"1.0"`, `"yes"`, `"2024-01-01"`)
 * is quoted, as is any string containing YAML syntax such as `": "` or `" #"`.
 */
export function stringifyYaml(value: unknown): string {
  return yaml.dump(value, { indent: 2, lineWidth: -1, noRefs: true });
}

/** A YAML syntax error, with a 1-based position when the parser reports one. */
export interface YamlErrorDetails {
  reason: string;
  line?: number;
  column?: number;
  /** The offending lines with a caret under the error, as printed by js-yaml. */
  snippet?: string;
}

/** Splits a js-yaml exception into its reason and position, or returns null for other errors. */
export function getYamlErrorDetails(error: unknown): YamlErrorDetails | null {
  if (!(error instanceof yaml.YAMLException)) return null;
  // `mark` is typed as always present but is missing for stream-level errors such as
  // "expected a single document in the stream".
  const mark: yaml.Mark | undefined = error.mark;
  return {
    reason: error.reason,
    line: mark ? mark.line + 1 : undefined,
    column: mark ? mark.column + 1 : undefined,
    snippet: mark?.snippet || undefined,
  };
}
