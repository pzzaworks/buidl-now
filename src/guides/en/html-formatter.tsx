import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML formatter: beautify or minify HTML online",
  features: [
    "Indent HTML with 2 spaces per nesting level",
    "Minify HTML by removing comments and whitespace between tags",
    "Void elements such as img, br, meta and input do not add a level",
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
          Format puts every tag and every run of text on its own line and indents children by two
          spaces. Void elements, the ones the{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML standard
          </Ext>{" "}
          defines without a closing tag (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> and the rest), stay at the current level, as do the doctype and comments:
        </P>
        <Pre label="Input">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Format HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>
      Docs
    </title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>
        Hello
      </h1>
      <ul>
        <li>
          One
        </li>
        <li>
          Two
        </li>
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

      <Section title="How the formatter reads your markup">
        <P>
          The tool does not build a DOM tree. It collapses every run of whitespace to one space,
          splits the text at anything that looks like <C>{"<...>"}</C>, and indents line by line:
          an opening tag adds a level, a closing tag removes one. That keeps it fast and means it
          never rewrites attributes, tag case or quotes. It also means it does not check that your
          HTML is valid; unclosed or misnested tags are formatted as they are, and nothing is
          reported. Use the{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> when you need
          validation.
        </P>
        <P>
          Minify works with a few text replacements: it deletes <C>{"<!-- ... -->"}</C> comments,
          removes whitespace between <C>{">"}</C> and <C>{"<"}</C>, trims each line and collapses
          the remaining whitespace to single spaces.
        </P>
      </Section>

      <Section title="Limits and common surprises">
        <List>
          <Item>
            <strong>Inline elements shift the indentation.</strong> Tags such as <C>a</C>,{" "}
            <C>span</C>, <C>strong</C> and <C>code</C> do not add a level, but their closing tags
            still remove one, so lines after them move left. The markup is unchanged; only the
            indentation is off:
          </Item>
        </List>
        <Pre label="Format HTML">{`
<p><a href="#">Docs</a></p><p>Next</p>

<p>
  <a href="#">
  Docs
</a>
</p>
<p>
  Next
</p>
`}</Pre>
        <List>
          <Item>
            <strong>Minify can remove meaningful spaces.</strong> The space between two inline
            elements is whitespace between tags, so it goes too. <C>{"<b>Bold</b> <i>italic</i>"}</C>{" "}
            becomes <C>{"<b>Bold</b><i>italic</i>"}</C>, which a browser renders as
            &quot;Bolditalic&quot;. Check text that relies on such spaces after minifying.
          </Item>
          <Item>
            <strong>Whitespace in <C>pre</C> and <C>textarea</C> is not preserved.</strong> Both
            modes collapse it, so a <C>pre</C> block holding <C>a</C>, a line break and an indented{" "}
            <C>b</C> minifies to <C>{"<pre>a b</pre>"}</C>. Leave preformatted blocks out, or paste
            them back afterwards.
          </Item>
          <Item>
            <strong>Inline scripts and styles are treated as text.</strong> A <C>{"<"}</C> inside
            JavaScript looks like the start of a tag, so <C>{"if (a < b)"}</C> is split across
            lines when formatting. Format scripts with the{" "}
            <ToolLink id="js-formatter">JavaScript formatter</ToolLink> and styles with the{" "}
            <ToolLink id="css-formatter">CSS formatter</ToolLink> instead.
          </Item>
          <Item>
            <strong>Comments are only removed in Minify.</strong> Format keeps them on their own
            line. Minify drops all of them, including conditional comments for old Internet
            Explorer.
          </Item>
        </List>
      </Section>

      <Section title="When to format and when to minify">
        <P>
          Format to read markup you did not write: a page source, a template rendered by a
          framework, an email template or HTML copied from the browser&apos;s developer tools. It
          is also a quick way to see which element closes where before you edit by hand.
        </P>
        <P>
          Minify when size matters more than readability, such as an HTML snippet stored in a
          JSON string or an environment variable. For production pages, a build tool or the
          server&apos;s gzip or Brotli compression usually saves more than whitespace removal,
          and does it without the surprises listed above.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting and minifying run in your browser with plain string operations. The tool does
          not send your markup anywhere, does not store it and has no share links, so pasting a
          template that contains internal URLs or customer data does not publish it.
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
        "Choose Format, paste the HTML into the input and press Format HTML. Each tag and text run goes on its own line, indented by two spaces per nesting level, and you can copy the result.",
    },
    {
      question: "Does the HTML formatter validate my HTML?",
      answer:
        "No. It indents tags as it finds them and does not check that tags are closed or correctly nested. Use an HTML validator such as the W3C Nu HTML Checker to find errors.",
    },
    {
      question: "What does HTML minify remove?",
      answer:
        "Comments, whitespace between tags, leading and trailing whitespace on each line, and repeated whitespace, which becomes a single space. Attributes, tag names and text are kept.",
    },
    {
      question: "Can minifying HTML break my page?",
      answer:
        "It can change how text looks. A space between two inline elements, such as </b> <i>, is removed, and whitespace inside pre and textarea is collapsed. Check those parts after minifying.",
    },
    {
      question: "Is my HTML sent to a server?",
      answer:
        "No. Formatting and minifying happen in your browser, and the tool does not upload or store the markup.",
    },
  ],
};
