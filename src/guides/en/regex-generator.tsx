import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Regex generator: common regular expressions with explanations",
  features: [
    "15 ready-made patterns, from email and URL to IPv4, dates and hex colors",
    "Pattern lookup from a short description",
    "A list of the regex constructs each pattern uses",
    "Built-in tester that lists every match",
    "Copy the pattern with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Get a regex for a common pattern">
        <P>
          There are two ways to get a pattern. Click one of the buttons under{" "}
          <strong>Or select a common pattern</strong>, or type a short description such as{" "}
          <C>email address</C> into <strong>Describe what you want to match</strong> and press{" "}
          <strong>Generate Regex</strong>. The pattern appears in{" "}
          <strong>Generated Regex Pattern</strong> with a copy button, followed by a{" "}
          <strong>Pattern Explanation</strong> and a tester.
        </P>
        <P>
          To test it, type sample text into <strong>Test String</strong> and press{" "}
          <strong>Test Pattern</strong>. The tool runs the pattern with the global flag and lists
          every match, numbered, under <strong>Matches</strong>. The Email pattern on{" "}
          <C>Contact ada@example.com or ops@mail.example.org, not bob@localhost</C> gives:
        </P>
        <Pre label="Matches (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          The generated field is read-only. To change a pattern or try other flags, copy it into
          the <ToolLink id="regex-tester">regex tester</ToolLink>.
        </P>
      </Section>

      <Section title="How descriptions are matched">
        <P>
          The description is not interpreted by a language model. The tool lowercases it and looks
          for keywords in a fixed order, and the first hit wins. A description with no known
          keyword, such as <C>birthday</C>, shows{" "}
          <strong>
            Could not generate pattern from description. Try selecting a common pattern below.
          </strong>
        </P>
        <Table
          caption="Description keywords, checked in this order"
          head={["Keywords", "Pattern"]}
          rows={[
            ["email", "Email"],
            ["phone, telephone", "Phone (US)"],
            ["url, link, website", "URL"],
            ["ip together with v6", "IPv6 Address"],
            ["ip, ipv4", "IPv4 Address"],
            ["date together with iso or yyyy", "Date (YYYY-MM-DD)"],
            ["date", "Date (MM/DD/YYYY)"],
            ["time", "Time (24h)"],
            ["hex, color", "Hex Color"],
            ["credit, card", "Credit Card"],
            ["zip, postal", "ZIP Code (US)"],
            ["username", "Username"],
            ["password", "Password (Strong)"],
            ["number, digit", <C key="p">{String.raw`\d+`}</C>],
            ["word", <C key="p">{String.raw`\w+`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML Tag"],
          ]}
        />
        <P>
          Keywords match anywhere in the text, including inside other words. <C>zip code</C>{" "}
          contains &quot;ip&quot;, so it returns the IPv4 pattern; type <C>postal code</C> or
          click <strong>ZIP Code (US)</strong> instead.
        </P>
      </Section>

      <Section title="What the patterns match">
        <P>
          The patterns use JavaScript regular expression syntax, defined in the{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript specification
          </Ext>{" "}
          and explained in the{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN guide
          </Ext>
          . They are practical shortcuts, not full validators. These results come from the tester:
        </P>
        <Table
          caption="Common patterns, sample input and what matched"
          head={["Pattern", "Test string", "Matches", "Note"]}
          rows={[
            ["Phone (US)", <C key="t">(555) 123-4567 or 555.123.4567 or 12345678901</C>, <C key="m">(555) 123-4567, 1234567890</C>, "Dots are not accepted; digits inside a longer number match"],
            ["IPv4 Address", <C key="t">192.168.1.10, 10.0.0.256 and 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Each octet is limited to 0-255"],
            ["IPv6 Address", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 and 2001:db8::1</C>, "Only the first", "Full 8-group form only; :: shorthand is not matched"],
            ["Date (YYYY-MM-DD)", <C key="t">2024-02-31, 2024-13-01 and 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Checks month and day ranges, not the calendar"],
            ["Hex Color", <C key="t">#fff #ff8800 #abcd #12</C>, <C key="m">#fff, #ff8800</C>, "3 or 6 digits; no 4 or 8 digit alpha forms"],
            ["Username", <C key="t">ab alice_99 a_very_long_username_here</C>, <C key="m">alice_99, a_very_long_user, name_here</C>, "Unanchored, so long names are cut into pieces"],
            ["URL", <C key="t">https://example.com/docs?q=1#top and http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1</C>, "Needs a dot in the host; ports and #fragments are not included"],
          ]}
        />
        <P>
          The Credit Card pattern accepts any 16 digits in groups of four, with spaces or hyphens,
          and does not run the Luhn checksum. Time (24h) takes <C>HH:MM</C> with optional seconds,
          ZIP Code (US) takes 5 digits with an optional <C>-1234</C> suffix, and Slug takes
          lowercase letters and digits joined by single hyphens.
        </P>
      </Section>

      <Section title="Anchor the pattern before validating input">
        <P>
          None of the patterns start with <C>^</C> or end with <C>$</C>, so they find matches
          inside longer text. That suits searching a log or a document, but to validate a whole
          form field you need anchors, as in <C>{String.raw`^[a-z0-9]+(?:-[a-z0-9]+)*$`}</C>.
        </P>
        <P>
          Password (Strong) shows why. Its lookaheads check the rest of the string, not just the
          candidate, so on <C>password Passw0rd!</C> it matches both <C>password</C> and{" "}
          <C>Passw0rd!</C>: the uppercase letter, digit and symbol that <C>password</C> lacks are
          found later in the line. Anchored to the start and end of one value, the pattern only
          accepts strings that contain all four character types.
        </P>
      </Section>

      <Section title="Reading the explanation">
        <P>
          The explanation lists which regex constructs appear in the pattern, one line per kind,
          in a fixed order rather than left to right. For the email pattern it shows:
        </P>
        <Pre label="Pattern Explanation">{`
. - Any character except newline
+ - One or more of the preceding
{n,} - 2 or more occurrences
[...] - Character class: matches any of a-zA-Z0-9._%+-
`}</Pre>
        <P>Treat it as a quick summary. It has known gaps:</P>
        <List>
          <Item>
            A dot is described as &quot;any character&quot; even when it is escaped (<C>\.</C>) or
            inside a character class, where it is a literal dot.
          </Item>
          <Item>Only the first character class and the first quantifier of each kind are described.</Item>
          <Item>
            Non-capturing groups <C>(?:...)</C> are also reported as a capturing group.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          Pattern lookup and testing run in your browser with the built-in <C>RegExp</C> engine.
          Test strings are not sent anywhere or stored, so you can test against real log lines or
          addresses on your own device.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          Test any pattern with flags and capture groups in the{" "}
          <ToolLink id="regex-tester">regex tester</ToolLink>. Make URL slugs with the{" "}
          <ToolLink id="slug-generator">slug generator</ToolLink>, create strong passwords with the{" "}
          <ToolLink id="password-generator">password generator</ToolLink>, and work with addresses
          the IPv4 pattern finds in the <ToolLink id="ip-calculator">IP calculator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate a regex for an email address?",
      answer:
        "Click the Email button, or type email address and press Generate Regex. The tool shows the pattern, an explanation and a tester where you can check it against your own text before copying it.",
    },
    {
      question: "Why does the generated regex match part of a longer string?",
      answer:
        "The patterns have no ^ and $ anchors, so they search inside text. Add ^ at the start and $ at the end when you validate a single value such as a form field.",
    },
    {
      question: "Can I describe any pattern in plain English?",
      answer:
        "No. The description is matched against a fixed list of keywords such as email, phone, url, date, time, hex, zip and slug. Descriptions without a known keyword show an error and you can pick a common pattern instead.",
    },
    {
      question: "Are the generated patterns full validators?",
      answer:
        "No. They check the shape of a value. The date pattern accepts 2024-02-31, the credit card pattern does not run the Luhn check, and the IPv6 pattern only matches the full 8-group form.",
    },
    {
      question: "Is my test text sent to a server?",
      answer: "No. Matching runs in your browser and the text is not uploaded or stored.",
    },
  ],
};
