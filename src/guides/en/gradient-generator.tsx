import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS gradient generator: linear and radial gradients",
  features: [
    "Linear gradients with an angle from 0 to 360 degrees",
    "Centered circular radial gradients",
    "2 to 5 color stops with a color picker, a text field and a position slider",
    "Random two-color gradient with a random angle",
    "Live preview",
    "Copy as a background declaration, a bare value or a background-image declaration",
  ],
  body: (
    <>
      <Section title="Build a CSS gradient">
        <P>
          Choose <strong>Linear</strong> or <strong>Radial</strong> under{" "}
          <strong>Gradient Type</strong>. For a linear gradient, drag the{" "}
          <strong>Angle</strong> slider to set the direction. Under <strong>Color Stops</strong>,
          each stop has a color picker, a text field for the color and a slider for its position
          from 0% to 100%. The <strong>Gradient Preview</strong> updates as you change anything.
        </P>
        <P>
          <strong>Add Color Stop</strong> adds a random color at 50%, up to five stops, and{" "}
          <strong>Remove</strong> appears on each stop while there are more than two.{" "}
          <strong>Generate Random Gradient</strong> replaces all stops with two random colors at
          0% and 100% and picks a random angle; it does not change the gradient type.
        </P>
        <P>The tool starts with this gradient, shown in three ready-to-copy forms:</P>
        <Pre label="CSS Code / CSS Property Value / Background Image">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Which output to copy">
        <Table
          caption="The three output fields"
          head={["Field", "Use it when"]}
          rows={[
            [
              "CSS Code",
              <>
                You want a complete rule body. <C>background</C> is a shorthand, so it also resets{" "}
                <C>background-color</C>, <C>background-size</C> and the other background
                properties set earlier on the element.
              </>,
            ],
            [
              "CSS Property Value",
              "You need the bare value: a custom property, a style object in JavaScript, or a mask or border-image.",
            ],
            [
              "Background Image",
              <>
                You want to keep a fallback <C>background-color</C> or other background settings
                on the same element.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Angles, stops and radial shape">
        <P>
          Gradients are defined in{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . For <C>linear-gradient</C>, <C>0deg</C> points to the top and angles turn clockwise,
          so <C>90deg</C> runs left to right, <C>180deg</C> top to bottom and <C>270deg</C> right
          to left. <C>360deg</C> is the same direction as <C>0deg</C>.
        </P>
        <P>
          The stops are written in position order, whatever order they have in the list. Adding a
          stop and then moving the first one to 80% gives:
        </P>
        <Pre label="Stops sorted by position">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Between two stops the browser blends the colors. When two stops share a position, the
          change happens there with no blend, which is how stripes and hard edges are made.
        </P>
        <P>
          The Radial type always writes <C>radial-gradient(circle, ...)</C>: a circle centered in
          the element that grows to the farthest corner, the CSS default size. With the default
          stops that is <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>. For an
          ellipse, an off-center origin or a different size, edit the copied value, for example{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Typing colors">
        <P>
          The text field of each stop takes the four CSS HEX forms: <C>#rgb</C>, <C>#rgba</C>,{" "}
          <C>#rrggbb</C> and <C>#rrggbbaa</C>. The code is written into the CSS as typed, so{" "}
          <C>#f00</C> gives <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, and a missing{" "}
          <C>#</C> is added for you. The alpha forms make see-through stops:{" "}
          <C>#667eea00</C> is the first default color fully transparent, handy for fading an
          image into the page.
        </P>
        <P>
          Anything else, such as a five-digit code like <C>#66eea</C>, a color name like{" "}
          <C>tomato</C> or an <C>rgb()</C> value, shows an error under that stop and leaves the
          three output fields empty until it is fixed. A single invalid color would make a
          browser drop the whole declaration, so the tool never offers that CSS for copying.
          Convert other formats to HEX with the{" "}
          <ToolLink id="color-converter">color converter</ToolLink>. The color picker shows the
          RGB part of the code and ignores its alpha.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Gradient on <C>background-color</C>.</strong> A gradient is an image, so it
            only works in <C>background</C> or <C>background-image</C> (and other image
            properties), never in <C>background-color</C>.
          </Item>
          <Item>
            <strong>Text over a gradient.</strong> Contrast changes along the gradient. Check that
            text stays readable against both end colors, not just the middle.
          </Item>
          <Item>
            <strong>Expecting more control.</strong> There are no repeating or conic options and
            no angle for radial gradients. Those are valid CSS, but you need to edit the copied
            value by hand.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          Need colors that go together? Start with the{" "}
          <ToolLink id="color-palette-generator">color palette generator</ToolLink>, or convert a
          color between HEX, RGB and HSL with the{" "}
          <ToolLink id="color-converter">color converter</ToolLink>. To finish a card or button,
          add depth with the <ToolLink id="box-shadow-generator">box-shadow generator</ToolLink>{" "}
          and round its corners with the{" "}
          <ToolLink id="border-radius-generator">border-radius generator</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The gradient is assembled as a string and previewed by your browser. The tool makes no
          network request and stores nothing; reloading the page brings back the default
          gradient.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I create a CSS gradient?",
      answer:
        "Choose Linear or Radial, set the angle for a linear gradient, then pick the colors and positions of the color stops. Copy the result from CSS Code, CSS Property Value or Background Image.",
    },
    {
      question: "How many color stops can a gradient have here?",
      answer:
        "Between 2 and 5. Add Color Stop adds a random color at 50%, and each stop can be removed while there are more than two.",
    },
    {
      question: "Which direction does a CSS gradient angle point?",
      answer:
        "0deg points to the top and angles turn clockwise, so 90deg runs from left to right and 180deg from top to bottom.",
    },
    {
      question: "Should I use background or background-image for a gradient?",
      answer:
        "Both work. background is a shorthand that also resets the other background properties, such as background-color. Use background-image when you want to keep a fallback color or other background settings on the element.",
    },
    {
      question: "Which color formats can I type into a color stop?",
      answer:
        "HEX codes in any of the four CSS forms: #rgb, #rgba, #rrggbb or #rrggbbaa. Other values, such as color names or a HEX code with five digits, show an error and the output fields stay empty until the color is fixed, so you never copy a gradient the browser would drop.",
    },
  ],
};
