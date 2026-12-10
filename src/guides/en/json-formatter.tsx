import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON formatter and validator online",
  features: [
    "Pretty print JSON with 2-space indentation",
    "Minify JSON to a single line",
    "Validate JSON and show the parser's error message",
    "Numbers, string escapes and key order kept exactly as written",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format, minify or validate JSON">
        <P>
          Paste JSON into <strong>JSON Input</strong> and press <strong>Format (Pretty)</strong>{" "}
          to indent it with 2 spaces per level, or <strong>Minify</strong> to put it on one line
          with no extra whitespace. Both buttons validate first. Valid input shows{" "}
          <strong>Valid JSON</strong> and the result, with a copy button. Invalid input shows{" "}
          <strong>Invalid JSON:</strong> followed by your browser&apos;s own parser message, so you
          know what broke and where.
        </P>
        <P>
          Validation uses the browser&apos;s built-in <C>JSON.parse</C>, which follows the JSON
          standard (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). The output
          is then produced from your original text, not from the parsed values, so numbers, string
          escapes such as <C>é</C> and key order come out exactly as you wrote them. That
          matters for large integers: a parse-and-stringify round trip would turn{" "}
          <C>9007199254740993</C> into <C>9007199254740992</C>.
        </P>
        <Pre label="Format (Pretty)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Common JSON errors and fixes">
        <P>
          Most invalid JSON comes from writing JavaScript object syntax, or from text that went
          through a word processor. The messages below are the ones Chromium-based browsers and
          Node.js (both use the V8 engine) print for each example. Firefox and Safari word them
          differently, and the wording can change between browser versions, but the cause is the
          same.
        </P>
        <Table
          caption="Common JSON errors, the V8 message and the fix"
          head={["Problem", "Invalid input", "Message (Chromium, Node.js)", "Fix"]}
          rows={[
            [
              "Trailing comma",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Delete the comma after the last item",
            ],
            [
              "Single quotes",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Use double quotes for keys and strings",
            ],
            [
              "Unquoted key",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Quote every key: \"name\"",
            ],
            [
              "Comment",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Remove // and /* */ comments; JSON has none",
            ],
            [
              "NaN or undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Use null, a number or a string",
            ],
            [
              "Smart quotes",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Replace curly quotes with straight double quotes",
            ],
            [
              "Missing comma",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Add a comma between members",
            ],
            [
              "Cut-off input",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Copy the full response, including closing brackets",
            ],
            [
              "Extra closing brace",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Remove what follows the top-level value",
            ],
          ]}
        />
        <P>
          <strong>Reading the position.</strong> The position is a zero-based character index, and
          the line and column are counted from 1, so position 29 is the 30th character. Jump there
          in your editor and look just before it: a trailing comma, for example, is reported at the
          closing brace that follows it. Older versions of Chrome and Node.js used a shorter form
          such as <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Invisible characters.</strong> A file saved with a byte order mark (BOM) starts
          with the invisible character U+FEFF, which <C>JSON.parse</C> rejects with{" "}
          <C>Unexpected token</C> and a quote that seems to show nothing. Delete the first character
          or re-save the file as UTF-8 without BOM.
        </P>
      </Section>

      <Section title="Pretty print vs minify">
        <P>
          Pretty printing is for people: reviewing an API response, reading a config, or committing
          a file that others will diff. Minifying is for machines: it removes every space and line
          break outside strings, which makes payloads, fixtures and environment variables smaller
          and keeps a value on one line. The example above is 83 characters minified and 113
          characters pretty printed, about 36% more for the same data. The gap grows with nesting,
          because every level adds two spaces to each line inside it.
        </P>
        <P>
          Both operations only change whitespace between tokens. Values, key order and duplicate
          keys stay as they are; there is no key sorting.
        </P>
      </Section>

      <Section title="Working with API responses">
        <List ordered>
          <Item>
            In your browser&apos;s developer tools, open the Network tab, select the request and
            copy its response.
          </Item>
          <Item>Paste it here and press Format (Pretty) to read it, or to see why it fails to parse.</Item>
          <Item>
            <ToolLink id="json-path">Query JSON with a path</ToolLink> to pull out the field you
            need, or view an array of objects as a grid with{" "}
            <ToolLink id="json-to-table">JSON to table</ToolLink>.
          </Item>
          <Item>
            Convert it with <ToolLink id="json-yaml">JSON to YAML</ToolLink> or{" "}
            <ToolLink id="csv-json">CSV to JSON</ToolLink> when another system needs another
            format.
          </Item>
          <Item>
            To see what changed between two responses, format both, then{" "}
            <ToolLink id="text-comparer">compare two JSON documents</ToolLink>. Formatting first
            gives both the same layout, so only real changes show up.
          </Item>
        </List>
        <P>
          Working with XML instead? The <ToolLink id="xml-formatter">XML formatter</ToolLink>{" "}
          indents XML and checks that it is well-formed.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting and validation run in your browser with the built-in JSON parser. The tool
          makes no network request with your input, does not store it and has no save or share
          links, so nothing you paste becomes reachable at a public URL. That makes it suitable for
          responses that contain tokens, internal hostnames or customer data, as long as you trust
          the device you are on.
        </P>
      </Section>

      <Section title="JSON for Web3 developers">
        <P>
          Contract ABIs, compiler artifacts and NFT metadata are all JSON. Format an ABI to find a
          function or event signature, then encode or decode calls with the{" "}
          <ToolLink id="abi-encoder">ABI encoder</ToolLink>. For token metadata, this page checks
          the syntax, and the <ToolLink id="nft-metadata-validator">NFT metadata validator</ToolLink>{" "}
          checks the fields marketplaces expect, such as name, image and attributes.
        </P>
        <P>
          Because the output keeps every number as written, values such as a{" "}
          <C>uint256</C> maximum or a balance in wei survive formatting digit for digit, even when
          they are stored as JSON numbers rather than strings. Your own code still needs care: plain{" "}
          <C>JSON.parse</C> in JavaScript turns such numbers into floating-point values and loses
          precision above 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format JSON online?",
      answer:
        "Paste your JSON into the input and press Format (Pretty). The tool validates it and prints it with 2-space indentation, ready to copy. Press Minify instead to get it on one line.",
    },
    {
      question: "Why is my JSON invalid?",
      answer:
        "The most common causes are a trailing comma, single quotes, unquoted keys, comments, values such as NaN or undefined, smart quotes from a word processor and cut-off input. The error message shows the position of the problem; look at that character and the one just before it.",
    },
    {
      question: "Does JSON allow trailing commas or comments?",
      answer:
        "No. Standard JSON (RFC 8259) allows neither, and JSON.parse rejects both. Formats such as JSON5 or JSONC accept them, but they need their own parser.",
    },
    {
      question: "What is the difference between formatting and minifying JSON?",
      answer:
        "Formatting adds line breaks and indentation so people can read the structure. Minifying removes all whitespace outside strings to make the data as small as possible. Both keep the same values.",
    },
    {
      question: "Is it safe to paste JSON into an online formatter?",
      answer:
        "With this tool, the JSON is parsed and formatted by JavaScript in your browser and is not sent to a server or stored, and there are no shareable links. Still, avoid pasting live secrets on a shared or untrusted computer.",
    },
    {
      question: "How do I validate JSON?",
      answer:
        "Paste it and press Format (Pretty) or Minify. Valid input shows Valid JSON; invalid input shows the parser's error message with the position of the problem. This checks JSON syntax, not a JSON Schema.",
    },
  ],
};
