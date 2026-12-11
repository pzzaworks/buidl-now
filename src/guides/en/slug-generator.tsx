import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Slug generator: turn a title into a URL slug",
  features: [
    "URL-friendly slug generated as you type",
    "Dash or underscore separator",
    "Optional lowercase conversion",
    "Transliteration of accented Latin letters (é to e, ß to ss, ł to l)",
    "Punctuation and symbols removed, repeated separators collapsed",
    "Copy the slug with one click",
  ],
  body: (
    <>
      <Section title="Generate a slug">
        <P>
          Type or paste a title into <strong>Text Input</strong>. The slug appears in{" "}
          <strong>Generated Slug</strong> as you type, with a copy button; there is no button to
          press. <C>Hello World!</C> becomes <C>hello-world</C>.
        </P>
        <P>Three options change the result, and the slug updates as soon as you change one:</P>
        <List>
          <Item>
            <strong>Convert to lowercase</strong> (on by default). Turn it off to keep the
            original capitals: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Transliterate special characters</strong> (on by default). Replaces accented
            Latin letters with plain ones before anything else happens.
          </Item>
          <Item>
            <strong>Separator</strong>: <strong>Dash (-)</strong> or{" "}
            <strong>Underscore (_)</strong>. With underscore, <C>Hello World!</C> becomes{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Reset</strong> clears the text and leaves your options as they are.
        </P>
      </Section>

      <Section title="How the slug is built">
        <List ordered>
          <Item>
            Accented letters are transliterated, if that option is on: <C>é</C> to <C>e</C>,{" "}
            <C>ß</C> to <C>ss</C>, <C>æ</C> to <C>ae</C>, <C>ł</C> to <C>l</C>, <C>ş</C> to{" "}
            <C>s</C>.
          </Item>
          <Item>The text is lowercased, if that option is on.</Item>
          <Item>
            Every character that is not an ASCII letter, a digit, an underscore, a hyphen or a
            space is deleted. Apostrophes disappear without leaving a gap, so <C>Don&apos;t</C>{" "}
            becomes <C>dont</C>.
          </Item>
          <Item>
            Each run of spaces, hyphens and underscores becomes one separator, and separators at
            the start and end are removed.
          </Item>
        </List>
        <Table
          caption="Example slugs with the default options"
          head={["Input", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Accents, other scripts and symbols">
        <P>
          Transliteration uses a fixed table of 58 lowercase letters (capitals are matched too) from French, German, Spanish,
          Portuguese, the Nordic languages, Polish, Czech, Slovak and Turkish, plus a few with
          macrons. Each letter maps to one plain form, so German umlauts lose the dots rather than
          gaining an <C>e</C>: <C>Ärger über Straße</C> becomes <C>arger-uber-strasse</C>, not{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>A few results that are easy to miss:</P>
        <List>
          <Item>
            <strong>Letters outside the table are dropped.</strong> The Hungarian <C>ő</C> is not
            in it, so <C>Szőlő és bor</C> becomes <C>szl-es-bor</C>. Check slugs for languages
            with less common accents.
          </Item>
          <Item>
            <strong>Non-Latin scripts disappear completely.</strong> Cyrillic, Greek, Arabic,
            Chinese and other scripts are not transliterated, so <C>Привет мир</C> leaves nothing
            and no slug is shown. Write a Latin title for those pages, or keep the native script
            and let the browser percent-encode it.
          </Item>
          <Item>
            <strong>Symbols carry no meaning.</strong> <C>C++</C> and <C>C#</C> both become{" "}
            <C>c</C>, and <C>&amp;</C> is removed rather than spelled out. Write <C>and</C>,{" "}
            <C>plus</C> or <C>sharp</C> in the title if the difference matters.
          </Item>
          <Item>
            <strong>Turning transliteration off deletes accented letters.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> then gives <C>crme-brle-caf</C>, so keep the option on
            unless your input is plain ASCII.
          </Item>
        </List>
      </Section>

      <Section title="Dashes or underscores?">
        <P>
          Use dashes for URLs. Google&apos;s{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            URL structure guidelines
          </Ext>{" "}
          recommend hyphens over underscores to separate words, and most blogs, CMSs and
          frameworks generate dashed slugs. Underscores are handy for identifiers that are not
          URLs, such as file names, database keys or environment-style names.
        </P>
        <P>
          Both separators are among the unreserved characters of{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, together
          with ASCII letters, digits, the period and the tilde. Because a slug from this tool
          contains only those characters, it never needs percent-encoding and reads the same in
          the address bar, in logs and in links.
        </P>
        <P>
          The tool does not shorten slugs or remove words such as <C>a</C> or <C>the</C>, so a
          long title gives a long slug. Shorten the title, or edit the slug by hand, if you want
          a compact URL.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The slug is computed in your browser as you type. Nothing is sent to a server or
          stored.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="case-converter">Convert between camelCase, snake_case and kebab-case</ToolLink>{" "}
            for code identifiers.
          </Item>
          <Item>
            <ToolLink id="url-encoder">URL-encode text</ToolLink> when you need to keep characters
            that a slug would drop.
          </Item>
          <Item>
            <ToolLink id="punycode">Convert an internationalized domain name</ToolLink> to its{" "}
            <C>xn--</C> form.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover">Clean up whitespace</ToolLink> in the source text.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is a URL slug?",
      answer:
        "A slug is the readable part of a URL that names a page, such as hello-world in example.com/blog/hello-world. It usually contains only lowercase letters, digits and hyphens.",
    },
    {
      question: "Should slugs use hyphens or underscores?",
      answer:
        "Hyphens. Google recommends hyphens over underscores to separate words in URLs. This tool uses a dash by default and offers an underscore option for identifiers that are not URLs.",
    },
    {
      question: "How are accented characters handled?",
      answer:
        "With Transliterate special characters on, accented Latin letters are replaced from a built-in table, for example é becomes e, ß becomes ss and ł becomes l. Letters missing from the table, and all non-Latin scripts, are removed.",
    },
    {
      question: "Why is my slug empty?",
      answer:
        "Everything that is not an ASCII letter, digit, space, hyphen or underscore is removed. A title written only in Cyrillic, Chinese or another non-Latin script, or only in symbols, leaves nothing behind.",
    },
  ],
};
