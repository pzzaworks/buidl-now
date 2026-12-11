import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Image to Base64: convert an image to a data URL",
  features: [
    "Convert PNG, JPG, GIF, SVG, WebP and other image files to a Base64 data URL",
    "Image preview",
    "Original and encoded size side by side",
    "Copy the data URL with one click",
    "Files up to 5MB",
    "The file is read in your browser, never uploaded",
  ],
  body: (
    <>
      <Section title="Convert an image to Base64">
        <P>
          Under <strong>Select Image</strong>, choose a file from your device. The tool reads it
          straight away and shows an <strong>Image Preview</strong>, the{" "}
          <strong>Original Size</strong> of the file, the <strong>Encoded Size</strong> of the
          result and the full <strong>Base64 Data URL</strong> with a copy button.{" "}
          <strong>Reset</strong> clears everything so you can pick another file.
        </P>
        <P>
          The file picker accepts any image type your browser recognises, including PNG, JPEG,
          GIF, SVG and WebP, up to 5MB. A file that is not an image shows{" "}
          <strong>Please select a valid image file</strong>, and a larger one shows{" "}
          <strong>Image size must be less than 5MB</strong>.
        </P>
        <P>A 70-byte, 1×1 pixel PNG gives this data URL, 118 characters long:</P>
        <Pre label="Base64 Data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="What a data URL is">
        <P>
          A data URL carries a file inside the URL itself instead of pointing to it. The format
          is defined in <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Data URL structure">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          The media type comes from the file the browser read, such as <C>image/png</C>,{" "}
          <C>image/jpeg</C> or <C>image/svg+xml</C>. The data is the file&apos;s bytes in standard
          Base64 from <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>: every 3
          bytes become 4 characters from <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> and{" "}
          <C>/</C>, with <C>=</C> padding at the end. The output comes from the browser&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>
          , so the bytes are encoded exactly as they are; the image is not resized or
          recompressed.
        </P>
      </Section>

      <Section title="How much bigger the encoded image gets">
        <P>
          Base64 makes data about a third larger, because 3 bytes become 4 characters. The{" "}
          <strong>Encoded Size</strong> counts the characters of the whole data URL, including
          the <C>data:image/png;base64,</C> prefix. Sizes use 1024 bytes per KB.
        </P>
        <Table
          caption="Original and encoded sizes"
          head={["File", "Original Size", "Encoded Size", "Growth in the note"]}
          rows={[
            ["1×1 PNG", "70 bytes", "118 bytes", "69%"],
            ["Small SVG icon", "110 bytes", "174 bytes", "58%"],
            ["30,000-byte PNG", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          Below the data URL, a note gives the growth for your file, for example{" "}
          <strong>
            Note: the data URL is 33% larger than the original file. Base64 adds about 33% to any
            file, so consider direct file references for large images.
          </strong>{" "}
          For very small files the figure is higher, because the <C>data:image/png;base64,</C>{" "}
          prefix and the padding are a large share of the result.
        </P>
      </Section>

      <Section title="When to inline an image">
        <P>Inlining saves an HTTP request and keeps a file self-contained. Paste the URL wherever a URL is expected:</P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Good fits:</strong> small icons and placeholders, images in HTML emails or
            single-file reports, test fixtures and on-chain NFT metadata, where the{" "}
            <C>image</C> field often holds a <C>data:image/svg+xml;base64,</C> URL.
          </Item>
          <Item>
            <strong>Poor fits:</strong> large photos and images used on many pages. An inlined
            image cannot be cached on its own, is downloaded again with every page or stylesheet
            that contains it, and makes the HTML or CSS larger to parse.
          </Item>
          <Item>
            <strong>SVG:</strong> the tool Base64-encodes SVG like any other file. SVG is text, so
            for CSS you can also URL-encode it instead, which is often smaller.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          The file is read with the browser&apos;s FileReader API and never leaves your device:
          the tool makes no upload or network request and stores nothing. That makes it fine for
          screenshots and unreleased designs, as long as you trust the device you are on.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Encode or decode Base64 text with <ToolLink id="base64-text">Base64 to text</ToolLink>.
          </Item>
          <Item>
            Preview and inspect SVG markup with the <ToolLink id="svg-viewer">SVG viewer</ToolLink>,
            or make icon sizes with the <ToolLink id="favicon-generator">favicon generator</ToolLink>.
          </Item>
          <Item>
            Put the data URL in the <C>image</C> field of your NFT metadata, turn the metadata
            into a token URI with the{" "}
            <ToolLink id="token-uri-generator">token URI generator</ToolLink>, and check it with
            the <ToolLink id="nft-metadata-validator">NFT metadata validator</ToolLink>, which
            accepts <C>data:</C> image URLs.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert an image to Base64?",
      answer:
        "Choose the file under Select Image. The tool reads it in your browser and shows the Base64 Data URL, ready to copy, along with a preview and the original and encoded sizes.",
    },
    {
      question: "Is my image uploaded to a server?",
      answer:
        "No. The image is read with the browser's FileReader API and encoded on your device. The tool makes no network request and does not store the file.",
    },
    {
      question: "Why is the Base64 version larger than the image?",
      answer:
        "Base64 turns every 3 bytes into 4 text characters, so the data grows by about a third, plus the data:image/...;base64, prefix. A 30,000-byte file becomes a 40,022-character data URL.",
    },
    {
      question: "How do I use a Base64 image in HTML or CSS?",
      answer:
        "Use the whole data URL wherever a URL goes: as the src of an img tag, or inside url(\"...\") in a CSS background-image. Keep it to small images, because inlined images cannot be cached separately.",
    },
  ],
};
