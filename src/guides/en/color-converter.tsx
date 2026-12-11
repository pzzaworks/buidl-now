import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Color converter: HEX, RGB, HSL and HSV",
  features: [
    "Convert HEX, RGB, HSL or a CSS color name to all four formats",
    "3, 4, 6 and 8-digit HEX, rgba() and hsla() with transparency",
    "Comma and space-separated CSS syntax, decimal values",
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
        <P>The input can be any of these CSS color forms:</P>
        <List>
          <Item>
            <strong>HEX</strong> with 3, 4, 6 or 8 digits, with or without the <C>#</C>, in upper
            or lower case. The short forms repeat each digit, so <C>#F53</C> is{" "}
            <C>#FF5533</C>, and the fourth or last two digits are the alpha channel.
          </Item>
          <Item>
            <strong>RGB</strong> as <C>rgb()</C> or <C>rgba()</C>, with channels from 0 to 255
            or as percentages. Both the comma syntax <C>rgb(255, 87, 51)</C> and the modern space
            syntax <C>rgb(255 87 51 / 50%)</C> work, case is ignored and decimals such as{" "}
            <C>rgb(127.5, 0, 0)</C> are allowed.
          </Item>
          <Item>
            <strong>HSL</strong> as <C>hsl()</C> or <C>hsla()</C>, with a hue in degrees (or with
            a <C>deg</C>, <C>rad</C>, <C>grad</C> or <C>turn</C> unit) and saturation and
            lightness from 0 to 100. The percent signs are optional and decimals are allowed.
          </Item>
          <Item>
            <strong>Color names</strong>: the 148 named colors of CSS, such as <C>red</C>,{" "}
            <C>tomato</C> or <C>RebeccaPurple</C>, plus <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Input #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          The <C>rgb()</C> and <C>hsl()</C> functions are found anywhere in the text, so you can
          paste a whole CSS declaration: <C>color: rgb(1, 2, 3);</C> converts to{" "}
          <C>#010203</C>. HEX output is always uppercase with a leading <C>#</C>, and{" "}
          <C>red</C> gives <C>#FF0000</C>.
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
          RGB, HSL and HSV are shown as whole numbers, which is how they are usually written in
          CSS, so <C>rgb(127.5, 0, 0)</C> gives <C>rgb(128, 0, 0)</C> and <C>#800000</C>.
          The rounding is small but not lossless. <C>#FF5733</C> becomes{" "}
          <C>hsl(11, 100%, 60%)</C>, and converting <C>hsl(11, 100%, 60%)</C> back gives{" "}
          <C>#FF5833</C>, one step off in the green channel. When you need an exact brand color,
          keep the HEX or RGB value as the source of truth and treat HSL as a derived value.
        </P>
        <P>
          When you enter HSL, the HSL field keeps your numbers, decimals included, and HEX, RGB
          and HSV are calculated from them: <C>hsl(9.5, 100%, 60%)</C> gives <C>#FF5333</C>. The
          hue is an angle, so it wraps around the color wheel: <C>hsl(360, 100%, 50%)</C> is
          shown as <C>hsl(0, 100%, 50%)</C> and gives <C>#FF0000</C>, and{" "}
          <C>hsl(0.5turn 100% 50%)</C> is <C>hsl(180, 100%, 50%)</C>. Grays have no hue, so{" "}
          <C>#808080</C> reports hue 0 and saturation 0%.
        </P>
      </Section>

      <Section title="Transparency">
        <P>
          When a color has an alpha channel below 1, every CSS output keeps it: HEX gets two
          extra digits, RGB becomes <C>rgba()</C> and HSL becomes <C>hsla()</C>. HSV has no
          alpha, so it shows the opaque color. The preview is drawn with the transparency.
        </P>
        <Pre label="Input rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> and <C>rgba(255, 87, 51, 0.5)</C> give the same result. Alpha is
          written as a number from 0 to 1 or a percentage, and <C>transparent</C> becomes{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Inputs the converter rejects">
        <P>
          Input it cannot read shows{" "}
          <strong>
            Invalid color. Use HEX (#RGB, #RRGGBB, optionally with alpha), rgb(), rgba(), hsl(),
            hsla() or a CSS color name.
          </strong>{" "}
          An empty field shows <strong>Please enter a color value</strong>. Values outside their
          range are reported rather than clamped, so a typo does not quietly change the color:
        </P>
        <Table
          caption="Rejected color inputs"
          head={["Input", "Why it fails"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Channel above 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alpha above 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturation above 100%"],
            [<C key="i">#12345</C>, "Five hex digits"],
            [<C key="i">rgb(1, 2)</C>, "Missing channel"],
          ]}
        />
        <P>
          HSV can be read from the results but cannot be typed as input, because it is not a CSS
          color function.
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
        "Paste the HEX code, with or without the #, and press Convert. Each pair of hex digits is one channel from 0 to 255, so #FF5733 becomes rgb(255, 87, 51). The short form #F53 is read as #FF5533.",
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
      question: "Does the color converter support alpha, 3-digit HEX and color names?",
      answer:
        "Yes. It reads 3, 4, 6 and 8-digit HEX, rgb(), rgba(), hsl() and hsla() in comma or space syntax with decimals, and the 148 CSS color names. A color with alpha is shown as 8-digit HEX, rgba() and hsla(), so #FF573380 becomes rgba(255, 87, 51, 0.5).",
    },
  ],
};
