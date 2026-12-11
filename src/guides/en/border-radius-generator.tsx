import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS border-radius generator for rounded corners",
  features: [
    "A slider for each corner, or all four linked",
    "px, % and rem units, converted when you switch",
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
          its own. The sliders go up to 100 for px and %, in whole numbers, and up to 10 for rem
          in steps of 0.125rem, so values such as <C>0.375rem</C> and <C>0.5rem</C> are on the
          slider.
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
          caption="Presets and the CSS they give"
          head={["Preset", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Each preset sets its own unit as well as its values, whatever unit was selected before,
          so ticket always gives <C>8px 8px 0px 0px</C>. The blob and leaf shapes use % so they
          keep their proportions at any element size; the others use px. Full and pill give the
          same CSS: full matches the name of Tailwind&apos;s <C>rounded-full</C>, pill names the
          shape it makes on a wide element.
        </P>
        <P>
          Presets with four equal corners leave <strong>Link all corners</strong> as you set it.
          Blob-1, blob-2, ticket and leaf have unequal corners, so they untick it: the next slider
          move then changes only that corner instead of flattening the shape to one value. After
          ticket, moving Top Left to 16 gives <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pill, circle and percentages">
        <P>
          A percentage radius is measured against the element&apos;s own size: horizontally against
          its width and vertically against its height. On the square preview, <C>50%</C> makes a
          circle, but on a wide button it makes an ellipse, not a pill. For a true pill shape with
          straight sides and round ends, the pill preset uses a very large length,{" "}
          <C>9999px</C>. When the curves of adjacent corners would overlap, browsers scale all
          radii down until they fit, as described in the spec&apos;s{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          rules, so each end becomes a half circle.
        </P>
      </Section>

      <Section title="Switching units">
        <P>
          Changing the unit converts the radius so the corner keeps its size. px and rem convert
          with the default 16px root font size: the starting <C>12px</C> becomes{" "}
          <C>0.75rem</C> and back again. A percentage depends on the element&apos;s size, which
          the tool cannot know, so % is converted against the preview square:{" "}
          <C>12px</C> is <C>8%</C> of the default 150px preview, and <C>6%</C> when{" "}
          <strong>Preview Size</strong> is 200px. Set Preview Size to your element&apos;s size
          before switching to or from % if you want an exact match.
        </P>
        <P>
          Percentages are capped at the 100% slider maximum, so the pill preset&apos;s{" "}
          <C>9999px</C> becomes <C>100%</C>, which draws a circle or ellipse rather than a pill.
          Keep pills in px or rem.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>rem and a custom root size.</strong> The px and rem conversion assumes a 16px
            root font size. If your site sets a different <C>font-size</C> on <C>html</C>, a rem
            radius will be larger or smaller than the px value it came from.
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
        "Use a very large length such as 9999px, which is what the pill preset gives. Browsers shrink radii that would overlap, so the ends become half circles. 50% gives an ellipse on a wide element, not a pill.",
    },
    {
      question: "Can I copy the border radius as a Tailwind class?",
      answer:
        "Yes. The Tailwind Class field shows an arbitrary value class such as rounded-[12px] when all corners match, or one rounded-tl, rounded-tr, rounded-br and rounded-bl class per corner when they differ.",
    },
  ],
};
