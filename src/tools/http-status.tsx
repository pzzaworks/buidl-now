"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

type StatusCategory = "1xx" | "2xx" | "3xx" | "4xx" | "5xx";

// `name` is the RFC 9110 reason phrase (kept in English, as servers send it) and
// `formerly` holds an older phrase that is still searchable;
// the description of each code lives in the catalog under `descriptions.<code>`.
interface StatusCode {
  code: number;
  name: string;
  formerly?: string;
  category: StatusCategory;
}

const HTTP_STATUS_CODES: StatusCode[] = [
  // 1xx Informational
  { code: 100, name: "Continue", category: "1xx" },
  { code: 101, name: "Switching Protocols", category: "1xx" },
  { code: 102, name: "Processing", category: "1xx" },
  { code: 103, name: "Early Hints", category: "1xx" },

  // 2xx Success
  { code: 200, name: "OK", category: "2xx" },
  { code: 201, name: "Created", category: "2xx" },
  { code: 202, name: "Accepted", category: "2xx" },
  { code: 203, name: "Non-Authoritative Information", category: "2xx" },
  { code: 204, name: "No Content", category: "2xx" },
  { code: 205, name: "Reset Content", category: "2xx" },
  { code: 206, name: "Partial Content", category: "2xx" },
  { code: 207, name: "Multi-Status", category: "2xx" },
  { code: 208, name: "Already Reported", category: "2xx" },
  { code: 226, name: "IM Used", category: "2xx" },

  // 3xx Redirection
  { code: 300, name: "Multiple Choices", category: "3xx" },
  { code: 301, name: "Moved Permanently", category: "3xx" },
  { code: 302, name: "Found", category: "3xx" },
  { code: 303, name: "See Other", category: "3xx" },
  { code: 304, name: "Not Modified", category: "3xx" },
  { code: 305, name: "Use Proxy", category: "3xx" },
  { code: 307, name: "Temporary Redirect", category: "3xx" },
  { code: 308, name: "Permanent Redirect", category: "3xx" },

  // 4xx Client Error
  { code: 400, name: "Bad Request", category: "4xx" },
  { code: 401, name: "Unauthorized", category: "4xx" },
  { code: 402, name: "Payment Required", category: "4xx" },
  { code: 403, name: "Forbidden", category: "4xx" },
  { code: 404, name: "Not Found", category: "4xx" },
  { code: 405, name: "Method Not Allowed", category: "4xx" },
  { code: 406, name: "Not Acceptable", category: "4xx" },
  { code: 407, name: "Proxy Authentication Required", category: "4xx" },
  { code: 408, name: "Request Timeout", category: "4xx" },
  { code: 409, name: "Conflict", category: "4xx" },
  { code: 410, name: "Gone", category: "4xx" },
  { code: 411, name: "Length Required", category: "4xx" },
  { code: 412, name: "Precondition Failed", category: "4xx" },
  { code: 413, name: "Content Too Large", formerly: "Payload Too Large", category: "4xx" },
  { code: 414, name: "URI Too Long", category: "4xx" },
  { code: 415, name: "Unsupported Media Type", category: "4xx" },
  { code: 416, name: "Range Not Satisfiable", category: "4xx" },
  { code: 417, name: "Expectation Failed", category: "4xx" },
  { code: 418, name: "I'm a Teapot", category: "4xx" },
  { code: 421, name: "Misdirected Request", category: "4xx" },
  { code: 422, name: "Unprocessable Content", formerly: "Unprocessable Entity", category: "4xx" },
  { code: 423, name: "Locked", category: "4xx" },
  { code: 424, name: "Failed Dependency", category: "4xx" },
  { code: 425, name: "Too Early", category: "4xx" },
  { code: 426, name: "Upgrade Required", category: "4xx" },
  { code: 428, name: "Precondition Required", category: "4xx" },
  { code: 429, name: "Too Many Requests", category: "4xx" },
  { code: 431, name: "Request Header Fields Too Large", category: "4xx" },
  { code: 451, name: "Unavailable For Legal Reasons", category: "4xx" },

  // 5xx Server Error
  { code: 500, name: "Internal Server Error", category: "5xx" },
  { code: 501, name: "Not Implemented", category: "5xx" },
  { code: 502, name: "Bad Gateway", category: "5xx" },
  { code: 503, name: "Service Unavailable", category: "5xx" },
  { code: 504, name: "Gateway Timeout", category: "5xx" },
  { code: 505, name: "HTTP Version Not Supported", category: "5xx" },
  { code: 506, name: "Variant Also Negotiates", category: "5xx" },
  { code: 507, name: "Insufficient Storage", category: "5xx" },
  { code: 508, name: "Loop Detected", category: "5xx" },
  { code: 510, name: "Not Extended", category: "5xx" },
  { code: 511, name: "Network Authentication Required", category: "5xx" },
];

