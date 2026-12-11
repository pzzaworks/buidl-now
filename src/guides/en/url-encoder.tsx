import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL encoder and decoder (percent-encoding)",
  features: [
    "Percent-encode text for use in a URL component",
    "Decode percent-encoded text back to readable characters",
    "UTF-8 encoding for accented letters, CJK characters and emoji",
    "Two editable boxes, encode and decode in either direction",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Encode or decode a URL component">
        <P>
          Type into <strong>Decoded Text</strong> and press <strong>Encode</strong> to fill{" "}
          <strong>URL Encoded Text</strong>. Paste an encoded value into the lower box and press{" "}
          <strong>Decode</strong> to get the readable text in the upper one. Both boxes stay
          editable; <strong>Reset</strong> clears them.
        </P>
        <Table
          caption="URL encoding examples"
          head={["Decoded", "Encoded"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          The tool uses JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          and{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          . It is built for one piece of a URL at a time: a query parameter value, a path
          segment or a fragment.
        </P>
      </Section>

      <Section title="How percent-encoding works">
        <P>
          A URL may only contain a limited set of ASCII characters, and some of them, such as{" "}
          <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> and <C>#</C>, give it structure. Percent-encoding,
          defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, writes
          any other byte as <C>%</C> followed by two hex digits. Text is first turned into UTF-8
          bytes, so <C>é</C> (2 bytes) becomes <C>%C3%A9</C> and the emoji <C>😀</C> (4 bytes)
          becomes <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Left as they are: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> and <C>{"- _ . ! ~ * ' ( )"}</C>.
          Every other character is encoded, including all the structural ones, which is the
          point: a value like <C>a+b=c&amp;d</C> survives as one parameter instead of being split
          into several.
        </P>
        <P>
          RFC 3986 lists only <C>- _ . ~</C> as always safe. The five extra characters{" "}
          <C>{"! * ' ( )"}</C> are allowed in most places but have a reserved meaning in some
          schemes. If an API signs requests with strict RFC 3986 encoding, as OAuth 1.0 and AWS
          Signature Version 4 do, encode those five as well.
        </P>
      </Section>

      <Section title="Spaces: %20 or +?">
        <P>
          This tool writes a space as <C>%20</C> and decodes <C>+</C> as a literal plus sign:{" "}
          <C>a+b%20c</C> decodes to <C>a+b c</C>. That is correct for paths and for most APIs.
        </P>
        <P>
          HTML forms and <C>URLSearchParams</C> use a different format,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , in which a space is written as <C>+</C>. To decode a query string copied from a form
          submission, replace each <C>+</C> with a space first, or decode it in code:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Encoding a whole URL.</strong> Because the tool encodes <C>:</C>, <C>/</C>{" "}
            and <C>?</C> too, <C>https://example.com/a b?q=1</C> becomes{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, which is no longer a working link.
            Encode only the values you insert, then put the URL together.
          </Item>
          <Item>
            <strong>Malformed input when decoding.</strong> A lone <C>%</C> as in <C>100%</C>, a
            cut-off sequence such as <C>%E0%A4%A</C>, or a byte that is not valid UTF-8 such as
            the old Latin-1 form <C>caf%E9</C> cannot be decoded. The Decoded Text box is then
            cleared instead of showing an error.
          </Item>
          <Item>
            <strong>Double encoding.</strong> Encoding an already encoded value turns{" "}
            <C>%20</C> into <C>%2520</C>. If you see <C>%25</C> in a URL, decode once and check
            whether it was encoded twice.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          Encoding and decoding run in your browser with the built-in JavaScript functions. The
          tool sends nothing over the network and stores nothing, which matters when the URL
          contains tokens, signed parameters or email addresses.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="html-encoder">HTML entity encoder</ToolLink> for text placed inside HTML
            rather than a URL.
          </Item>
          <Item>
            <ToolLink id="base64-text">Base64 encoder</ToolLink> for binary-safe text.
          </Item>
          <Item>
            <ToolLink id="punycode">Punycode converter</ToolLink> for international domain names,
            which use their own encoding instead of percent-encoding.
          </Item>
          <Item>
            <ToolLink id="slug-generator">Slug generator</ToolLink> for readable URL paths that
            need no encoding at all.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I URL-encode a string?",
      answer:
        "Type it into Decoded Text and press Encode. Every character except letters, digits and - _ . ! ~ * ' ( ) is replaced with % and the hex value of its UTF-8 bytes, so a space becomes %20.",
    },
    {
      question: "Why does a + stay a + when I decode?",
      answer:
        "In percent-encoding a + is a literal plus sign. Only HTML form encoding uses + for a space. Replace + with a space before decoding form data, or use URLSearchParams in code.",
    },
    {
      question: "Should I encode a whole URL with this tool?",
      answer:
        "No. It encodes : / ? & = and # as well, which breaks the URL structure. Encode each parameter value or path segment on its own and then build the URL.",
    },
    {
      question: "Why is the decoded result empty?",
      answer:
        "The input is not valid percent-encoding: a % not followed by two hex digits, a cut-off sequence, or bytes that are not valid UTF-8. Fix the input and press Decode again.",
    },
  ],
};
