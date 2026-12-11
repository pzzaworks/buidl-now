import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Color converter: HEX, RGB, HSL and HSV",
  features: [
    "Convert HEX, RGB or HSL input to all four formats",
    "HSV output for design tools",
    "Live color preview swatch",
    "Copy each format with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert a color between formats">
        <P>
          Type or paste a color into <strong>Color Input</strong> and press{" "}
          <strong>Convert</strong>. The tool shows a <strong>Color Preview</strong> swatch and the
          same color as <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong> and{" "}
          <strong>HSV</strong>, each with its own copy button. <strong>Reset</strong> clears the
          field and the results.
        </P>
        <P>Three input formats are accepted:</P>
        <List>
          <Item>
            <strong>HEX</strong> with six digits, with or without the <C>#</C>, in upper or lower
            case: <C>#FF5733</C> or <C>ff5733</C>.
          </Item>
          <Item>
            <strong>RGB</strong> as <C>rgb(r, g, b)</C> with whole numbers from 0 to 255. Spaces
            and case are flexible, so <C>RGB(0,128,255)</C> works.
          </Item>
          <Item>
            <strong>HSL</strong> as <C>hsl(h, s%, l%)</C> with a whole-number hue from 0 to 360
            and saturation and lightness from 0 to 100. The percent signs are optional.
          </Item>
        </List>
        <Pre label="Input #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          The <C>rgb()</C> and <C>hsl()</C> patterns are found anywhere in the text, so you can
          paste a whole CSS declaration: <C>color: rgb(1, 2, 3);</C> converts to{" "}
          <C>#010203</C>. HEX output is always uppercase with a leading <C>#</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL and HSV explained">
        <P>
          All four formats describe the same sRGB colors, the color space the web uses by default.
          They differ in how they split a color into numbers:
        </P>
        <Table
          caption="Color formats and what their numbers mean"
          head={["Format", "Example", "Numbers", "Typical use"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Red, green, blue as two hex digits each (00 to FF)", "CSS, design handoff, brand guides"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Red, green, blue from 0 to 255", "CSS, canvas, image libraries"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Hue angle, saturation, lightness", "CSS themes, lighter or darker variants"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Hue angle, saturation, value (brightness)", "Color pickers in design and paint apps"],
          ]}
        />
        <P>
          HEX and RGB are the same numbers in different bases: <C>62</C> hex is 98, <C>7E</C> is
          126 and <C>EA</C> is 234. HSL and HSV share the hue, an angle on the color wheel where 0
          is red, 120 is green and 240 is blue, but measure the other two axes differently. In
          HSL, 50% lightness is the pure color and 100% is white. In HSV, 100% value is the
          brightest version of the hue, and white needs 0% saturation. That is why{" "}
          <C>#627EEA</C> has 76% saturation in HSL but 58% in HSV.
        </P>
        <P>
          CSS supports HEX, <C>rgb()</C> and <C>hsl()</C> directly; HSV is not a CSS function, so
          use it only in tools that ask for it. The formats are defined in{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Rounding and round trips">
        <P>
          HSL and HSV are shown as whole numbers, which is how they are usually written in CSS.
          The rounding is small but not lossless. <C>#FF5733</C> becomes{" "}
          <C>hsl(11, 100%, 60%)</C>, and converting <C>hsl(11, 100%, 60%)</C> back gives{" "}
          <C>#FF5833</C>, one step off in the green channel. When you need an exact brand color,
          keep the HEX or RGB value as the source of truth and treat HSL as a derived value.
        </P>
        <P>
          When you enter HSL, the HSL field echoes your numbers as typed, and HEX, RGB and HSV
          are calculated from them. A hue of 360 is accepted and is the same as 0:{" "}
          <C>hsl(360, 100%, 50%)</C> gives <C>#FF0000</C> and <C>hsv(0, 100%, 100%)</C>. Grays
          have no hue, so <C>#808080</C> reports hue 0 and saturation 0%.
        </P>
      </Section>

      <Section title="Inputs the converter rejects">
        <P>
          Anything outside the three formats shows{" "}
          <strong>Invalid color format. Please use HEX, RGB, or HSL format.</strong> An empty
          field shows <strong>Please enter a color value</strong>. These common CSS forms are not
          supported:
        </P>
        <Table
          caption="Rejected color inputs and what to enter instead"
          head={["Input", "Why it fails", "Enter instead"]}
          rows={[
            [<C key="i">#F53</C>, "Three-digit shorthand", <C key="f">#FF5533</C>],
            [<C key="i">#FF573380</C>, "Eight-digit HEX with alpha", "The first six digits"],
            [<C key="i">rgba(255, 0, 0, 0.5)</C>, "Alpha channel", <C key="f">rgb(255, 0, 0)</C>],
            [<C key="i">rgb(255 87 51)</C>, "Space-separated CSS syntax", <C key="f">rgb(255, 87, 51)</C>],
            [<C key="i">rgb(300, 0, 0)</C>, "Channel above 255", "Values from 0 to 255"],
            [<C key="i">hsl(9.5, 100%, 60%)</C>, "Decimal numbers", "Whole numbers"],
            [<C key="i">red</C>, "Named color", <C key="f">#FF0000</C>],
          ]}
        />
        <P>
          Transparency is not part of any output either, so the tool converts opaque colors only.
          HSV can be read from the results but cannot be typed as input.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The conversion is plain arithmetic in JavaScript in your browser. The tool makes no
          network request with your input and does not store it.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Pick a color straight from a screenshot or logo with the{" "}
            <ToolLink id="image-color-picker">image color picker</ToolLink>.
          </Item>
          <Item>
            Build a set of matching colors with the{" "}
            <ToolLink id="color-palette-generator">color palette generator</ToolLink>, or blend two
            of them in the <ToolLink id="gradient-generator">CSS gradient generator</ToolLink>.
          </Item>
          <Item>
            Convert a single channel such as <C>EA</C> between hex and decimal with the{" "}
            <ToolLink id="number-base">number base converter</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert HEX to RGB?",
      answer:
        "Paste the six-digit HEX code, with or without the #, and press Convert. Each pair of hex digits is one channel from 0 to 255, so #FF5733 becomes rgb(255, 87, 51).",
    },
    {
      question: "What is the difference between HSL and HSV?",
      answer:
        "Both use the same hue angle. HSL measures lightness, where 50% is the pure color and 100% is white. HSV measures value, where 100% is the brightest form of the hue. The same color therefore has different saturation numbers: #627EEA is hsl(228, 76%, 65%) and hsv(228, 58%, 92%).",
    },
    {
      question: "Why does converting HSL back to HEX give a slightly different color?",
      answer:
        "HSL is rounded to whole numbers, so a little precision is lost. #FF5733 converts to hsl(11, 100%, 60%), and that HSL value converts back to #FF5833. Keep HEX or RGB as the exact value.",
    },
    {
      question: "Does the color converter support alpha or 3-digit HEX?",
      answer:
        "No. It accepts six-digit HEX, rgb() and hsl() with whole numbers. Shorthand like #F53, eight-digit HEX, rgba(), hsla(), named colors and the space-separated CSS syntax are rejected as an invalid format.",
    },
  ],
};
