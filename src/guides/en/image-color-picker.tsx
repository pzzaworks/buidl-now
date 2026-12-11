import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Image color picker: get HEX and RGB from an image",
  features: [
    "Click any point of an image to read its color",
    "Picked color as HEX, RGB and HSL",
    "Extract up to 5 dominant colors, with similar shades grouped and transparency skipped",
    "Copy each value with one click",
    "Images up to 5MB, read in your browser and never uploaded",
  ],
  body: (
    <>
      <Section title="Pick a color from an image">
        <List ordered>
          <Item>
            Under <strong>Select Image</strong>, choose a screenshot, logo, photo or mockup from
            your device. Any image type your browser can display works, up to 5MB.
          </Item>
          <Item>
            The image appears under <strong>Click on the image to pick a color</strong>, with a
            crosshair cursor. Click the spot you want.
          </Item>
          <Item>
            <strong>Picked Color</strong> shows a swatch and the color as <strong>HEX</strong>,{" "}
            <strong>RGB</strong> and <strong>HSL</strong>, each with a copy button. Click again
            anywhere to replace it.
          </Item>
        </List>
        <P>
          A pixel with red 98, green 126 and blue 234 reads as:
        </P>
        <Pre label="Picked Color">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          A file that is not an image shows <strong>Please select a valid image file</strong>, and
          one over the limit shows <strong>Image size must be less than 5MB</strong>.{" "}
          <strong>Reset</strong> removes the image and all results.
        </P>
      </Section>

      <Section title="How the picker reads a pixel">
        <P>
          The image is drawn at full resolution onto a hidden canvas, and the tool reads one
          pixel with the canvas{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API. Your click position is scaled from the displayed size to the image&apos;s real
          size, so a large image shown smaller on screen still gives the pixel under your cursor.
        </P>
        <P>
          It reads exactly one pixel, with no averaging. That is precise for flat colors in logos,
          UI screenshots and icons, but in photos and JPEG files neighbouring pixels often differ
          by a few steps because of noise and compression. Click a few points in the area and
          compare, or use the dominant colors below for a broader view.
        </P>
      </Section>

      <Section title="Extract dominant colors">
        <P>
          Press <strong>Extract Dominant Colors</strong> to list up to five of the most frequent colors in
          the whole image under <strong>Dominant Colors</strong>, most frequent first. Each entry
          shows a swatch, its HEX and RGB values and a copy button that copies the HEX code.
        </P>
        <P>Knowing how the list is built helps you read it:</P>
        <Table
          caption="How dominant colors are calculated"
          head={["Step", "What it means for the result"]}
          rows={[
            [
              "Every pixel is read in images up to 250,000 pixels",
              "Larger images are read on an even grid, for example every 2nd pixel in both directions at 1000×1000, so the result stays fast",
            ],
            [
              "Mostly transparent pixels are skipped",
              <span key="t">
                Pixels with an alpha below 128 (of 255) are not counted, so the transparent
                background of a logo does not show up as black. An image with no visible pixels
                shows{" "}
                <strong>
                  The image has no visible pixels: it is fully or almost fully transparent.
                </strong>
              </span>,
            ],
            [
              "Similar shades are grouped",
              <span key="e">
                Colors within a distance of 24 in RGB are counted as one color, shown as their
                average. Noise, anti-aliasing and JPEG artifacts therefore do not split one color
                into near-duplicates
              </span>,
            ],
          ]}
        />
        <P>
          For example, a 10×10 logo with 50 transparent pixels, 30 of <C>#627EEA</C>, 10 of the
          anti-aliasing shade <C>#637EEA</C>, 6 of <C>#FF5733</C> and 4 white ones lists{" "}
          <C>#627EEA</C>, <C>#FF5733</C> and <C>#FFFFFF</C>, in that order. The two blues merge
          into one entry, and the transparent area is left out.
        </P>
        <P>
          Because grouped colors are averages, an entry can differ by a step or two from any
          single pixel. For exact brand colors, use the dominant list to find the main
          candidates, then click the area to read the exact value. If the browser cannot read the
          image pixels, the tool shows{" "}
          <strong>
            Your browser could not read the image pixels. Try again, or use another browser.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB and HSL">
        <P>
          The three outputs describe the same sRGB color. HEX writes red, green and blue as two
          hexadecimal digits each, RGB writes them from 0 to 255, and HSL gives the hue angle,
          saturation and lightness, rounded to whole numbers. All three can go straight into CSS;
          they are defined in{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. The alpha
          of a picked pixel is not reported.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The image is loaded with the browser&apos;s FileReader and analysed on a canvas in the
          page. Nothing is uploaded and nothing is stored, so unreleased designs and screenshots
          with private data stay on your device.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Turn the picked HEX into HSV, or check another format, with the{" "}
            <ToolLink id="color-converter">color converter</ToolLink>.
          </Item>
          <Item>
            Build a full palette from a picked base color with the{" "}
            <ToolLink id="color-palette-generator">color palette generator</ToolLink>, or a CSS
            background with the <ToolLink id="gradient-generator">gradient generator</ToolLink>.
          </Item>
          <Item>
            Embed the image itself in HTML or CSS with{" "}
            <ToolLink id="image-base64">image to Base64</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I get the HEX code of a color in an image?",
      answer:
        "Choose the image under Select Image and click the spot you want. The Picked Color panel shows its HEX, RGB and HSL values, each with a copy button.",
    },
    {
      question: "Is my image uploaded?",
      answer:
        "No. The image is read with the browser's FileReader and analysed on a canvas in the page. The tool makes no network request and stores nothing.",
    },
    {
      question: "Why do I get slightly different colors when I click nearby points?",
      answer:
        "The picker reads exactly one pixel with no averaging. Photos and JPEG files have noise and compression artifacts, so neighbouring pixels can differ by a few steps. Flat graphics such as logos and UI screenshots give consistent values.",
    },
    {
      question: "Does a transparent background count as a dominant color?",
      answer:
        "No. Pixels with an alpha below 128 of 255 are skipped, so the transparent area around a logo is not listed as black or white. Only the visible colors are counted.",
    },
  ],
};
