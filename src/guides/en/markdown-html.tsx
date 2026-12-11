import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown to HTML converter, and HTML back to Markdown",
  features: [
    "Markdown to HTML as you type, with GitHub Flavored Markdown tables and strikethrough",
    "HTML to Markdown as you type, with ATX headings and fenced code blocks",
    "HTML generated from Markdown is sanitized: scripts, event handlers and javascript: links are removed",
    "Swap button to exchange the contents of the two fields",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert Markdown and HTML both ways">
        <P>
          The page has two fields, <strong>Markdown</strong> on top and <strong>HTML</strong> below.
          Type or paste into either one and the other is rewritten on every keystroke, so there is
          no convert button. The round <strong>Swap</strong> button between them exchanges the two
          texts as they are, without converting them again; it is handy when you want to move a
          result up to the other field and keep editing from there.
        </P>
        <P>
          Clearing a field clears the other one too, so it never shows a result that no longer
          matches. If the parser throws, the other field is emptied and the message appears in a
          red box between the fields.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Which Markdown flavor it reads">
        <P>
          Markdown to HTML uses the <Ext href="https://marked.js.org/">marked</Ext> parser with its
          defaults, which follow{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> plus the{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> extensions. In
          practice that means:
        </P>
        <List>
          <Item>
            Pipe tables become <C>{"<table>"}</C> with <C>{"<thead>"}</C> and <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> becomes <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            A fence with a language, such as <C>```js</C>, adds <C>class=&quot;language-js&quot;</C>{" "}
            to the <C>{"<code>"}</C> element, ready for a syntax highlighter.
          </Item>
          <Item>
            A single line break inside a paragraph is kept as a newline in the HTML, not turned
            into <C>{"<br>"}</C>: <C>line one</C> and <C>line two</C> on two lines stay in one{" "}
            <C>{"<p>"}</C>. End the line with two spaces or a backslash, or leave a blank line, to
            break it.
          </Item>
        </List>
      </Section>

      <Section title="HTML to Markdown">
        <P>
          The reverse direction uses <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>,
          set to write <C>#</C> style headings, fenced code blocks and <C>*</C> for emphasis. Lists
          use <C>*</C> followed by three spaces, which every Markdown renderer accepts.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Characters that would mean something in Markdown are escaped when they appear in plain
          text: <C>{"<p>Use * and _ literally</p>"}</C> becomes <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="What does not survive the round trip">
        <P>
          Markdown has fewer features than HTML, so converting HTML to Markdown loses whatever has no
          Markdown equivalent. These cases come straight from the converter:
        </P>
        <Table
          caption="HTML that changes when converted to Markdown"
          head={["HTML input", "Markdown output", "Why"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Each cell on its own paragraph",
              "Tables are not part of the HTML to Markdown rules used here",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Bold and italic are kept, strikethrough is dropped",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Tags without a Markdown form keep only their text",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Script and style blocks are code, so they are left out entirely",
            ],
          ]}
        />
      </Section>

      <Section title="Raw HTML in Markdown is sanitized">
        <P>
          Markdown allows raw HTML, and the parser passes it through as CommonMark asks. Because the
          HTML field is meant to be pasted into a page, the generated HTML then goes through{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> before it is shown, as a
          note under the field says. Scripts, <C>iframe</C> elements, event handler attributes such
          as <C>onerror</C> and <C>javascript:</C> link targets are removed; harmless tags such as{" "}
          <C>{"<kbd>"}</C>, <C>{"<details>"}</C> and <C>{"<img>"}</C> stay.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          A Markdown field that holds only <C>{"<script>alert(1)</script>"}</C> gives an empty HTML
          field. Sanitizing also normalizes the markup: attribute values are always quoted, and
          characters such as <C>&quot;</C> that the parser escaped are written as plain characters
          where HTML allows it. Typing or pasting into the HTML field yourself is not sanitized,
          because that text is only converted to Markdown.
        </P>
      </Section>

      <Section title="Common uses">
        <List>
          <Item>Turning a README or changelog entry into HTML for a website, newsletter or CMS field.</Item>
          <Item>
            Moving a page from a CMS or a rich text editor into Markdown for a docs repository.
          </Item>
          <Item>
            Checking how a piece of Markdown will be parsed, for example whether a list or code
            fence is recognised.
          </Item>
        </List>
        <P>
          To see the rendered result rather than the HTML source, use the{" "}
          <ToolLink id="markdown-preview">Markdown preview</ToolLink>. To indent the generated HTML,
          paste it into the <ToolLink id="html-formatter">HTML formatter</ToolLink>, and to show
          HTML as literal text on a page, escape it with the{" "}
          <ToolLink id="html-encoder">HTML encoder</ToolLink>. Starting a README from scratch? The{" "}
          <ToolLink id="readme-generator">README generator</ToolLink> builds the Markdown for you.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Both converters are JavaScript libraries that run in your browser. The tool makes no
          network request with your text and does not store it, so drafts, internal docs and
          unpublished posts stay on your device.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert Markdown to HTML?",
      answer:
        "Paste the Markdown into the Markdown field. The HTML appears in the HTML field as you type, using CommonMark rules plus GitHub Flavored Markdown tables and strikethrough.",
    },
    {
      question: "Can I convert HTML back to Markdown?",
      answer:
        "Yes. Paste HTML into the HTML field and the Markdown field is rewritten as you type, with # headings, fenced code blocks and * for emphasis and list items.",
    },
    {
      question: "Why did my HTML table disappear when converting to Markdown?",
      answer:
        "The HTML to Markdown rules used here have no table support, so each cell's text comes out as its own paragraph. Strikethrough and styling tags such as span are also dropped, keeping only their text.",
    },
    {
      question: "Does the converter remove script tags from Markdown?",
      answer:
        "Yes. The HTML generated from Markdown is sanitized with DOMPurify, so script tags, iframes, event handler attributes such as onerror and javascript: links are removed. Harmless HTML such as kbd, details and img is kept.",
    },
    {
      question: "Is my text uploaded anywhere?",
      answer:
        "No. Both conversions run in your browser and the tool does not send or store your input.",
    },
  ],
};
