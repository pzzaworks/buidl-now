"use client";

import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import MarkdownIt from "markdown-it";

// Initialize markdown-it with GFM-like options
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true,
});

// GFM task list marker: "[ ]", "[x]" or "[X]" at the start of a list item, followed by whitespace.
const TASK_MARKER = /^\[([ xX])\](?=\s)/;

// markdown-it has no task lists built in. This core rule runs after inline parsing and turns the
// marker of a list item's first paragraph into a disabled checkbox, the way GitHub renders it,
// tagging the item with "task-list-item" and its list with "contains-task-list".
md.core.ruler.after("inline", "task_lists", (state) => {
  const tokens = state.tokens;
  for (let i = 2; i < tokens.length; i++) {
    const inline = tokens[i];
    const item = tokens[i - 2];
    if (
      inline.type !== "inline" ||
      tokens[i - 1].type !== "paragraph_open" ||
      item.type !== "list_item_open"
    ) {
      continue;
    }
    const first = inline.children?.[0];
    const match = first?.type === "text" ? TASK_MARKER.exec(first.content) : null;
    if (!first || !match) continue;

    const checked = match[1] !== " ";
    const checkbox = new state.Token("html_inline", "", 0);
    checkbox.content = `<input type="checkbox" class="task-list-item-checkbox" disabled${checked ? " checked" : ""}>`;
    first.content = first.content.slice(match[0].length);
    inline.children?.unshift(checkbox);
    item.attrJoin("class", "task-list-item");

    // The enclosing list is the nearest earlier list opener one nesting level up.
    for (let j = i - 3; j >= 0; j--) {
      const list = tokens[j];
      if (
        list.level === item.level - 1 &&
        (list.type === "bullet_list_open" || list.type === "ordered_list_open")
      ) {
        if (!list.attrGet("class")?.split(" ").includes("contains-task-list")) {
          list.attrJoin("class", "contains-task-list");
        }
        break;
      }
    }
  }
});

export function MarkdownPreviewTool() {
  const t = useTranslations("toolUI.markdown-preview");
  const [input, setInput] = useState("");
  // Derived on render; syncing it through an effect rendered twice per change.
  const html = useMemo(() => {
    if (!input.trim()) {
      return "";
    }

    try {
      // HTML stays enabled (it is a markdown feature), so the result is sanitized: a pasted README
      // with <img onerror> or <script> must not run inside this site. Without a DOM (server
      // render) DOMPurify cannot clean anything, and the input is empty there anyway.
      return DOMPurify.isSupported ? DOMPurify.sanitize(md.render(input)) : "";
    } catch {
      return `<p>${t("errorRendering")}</p>`;
    }
  }, [input, t]);

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`# Hello World

This is a **bold** text and this is *italic*.

## Features
- Item 1
- Item 2
- Item 3

\`\`\`javascript
const greeting = "Hello!";
console.log(greeting);
\`\`\`

[Visit Example](https://example.com)`}
          rows={12}
          className="font-mono text-sm"
        />
      </div>

      {/* Preview Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("livePreview")}</Label>
        <div
          className="min-h-[200px] p-4 rounded-[12px] border border-[var(--stroke-soft)] bg-[var(--color-gray-0)] prose prose-sm max-w-none dark:prose-invert"
          style={{
            // Custom prose styling for better readability
            lineHeight: "1.7",
          }}
        >
          {html ? (
            <div
              dangerouslySetInnerHTML={{ __html: html }}
              className="markdown-content"
              style={{
                // Override prose defaults for code blocks
                wordBreak: "break-word",
              }}
            />
          ) : (
            <p className="text-[var(--text-soft)] italic">
              {t("emptyPreview")}
            </p>
          )}
        </div>
      </div>

      {/* Raw HTML Output */}
      {html && (
        <Textarea
          label={t("generatedHtml")}
          value={html}
          readOnly
          showCopy
          className="bg-[var(--color-gray-0)] font-mono text-sm"
          rows={8}
        />
      )}

      {/* Styling for markdown content */}
      <style jsx global>{`
        .markdown-content h1 {
          font-size: 1.875rem;
          font-weight: 700;
          margin-top: 0;
          margin-bottom: 1rem;
          line-height: 1.2;
        }
        .markdown-content h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          line-height: 1.3;
        }
        .markdown-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
        }
        .markdown-content p {
          margin-bottom: 1rem;
        }
        .markdown-content ul,
        .markdown-content ol {
          margin-bottom: 1rem;
          padding-left: 1.5rem;
        }
        .markdown-content li {
          margin-bottom: 0.25rem;
        }
        .markdown-content ul {
          list-style-type: disc;
        }
        .markdown-content ol {
          list-style-type: decimal;
        }
        .markdown-content .task-list-item {
          list-style-type: none;
        }
        .markdown-content .task-list-item-checkbox {
          /* Hang the checkbox where the bullet would be, as GitHub does. */
          margin: 0 0.3em 0.2em -1.4em;
          vertical-align: middle;
        }
        .markdown-content code {
          background-color: var(--color-gray-100);
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-size: 0.875em;
          font-family: ui-monospace, monospace;
        }
        .markdown-content pre {
          background-color: var(--color-gray-100);
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin-bottom: 1rem;
        }
        .markdown-content pre code {
          background-color: transparent;
          padding: 0;
        }
        .markdown-content blockquote {
          border-left: 4px solid var(--color-gray-200);
          padding-left: 1rem;
          margin-left: 0;
          margin-bottom: 1rem;
          color: var(--text-soft);
          font-style: italic;
        }
        .markdown-content a {
          color: var(--color-primary-500);
          text-decoration: underline;
        }
        .markdown-content a:hover {
          color: var(--color-primary-600);
        }
        .markdown-content table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 1rem;
        }
        .markdown-content th,
        .markdown-content td {
          border: 1px solid var(--color-gray-200);
          padding: 0.5rem;
          text-align: left;
        }
        .markdown-content th {
          background-color: var(--color-gray-50);
          font-weight: 600;
        }
        .markdown-content hr {
          border: none;
          border-top: 1px solid var(--color-gray-200);
          margin: 1.5rem 0;
        }
        .markdown-content img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
        }
        .markdown-content strong {
          font-weight: 600;
        }
        .markdown-content em {
          font-style: italic;
        }
        .markdown-content del {
          text-decoration: line-through;
        }
      `}</style>
    </div>
  );
}

