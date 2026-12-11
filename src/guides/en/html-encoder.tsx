import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML entity encoder and decoder",
  features: [
    "Escape & < > \" ' and / as HTML entities",
    "Decode the same entities back to characters, plus &apos;, one layer at a time",
    "Two editable boxes, encode and decode in either direction",
    "Non-ASCII text left unchanged",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Encode or decode HTML entities">
        <P>
          The tool has two boxes. Type or paste into <strong>Plain Text</strong> and press{" "}
          <strong>Encode</strong> to fill <strong>HTML Encoded Text</strong> with the escaped
          version. Paste escaped text into the lower box and press <strong>Decode</strong> to get
          the characters back in the upper one. Both boxes stay editable, so you can go back and
          forth; <strong>Reset</strong> clears both.
        </P>
        <Pre label="Plain Text">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML Encoded Text">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Pasted into a page, the encoded version shows the markup as text instead of creating a
          link. That is how documentation shows HTML source, and how templates keep user input
          from turning into tags.
        </P>
      </Section>

      <Section title="Which characters are encoded">
        <Table
          caption="Characters the encoder replaces"
          head={["Character", "Entity", "Why it matters"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Starts every entity, so a literal one must be escaped first"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Starts a tag"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Ends a tag"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Ends a double-quoted attribute value"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Ends a single-quoted attribute value"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "Not required by HTML; escaped as extra caution, harmless"],
          ]}
        />
        <P>
          Everything else passes through unchanged, including accented letters, symbols and
          emoji: <C>café © 2024 →</C> stays exactly as it is. That is correct for pages served as
          UTF-8, which is nearly every page today. The tool does not turn characters into named
          entities such as <C>{"&copy;"}</C> or <C>{"&eacute;"}</C>.
        </P>
        <P>
          The rules for entities, also called character references, are in the{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="What Decode understands">
        <P>
          Decode reverses exactly the encoder&apos;s entities, plus <C>{"&apos;"}</C>:{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> and <C>{"&apos;"}</C>. So{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> becomes{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>It is not a full HTML entity decoder. These stay as they are:</P>
        <List>
          <Item>
            Other named entities, such as <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> or{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Numeric references in other spellings, such as <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> or
            the lowercase <C>{"&#x2f;"}</C>.
          </Item>
          <Item>
            Entities in other letter case, such as <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Decode removes exactly one layer of escaping, so it is the inverse of Encode. Text that
          was escaped twice, <C>{"&amp;lt;b&amp;gt;"}</C>, becomes <C>{"&lt;b&gt;"}</C>;
          decoding that result again gives <C>{"<b>"}</C>. This makes it easy to see how many
          times a value was escaped. For numeric references of any character, the{" "}
          <ToolLink id="unicode-escape">Unicode escape tool</ToolLink> decodes{" "}
          <C>{"&#x...;"}</C> and <C>{"&#...;"}</C> forms in its HTML mode.
        </P>
      </Section>

      <Section title="Escaping and XSS">
        <P>
          Cross-site scripting (XSS) happens when user input reaches a page as markup. Encoding
          the input turns <C>{"<script>alert(1)</script>"}</C> into{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, which the browser shows as text
          and never runs.
        </P>
        <P>
          This kind of escaping protects two places: text between tags, and attribute values
          inside quotes. It does not make input safe inside a <C>{"<script>"}</C> block, an
          event handler such as <C>onclick</C>, a URL (a <C>javascript:</C> link needs no special
          characters at all), CSS, or an attribute without quotes. The{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          covers the rule for each context.
        </P>
        <P>
          In application code, prefer the escaping your framework does for you: React, Vue,
          Angular, Svelte and most server template engines escape interpolated values by default.
          Use this tool for one-off jobs, such as writing HTML examples into docs, preparing a
          snippet for a CMS field, or checking what a value looks like escaped.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Encoding and decoding are simple text replacements in your browser. The tool sends
          nothing over the network and stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="url-encoder">URL encoder</ToolLink> for values placed in a URL or query
            string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape">Escape and unescape strings</ToolLink> with backslash
            sequences such as <C>{"\\n"}</C> and <C>{'\\"'}</C>, as in string literals.
          </Item>
          <Item>
            <ToolLink id="html-formatter">HTML formatter</ToolLink> to indent markup before you
            escape it.
          </Item>
          <Item>
            <ToolLink id="markdown-html">Markdown to HTML</ToolLink> to produce the markup in the
            first place.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I escape HTML special characters?",
      answer:
        "Paste the text into Plain Text and press Encode. The characters & < > \" ' and / are replaced with &amp; &lt; &gt; &quot; &#39; and &#x2F;, and everything else is left unchanged.",
    },
    {
      question: "How do I decode HTML entities?",
      answer:
        "Paste the encoded text into HTML Encoded Text and press Decode. It decodes &amp; &lt; &gt; &quot; &#39; &#x2F; and &apos;. Other named and numeric entities, such as &copy; or &#60;, are left as they are.",
    },
    {
      question: "Does HTML encoding prevent XSS?",
      answer:
        "It prevents XSS in text between tags and in quoted attribute values. It is not enough inside script blocks, event handler attributes, URLs, CSS or unquoted attributes, which each need their own encoding or validation.",
    },
    {
      question: "Why are accented letters and emoji not encoded?",
      answer:
        "They have no special meaning in HTML. On a page served as UTF-8 they can appear as they are, so the tool only escapes the characters that can change the markup.",
    },
  ],
};
