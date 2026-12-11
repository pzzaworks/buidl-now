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
    "Extract the 5 most frequent colors of an image",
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
          Press <strong>Extract Dominant Colors</strong> to list the five most frequent colors in
          the whole image under <strong>Dominant Colors</strong>, most frequent first. Each entry
          shows a swatch, its HEX and RGB values and a copy button that copies the HEX code.
        </P>
        <P>Knowing how the list is built helps you read it:</P>
        <Table
          caption="How dominant colors are calculated"
          head={["Step", "What it means for the result"]}
          rows={[
            [
              "Every 10th pixel is sampled",
              "Fast on large images, but thin details such as one-pixel lines can be missed",
            ],
            [
              "Colors are counted by exact RGB value",
              <span key="e">
                No grouping of similar shades, so <C>#627EEA</C> and <C>#637EEA</C> count as two
                colors. Flat graphics give clean results; photos and gradients give near-duplicates
              </span>,
            ],
            [
              "Transparency is ignored",
              <span key="t">
                A transparent pixel counts as whatever RGB value it stores, which for fully
                transparent areas is typically black, so a logo on a transparent background can
                list <C>#000000</C> first
              </span>,
            ],
          ]}
        />
        <P>
          For brand colors, use the dominant list to find the main candidates, then click the
          exact area to confirm each one.
        </P>
      </Section>

      <Section title="HEX, RGB and HSL">
        <P>
          The three outputs describe the same sRGB color. HEX writes red, green and blue as two
          hexadecimal digits each, RGB writes them from 0 to 255, and HSL gives the hue angle,
          saturation and lightness, rounded to whole numbers. All three can go straight into CSS;
          they are defined in{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. Alpha
          is not reported.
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
      question: "Why is black listed as a dominant color in my transparent PNG?",
      answer:
        "Dominant colors ignore the alpha channel, and fully transparent pixels typically read back as black. A large transparent area is therefore counted as many black pixels.",
    },
  ],
};
