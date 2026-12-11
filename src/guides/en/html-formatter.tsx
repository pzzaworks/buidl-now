import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML formatter: beautify or minify HTML online",
  features: [
    "Format HTML with Prettier, 2 spaces per nesting level",
    "Inline elements, pre blocks and inline scripts and styles handled correctly",
    "Minify HTML by removing comments and whitespace the browser does not render",
    "Malformed markup reported with line and column when formatting",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format or minify HTML">
        <P>
          Pick a mode at the top, <strong>Format</strong> or <strong>Minify</strong>, paste your
          markup into <strong>HTML Input</strong> and press <strong>Format HTML</strong> or{" "}
          <strong>Minify HTML</strong>. The result appears below as{" "}
          <strong>Formatted HTML</strong> or <strong>Minified HTML</strong> with a copy button.
          Switching modes clears the previous result, and <strong>Reset</strong> empties both
          fields.
        </P>
        <P>
          Format parses the markup with <Ext href="https://prettier.io/">Prettier</Ext> and
          indents children by two spaces. Short elements such as a heading or a list item stay on
          one line. Void elements, the ones the{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML standard
          </Ext>{" "}
          defines without a closing tag (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> and the rest), get a <C>{" />"}</C> ending, and comments are kept:
        </P>
        <Pre label="Input">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Format HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minify on the same input removes the comment and the whitespace between tags, and keeps
          everything else:
        </P>
        <Pre label="Minify HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="How Format reads your markup">
        <P>
          Because the markup is parsed, the formatter knows which elements are inline. Text with
          links and emphasis stays together as a paragraph and is wrapped at 80 characters,
          without changing where the browser shows spaces:
        </P>
        <Pre label="Format HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          When two inline elements touch with no space between them, adding a line break would
          add a visible space. Prettier breaks inside the tag instead, so the <C>{">"}</C> moves
          to the next line. It looks unusual, but the page renders exactly as before:
        </P>
        <Pre label="Format HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          The contents of <C>{"<script>"}</C> and <C>{"<style>"}</C> are formatted as JavaScript
          and CSS, so a <C>{"<"}</C> in a script is a comparison, not a tag.{" "}
          <C>{"<pre>"}</C> content keeps its exact whitespace; the formatter only adds a line
          break right after <C>{"<pre>"}</C>, which browsers ignore:
        </P>
        <Pre label="Format HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Format HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Markup the parser cannot read is reported instead of formatted. For{" "}
          <C>{"<div><span>x</div>"}</C>, the error starts with{" "}
          <C>{'Unexpected closing tag "div".'}</C> and ends with the position <C>(1:13)</C>. The
          formatter is not a validator, though: use the{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> for a full check.
        </P>
      </Section>

      <Section title="What Minify removes">
        <P>
          Minify reads the markup as tags, text and raw text. It removes comments, collapses each
          run of whitespace in text to one space, and drops whitespace that touches a block-level
          tag such as <C>p</C>, <C>div</C>, <C>li</C> or <C>body</C>, or that sits between the
          elements of <C>head</C>, because browsers do not render it there. Between inline
          elements the single space stays, so the words do not run together:
        </P>
        <Pre label="Input">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minify HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Inside tags, whitespace between attributes becomes one space, while attribute values
          are kept as written. The contents of <C>pre</C>, <C>textarea</C>, <C>script</C>,{" "}
          <C>style</C> and <C>title</C> are copied unchanged, so a <C>pre</C> block holding{" "}
          <C>a</C>, a line break and an indented <C>b</C> stays exactly as it was. Inline
          scripts and styles are not minified; run them through the{" "}
          <ToolLink id="js-formatter">JavaScript</ToolLink> or{" "}
          <ToolLink id="css-formatter">CSS</ToolLink> minifier first if you need that.
        </P>
        <P>
          Minify does not check the markup, and it decides what is inline from the tag name.
          If your CSS turns an inline element into a block or the other way round, or sets{" "}
          <C>white-space: pre</C> on an element other than <C>pre</C>, check that part of the
          output.
        </P>
      </Section>

      <Section title="When to format and when to minify">
        <P>
          Format to read markup you did not write: a page source, a template rendered by a
          framework, an email template or HTML copied from the browser&apos;s developer tools. It
          is also a quick way to see which element closes where before you edit by hand.
        </P>
        <P>
          Minify when size matters more than readability, such as an HTML snippet stored in a
          JSON string or an environment variable. For production pages, the server&apos;s gzip
          or Brotli compression usually saves more than whitespace removal, and build tools can
          minify inline scripts and styles at the same time.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting and minifying run in your browser. The tool does not send your markup
          anywhere, does not store it and has no share links, so pasting a template that
          contains internal URLs or customer data does not publish it.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          To show HTML as text inside a page, escape it with the{" "}
          <ToolLink id="html-encoder">HTML encoder</ToolLink>. To turn Markdown into HTML, use{" "}
          <ToolLink id="markdown-html">Markdown to HTML</ToolLink> or see it rendered live in the{" "}
          <ToolLink id="markdown-preview">Markdown preview</ToolLink>. For XML documents and
          feeds, the <ToolLink id="xml-formatter">XML formatter</ToolLink> also checks that the
          input is well-formed.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I beautify HTML online?",
      answer:
        "Choose Format, paste the HTML into the input and press Format HTML. Prettier indents it by two spaces per nesting level, keeps inline elements with their text and formats inline scripts and styles, and you can copy the result.",
    },
    {
      question: "Does the HTML formatter validate my HTML?",
      answer:
        "Format reports markup it cannot parse, such as a closing tag that does not match, with the line and column. It is not a full validator; use the W3C Nu HTML Checker for that. Minify does not check the markup.",
    },
    {
      question: "What does HTML minify remove?",
      answer:
        "Comments, whitespace next to block-level tags and between the elements of head, extra spaces inside tags, and repeated whitespace in text, which becomes a single space. Attribute values, pre, textarea, script and style contents are kept.",
    },
    {
      question: "Can minifying HTML break my page?",
      answer:
        "It keeps the whitespace browsers render by default: one space between inline elements and everything inside pre and textarea. Only CSS that changes an element's display or white-space can make a removed space matter.",
    },
    {
      question: "Is my HTML sent to a server?",
      answer:
        "No. Formatting and minifying happen in your browser, and the tool does not upload or store the markup.",
    },
  ],
};
