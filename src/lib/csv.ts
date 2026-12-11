// CSV reading and writing shared by the CSV to JSON and JSON to CSV tools. Follows the
// RFC 4180 conventions: a field wrapped in double quotes may contain the delimiter, line
// breaks and doubled quotes.

// A quoted field that is never closed; `line` is the 1-based line where it opens.
export class CsvUnclosedQuoteError extends Error {
  constructor(readonly line: number) {
    super(`Unclosed quote starting on line ${line}`);
  }
}

// Splits CSV text into rows of fields. Line breaks inside quoted fields stay in the field,
// CRLF and LF both end a row, blank lines are skipped and spaces around unquoted fields are
// trimmed. Quoted fields are kept exactly as written.
export function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let inQuotes = false;
  let line = 1;
  let quoteLine = 1;

  const endField = () => {
    row.push(quoted ? field : field.trim());
    field = "";
    quoted = false;
  };

  const endRow = () => {
    const blank = row.length === 0 && !quoted && field.trim() === "";
    endField();
    if (!blank) rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (char === "\n") line++;
        field += char;
      }
      continue;
    }

    // A quote opens a quoted field only at the start of the field (after optional spaces);
    // elsewhere it is an ordinary character.
    if (char === '"' && !quoted && field.trim() === "") {
      field = "";
      quoted = true;
      inQuotes = true;
      quoteLine = line;
    } else if (char === delimiter) {
      endField();
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      line++;
      endRow();
    } else if (quoted && (char === " " || char === "\t")) {
      // Spaces between a closing quote and the next delimiter are not part of the value.
    } else {
      field += char;
    }
  }

  if (inQuotes) throw new CsvUnclosedQuoteError(quoteLine);
  endRow();
  return rows;
}

// Quotes a field when a reader would otherwise split it, unquote it or trim it.
export function escapeCsvField(value: string, delimiter: string): string {
  const needsQuotes =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r") ||
    /^\s|\s$/.test(value);
  return needsQuotes ? `"${value.replace(/"/g, '""')}"` : value;
}

// The text of one JSON value in a cell: nested arrays and objects are written as compact
// JSON so no data is lost, null becomes an empty cell.
export function csvCellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Column used for array items that are not objects, such as the numbers in [1, 2, 3].
export const CSV_VALUE_COLUMN = "value";

// Writes JSON records as CSV. The header is the union of all object keys in order of first
// appearance; items that are not objects go into a "value" column so each still gives a row.
export function recordsToCsv(records: unknown[], delimiter: string): string {
  const headers: string[] = [];
  const seen = new Set<string>();
  const addHeader = (key: string) => {
    if (!seen.has(key)) {
      seen.add(key);
      headers.push(key);
    }
  };
  for (const item of records) {
    if (isRecord(item)) Object.keys(item).forEach(addHeader);
    else addHeader(CSV_VALUE_COLUMN);
  }

  const lines = [headers.map((h) => escapeCsvField(h, delimiter)).join(delimiter)];
  for (const item of records) {
    const cells = headers.map((header) => {
      const value = isRecord(item) ? item[header] : header === CSV_VALUE_COLUMN ? item : null;
      return escapeCsvField(csvCellText(value), delimiter);
    });
    // A lone empty cell would be an empty line, which readers skip; "" keeps the row.
    lines.push(cells.length === 1 && cells[0] === "" ? '""' : cells.join(delimiter));
  }
  return lines.join("\n");
}
