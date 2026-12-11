import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum generator: placeholder text in paragraphs, sentences or words",
  features: [
    "Generate placeholder text as paragraphs, sentences or words",
    "Choose how many to generate, from 1 to 100",
    "Optional classic opening: Lorem ipsum dolor sit amet",
    "Copy the generated text with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Generate placeholder text">
        <P>
          Set a <strong>Count</strong>, choose a <strong>Type</strong> (
          <strong>Paragraphs</strong>, <strong>Sentences</strong> or <strong>Words</strong>) and
          press <strong>Generate Lorem Ipsum</strong>. The result appears in{" "}
          <strong>Generated Text</strong> with a copy button. The page opens with 3 paragraphs
          selected and the <strong>Start with &quot;Lorem ipsum dolor sit amet&quot;</strong>{" "}
          option ticked, so one click gives you three paragraphs that begin the familiar way.
        </P>
        <P>
          Each press generates new text. Words are picked at random from the vocabulary of the
          classic passage (62 Latin words such as <C>dolor</C>, <C>tempor</C> and{" "}
          <C>exercitation</C>), so the output looks like Lorem Ipsum but does not repeat the
          original passage word for word.
        </P>
      </Section>

      <Section title="Paragraphs, sentences and words">
        <Table
          caption="What each type produces"
          head={["Type", "Count means", "Shape of the output"]}
          rows={[
            [
              "Paragraphs",
              "Number of paragraphs",
              "3 to 6 sentences each, paragraphs separated by a blank line",
            ],
            [
              "Sentences",
              "Number of sentences",
              "5 to 14 words each, first word capitalised, ending in a period, joined by a space",
            ],
            [
              "Words",
              "Number of words",
              "Words separated by spaces, the first one capitalised and a period at the end",
            ],
          ]}
        />
        <P>
          Random sentences contain no commas, and the same word can appear twice in a row. That
          is fine for checking a layout, but it means the text will not look like real prose up
          close.
        </P>
      </Section>

      <Section title="The classic opening">
        <P>
          With <strong>Start with &quot;Lorem ipsum dolor sit amet&quot;</strong> ticked, the
          output begins with the well-known first sentence. How much of it you get depends on the
          type:
        </P>
        <List>
          <Item>
            <strong>Sentences</strong>: the first sentence is always{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> and the rest are
            random. A count of 1 gives exactly that sentence.
          </Item>
          <Item>
            <strong>Paragraphs</strong>: the first paragraph starts with the same sentence,
            followed by three random sentences. Later paragraphs are fully random.
          </Item>
          <Item>
            <strong>Words</strong>: the first five words come from the opening and are cut to the
            count, so 3 words give <C>Lorem ipsum dolor.</C> and 5 words give{" "}
            <C>Lorem ipsum dolor sit amet.</C> From 6 words on, random words follow the comma of
            the original sentence:
          </Item>
        </List>
        <Pre label="Words, count 7 (the last two words are random)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Untick the option to get text that is random from the first word, which is useful when
          several placeholders on one page should not all start the same way.
        </P>
      </Section>

      <Section title="Count limits">
        <P>
          The count must be a whole number from 1 to 100. An empty field, <C>0</C>, a negative
          number, a fraction such as <C>2.5</C> or a number above 100 typed by hand shows{" "}
          <strong>Enter a whole number from 1 to 100.</strong> under the field, and no text is
          generated. For more than 100 paragraphs, generate twice and combine the results.
        </P>
      </Section>

      <Section title="Where Lorem Ipsum comes from">
        <P>
          Lorem Ipsum is scrambled Latin taken from Cicero&apos;s <em>De finibus bonorum et
          malorum</em> (45 BC). It spread as filler text through Letraset transfer sheets in the 1960s and
          then desktop publishing software, and it is still the default placeholder in many design
          tools. Because it is not
          readable, people judge the typography and layout instead of the content. See{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum on Wikipedia</Ext> for
          the history and the original passage.
        </P>
        <P>
          Placeholder text has limits. Real copy is usually longer or shorter, uses longer words in
          some languages, and contains headings, lists and links. Before launch, replace every
          placeholder: Lorem Ipsum left on a live page is a common mistake, and screen readers
          read it out as nonsense.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Check the length, word count and reading time of your placeholder or real copy with
            the <ToolLink id="text-analyzer">text analyzer</ToolLink>.
          </Item>
          <Item>
            Cut text to a fixed number of characters with the{" "}
            <ToolLink id="string-truncator">string truncator</ToolLink>.
          </Item>
          <Item>
            For random identifiers or test strings instead of prose, use the{" "}
            <ToolLink id="random-string-generator">random string generator</ToolLink>.
          </Item>
          <Item>
            Drop the text into a Markdown draft and check the result with{" "}
            <ToolLink id="markdown-preview">Markdown preview</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          The text is generated in your browser with JavaScript&apos;s <C>Math.random()</C>.
          Nothing is sent to a server or stored. <C>Math.random()</C> is fine for filler text but
          not for anything secret, such as passwords or keys.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate Lorem Ipsum text?",
      answer:
        "Enter a count, choose Paragraphs, Sentences or Words, and press Generate Lorem Ipsum. The text appears in Generated Text with a copy button. Press the button again for a new random version.",
    },
    {
      question: "How long is a generated paragraph?",
      answer:
        "Each random paragraph has 3 to 6 sentences, and each sentence has 5 to 14 words. The first paragraph with the classic opening has 4 sentences: Lorem ipsum dolor sit amet, consectetur adipiscing elit. followed by three random ones.",
    },
    {
      question: "Can I get text that does not start with Lorem ipsum?",
      answer:
        "Yes. Untick Start with \"Lorem ipsum dolor sit amet\" before generating, and the output is random from the first word.",
    },
    {
      question: "What does Lorem Ipsum mean?",
      answer:
        "It is scrambled Latin from Cicero's De finibus bonorum et malorum, written in 45 BC. Most words are Latin, some cut short, and the generated text has no meaning, which is the point: readers focus on the layout instead of the content.",
    },
  ],
};
