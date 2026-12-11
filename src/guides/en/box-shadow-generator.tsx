import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS box-shadow generator with layered shadows",
  features: [
    "Up to 5 layered shadows",
    "Horizontal and vertical offset, blur, spread, color and opacity per shadow",
    "Inset shadows",
    "Six presets: Subtle, Medium, Large, XL, Inset and Outline",
    "Live preview on a background color you choose",
    "Copy as CSS or as a Tailwind arbitrary value",
  ],
  body: (
    <>
      <Section title="Design a box shadow">
        <P>
          Start from a preset or from the default two-layer shadow, then adjust each shadow under{" "}
          <strong>Shadows</strong>. Every shadow has sliders for <strong>Horizontal</strong> and{" "}
          <strong>Vertical</strong> offset (-50 to 50px), <strong>Blur</strong> (0 to 100px) and{" "}
          <strong>Spread</strong> (-50 to 50px), a <strong>Color</strong> picker with a text field,
          an <strong>Opacity</strong> slider and an <strong>Inset</strong> checkbox.{" "}
          <strong>Add Shadow</strong> adds another layer, up to five, and <strong>Remove</strong>{" "}
          deletes one while more than one is left.
        </P>
        <P>
          The <strong>Preview</strong> shows a white rounded square on the color set in{" "}
          <strong>Preview Background</strong>, so you can check how a shadow reads on your page
          color. Below it, <strong>CSS Code</strong> holds the declaration and{" "}
          <strong>Tailwind Arbitrary Value</strong> the same shadow as a Tailwind class:
        </P>
        <Pre label="Default shadow">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="The presets">
        <P>
          Clicking a preset replaces all current shadows. The elevation presets stack two soft
          black layers, a larger blurred one and a tighter one, which looks more natural than a
          single shadow.
        </P>
        <Table
          caption="box-shadow presets and their CSS"
          head={["Preset", "box-shadow value"]}
          rows={[
            ["Subtle", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Medium", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Large", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Inset", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Outline", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Outline has no offset and no blur, only spread, so it draws a solid ring that follows
          the element&apos;s rounded corners. That makes it a common focus indicator. Unlike{" "}
          <C>border</C>, a shadow takes no space in the layout, so adding it never shifts
          neighbouring elements.
        </P>
      </Section>

      <Section title="How box-shadow values work">
        <P>
          The syntax is defined in{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Each shadow is written as{" "}
          <C>[inset] offset-x offset-y blur spread color</C>, and several shadows are separated
          by commas.
        </P>
        <List>
          <Item>
            <strong>Offsets</strong> move the shadow right and down; negative values move it left
            and up.
          </Item>
          <Item>
            <strong>Blur</strong> softens the edge. It cannot be negative, which is why the slider
            stops at 0.
          </Item>
          <Item>
            <strong>Spread</strong> grows the shadow before blurring; a negative spread shrinks it,
            which keeps a soft shadow from showing at the sides of the element.
          </Item>
          <Item>
            <strong>Inset</strong> draws the shadow inside the border, as if the element were
            pressed in.
          </Item>
          <Item>
            <strong>Order</strong> matters: the first shadow in the list is painted on top. Shadow
            1 in the tool is the first one in the CSS.
          </Item>
        </List>
        <P>
          Color and opacity are combined into one <C>rgba()</C> value, so a black shadow at 10%
          opacity becomes <C>rgba(0, 0, 0, 0.1)</C>. A new shadow from Add Shadow starts at{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Color formats">
        <P>
          The color field takes the four CSS HEX forms, with or without the leading{" "}
          <C>#</C>: <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> and <C>#rrggbbaa</C>. Short codes
          are expanded, so <C>#f00</C> on the Outline preset gives{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, the same as <C>#ff0000</C>. An alpha in
          the code is multiplied by the Opacity slider: <C>#ff000080</C> (about 50% alpha) at
          50% opacity gives <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Anything else, such as a color name like <C>red</C> or an <C>rgb()</C> value, shows
          an error under the field and leaves the CSS Code and Tailwind fields empty until the
          color is fixed, so you never copy a shadow in the wrong color. Convert other formats
          to HEX with the <ToolLink id="color-converter">color converter</ToolLink>. The
          Preview Background field accepts the same forms.
        </P>
      </Section>

      <Section title="Using the Tailwind value">
        <P>
          Tailwind class names cannot contain spaces, so the tool replaces every space with an
          underscore, and Tailwind turns the underscores back into spaces when it builds the CSS.
          This is the{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            arbitrary value
          </Ext>{" "}
          syntax, so the class works without adding a shadow to your Tailwind theme. Paste the
          class as is: turning the underscores back into spaces splits it into several broken classes.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Shadows that look dirty.</strong> High opacity with a large blur turns into a
            grey haze. Two layers at low opacity, as in the presets, usually look cleaner than one
            strong shadow.
          </Item>
          <Item>
            <strong>Clipped shadows.</strong> A parent with <C>overflow: hidden</C> cuts off the
            part of the shadow that falls outside it. Give the parent padding or move the shadow
            to the parent.
          </Item>
          <Item>
            <strong>Shadows on text.</strong> <C>box-shadow</C> follows the element&apos;s box,
            not its glyphs. Text needs <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          Shadows follow <C>border-radius</C>, so shape the corners first with the{" "}
          <ToolLink id="border-radius-generator">border-radius generator</ToolLink>. Pair the card
          with a background from the <ToolLink id="gradient-generator">gradient generator</ToolLink>
          , pick a brand color for a colored ring with the{" "}
          <ToolLink id="color-palette-generator">color palette generator</ToolLink>, and tidy the
          final stylesheet with the <ToolLink id="css-formatter">CSS formatter</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The shadow string is built and previewed in your browser. The tool makes no network
          request and stores nothing; reloading the page brings back the default shadow.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I add more than one box shadow?",
      answer:
        "Press Add Shadow to add another layer, up to five. The tool writes them as one comma-separated box-shadow value, and the first shadow in the list is painted on top.",
    },
    {
      question: "What does spread do in box-shadow?",
      answer:
        "Spread grows the shadow on every side before it is blurred, and a negative spread shrinks it. With no offset and no blur, spread alone draws a solid ring, as in the Outline preset.",
    },
    {
      question: "How do I use the shadow in Tailwind CSS?",
      answer:
        "Copy the Tailwind Arbitrary Value field, for example shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] for the Outline preset. The underscores stand for spaces and Tailwind converts them back when it generates the CSS.",
    },
    {
      question: "Which color formats can I type for a shadow?",
      answer:
        "Any CSS HEX form: #rgb, #rgba, #rrggbb or #rrggbbaa, with or without the #. An alpha in the code is multiplied by the Opacity slider. Color names and rgb() values show an error and the CSS fields stay empty until you enter a HEX code.",
    },
  ],
};
