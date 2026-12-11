import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "QR code generator: text and URLs to PNG",
  features: [
    "QR codes from any text, URL or structured payload",
    "Image size from 128 to 1024 pixels, 256 by default",
    "Download as a PNG file of exactly the chosen size",
    "Standard 4-module quiet zone (ISO/IEC 18004)",
    "Smallest QR version chosen automatically, error correction level M",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Create a QR code">
        <P>
          Type or paste into <strong>Text or URL</strong>, set{" "}
          <strong>QR Code Size (128-1024)</strong> in pixels and press{" "}
          <strong>Generate QR Code</strong>. The code appears below as a black-on-white image, and{" "}
          <strong>Download QR Code</strong> saves it as <C>qrcode.png</C>.
        </P>
        <P>
          The size starts at 256 and takes whole numbers from 128 to 1024. Anything else,
          including 0 or an empty field, shows{" "}
          <strong>Size must be a whole number of pixels from 128 to 1024.</strong> under the
          field and generates nothing. An empty input, or one with only spaces, shows{" "}
          <strong>Please enter text or URL</strong>. Input that is too large for any QR code
          shows <strong>Failed to generate QR code</strong>. Apart from that check, the text is
          encoded exactly as typed, so a trailing space or line break becomes part of the data.
        </P>
      </Section>

      <Section title="What goes into the code">
        <P>
          The tool uses the{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext> library, which
          follows the QR Code standard, ISO/IEC 18004. It picks the smallest of the 40 QR versions
          that fits your data, from 21 × 21 modules (version 1) up to 177 × 177 (version 40), and
          splits the text into numeric, alphanumeric and byte segments to keep the code small.
          Error correction is fixed at level M, which can restore roughly 15% of damaged or
          covered modules.
        </P>
        <Table
          caption="Example inputs and the QR version they need"
          head={["Input", "Version", "Modules"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Fewer characters means fewer, larger modules that scan more easily from a distance or
          when printed small, so shorten long URLs where you can.
        </P>
      </Section>

      <Section title="How much fits in one QR code">
        <Table
          caption="Maximum data at error correction level M (version 40)"
          head={["Content", "Maximum"]}
          rows={[
            ["Digits only", "5,596 digits"],
            ["Uppercase A-Z, digits, space and $%*+-./:", "3,391 characters"],
            ["Any other text (UTF-8 bytes)", "2,331 bytes"],
          ]}
        />
        <P>
          Anything outside the alphanumeric set, including lowercase letters, uses byte mode, and
          non-ASCII characters take more than one byte each in UTF-8: <C>é</C> is 2 bytes, so
          only 1,165 of them fit. Codes close to these limits are dense and hard to scan with a
          phone; keep payloads to a few hundred characters for anything people will scan.
        </P>
      </Section>

      <Section title="Payload formats for Wi-Fi, contacts and more">
        <P>
          A QR code only stores text. Phones act on that text when it follows a known format, and
          the tool encodes whatever you type, so you write the format yourself. The{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          page documents the formats most scanner apps understand:
        </P>
        <Pre label="Common payloads">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          In <C>WIFI:</C> payloads, the characters <C>\</C>, <C>;</C>,{" "}
          <C>,</C>, <C>:</C> and <C>&quot;</C> inside a value must be escaped with a backslash,
          otherwise a network name or password containing them is cut short. Query parameters in
          a URL should be percent-encoded with the <ToolLink id="url-encoder">URL encoder</ToolLink>,
          and an internationalised domain can be written in its ASCII form with the{" "}
          <ToolLink id="punycode">Punycode converter</ToolLink>.
        </P>
      </Section>

      <Section title="Size, margins and printing">
        <List>
          <Item>
            <strong>Pixel size.</strong> The downloaded PNG is exactly the size you set. Every
            module gets the same whole number of pixels, so no module is blurred or wider than its
            neighbours, and the pixels left over widen the white border. For example,{" "}
            <C>https://example.com</C> at 256 pixels has 7-pixel modules with a 40-pixel border
            on the top and left and 41 pixels on the bottom and right. 5,596 digits at 1024 pixels
            get 5-pixel modules.
          </Item>
          <Item>
            <strong>Data too dense for the size.</strong> A code needs at least one pixel per
            module plus the border. If it does not fit, the tool shows a message such as{" "}
            <strong>
              This text needs a size of at least 185 pixels so that every module gets a full
              pixel. Increase the size or shorten the text.
            </strong>{" "}
            (5,596 digits at 128 pixels) instead of making a larger file.
          </Item>
          <Item>
            <strong>Quiet zone.</strong> The tool adds a white border of at least 4 modules on
            every side, as ISO/IEC 18004 requires. Keep that border white when you place the code
            on a dark or busy background.
          </Item>
          <Item>
            <strong>Contrast.</strong> Keep the code dark on light. Inverted or low-contrast
            colours fail on some scanners.
          </Item>
          <Item>
            <strong>Static content.</strong> The data is in the image itself. There is no
            redirect, scan counter or expiry, and you cannot change a printed code later, so
            test it with a phone before printing.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          The QR code is drawn in your browser and the PNG is created there as a data URL. Your
          text is not sent to a server or stored, so you can encode a Wi-Fi password without it
          passing through a third-party service. To embed the image in HTML or CSS, the{" "}
          <ToolLink id="image-base64">image to Base64 converter</ToolLink> turns the downloaded PNG
          into a data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I make a QR code for a URL?",
      answer:
        "Paste the full URL, including https://, into Text or URL, choose a size and press Generate QR Code. Then press Download QR Code to save it as a PNG.",
    },
    {
      question: "How do I create a QR code for Wi-Fi?",
      answer:
        "Enter a payload such as WIFI:T:WPA;S:YourNetwork;P:YourPassword;; and generate the code. Escape any backslash, semicolon, comma, colon or double quote in the name or password with a backslash.",
    },
    {
      question: "Do the QR codes expire?",
      answer:
        "No. The content is stored in the image itself, with no redirect or tracking service, so the code works as long as the content is valid. It also cannot be edited after you print it.",
    },
    {
      question: "How much text can a QR code hold?",
      answer:
        "With the error correction level this tool uses (M), up to 5,596 digits, 3,391 uppercase alphanumeric characters or 2,331 bytes of other text. Longer input shows Failed to generate QR code.",
    },
    {
      question: "Is my data sent anywhere?",
      answer:
        "No. The QR code is generated in your browser and the text is not uploaded or stored.",
    },
  ],
};