export const markdownPreviewConfig: ToolConfig = {
  id: "markdown-preview",
  name: "Markdown Preview",
  description: "Live preview of Markdown content with GitHub Flavored Markdown support",
  category: "formatters",
  component: MarkdownPreviewTool,
  sections: [
    {
      title: "What is Markdown?",
      content:
        "Markdown is a lightweight markup language for creating formatted text using a plain-text editor. It was created by John Gruber in 2004 and has become the standard for documentation, README files, and content writing in the software industry.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Type Markdown in the input area and see the rendered HTML preview in real-time. The
            tool supports GitHub Flavored Markdown (GFM) features including tables, task lists,
            strikethrough, and fenced code blocks.
          </p>

          <h4 className="text-base font-semibold mb-2">Supported Syntax</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>
              <strong>Headers:</strong> # H1, ## H2, ### H3
            </li>
            <li>
              <strong>Emphasis:</strong> *italic*, **bold**, ~~strikethrough~~
            </li>
            <li>
              <strong>Lists:</strong> - unordered, 1. ordered
            </li>
            <li>
              <strong>Links:</strong> [text](url)
            </li>
            <li>
              <strong>Images:</strong> ![alt](url)
            </li>
            <li>
              <strong>Code:</strong> `inline` or ``` fenced blocks
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">GFM Features</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Tables with | pipe | syntax |</li>
            <li>Task lists with - [ ] and - [x]</li>
            <li>Autolinked URLs</li>
            <li>Fenced code blocks with language hints</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Headers and text",
      content: "# Title\n\nThis is a paragraph with **bold** and *italic* text.",
      type: "code",
    },
    {
      title: "Lists",
      content: "- Item 1\n- Item 2\n  - Nested item\n- Item 3",
      type: "code",
    },
    {
      title: "Code block",
      content: "```javascript\nconst x = 42;\nconsole.log(x);\n```",
      type: "code",
    },
  ],
  codeSnippet: `// npm install markdown-it dompurify

import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';

// Initialize with GFM-like options
const md = new MarkdownIt({
  html: true,        // Enable HTML tags in source
  linkify: true,     // Autoconvert URL-like text to links
  typographer: true, // Enable smartquotes and other typographic replacements
  breaks: true       // Convert \\n to <br>
});

// GFM task lists: turn a leading "[ ]" or "[x]" in a list item into a disabled checkbox
md.core.ruler.after('inline', 'task_lists', (state) => {
  const tokens = state.tokens;
  for (let i = 2; i < tokens.length; i++) {
    if (tokens[i].type !== 'inline' || tokens[i - 2].type !== 'list_item_open') continue;
    const first = tokens[i].children?.[0];
    const match = first?.type === 'text' ? /^\\[([ xX])\\](?=\\s)/.exec(first.content) : null;
    if (!first || !match) continue;
    const box = new state.Token('html_inline', '', 0);
    box.content = '<input type="checkbox" disabled' + (match[1] === ' ' ? '' : ' checked') + '>';
    first.content = first.content.slice(match[0].length);
    tokens[i].children?.unshift(box);
    tokens[i - 2].attrJoin('class', 'task-list-item');
  }
});

// Raw HTML is allowed, so sanitize before putting the result into a page
function renderMarkdown(markdown: string): string {
  return DOMPurify.sanitize(md.render(markdown));
}

const html = renderMarkdown(\`
# Release plan

- [x] Fix **task lists**
- [ ] Write the guide

<img src="x" onerror="alert(1)">
\`);
console.log(html);
// <h1>Release plan</h1>
// <ul>
// <li class="task-list-item"><input type="checkbox" disabled="" checked=""> Fix <strong>task lists</strong></li>
// <li class="task-list-item"><input type="checkbox" disabled=""> Write the guide</li>
// </ul>
// <img src="x">`,
  references: [
    {
      title: "Markdown Guide",
      url: "https://www.markdownguide.org/",
    },
    {
      title: "GitHub Flavored Markdown Spec",
      url: "https://github.github.com/gfm/",
    },
    {
      title: "markdown-it Library",
      url: "https://github.com/markdown-it/markdown-it",
    },
  ],
};
