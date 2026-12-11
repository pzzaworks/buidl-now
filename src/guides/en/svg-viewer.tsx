import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG viewer: preview SVG code online",
  features: [
    "Live preview of pasted SVG markup",
    "Adjustable preview width and height",
    "Syntax-highlighted code view with line numbers",
    "Code length in characters and file size in KB",
    "Safe preview: SVG is shown as an image, so scripts do not run",
    "Sample SVG to start from",
  ],
  body: (
    <>
      <Section title="Preview SVG code">
        <P>
          Paste SVG markup into <strong>SVG Code</strong>. As soon as the text contains an{" "}
          <C>{"<svg"}</C> tag, the tool shows:
        </P>
        <List>
          <Item>
            <strong>SVG Preview</strong>: the drawing, scaled to fit the box set by{" "}
            <strong>Preview Width (px)</strong> and <strong>Preview Height (px)</strong> (300 by
            300 by default) while keeping its aspect ratio;
          </Item>
          <Item>
            a syntax-highlighted copy of the code with line numbers and a copy button;
          </Item>
          <Item>
            <strong>Code Length</strong> in characters and <strong>File Size</strong> in KB,
            measured as UTF-8 bytes.
          </Item>
        </List>
        <P>
          <strong>Load Sample SVG</strong> fills in a small smiley face to try the tool with: 351
          characters, shown as 0.34 KB. <strong>Reset</strong> clears the code and sets the
          preview size back to 300 by 300.
        </P>
        <P>
          If the field holds only spaces, the tool asks you to enter SVG code. Without an{" "}
          <C>{"<svg>"}</C> tag it shows <strong>Invalid SVG: must contain an &lt;svg&gt; tag</strong>{" "}
          instead of a preview. SVG is XML, where tag names are case-sensitive, so an uppercase{" "}
          <C>{"<SVG>"}</C> or <C>{"<Svg>"}</C> would not draw: for those the tool says{" "}
          <strong>Invalid SVG: tag names are case-sensitive, so write &lt;svg&gt; in lowercase</strong>.
        </P>
      </Section>

      <Section title="Why the preview is an image">
        <P>
          The preview is drawn the way an <C>{"<img>"}</C> tag draws an SVG file, not by
          inserting the markup into the page. Browsers apply strict rules to SVG used as an
          image:
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> elements and event handlers such as <C>onload</C> do not run, so a
            pasted file cannot act inside this site.
          </Item>
          <Item>
            External resources are not loaded: images, fonts and style sheets referenced by URL
            stay blank. Embed them as data URLs if they must show.
          </Item>
          <Item>
            Animations written in SMIL or CSS inside the file still play.
          </Item>
        </List>
        <P>
          That makes it safe to open SVG files from unknown sources here. It also means the
          preview matches how the file will look on a web page through <C>{"<img>"}</C> or a CSS{" "}
          <C>background-image</C>. If the SVG has no <C>xmlns</C> attribute, which inline SVG in
          HTML does not need, the tool adds{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> for the preview so the browser can
          still read it as SVG. Your code is not changed.
        </P>
      </Section>

      <Section title="When the preview stays empty or looks wrong">
        <List>
          <Item>
            <strong>Broken XML.</strong> The tool only checks for the <C>{"<svg"}</C> tag; it
            does not parse the markup. An unclosed tag, an unescaped <C>&amp;</C> or a stray
            quote makes the whole image fail to draw.
          </Item>
          <Item>
            <strong>No viewBox.</strong> Without a <C>viewBox</C>, an SVG cannot scale its
            content to the preview box, so the drawing appears at its own size or is cut off.
            Add a <C>viewBox</C> that matches the coordinate system, for example{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C> for a 24-pixel icon.
          </Item>
          <Item>
            <strong>Drawing outside the viewBox.</strong> Shapes whose coordinates fall outside
            the <C>viewBox</C> are clipped.
          </Item>
          <Item>
            <strong>currentColor fills.</strong> Icons that use <C>fill=&quot;currentColor&quot;</C>{" "}
            take their color from the surrounding text, and an image has none, so they render
            black.
          </Item>
        </List>
        <Pre label="A minimal, valid SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          The elements and attributes are defined in the{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 specification</Ext>; the{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            viewBox reference on MDN
          </Ext>{" "}
          explains the coordinate system.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The preview is built in your browser from a data URL. The SVG is not uploaded, not
          stored and has no share link, so internal icons and unreleased artwork stay on your
          machine.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="image-base64">Image to Base64</ToolLink> to turn an image file into a
            data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator">Favicon generator</ToolLink> to create site icons.
          </Item>
          <Item>
            <ToolLink id="xml-formatter">XML formatter</ToolLink> to indent SVG markup and check
            that it is well-formed.
          </Item>
          <Item>
            <ToolLink id="color-converter">Color converter</ToolLink> for fill and stroke colors.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I preview SVG code?",
      answer:
        "Paste the SVG markup into the SVG Code field. The preview appears as soon as the text contains an <svg> tag, together with a highlighted copy of the code and its size.",
    },
    {
      question: "Is it safe to open an SVG from an unknown source here?",
      answer:
        "Yes. The preview is rendered as an image, and browsers do not run scripts or event handlers or load external resources in SVG images. The file is also not uploaded anywhere.",
    },
    {
      question: "Why is my SVG not showing?",
      answer:
        "Common causes are malformed XML, such as an unclosed tag or an unescaped ampersand, a missing <svg> tag, or a missing viewBox, which stops the drawing from scaling to the preview box.",
    },
    {
      question: "Why does my icon render black?",
      answer:
        "It probably uses fill=\"currentColor\", which takes its color from the surrounding text. An SVG shown as an image has no surrounding text color, so it falls back to black.",
    },
  ],
};