const CATEGORIES: ("all" | StatusCategory)[] = ["all", "1xx", "2xx", "3xx", "4xx", "5xx"];

const CATEGORY_COLORS: Record<StatusCategory, string> = {
  "1xx": "bg-blue-500/10 text-blue-600 border-blue-500/30",
  "2xx": "bg-green-500/10 text-[var(--color-green-500)] border-green-500/30",
  "3xx": "bg-yellow-500/10 text-yellow-600 border-yellow-500/30",
  "4xx": "bg-orange-500/10 text-orange-600 border-orange-500/30",
  "5xx": "bg-red-500/10 text-[var(--color-red-500)] border-red-500/30",
};

export function HttpStatusTool() {
  const t = useTranslations("toolUI.http-status");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | StatusCategory>("all");
  const [expandedCode, setExpandedCode] = useState<number | null>(null);

  const categoryLabels: Record<"all" | StatusCategory, string> = {
    all: t("categoryAll"),
    "1xx": t("category1xx"),
    "2xx": t("category2xx"),
    "3xx": t("category3xx"),
    "4xx": t("category4xx"),
    "5xx": t("category5xx"),
  };
  const describe = (status: StatusCode) => t(`descriptions.${status.code}`);

  const filteredCodes = useMemo(() => {
    // Surrounding whitespace from a paste should not hide every match.
    const query = search.trim().toLowerCase();
    return HTTP_STATUS_CODES.filter((status) => {
      const matchesSearch =
        query === "" ||
        status.code.toString().includes(query) ||
        status.name.toLowerCase().includes(query) ||
        (status.formerly?.toLowerCase().includes(query) ?? false) ||
        t(`descriptions.${status.code}`).toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "all" || status.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory, t]);

  const groupedCodes = useMemo(() => {
    const groups = new Map<StatusCategory, StatusCode[]>();
    filteredCodes.forEach((status) => {
      const group = groups.get(status.category) ?? [];
      group.push(status);
      groups.set(status.category, group);
    });
    return [...groups.entries()];
  }, [filteredCodes]);

  const handleReset = () => {
    setSearch("");
    setSelectedCategory("all");
    setExpandedCode(null);
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label className="mb-2 block text-sm">{t("searchLabel")}</Label>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="text-sm"
        />
      </div>

      {/* Category Filter */}
      <div>
        <Label className="mb-2 block text-sm">{t("filterLabel")}</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "primary" : "secondary"}
              size="sm"
              className="text-xs"
            >
              {categoryLabels[category]}
            </Button>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      <Button onClick={handleReset} className="w-full">
        {t("resetFilters")}
      </Button>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        {t("showing", { count: filteredCodes.length, total: HTTP_STATUS_CODES.length })}
      </div>

      {/* Status Code List */}
      <div className="space-y-6">
        {groupedCodes.map(([category, codes]) => (
          <div key={category}>
            <div className={`text-sm font-semibold mb-3 px-3 py-1 rounded-[8px] inline-block ${CATEGORY_COLORS[category]}`}>
              {categoryLabels[category]}
            </div>
            <div className="space-y-2">
              {codes.map((status) => (
                <div
                  key={status.code}
                  className={`border border-border rounded-[12px] overflow-hidden transition-all cursor-pointer ${
                    expandedCode === status.code ? "bg-[var(--color-gray-0)]" : ""
                  }`}
                  onClick={() => setExpandedCode(expandedCode === status.code ? null : status.code)}
                >
                  <div className="flex items-center gap-3 p-3">
                    <span className={`font-mono font-bold text-lg min-w-[50px] ${
                      status.category.startsWith("2") ? "text-[var(--color-green-500)]" :
                      status.category.startsWith("3") ? "text-yellow-600" :
                      status.category.startsWith("4") ? "text-orange-600" :
                      status.category.startsWith("5") ? "text-[var(--color-red-500)]" :
                      "text-blue-600"
                    }`}>
                      {status.code}
                    </span>
                    <span className="font-medium flex-1">
                      {status.name}
                      {status.formerly && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                          {t("formerly", { name: status.formerly })}
                        </span>
                      )}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {expandedCode === status.code ? t("collapse") : t("expand")}
                    </span>
                  </div>
                  {expandedCode === status.code && (
                    <div className="px-3 pb-3 pt-0">
                      <p className="text-sm text-muted-foreground pl-[62px]">
                        {describe(status)}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredCodes.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          {t("noResults")}
        </div>
      )}
    </div>
  );
}

export const httpStatusConfig: ToolConfig = {
  id: "http-status",
  name: "HTTP Status Code Reference",
  description: "Searchable reference for HTTP status codes with descriptions",
  category: "utilities",
  component: HttpStatusTool,
  sections: [
    {
      title: "What are HTTP Status Codes?",
      content:
        "HTTP status codes are three-digit numbers returned by servers to indicate the result of a client's request. They help communicate whether a request was successful, redirected, or encountered an error. Understanding these codes is essential for web development and API integration.",
    },
    {
      title: "Status Code Categories",
      content: (
        <>
          <ul className="list-disc list-inside space-y-2">
            <li><strong className="text-blue-600">1xx Informational</strong> - Request received, continuing process</li>
            <li><strong className="text-[var(--color-green-500)]">2xx Success</strong> - Request successfully received, understood, and accepted</li>
            <li><strong className="text-yellow-600">3xx Redirection</strong> - Further action needed to complete the request</li>
            <li><strong className="text-orange-600">4xx Client Error</strong> - Request contains bad syntax or cannot be fulfilled</li>
            <li><strong className="text-[var(--color-red-500)]">5xx Server Error</strong> - Server failed to fulfill a valid request</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Most Common Codes",
      content: "200 OK, 201 Created, 301 Moved, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error",
      type: "text",
    },
    {
      title: "REST API Success",
      content: "GET: 200, POST: 201, PUT: 200/204, DELETE: 204",
      type: "code",
    },
  ],
  codeSnippet: `// HTTP Status Code reference in TypeScript
// No external dependencies required

interface StatusCode {
  code: number;
  name: string;
  formerly?: string;
  description: string;
  category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
}

const HTTP_STATUS_CODES: StatusCode[] = [
  // 2xx Success
  { code: 200, name: 'OK', description: 'Request succeeded', category: '2xx' },
  { code: 201, name: 'Created', description: 'Resource created', category: '2xx' },
  { code: 204, name: 'No Content', description: 'Success with no body', category: '2xx' },

  // 3xx Redirection
  { code: 301, name: 'Moved Permanently', description: 'Resource moved', category: '3xx' },
  { code: 302, name: 'Found', description: 'Temporary redirect', category: '3xx' },
  { code: 304, name: 'Not Modified', description: 'Use cached version', category: '3xx' },

  // 4xx Client Error
  { code: 400, name: 'Bad Request', description: 'Invalid request', category: '4xx' },
  { code: 401, name: 'Unauthorized', description: 'Auth required', category: '4xx' },
  { code: 403, name: 'Forbidden', description: 'Access denied', category: '4xx' },
  { code: 404, name: 'Not Found', description: 'Resource not found', category: '4xx' },
  { code: 429, name: 'Too Many Requests', description: 'Rate limited', category: '4xx' },

  // 5xx Server Error
  { code: 500, name: 'Internal Server Error', description: 'Server error', category: '5xx' },
  { code: 502, name: 'Bad Gateway', description: 'Invalid upstream response', category: '5xx' },
  { code: 503, name: 'Service Unavailable', description: 'Server overloaded', category: '5xx' },
];

function getStatusCode(code: number): StatusCode | undefined {
  return HTTP_STATUS_CODES.find(s => s.code === code);
}

function isSuccess(code: number): boolean {
  return code >= 200 && code < 300;
}

function isClientError(code: number): boolean {
  return code >= 400 && code < 500;
}

function isServerError(code: number): boolean {
  return code >= 500 && code < 600;
}

// Example usage
const status = getStatusCode(404);
if (status) {
  console.log(\`\${status.code} \${status.name}: \${status.description}\`);
  // Output: 404 Not Found: Resource not found
}

console.log('Is 200 success?', isSuccess(200));  // true
console.log('Is 404 client error?', isClientError(404));  // true
console.log('Is 500 server error?', isServerError(500));  // true

// Filter by category
const clientErrors = HTTP_STATUS_CODES.filter(s => s.category === '4xx');
console.log('Client errors:', clientErrors.map(s => s.code));
// Output: [400, 401, 403, 404, 429]`,
  references: [
    {
      title: "MDN HTTP Status Codes",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status",
    },
    {
      title: "RFC 9110 - HTTP Semantics",
      url: "https://www.rfc-editor.org/rfc/rfc9110#section-15",
    },
    {
      title: "HTTP Status Dogs",
      url: "https://httpstatusdogs.com/",
    },
  ],
};
