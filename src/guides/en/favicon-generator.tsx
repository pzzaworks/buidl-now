import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Favicon generator: text and emoji favicons as PNG",
  features: [
    "Favicons from one or two letters or an emoji",
    "Letter, emoji and color presets",
    "Custom background and text colors, font family, font size and corner radius",
    "Preview at 64, 32 and 16 pixels and in a browser tab",
    "PNG downloads at 16, 32, 48, 64, 128, 180, 192 and 512 pixels",
    "Base64 data URL of the 128px icon and a ready-to-paste link tag",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Make a favicon from text or an emoji">
        <P>
          Type one or two characters into <strong>Text or Emoji</strong>, or pick one of the{" "}
          <strong>Letter Presets</strong> (B, A, X, N, S, D) or <strong>Emoji Presets</strong>.
          A swatch under <strong>Color Presets</strong> sets the background and text colors
          together; <strong>Background Color</strong> and <strong>Text Color</strong> set them
          one at a time with a picker or a HEX code. Then choose a <strong>Font Family</strong>,
          a <strong>Font Size</strong> and a <strong>Border Radius</strong> for the corners.
        </P>
        <P>
          The <strong>Preview</strong> shows the icon at 64, 32 and 16 pixels next to a mock
          browser tab, which is where you find out whether two letters are still readable at
          16px. Under <strong>Download</strong>, each size button saves a PNG named after its
          size, such as <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="How the icon is drawn">
        <P>
          The tool draws the icon with the browser&apos;s{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> API: a
          rounded square in the background color, then the text centered on top. The preview and
          the <strong>Base64 Data URL</strong> come from a 128 x 128 pixel canvas. Each download
          button draws the icon again at its own size instead of resizing the preview, so a
          512px icon stays sharp.
        </P>
        <Table
          caption="Favicon settings and how they scale"
          head={["Setting", "Range", "Effect"]}
          rows={[
            [
              "Font Size",
              "24 to 96px",
              "Measured on the 128px canvas and scaled with the icon: 64px becomes 16px in the 32x32 download",
            ],
            [
              "Border Radius",
              "0 to 100%",
              "A share of half the icon width: 20% gives 12.8px corners at 128px and 3.2px at 32px",
            ],
          ]}
        />
        <P>
          At 100% the corners meet in the middle of each side and the icon is close to, but not
          exactly, a circle, because the corners are drawn as curves rather than circular arcs.
          The rounded-off corners are transparent in the PNG.
        </P>
      </Section>

      <Section title="Which sizes to download">
        <Table
          caption="Common favicon sizes and their use"
          head={["Size", "Typical use"]}
          rows={[
            ["16x16, 32x32, 48x48", "Browser tabs, bookmarks and the address bar, at normal and high pixel density"],
            ["180x180", "Apple touch icon for iOS home screens"],
            ["192x192, 512x512", "Icons listed in a web app manifest, for Android and installed web apps"],
            ["64x64, 128x128", "Larger in-page use, or as a source for other tools"],
          ]}
        />
        <P>
          Browsers pick an icon from the <C>link</C> elements in your page&apos;s head. The{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            HTML standard&apos;s rel=&quot;icon&quot;
          </Ext>{" "}
          lets you list several sizes, and the{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web app manifest</Ext>{" "}
          has its own icon list. With the downloaded files in your site&apos;s root, a typical
          head looks like this:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS rounds home screen icons on its own, so set Border Radius to 0 before downloading
          the 180x180 file. The tool produces PNG only; it does not make an <C>.ico</C> file, an
          SVG icon or a manifest file.
        </P>
      </Section>

      <Section title="The link tag and data URL fields">
        <P>
          The <strong>HTML Link Tag</strong> field holds a complete tag with the whole data URL,
          in the form{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Copy it
          into your page&apos;s head and the icon works without any file. The{" "}
          <strong>Base64 Data URL</strong> field holds the same data URL on its own.
        </P>
        <P>
          A data URL embeds the 128px PNG in your HTML, so the icon needs no extra request. The
          trade-off is a longer HTML file that browsers cannot cache separately, which is fine for
          prototypes and internal tools but usually worse than a file for a public site. To turn
          an existing image into a data URL, use the{" "}
          <ToolLink id="image-base64">image to Base64 converter</ToolLink>.
        </P>
      </Section>

      <Section title="Common pitfalls">
        <List>
          <Item>
            <strong>Emoji look different on other systems.</strong> The emoji is drawn with your
            operating system&apos;s emoji font, so the downloaded PNG shows the Apple, Windows or
            Google design of the emoji you see. Everyone who visits your site then sees that same
            image.
          </Item>
          <Item>
            <strong>Fonts must be installed.</strong> The canvas can only use fonts on your
            device. If one of the listed fonts is missing, the browser falls back to another font
            without warning, so check the preview before downloading.
          </Item>
          <Item>
            <strong>Two characters at most.</strong> The field keeps two characters as you see
            them. An emoji built from several code points, such as a flag, a skin tone variant
            or a family emoji, counts as one, so you can combine two of them or a letter and an
            emoji. Typing or pasting more keeps only the first two.
          </Item>
          <Item>
            <strong>Low contrast at 16px.</strong> Thin fonts and similar colors blur together in
            a tab. Bold letters and strongly contrasting colors hold up best at small sizes.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          Pick brand colors with the{" "}
          <ToolLink id="color-palette-generator">color palette generator</ToolLink> or convert a
          color code with the <ToolLink id="color-converter">color converter</ToolLink>. If your
          logo is an SVG, inspect it first with the{" "}
          <ToolLink id="svg-viewer">SVG viewer</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The icon is drawn on a canvas in your browser and the downloads are created locally from
          that canvas. The tool makes no network request and uploads nothing.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I make a favicon from a letter or an emoji?",
      answer:
        "Type up to two characters into Text or Emoji, or pick a letter or emoji preset, then choose colors, font, font size and border radius. Flags, skin tone variants and other multi-part emoji count as one character. Download the sizes you need as PNG files.",
    },
    {
      question: "What favicon sizes do I need?",
      answer:
        "Usually 16x16 and 32x32 for browser tabs, 180x180 for the Apple touch icon, and 192x192 and 512x512 for a web app manifest. The tool downloads all of these as PNG files.",
    },
    {
      question: "Can I copy the HTML link tag directly?",
      answer:
        "Yes. The HTML Link Tag field contains the complete data URL of the 128px icon, so you can paste the tag into your page's head as is. For a public site, linking downloaded PNG files is usually better because browsers can cache them.",
    },
    {
      question: "Does the favicon generator create an .ico file?",
      answer:
        "No. It creates PNG files only. All current browsers accept PNG favicons through a link rel=\"icon\" tag.",
    },
    {
      question: "Is my favicon uploaded anywhere?",
      answer:
        "No. The icon is drawn on a canvas in your browser and the PNG files are created on your device.",
    },
  ],
};
