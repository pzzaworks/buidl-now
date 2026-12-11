import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Color palette generator: random, complementary, analogous and monochromatic",
  features: [
    "Random palettes of 2 to 10 colors",
    "Complementary, analogous and monochromatic palettes from a random base color",
    "Each color shown as HEX, RGB and HSL",
    "Copy one HEX code or all of them, one per line",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Generate a color palette">
        <P>
          Pick a <strong>Palette Type</strong>, then press <strong>Generate Palette</strong>. Each
          color appears as a swatch with its HEX code (uppercase), an <C>rgb()</C> value and an{" "}
          <C>hsl()</C> value. The round button next to a HEX code copies that one color, and{" "}
          <strong>Copy All Hex Codes</strong> copies every HEX code in the palette, one per line,
          ready for a design token file or a CSS custom property list. Both confirm the copy: the
          round button shows a check mark and Copy All Hex Codes reads <strong>Copied!</strong>{" "}
          for two seconds.
        </P>
        <P>
          Every press starts from a new random color, so you cannot lock a color you like and
          reroll the rest. Copy the codes you want to keep before generating again.
        </P>
        <Table
          caption="Palette types and how many colors each produces"
          head={["Palette Type", "Colors", "How they are built"]}
          rows={[
            ["Random", "2 to 10", "Each color is an independent random RGB value"],
            ["Complementary", "2", "A random base color and the hue opposite it (180 degrees away)"],
            ["Analogous", "3", "A random base color and the hues 30 degrees on either side"],
            ["Monochromatic", "5", "The base color and four other lightness levels of its hue"],
          ]}
        />
        <P>
          <strong>Number of Colors (2-10)</strong> only appears for Random and takes a whole
          number from 2 to 10. Anything else, such as 0, 1, 25, 2.5 or an empty field, shows{" "}
          <strong>Enter a whole number from 2 to 10.</strong> under the field and disables
          Generate Palette until it is fixed, so you never get a different count than you asked
          for.
        </P>
      </Section>

      <Section title="How each palette type works">
        <P>
          The schemes are rotations on the HSL color wheel, where hue is an angle from 0 to 360
          degrees, and saturation and lightness are percentages. HSL is defined in{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . With the same base color, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), the tool
          produces:
        </P>
        <Pre label="Complementary">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analogous">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monochromatic">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Complementary keeps saturation and lightness and turns the hue 180 degrees, from 217 to
          37, so a light blue gets an equally light orange. Analogous keeps saturation and
          lightness and moves the hue by +30 and -30 degrees.
        </P>
        <P>
          Monochromatic keeps hue and saturation and starts from fixed lightness steps of 20, 35,
          50, 65 and 80 percent. The base color always takes the place of the step closest to its
          own lightness, so it appears in its own palette and the shades stay ordered from dark to
          light. Here the base at 60% replaces the 65% step.
        </P>
        <P>
          The generated colors start from the base&apos;s HSL values after rounding to whole
          numbers. Converting back to RGB can therefore land a step away from a mathematically
          exact rotation, which does not matter visually but explains small differences against
          other tools. To check any HEX code in another format, use the{" "}
          <ToolLink id="color-converter">color converter</ToolLink>.
        </P>
      </Section>

      <Section title="Common pitfalls">
        <List>
          <Item>
            <strong>Random means random.</strong> Random mode draws each channel from{" "}
            <C>Math.random()</C> with no harmony rule, so it is a quick source of ideas, not a
            finished scheme. Use one of the other modes when colors need to relate to each other.
          </Item>
          <Item>
            <strong>Contrast is not checked.</strong> Neighbouring colors in an analogous palette
            can be too close for text on a background. Check text and background pairs against the{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">WCAG contrast minimum</Ext>{" "}
            (4.5:1 for normal text) before using them.
          </Item>
          <Item>
            <strong>Very dark or grey bases.</strong> When the base has low saturation, every
            analogous and monochromatic color is close to grey as well, because saturation is
            copied unchanged.
          </Item>
          <Item>
            <strong>Count only applies to Random.</strong> The other modes always return 2, 3 or 5
            colors whatever the field said before you switched.
          </Item>
        </List>
      </Section>

      <Section title="Using the colors">
        <P>
          Copy All Hex Codes gives plain lines such as <C>#3B82F6</C>, which drop straight into a
          list of CSS custom properties or a theme file. From there, build a background with the{" "}
          <ToolLink id="gradient-generator">CSS gradient generator</ToolLink>, a colored focus
          ring with the <ToolLink id="box-shadow-generator">box-shadow generator</ToolLink>, or
          a site icon in the palette&apos;s colors with the{" "}
          <ToolLink id="favicon-generator">favicon generator</ToolLink>. To start from colors you
          already have in a screenshot or logo, sample them with the{" "}
          <ToolLink id="image-color-picker">image color picker</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Palettes are generated by JavaScript in your browser. The tool makes no network request,
          stores nothing and has no share links, so nothing about the colors you generate leaves
          your device.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate a color palette?",
      answer:
        "Choose Random, Complementary, Analogous or Monochromatic under Palette Type and press Generate Palette. Each color is shown as HEX, RGB and HSL, and Copy All Hex Codes copies the whole palette one code per line.",
    },
    {
      question: "How many colors can a palette have?",
      answer:
        "Random palettes have 2 to 10 colors, set in Number of Colors. Complementary always gives 2 colors, Analogous 3 and Monochromatic 5.",
    },
    {
      question: "What is the difference between analogous and monochromatic colors?",
      answer:
        "Analogous colors have neighbouring hues, here 30 degrees either side of the base, with the same saturation and lightness. Monochromatic colors share one hue and saturation and differ only in lightness: the base color plus four of the steps 20, 35, 50, 65 and 80 percent, with the base replacing the step closest to its own lightness.",
    },
    {
      question: "How is the complementary color calculated?",
      answer:
        "The hue is turned 180 degrees on the HSL color wheel while saturation and lightness stay the same, so #3B82F6, hsl(217, 91%, 60%), gets #F6AF3C, hsl(37, 91%, 60%). Each swatch shows its own HEX, RGB and HSL values.",
    },
    {
      question: "Does the palette generator check color contrast?",
      answer:
        "No. It does not measure contrast between colors, so check text and background pairs against the WCAG 4.5:1 minimum for normal text before using them.",
    },
  ],
};
