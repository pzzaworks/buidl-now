import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS border-radius generator for rounded corners",
  features: [
    "A slider for each corner, or all four linked",
    "px, % and rem units",
    "12 presets, from square corners to blob and leaf shapes",
    "Shortest border-radius shorthand, from one to four values",
    "Individual corner properties and a Tailwind class",
    "Live preview with adjustable color and size",
  ],
  body: (
    <>
      <Section title="Round the corners of an element">
        <P>
          Choose a <strong>Unit</strong> (px, % or rem) and drag the <strong>Top Left</strong>,{" "}
          <strong>Top Right</strong>, <strong>Bottom Left</strong> and{" "}
          <strong>Bottom Right</strong> sliders. While <strong>Link all corners</strong> is ticked,
          moving any slider sets all four corners to that value; untick it to shape each corner on
          its own. The sliders go up to 100 for px, 50 for % and 10 for rem, in whole numbers.
        </P>
        <P>
          The <strong>Preview</strong> shows a square in the <strong>Preview Color</strong>, from
          50 to 250px wide depending on <strong>Preview Size</strong>. The result comes in three
          forms. With the starting value of 12px on every corner:
        </P>
        <Pre label="CSS Code / Individual Corner Properties / Tailwind Class">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="How the shorthand is written">
        <P>
          <C>border-radius</C> takes one to four values, defined in{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Missing values are copied from the opposite corner, and the tool always writes the
          shortest form that gives the same shape:
        </P>
        <Table
          caption="border-radius shorthand forms"
          head={["Values", "Corners", "Example from the tool"]}
          rows={[
            ["1", "All four", <C key="e">12px</C>],
            ["2", "Top left and bottom right, then top right and bottom left", <C key="e">30px 70px</C>],
            ["3", "Top left, then top right and bottom left, then bottom right", <C key="e">20px 12px 4px</C>],
            ["4", "Top left, top right, bottom right, bottom left (clockwise)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Note the order. The four-value form runs clockwise from the top left, but the sliders on
          screen are laid out as a grid, with Bottom Left before Bottom Right. Read the corner
          names, not the slider position, when you compare them with the CSS.
        </P>
        <P>
          When the corners differ, the Tailwind field lists one class per corner, for example{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Presets">
        <Table
          caption="Presets and the CSS they give in px"
          head={["Preset", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">50%</C>],
            ["blob-1", <C key="v">30px 70px</C>],
            ["blob-2", <C key="v">60px 40px</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0px 50px</C>],
          ]}
        />
        <P>
          Presets set the numbers but keep the current unit; only pill switches to %. Applying{" "}
          ticket after pill therefore gives <C>8% 8% 0% 0%</C>, and blob-1 needs % to look like a
          blob on large elements. Every preset also ticks Link all corners again, so the next
          slider move sets all four corners to one value. Untick it before fine-tuning a blob,
          ticket or leaf shape.
        </P>
      </Section>

      <Section title="Pill, circle and percentages">
        <P>
          A percentage radius is measured against the element&apos;s own size: horizontally against
          its width and vertically against its height. On the square preview, <C>50%</C> makes a
          circle, but on a wide button it makes an ellipse, not a pill. For a true pill shape with
          straight sides and round ends, use a very large length such as <C>9999px</C> (the full
          preset). When the curves of adjacent corners would overlap, browsers scale all radii
          down until they fit, as described in the spec&apos;s{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          rules, so each end becomes a half circle.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Switching units keeps the numbers.</strong> Changing from px to rem turns{" "}
            <C>12px</C> into <C>12rem</C>, which is 192px at the default 16px root font size.
            Values above the new slider maximum are kept as they are, so check the output after
            switching.
          </Item>
          <Item>
            <strong>Half rem values.</strong> The rem slider moves in whole steps, so values such
            as <C>0.5rem</C> have to be typed into your stylesheet by hand.
          </Item>
          <Item>
            <strong>Elliptical corners.</strong> The slash syntax, such as{" "}
            <C>50% / 30%</C>, sets different horizontal and vertical radii. It is valid CSS but
            this tool does not generate it.
          </Item>
          <Item>
            <strong>Content poking out.</strong> Rounded corners do not clip children such as
            images. Add <C>overflow: hidden</C> to the rounded element, or round the child too.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          A <C>box-shadow</C> follows the rounded corners, so add depth next with the{" "}
          <ToolLink id="box-shadow-generator">box-shadow generator</ToolLink>. Fill the shape with
          the <ToolLink id="gradient-generator">gradient generator</ToolLink>, or make a rounded
          site icon with the <ToolLink id="favicon-generator">favicon generator</ToolLink>, which
          has its own corner radius slider.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The CSS is built and previewed in your browser. The tool makes no network request and
          stores nothing; reloading the page resets it to 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I round only some corners?",
      answer:
        "Untick Link all corners and move the slider of each corner you want to round. The CSS Code field then shows the shortest border-radius shorthand, for example 8px 8px 0px 0px for rounded top corners only.",
    },
    {
      question: "What order do the four border-radius values use?",
      answer:
        "Clockwise from the top left: top left, top right, bottom right, bottom left. With two values, the first is top left and bottom right and the second is top right and bottom left.",
    },
    {
      question: "How do I make a pill-shaped button with border-radius?",
      answer:
        "Use a very large length such as 9999px, the full preset. Browsers shrink radii that would overlap, so the ends become half circles. 50% gives an ellipse on a wide element, not a pill.",
    },
    {
      question: "Can I copy the border radius as a Tailwind class?",
      answer:
        "Yes. The Tailwind Class field shows an arbitrary value class such as rounded-[12px] when all corners match, or one rounded-tl, rounded-tr, rounded-br and rounded-bl class per corner when they differ.",
    },
  ],
};
