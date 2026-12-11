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
          ready for a design token file or a CSS custom property list.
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
            ["Complementary", "2", "A random base color and its RGB inverse"],
            ["Analogous", "3", "A random base color and the hues 30 degrees on either side"],
            ["Monochromatic", "5", "The base hue and saturation at five lightness levels"],
          ]}
        />
        <P>
          <strong>Number of Colors (2-10)</strong> only appears for Random. Values outside the
          range are clamped, so 25 gives 10 colors and 1 gives 2, and an empty or non-numeric
          field gives 5.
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
        <Pre label="Analogous">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monochromatic">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#5593F7  hsl(217, 91%, 65%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Analogous keeps saturation and lightness and moves the hue by +30 and -30 degrees.
          Monochromatic keeps hue and saturation and uses fixed lightness steps of 20, 35, 50, 65
          and 80 percent. The base color itself is not one of the five, so a base at 60% lightness
          does not appear in its own monochromatic palette.
        </P>
        <P>
          Both modes start from the HSL values after rounding to whole numbers. Converting back to
          RGB can therefore land a step away from a mathematically exact rotation, which does not
          matter visually but explains small differences against other tools.
        </P>
      </Section>

      <Section title="Complementary colors here are RGB inverses">
        <P>
          The Complementary mode subtracts each RGB channel from 255. For <C>#3B82F6</C> that
          gives <C>#C47D09</C>, <C>rgb(196, 125, 9)</C>. Inverting RGB does move the hue by 180
          degrees, from 217 to 37, but it also mirrors lightness: the real HSL of{" "}
          <C>#C47D09</C> is <C>hsl(37, 91%, 40%)</C>, not 60%. A light base gives a dark
          complement and the other way round. A strict hue rotation, as described in color theory
          texts, would keep the lightness at 60%.
        </P>
        <P>
          Be careful with the HSL line on the second swatch: it repeats the base color&apos;s HSL
          (<C>hsl(217, 91%, 60%)</C>) instead of the complement&apos;s own. Use the HEX and RGB
          values, which are correct, or run the HEX code through the{" "}
          <ToolLink id="color-converter">color converter</ToolLink> to get its true HSL.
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
        "Analogous colors have neighbouring hues, here 30 degrees either side of the base, with the same saturation and lightness. Monochromatic colors share one hue and saturation and differ only in lightness, here 20, 35, 50, 65 and 80 percent.",
    },
    {
      question: "How is the complementary color calculated?",
      answer:
        "Each RGB channel is subtracted from 255. That turns the hue 180 degrees but also mirrors lightness, so #3B82F6 at 60% lightness becomes #C47D09 at 40%. The HSL line shown for the complement repeats the base color's HSL, so rely on its HEX and RGB values.",
    },
    {
      question: "Does the palette generator check color contrast?",
      answer:
        "No. It does not measure contrast between colors, so check text and background pairs against the WCAG 4.5:1 minimum for normal text before using them.",
    },
  ],
};
