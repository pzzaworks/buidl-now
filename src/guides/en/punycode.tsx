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

      <Section title="What the converter does not do">
        <P>
          The tool applies the Punycode algorithm, not the full IDNA processing a browser or
          registrar performs. Keep these differences in mind:
        </P>
        <List>
          <Item>
            <strong>Enter a hostname, not a URL.</strong> The input is split at every dot, so{" "}
            <C>https://münchen.de/path</C> becomes <C>xn--https://mnchen-osb.de/path</C>. Remove
            the scheme and the path first.
          </Item>
          <Item>
            <strong>Case is only folded in encoded labels.</strong> A label with non-ASCII
            characters is lowercased before encoding, but ASCII labels keep their case:{" "}
            <C>MÜNCHEN.DE</C> gives <C>xn--mnchen-3ya.DE</C>. DNS ignores case, so it still works,
            but lowercase is the usual form.
          </Item>
          <Item>
            <strong>No normalization or validation.</strong> The input is not normalized to NFC,
            not mapped as{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> requires, and not
            checked for disallowed characters, mixed scripts or the 63-character label limit. A
            result from this tool can therefore be a name that no registry would issue.
          </Item>
          <Item>
            <strong>Invalid xn-- labels are returned unchanged.</strong> When a label cannot be
            decoded, as in <C>xn--zz!.com</C>, the output repeats it without an error message.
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
        "Choose Encode (Unicode to Punycode), enter the domain without https:// or a path, and press Encode to Punycode. Each non-ASCII label becomes an xn-- label and ASCII labels stay the same.",
    },
    {
      question: "Can Punycode reveal phishing domains?",
      answer:
        "Yes. Look-alike domains often use letters from other scripts that resemble Latin ones. Decoding the xn-- form shows the real characters, for example xn--80ak6aa92e.com decodes to a name written in Cyrillic letters that looks like apple.com.",
    },
  ],
};
