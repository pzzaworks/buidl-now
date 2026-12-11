import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown preview: see rendered Markdown as you type",
  features: [
    "Live preview that updates on every keystroke",
    "CommonMark syntax plus tables, strikethrough and task lists",
    "Bare URLs turned into links",
    "Single line breaks kept as line breaks",
    "Raw HTML allowed and sanitized before rendering",
    "Generated HTML output with a copy button",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Preview Markdown live">
        <P>
          Type or paste Markdown into <strong>Markdown Input</strong>. The{" "}
          <strong>Live Preview</strong> panel renders it as you type, with no button to press, and
          the <strong>Generated HTML</strong> field below shows the HTML behind the preview, ready
          to copy into a page, a CMS or an email template. With an empty input the preview shows a
          short placeholder message instead.
        </P>
        <Pre label="Markdown Input">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="Generated HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Three things happened beyond the basic syntax: the single line break became a{" "}
          <C>{"<br>"}</C>, the bare URL became a link, and <C>~~one~~</C> became struck-through
          text.
        </P>
      </Section>

      <Section title="Which Markdown is supported">
        <P>
          The tool renders with{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, which follows
          the <Ext href="https://spec.commonmark.org/">CommonMark specification</Ext> and adds the
          tables and strikethrough from{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. The tool adds
          GFM task lists on top. Four markdown-it options are switched on:
        </P>
        <Table
          caption="Rendering options and their effect"
          head={["Option", "Effect", "Example"]}
          rows={[
            ["Line breaks", "A single newline inside a paragraph becomes <br>", "Two lines stay two lines"],
            ["Linkify", "Bare URLs become links", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Straight quotes become curly, (c) becomes ©, ... becomes …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "Raw HTML tags in the input are rendered, after sanitizing", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Headings, emphasis, links, images, block quotes, ordered and unordered lists, inline
          code, fenced code blocks, horizontal rules and pipe tables all render. A fenced block
          with a language, such as <C>```js</C>, gets <C>class=&quot;language-js&quot;</C> on its{" "}
          <C>code</C> element, so a highlighter on your own site can pick it up; the preview
          itself does not color code.
        </P>
      </Section>

      <Section title="Task lists">
        <P>
          A list item that starts with <C>[ ]</C> or <C>[x]</C> (or <C>[X]</C>) followed by a space
          becomes a checkbox, as on GitHub. The checkboxes are disabled, so they show the state
          written in the Markdown and cannot be ticked in the preview. Items without a marker in
          the same list keep their bullet.
        </P>
        <Pre label="Markdown Input">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="Generated HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          The class names are the ones GitHub uses, so stylesheets written for GitHub-style task
          lists work on the copied HTML. The marker must come first in the item and be followed by
          a space: <C>- [ ]x</C> stays a normal list item with the text <C>[ ]x</C>. Task lists also
          work in ordered, nested and loose lists.
        </P>
      </Section>

      <Section title="Differences from GitHub">
        <P>
          The preview is close to GitHub but not identical, which matters when you check a README
          before pushing it:
        </P>
        <Table
          caption="Where the preview differs from GitHub"
          head={["Input", "This preview", "GitHub README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "No footnote; [^1] with a definition renders as a link", "A numbered footnote"],
            ["A single line break", "A <br> line break", "A space; the lines join"],
            [<C key="i">{'"quotes"'}</C>, "Curly quotes", "Straight quotes"],
          ]}
        />
        <P>
          GitHub does turn single line breaks into <C>{"<br>"}</C> in issues and pull request
          comments, so for those the preview matches. For README files, end a line with two spaces
          or a backslash if you need a hard break that GitHub also shows.
        </P>
      </Section>

      <Section title="Raw HTML and safety">
        <P>
          Markdown allows raw HTML, so a pasted README can contain tags. Before anything is shown,
          the rendered HTML goes through{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, which removes scripts
          and event handler attributes. markdown-it also refuses to link <C>javascript:</C> URLs
          and leaves them as plain text:
        </P>
        <Pre label="Markdown Input">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="Generated HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          The Generated HTML is this sanitized version. If you paste it into another site,
          that site should still sanitize content it did not write itself.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Rendering happens in your browser; the Markdown is not uploaded or stored. One
          exception comes from the content itself: an image such as{" "}
          <C>![logo](https://example.com/logo.png)</C> is loaded by your browser from that address
          to show it in the preview, like any image on a web page.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          To convert Markdown to HTML without the live preview, use{" "}
          <ToolLink id="markdown-html">Markdown to HTML</ToolLink>. Start a project README with
          the <ToolLink id="readme-generator">README generator</ToolLink> and preview it here.
          Tidy up generated markup with the{" "}
          <ToolLink id="html-formatter">HTML formatter</ToolLink>, or build a Markdown table from
          data with the <ToolLink id="ascii-table">ASCII table generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I preview Markdown online?",
      answer:
        "Type or paste Markdown into the input. The Live Preview updates as you type, and the Generated HTML field below shows the HTML, which you can copy.",
    },
    {
      question: "Does the preview support GitHub Flavored Markdown?",
      answer:
        "Mostly. Tables, strikethrough, task list checkboxes and automatic links render. Footnotes do not, and single line breaks become line breaks, which GitHub does in comments but not in README files.",
    },
    {
      question: "Can I use HTML inside the Markdown?",
      answer:
        "Yes. Raw HTML tags are rendered, but the output is sanitized first, so scripts, event handler attributes and javascript: links are removed or left as text.",
    },
    {
      question: "Why do my quotes look different in the HTML?",
      answer:
        "The typographer option is on, so straight quotes become curly quotes and sequences such as (c) and ... become © and …. GitHub does not do this.",
    },
    {
      question: "Is my Markdown sent to a server?",
      answer:
        "No. It is rendered in your browser and not stored. Images referenced in the Markdown are loaded from their URLs so the preview can show them.",
    },
  ],
};
