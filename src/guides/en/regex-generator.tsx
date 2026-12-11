import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Regex generator: common regular expressions with explanations",
  features: [
    "15 ready-made patterns, from email and URL to IPv4, dates and hex colors",
    "Pattern lookup from a short description",
    "A left-to-right explanation of every part of the pattern",
    "Patterns anchored with ^ and $ for validating whole values",
    "Built-in tester that checks one value per line",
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
          Every pattern checks one whole value, such as a form field. To test it, type sample
          values into <strong>Test String</strong>, one per line, and press{" "}
          <strong>Test Pattern</strong>. The tool runs the pattern with the global and multiline
          flags, so each line is checked on its own, and lists every line that matched, numbered,
          under <strong>Matches</strong>. The Email pattern on these four lines:
        </P>
        <Pre label="Test String">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>gives:</P>
        <Pre label="Matches (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> has no dot in the domain, and the last line has text around the
          address, so neither is a valid email on its own. The generated field is read-only. To
          change a pattern or try other flags, copy it into the{" "}
          <ToolLink id="regex-tester">regex tester</ToolLink>.
        </P>
      </Section>

      <Section title="How descriptions are matched">
        <P>
          The description is not interpreted by a language model. The tool lowercases it, splits
          it into words and looks for keywords in a fixed order; the first hit wins. A keyword
          counts only as a whole word, with an optional plural ending, so <C>emails</C> and{" "}
          <C>phone numbers</C> work, <C>zip code</C> gives the ZIP pattern and <C>ip address</C>{" "}
          gives IPv4. A description with no known keyword, such as <C>birthday</C> or{" "}
          <C>tooltip text</C>, shows{" "}
          <strong>
            Could not generate pattern from description. Try selecting a common pattern below.
          </strong>
        </P>
        <Table
          caption="Description keywords, checked in this order"
          head={["Keywords", "Pattern"]}
          rows={[
            ["email, e-mail", "Email"],
            ["phone, telephone", "Phone (US)"],
            ["url, link, website", "URL"],
            ["ipv6, or ip together with v6", "IPv6 Address"],
            ["ipv4, ip", "IPv4 Address"],
            ["date together with iso or yyyy", "Date (YYYY-MM-DD)"],
            ["date", "Date (MM/DD/YYYY)"],
            ["time", "Time (24h)"],
            ["hex, color", "Hex Color"],
            ["credit, card", "Credit Card"],
            ["zip, zipcode, postal", "ZIP Code (US)"],
            ["username, user name", "Username"],
            ["password", "Password (Strong)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML Tag"],
          ]}
        />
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
          . They check the shape of a value, not whether it exists. These results come from the
          tester, with one value per line:
        </P>
        <Table
          caption="Common patterns, sample lines and the lines that matched"
          head={["Pattern", "Test lines", "Matches", "Note"]}
          rows={[
            ["Phone (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Spaces or hyphens between groups; dots and a leading 1 are not accepted"],
            ["IPv4 Address", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Each octet is limited to 0-255"],
            ["IPv6 Address", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Only the first", "Full 8-group form only; :: shorthand is not matched"],
            ["Date (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Checks month and day ranges, not the calendar"],
            ["Hex Color", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 or 6 digits; no 4 or 8 digit alpha forms"],
            ["Username", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 to 16 characters, starting with a letter"],
            ["Password (Strong)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Needs a lowercase and an uppercase letter, a digit and one of @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Needs a dot in the host; a port, path, query and fragment are allowed"],
            ["ZIP Code (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 digits with an optional -1234 suffix"],
          ]}
        />
        <P>
          In the table, <C>/</C> separates the lines of the test text. The Credit Card pattern
          accepts any 16 digits in groups of four, with spaces or hyphens, and does not run the
          Luhn checksum. Time (24h) takes <C>HH:MM</C> with optional seconds, and Slug takes
          lowercase letters and digits joined by single hyphens.
        </P>
      </Section>

      <Section title="Anchored for validation">
        <P>
          Every pattern starts with <C>^</C> and ends with <C>$</C>, so it accepts a value only
          when the whole value fits. That is what form validation needs: the IPv4 pattern
          accepts <C>10.0.0.1</C> but not <C>host 10.0.0.1 is up</C>, which gives{" "}
          <strong>No matches found</strong>. The anchors also make the lookaheads in Password
          (Strong) check the one value being tested, so <C>password</C> is rejected even when a
          stronger password follows on the next line.
        </P>
        <P>
          To search for values inside longer text, such as a log file, remove the leading{" "}
          <C>^</C> and the trailing <C>$</C> and run the result in the{" "}
          <ToolLink id="regex-tester">regex tester</ToolLink> with the global flag.
        </P>
      </Section>

      <Section title="Reading the explanation">
        <P>
          The explanation walks the pattern from left to right and gives one line per construct.
          Literal characters, including escaped ones such as <C>\.</C>, are shown with the text
          they match, and the lines inside a group are indented under it. For the email pattern
          it shows:
        </P>
        <Pre label="Pattern Explanation">{`
^ - Start of string/line
[...] - Character class: matches any of a-zA-Z0-9._%+-
+ - One or more of the preceding
@ - Matches "@" literally
[...] - Character class: matches any of a-zA-Z0-9.-
+ - One or more of the preceding
\\. - Matches "." literally
[...] - Character class: matches any of a-zA-Z
{n,} - 2 or more occurrences
$ - End of string/line
`}</Pre>
        <P>
          A quantifier such as <C>+</C> or <C>{"{n}"}</C> applies to the line just above it. A
          non-capturing group <C>(?:...)</C> is named as one, as in the ZIP pattern, where{" "}
          <C>(?:-\d{"{4}"})?</C> is listed as a non-capturing group containing a literal hyphen
          and exactly 4 digits, followed by &quot;? - Zero or one of the preceding
          (optional)&quot;.
        </P>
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
      question: "Why does the tester find nothing in a sentence?",
      answer:
        "The patterns are anchored with ^ and $, so each line of the test text must be exactly one value, such as a form field. To find values inside longer text, remove the ^ and $ and use the regex tester with the global flag.",
    },
    {
      question: "Can I describe any pattern in plain English?",
      answer:
        "No. The description is matched against a fixed list of keywords such as email, phone, url, date, time, hex, zip and slug. Each keyword must appear as a whole word, so zip code finds the ZIP pattern rather than IPv4. Descriptions without a known keyword show an error and you can pick a common pattern instead.",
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
