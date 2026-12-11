import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 on Windows", "Chrome 120.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Edge 120 on Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Opera 106 on Windows", "Opera 106.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Safari 17 on a Mac", "Safari 17.2", "macOS 10.15.7", "Desktop", "WebKit 605.1"],
  ["Firefox 121 on Ubuntu", "Firefox 121.0", "Ubuntu", "Desktop", "Gecko 121.0"],
  ["Safari on an iPhone", "Safari 17.0", "iOS 17.0", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Safari on an iPad", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["Chrome on an iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Chrome on a Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Mobile, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome on an Android tablet", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Desktop", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Unknown", "Unknown", "Desktop", "Unknown"],
];

export const guide: ToolGuide = {
  heading: "User-Agent string parser",
  features: [
    "Browser name and version: Chrome, Edge, Firefox, Safari, Opera and Internet Explorer",
    "Operating system and version: Windows, macOS, Android, iOS, Linux distributions and Chrome OS",
    "Device type (desktop, mobile, tablet, smart TV), with vendor and model where the string has them",
    "Rendering engine and version: Blink, WebKit, Gecko, Trident and Presto",
    "One-click parse of your own browser's User-Agent",
    "Example strings to try",
  ],
  body: (
    <>
      <Section title="Parse a User-Agent string">
        <P>
          Paste a string into <strong>User-Agent String</strong> and press{" "}
          <strong>Parse User-Agent</strong>, or press <strong>Parse My User-Agent</strong> to fill
          in and parse the string your own browser reports, which is shown at the top of the tool.
          The three buttons under <strong>Example User-Agents</strong> (Chrome on Windows, Safari
          on iPhone, Chrome on macOS) load and parse a sample string. The result has four boxes:
        </P>
        <List>
          <Item>
            <strong>Browser</strong>: name and version.
          </Item>
          <Item>
            <strong>Operating System</strong>: name and version.
          </Item>
          <Item>
            <strong>Device</strong>: type, vendor and model.
          </Item>
          <Item>
            <strong>Rendering Engine</strong>: name and version.
          </Item>
        </List>
        <P>
          Fields the parser cannot find show <strong>Unknown</strong> for names and{" "}
          <strong>N/A</strong> for versions, vendors and models. Parsing happens in your browser
          with a set of string checks; the text you paste is not sent anywhere.
        </P>
      </Section>

      <Section title="What a User-Agent string contains">
        <P>
          Browsers send the string in the <C>User-Agent</C> request header, defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext> as a
          list of product tokens with optional comments in parentheses. In practice almost every
          browser starts with <C>Mozilla/5.0</C> for historical compatibility and then lists the
          platform and the engines it wants to be treated like:
        </P>
        <Pre label="Chrome 120 on Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome mentions WebKit, KHTML, Gecko and Safari here, but only <C>Chrome/120.0.0.0</C>{" "}
          names the actual browser. That is why parsers check tokens in a fixed order: Edge and
          Opera strings also contain a Chrome token and Chrome strings a Safari token, so Edge and
          Opera are checked before Chrome and Chrome before Safari.
        </P>
        <Table
          caption="Parse results for common User-Agent strings"
          head={["String", "Browser", "OS", "Device", "Engine"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="How the parser decides">
        <List>
          <Item>
            <strong>Browser</strong>: checked in the order <C>Firefox/</C> or <C>FxiOS/</C>,{" "}
            <C>Edg/</C> (also <C>EdgA/</C> and <C>EdgiOS/</C>), <C>OPR/</C> or <C>Opera/</C>,{" "}
            <C>CriOS/</C> or <C>Chrome/</C>, <C>Safari/</C> (where the version comes from{" "}
            <C>Version/</C>), then <C>MSIE</C> or <C>Trident/</C>. The first match wins, so Opera
            is reported as Opera with its <C>OPR/</C> version, not as Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: the NT version maps to a release. <C>Windows NT 10.0</C> is
            shown as <C>10/11</C> because Windows 11 still sends 10.0; 6.3 is 8.1, 6.2 is 8 and 6.1
            is 7.
          </Item>
          <Item>
            <strong>Apple mobile devices</strong>: a string with <C>iPhone</C>, <C>iPad</C> or{" "}
            <C>iPod</C> is iOS, with the version taken from <C>OS 17_2</C> as 17.2. These strings
            also contain <C>like Mac OS X</C>, so they are checked before macOS.
          </Item>
          <Item>
            <strong>Other systems</strong>: <C>Mac OS X 10_15_7</C> becomes macOS 10.15.7, the
            Android version is read after <C>Android</C>, and Linux strings that mention Ubuntu,
            Fedora or Debian show that distribution. <C>CrOS</C> is Chrome OS.
          </Item>
          <Item>
            <strong>Device</strong>: <C>iPad</C> is Tablet, <C>iPhone</C> and <C>iPod</C> are
            Mobile, all with Apple as the vendor. <C>TV</C> is Smart TV. An <C>Android</C> string
            is Mobile when it contains <C>Mobile</C> and Tablet when it does not, which is how
            Android browsers tell the two apart. Other strings with <C>Mobile</C> are Mobile, with{" "}
            <C>Tablet</C> Tablet, and everything else is Desktop. For Android the model is the
            text before <C>Build/</C>, and models starting with <C>SM-</C> or containing Pixel,
            Xiaomi or Redmi get Samsung, Google or Xiaomi as the vendor.
          </Item>
          <Item>
            <strong>Engine</strong>: every browser on iPhone, iPad and iPod is WebKit, because
            Apple requires it. Elsewhere <C>Gecko/</C> is Gecko with the <C>rv:</C> version, a{" "}
            <C>Chrome/</C> token means Blink (Chrome, Edge, Opera and other Chromium browsers) with
            the Chromium version, and any other <C>AppleWebKit/</C> string, such as Safari on a
            Mac, is WebKit. Trident and Presto cover old Internet Explorer and Opera.
          </Item>
        </List>
      </Section>

      <Section title="Limits of User-Agent parsing">
        <P>
          A User-Agent string is self-reported, easy to change and full of compatibility tokens,
          so any parser that works from the string alone gets some cases wrong. Knowing these
          helps you read the results of this one:
        </P>
        <List>
          <Item>
            Safari on iPadOS sends a desktop Mac string by default, which no parser can tell apart
            from a Mac, so it shows as macOS and Desktop. Only strings that say <C>iPad</C> are
            reported as an iPad.
          </Item>
          <Item>
            Android tablets are recognized by the missing <C>Mobile</C> token, so an Android app
            or browser that leaves the token out on a phone is reported as Tablet.
          </Item>
          <Item>
            Chromium browsers other than Edge and Opera are reported as Chrome: Samsung Internet
            shows as Chrome with the Chromium version, and Brave and Vivaldi send a plain Chrome
            string on purpose.
          </Item>
          <Item>
            Bots and command-line clients such as <C>curl/8.4.0</C> or Googlebot are not
            recognized: every field is Unknown and the device type falls back to Desktop.
          </Item>
        </List>
        <P>
          Chromium browsers also{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">reduce the string</Ext>: the
          minor version is always <C>0.0.0</C>, macOS is frozen at <C>10_15_7</C>, Windows at{" "}
          <C>NT 10.0</C> and Android at version 10 with the model <C>K</C>. A reduced Android
          string such as <C>Linux; Android 10; K</C> therefore parses as Android 10 with no vendor
          or model, whatever the phone is. For accurate platform and model data, Chromium offers{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (<C>Sec-CH-UA-*</C> headers and <C>navigator.userAgentData</C>); Firefox and Safari do
          not support them.
        </P>
        <P>
          For feature support, test the feature itself instead of the browser name, as{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN recommends
          </Ext>
          . Keep User-Agent parsing for analytics, logs and debugging.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          To look up the status code a server sent back with a response, use the{" "}
          <ToolLink id="http-status">HTTP status code reference</ToolLink>. To decode
          percent-encoded strings from access logs, use the{" "}
          <ToolLink id="url-encoder">URL encoder and decoder</ToolLink>, and to try a regular
          expression against a list of User-Agent strings, use the{" "}
          <ToolLink id="regex-tester">regex tester</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is a User-Agent string?",
      answer:
        "It is the value of the User-Agent HTTP header, which browsers and other clients send with every request to identify the software, its version and the platform it runs on. Servers use it for analytics, logging and sometimes for serving different content.",
    },
    {
      question: "How do I find my browser's User-Agent?",
      answer:
        "Open the parser: your browser's string is shown at the top of the tool, and Parse My User-Agent breaks it into browser, operating system, device and engine. In code, navigator.userAgent returns the same string.",
    },
    {
      question: "Why does my Windows 11 PC show Windows 10/11?",
      answer:
        "Windows 11 browsers still send Windows NT 10.0 in the User-Agent string, the same as Windows 10, so the string cannot tell them apart. Chromium browsers expose the real version through the Sec-CH-UA-Platform-Version client hint.",
    },
    {
      question: "Why does Chrome show Blink when its string says AppleWebKit?",
      answer:
        "Chrome's engine is Blink, a fork of WebKit, but its User-Agent string still contains AppleWebKit/537.36 for compatibility. The parser treats a Chrome/ token as Blink, so Chrome, Edge and Opera show Blink with the Chromium version. On an iPhone or iPad every browser, Chrome included, must use WebKit, so those show WebKit.",
    },
    {
      question: "Is the User-Agent I paste sent to a server?",
      answer:
        "No. The string is parsed in your browser and never leaves the page.",
    },
  ],
};
