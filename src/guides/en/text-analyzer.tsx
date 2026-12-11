import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Text analyzer: word count, character count and reading time",
  features: [
    "Character count with and without whitespace",
    "Line and paragraph count",
    "Total and unique word count",
    "Average word length and average sentence length",
    "Longest and shortest word",
    "Reading time at 200 words per minute",
    "Top 15 letter and digit frequencies",
    "Updates as you type, in your browser",
  ],
  body: (
    <>
      <Section title="Analyze a text">
        <P>
          Type or paste into <strong>Enter Text to Analyze</strong>. The statistics appear below
          the box as soon as there is any text and update on every keystroke; there is no button
          to press. They are grouped into three blocks:
        </P>
        <List>
          <Item>
            <strong>Basic Counts</strong>: Characters, Characters (no spaces), Lines and
            Paragraphs.
          </Item>
          <Item>
            <strong>Word Statistics</strong>: Total Words, Unique Words, Average Word Length,
            Lexical Density, Longest Word, Shortest Word, Average Sentence Length and Reading
            Time.
          </Item>
          <Item>
            <strong>Character Frequency Distribution</strong>: the 15 most common letters and
            digits, each with a bar, its count and its share of all letters and digits.
          </Item>
        </List>
        <P>Here is what the tool reports for a short two-paragraph text:</P>
        <Pre label="Enter Text to Analyze">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Statistics for the example text"
          head={["Metric", "Value"]}
          rows={[
            ["Characters", "81"],
            ["Characters (no spaces)", "66"],
            ["Lines", "3"],
            ["Paragraphs", "2"],
            ["Total Words", "15"],
            ["Unique Words", "12"],
            ["Average Word Length", "4.20"],
            ["Lexical Density", "80.0%"],
            ["Longest Word", "paragraph (9 characters)"],
            ["Shortest Word", "a (1 character)"],
            ["Average Sentence Length", "5.0 words"],
            ["Reading Time", "1 minute"],
            ["Top letters", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="How each number is counted">
        <Table
          caption="Counting rules"
          head={["Metric", "Rule"]}
          rows={[
            ["Characters", "Every character, including spaces and line breaks"],
            ["Characters (no spaces)", "Characters minus spaces, tabs and line breaks"],
            ["Lines", "Line breaks plus one, so a trailing line break adds an empty line"],
            ["Paragraphs", "Blocks separated by at least one empty line"],
            ["Words", <>Runs of the letters <C>a-z</C> and digits <C>0-9</C>, after lowercasing</>],
            ["Unique Words", "Distinct words, ignoring case: The and the are one word"],
            ["Sentences", <>Text split at <C>.</C>, <C>!</C> and <C>?</C></>],
            ["Reading Time", "Total words divided by 200, rounded up to whole minutes"],
            ["Character frequency", "Letters a-z and digits 0-9 only, case folded, top 15"],
          ]}
        />
        <P>
          <strong>Lexical Density</strong> in this tool is the number of unique words divided by
          the total, as a percentage. Linguists call that measure the{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">type-token ratio</Ext>, a
          measure of lexical diversity. It is not{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">lexical density</Ext> in the
          linguistic sense, which counts content words (nouns, verbs, adjectives) against all
          words. The ratio drops as a text gets longer, because common words repeat: 201 copies of
          the same word give 0.5%. Compare it only between texts of similar length.
        </P>
      </Section>

      <Section title="Limits of the word counter">
        <P>
          Words are found by keeping only <C>a-z</C> and <C>0-9</C> and treating everything else as
          a separator. That works well for plain English, but it changes the counts in some
          common cases:
        </P>
        <Table
          caption="Inputs that count differently than you might expect"
          head={["Input", "Result", "Why"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Total Words 4, Shortest Word t", "Apostrophes and hyphens split words"],
            [<C key="i">café</C>, "Total Words 1, Longest Word caf", "Accented letters are dropped"],
            [<C key="i">Привет мир</C>, "Total Words 0, Reading Time 0 minutes", "Only Latin letters a-z count"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Total Words 7, Average Sentence Length 1.8 words", "Every dot ends a sentence and splits 3.14"],
            [<C key="i">😀</C>, "Characters 2", "Emoji are two UTF-16 code units"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Lines 3", "The trailing line break starts a third line"],
          ]}
        />
        <P>
          So the word statistics suit English prose, code comments and documentation. For text in
          other scripts, or with many accents, rely on the character and line counts instead.
          Characters are counted in UTF-16 code units, the unit behind JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>
          , which is why an emoji counts as 2. The HTML <C>maxlength</C> attribute counts
          characters the same way.
        </P>
      </Section>

      <Section title="Reading time">
        <P>
          Reading time assumes 200 words per minute and always rounds up, so 1 to 200 words show{" "}
          <strong>1 minute</strong> and 201 words show <strong>2 minutes</strong>. Text with no
          countable words shows <strong>0 minutes</strong>. Adult readers of English typically
          read non-fiction a little faster than 200 words per minute, so treat the figure as a
          conservative estimate for a blog post or README, not a measurement.
        </P>
      </Section>

      <Section title="Related text tools">
        <List>
          <Item>
            For a full table of how often each word appears, use{" "}
            <ToolLink id="word-frequency">word frequency</ToolLink>.
          </Item>
          <Item>
            To cut text to a character limit, use the{" "}
            <ToolLink id="string-truncator">string truncator</ToolLink>.
          </Item>
          <Item>
            To sort or deduplicate a list, use the{" "}
            <ToolLink id="line-sorter">line sorter</ToolLink>.
          </Item>
          <Item>
            To fill a layout with sample text of a known length, use the{" "}
            <ToolLink id="lorem-ipsum">Lorem Ipsum generator</ToolLink>.
          </Item>
          <Item>
            To compare two drafts, use the <ToolLink id="text-comparer">text comparer</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          All counting happens in your browser as you type. The tool makes no network request
          with your text and does not store it, so drafts, contracts and internal documents stay
          on your device.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I count words and characters in a text?",
      answer:
        "Paste the text into Enter Text to Analyze. Characters, Characters (no spaces), Lines, Paragraphs and Total Words appear immediately below the box and update as you edit.",
    },
    {
      question: "How is reading time calculated?",
      answer:
        "The total word count is divided by 200 words per minute and rounded up to a whole minute, so any text from 1 to 200 words reads in 1 minute.",
    },
    {
      question: "What does lexical density mean here?",
      answer:
        "It is the number of unique words divided by the total number of words, shown as a percentage. This is the type-token ratio, a measure of vocabulary variety. It falls as a text gets longer, so compare it only between texts of similar length.",
    },
    {
      question: "Why is my word count different from my word processor's?",
      answer:
        "This tool counts only runs of the letters a-z and digits 0-9, so don't counts as two words, e-mail as two, and accented or non-Latin letters are not counted as word characters. Word processors usually split on spaces only.",
    },
    {
      question: "Why does an emoji count as two characters?",
      answer:
        "Characters are counted in UTF-16 code units, like JavaScript's String length. Emoji and other characters outside the Basic Multilingual Plane take two code units each.",
    },
  ],
};
