import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const wordFrequencySample = `The cat sat on the mat. The cat's hat is red, and the hat is on the cat!
Cat-lovers say: "cats rule". 42 cats, 42 hats.`;

export const guide: ToolGuide = {
  heading: "Word frequency counter",
  features: [
    "Count how often each word appears, as you type",
    "Ranked list with counts, percentages and bars",
    "Optional filter for 119 common English stop words",
    "Case-insensitive by default, with a case-sensitive option",
    "Minimum word length filter",
    "Works with accented letters and any script",
    "Show the top 1 to 500 words",
  ],
  body: (
    <>
      <Section title="Count word frequency">
        <P>
          Paste text into <strong>Text Input</strong>. The counts update as you type. Two boxes
          show <strong>Total Words</strong> and <strong>Unique Words</strong>, and the{" "}
          <strong>Word Frequency</strong> list ranks words from most to least common, each with its
          count, its share of the total and a bar scaled to the top word.
        </P>
        <P>Four settings shape the result:</P>
        <List>
          <Item>
            <strong>Show Top N Words</strong>: how many rows to list, 25 by default, up to 500.
            The totals above always cover every word.
          </Item>
          <Item>
            <strong>Minimum Word Length</strong>: skip words shorter than this, 1 by default.
          </Item>
          <Item>
            <strong>Ignore common words (the, and, is, etc.)</strong>, on by default: leaves out
            119 common English stop words.
          </Item>
          <Item>
            <strong>Case sensitive</strong>, off by default: when off, <C>Cat</C> and <C>cat</C>{" "}
            are counted together and listed in lowercase. When on, they are counted separately
            and listed as written.
          </Item>
        </List>
      </Section>

      <Section title="A worked example">
        <Pre label="Text">{wordFrequencySample}</Pre>
        <P>With the default settings this gives 16 total words and 12 unique words:</P>
        <Table
          caption="Top words with default settings"
          head={["Rank", "Word", "Count", "Share"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>A few things this shows about how words are counted:</P>
        <List>
          <Item>
            <strong>Percentages are of the counted words.</strong> Stop words are removed first,
            so 2 out of 16 is 12.5%. Untick the stop word option and <C>the</C> takes first place
            with 5 of 26 words, 19.2%.
          </Item>
          <Item>
            <strong>Ties keep the order of first appearance.</strong> <C>cat</C>, <C>hat</C>,{" "}
            <C>cats</C> and <C>42</C> all appear twice and are listed in the order they first
            occur.
          </Item>
          <Item>
            <strong>There is no stemming.</strong> <C>cat</C>, <C>cats</C> and <C>cat&apos;s</C>{" "}
            are three different words, and so are <C>hat</C> and <C>hats</C>.
          </Item>
          <Item>
            <strong>Numbers count as words</strong>, so <C>42</C> appears in the list. Raise
            Minimum Word Length to 4 and only <C>cats</C> (2), <C>cat&apos;s</C>,{" "}
            <C>cat-lovers</C>, <C>rule</C> and <C>hats</C> remain: 6 words, 5 unique.
          </Item>
        </List>
      </Section>

      <Section title="How words are split">
        <P>
          Words are found with Unicode word segmentation, the same rules browsers use to select
          a word on double-click. Letters and digits in any script belong to a word, and the
          rest is a separator. As a result:
        </P>
        <List>
          <Item>
            Contractions and possessives stay whole: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Hyphenated compounds stay whole: <C>Cat-lovers</C> is one word, listed as{" "}
            <C>cat-lovers</C>.
          </Item>
          <Item>
            Punctuation such as commas, periods, colons and double quotes never sticks to a word.
          </Item>
          <Item>
            <strong>Accented letters and other scripts are part of the word.</strong>{" "}
            <C>Café naïve résumé café</C> gives <C>café</C> (2), <C>naïve</C> and <C>résumé</C>,
            and <C>Привет мир, привет</C> gives <C>привет</C> (2) and <C>мир</C>. An accent typed
            as a separate combining mark counts as the same word as the precomposed letter.
          </Item>
        </List>
      </Section>

      <Section title="Stop words and case">
        <P>
          Stop words are short, frequent words such as articles, pronouns, prepositions and
          auxiliary verbs (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>,{" "}
          <C>would</C>). Filtering them out makes the topic words of a text rise to the top, which
          is usually what you want for keyword checks and content analysis. The list is English
          only.
        </P>
        <P>
          Stop words are matched without regard to case, even with <strong>Case sensitive</strong>{" "}
          on, so a capitalized <C>The</C> at the start of a sentence is filtered like{" "}
          <C>the</C>. In the example above, case-sensitive mode still counts 16 words, 12 unique;
          the only difference is that <C>Cat-lovers</C> keeps its capital. Turn case sensitivity
          on when you need to tell names or acronyms apart from ordinary words.
        </P>
      </Section>

      <Section title="What to use it for">
        <List>
          <Item>Spotting overused words in a draft, a README or release notes.</Item>
          <Item>Checking which terms a landing page or article actually emphasizes.</Item>
          <Item>
            Finding the most common values in a pasted column, such as status codes, tags or
            event names.
          </Item>
        </List>
        <P>
          Everything runs in your browser as you type; the text is not sent anywhere or stored.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="text-analyzer">Text analyzer</ToolLink> for character, word, sentence
            and line counts.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates">Remove duplicate lines</ToolLink> to get the
            distinct values of a list.
          </Item>
          <Item>
            <ToolLink id="line-sorter">Sort lines</ToolLink> from A to Z or Z to A.
          </Item>
          <Item>
            <ToolLink id="case-converter">Convert text case</ToolLink> before counting, if you
            want case-sensitive counts on consistently cased text.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I count how many times each word appears?",
      answer:
        "Paste the text into the input. The tool lists every word with its count and its percentage of the total, most frequent first, and updates as you type.",
    },
    {
      question: "What are stop words?",
      answer:
        "Stop words are very common words such as the, and, is and of. With Ignore common words on, 119 English stop words are left out of the counts and percentages so the meaningful words stand out.",
    },
    {
      question: "Are cat and cats counted as the same word?",
      answer:
        "No. The tool does not stem words, so singular and plural forms, possessives like cat's and other variants are counted separately.",
    },
    {
      question: "Does the word counter work with accented letters?",
      answer:
        "Yes. Words are found with Unicode word segmentation, so café, naïve and words in Cyrillic, Greek or other scripts are counted whole. The stop word list is English only.",
    },
  ],
};
