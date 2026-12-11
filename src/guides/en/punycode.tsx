import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Punycode converter for internationalized domain names",
  features: [
    "Convert Unicode domain names to Punycode (xn--) form",
    "Decode xn-- labels back to Unicode",
    "Label-by-label conversion; ASCII labels left as they are",
    "Paste a full URL or email address: only the hostname is converted",
    "Clear errors for invalid xn-- labels and disallowed characters",
    "Punycode algorithm from RFC 3492, including emoji and other non-BMP characters",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert a domain name">
        <P>
          Pick <strong>Encode (Unicode to Punycode)</strong> or{" "}
          <strong>Decode (Punycode to Unicode)</strong>, enter a domain name and press{" "}
          <strong>Encode to Punycode</strong> or <strong>Decode to Unicode</strong>. The result
          appears below with a copy button. <strong>Reset</strong> clears the input and the
          result.
        </P>
        <Table
          caption="Unicode domains and their Punycode form"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          The domain is split at the dots and each label is converted on its own. Labels that are
          already plain ASCII, such as <C>de</C> or <C>example</C>, are left unchanged. Decoding
          converts every label that starts with <C>xn--</C> and leaves the rest alone.
        </P>
      </Section>

      <Section title="How Punycode works">
        <P>
          The DNS only carries letters, digits and hyphens. Internationalized domain names (IDNs)
          get around this by storing each non-ASCII label in an ASCII form, defined by{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> and used
          by{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>:
        </P>
        <List ordered>
          <Item>
            All ASCII characters of the label are copied first, followed by a hyphen:{" "}
            <C>münchen</C> starts with <C>mnchen-</C>.
          </Item>
          <Item>
            The non-ASCII characters and their positions are encoded as a compact number written
            in <C>a-z</C> and <C>0-9</C>: here <C>3ya</C> says &quot;insert ü at position 1&quot;.
          </Item>
          <Item>
            The prefix <C>xn--</C> marks the label as encoded, giving <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          A label written entirely in another script has no ASCII part and no separating hyphen,
          as in <C>xn--r8jz45g</C> for <C>例え</C>. The tool handles characters outside the Basic
          Multilingual Plane as well: <C>😀.example</C> encodes to <C>xn--e28h.example</C>,
          although most registries do not accept emoji domains.
        </P>
      </Section>

      <Section title="URLs, email addresses and lists">
        <P>
          You can paste a full URL or an email address. Only the hostname is converted; the
          scheme, user name, port, path, query and fragment are kept exactly as typed:
        </P>
        <Table
          caption="Hostnames inside URLs and addresses"
          head={["Input", "Result"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          The path is not percent-encoded, so non-ASCII text after the host stays as it is; use
          the <ToolLink id="url-encoder">URL encoder</ToolLink> for that part. Enter one domain or
          URL per line to convert several at once. Decoding works the same way, so{" "}
          <C>https://xn--mnchen-3ya.de/path</C> decodes to <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Invalid labels">
        <P>
          Decoding checks every <C>xn--</C> label and shows an error naming the label instead of
          returning it unchanged. A label is rejected when:
        </P>
        <List>
          <Item>
            it contains characters that are not Punycode digits, as in <C>xn--zz!.com</C>:{" "}
            <C>Label xn--zz!: Invalid Punycode: invalid digit</C>;
          </Item>
          <Item>
            it is cut off, as in <C>xn--mnchen-3y.de</C>: <C>unexpected end of input</C>;
          </Item>
          <Item>
            it decodes to a character no domain may contain, such as a control character:{" "}
            <C>xn--a</C> is valid Punycode for U+0080, so the tool reports{" "}
            <C>U+0080 is not allowed in a domain name</C>;
          </Item>
          <Item>
            it decodes to plain ASCII, as in <C>xn--abc-.com</C>, which must be written without
            the prefix;
          </Item>
          <Item>it is not the standard encoding of the text it decodes to.</Item>
        </List>
        <P>
          Encoding applies the same character check, so <C>mün chen.de</C> reports that U+0020,
          the space, is not allowed.
        </P>
      </Section>

      <Section title="What the converter does not do">
        <P>
          The tool applies the Punycode algorithm with the checks above, not the full IDNA
          processing a browser or registrar performs:
        </P>
        <List>
          <Item>
            <strong>Case is only folded in encoded labels.</strong> A label with non-ASCII
            characters is lowercased before encoding, but ASCII labels keep their case:{" "}
            <C>MÜNCHEN.DE</C> gives <C>xn--mnchen-3ya.DE</C>. DNS ignores case, so it still works,
            but lowercase is the usual form.
          </Item>
          <Item>
            <strong>No normalization or registry rules.</strong> The input is not normalized to
            NFC, not mapped as <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>{" "}
            requires, and not checked for mixed scripts or the 63-character label limit. A result
            from this tool can therefore be a name that no registry would issue.
          </Item>
        </List>
      </Section>

      <Section title="Spotting look-alike domains">
        <P>
          Some letters from other scripts look identical to Latin ones. The Cyrillic <C>а</C>{" "}
          (U+0430) looks like a Latin <C>a</C>, so <C>аpple.com</C> written with it is a
          different domain: this tool encodes it as <C>xn--pple-43d.com</C>. Attackers register
          such names for phishing, a technique known as an IDN homograph attack.
        </P>
        <P>
          Decoding the Punycode of a suspicious link reveals what it imitates:{" "}
          <C>xn--80ak6aa92e.com</C> decodes to <C>аррӏе.com</C>, written entirely in Cyrillic
          letters. Browsers fall back to showing the <C>xn--</C> form for many mixed-script names
          for exactly this reason. If an <C>xn--</C> name appears where you expected a familiar
          brand, decode it here before you trust it.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The conversion runs in your browser with a built-in Punycode implementation. The tool
          makes no DNS lookup and no network request, and it stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="url-encoder">URL encoder</ToolLink> for the path and query of a URL,
            which use percent-encoding instead of Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape">Unicode escape converter</ToolLink> to see the code
            point of every character in a suspicious name.
          </Item>
          <Item>
            <ToolLink id="ens-resolver">ENS resolver</ToolLink> for Ethereum Name Service names,
            which follow their own normalization rules rather than IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator">Slug generator</ToolLink> for ASCII-only URL paths.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is Punycode?",
      answer:
        "Punycode, defined in RFC 3492, is a way to write Unicode text with only the ASCII letters, digits and hyphens that DNS allows. Internationalized domain names store each non-ASCII label in this form with an xn-- prefix.",
    },
    {
      question: "What does xn-- mean in a domain name?",
      answer:
        "It marks a label that was encoded with Punycode. Decode it to see the original Unicode name, for example xn--mnchen-3ya.de is münchen.de.",
    },
    {
      question: "How do I convert an IDN to Punycode?",
      answer:
        "Choose Encode (Unicode to Punycode), enter the domain or a full URL, and press Encode to Punycode. Each non-ASCII label of the hostname becomes an xn-- label, while ASCII labels and the rest of a URL stay the same.",
    },
    {
      question: "Can Punycode reveal phishing domains?",
      answer:
        "Yes. Look-alike domains often use letters from other scripts that resemble Latin ones. Decoding the xn-- form shows the real characters, for example xn--80ak6aa92e.com decodes to a name written in Cyrillic letters that looks like apple.com.",
    },
  ],
};
