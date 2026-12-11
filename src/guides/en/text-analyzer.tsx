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
    "Type-token ratio (vocabulary variety)",
    "Counts words in any language, including accented letters and text without spaces",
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
            Type-Token Ratio, Longest Word, Shortest Word, Average Sentence Length and Reading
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
            ["Type-Token Ratio", "80.0%"],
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
            ["Characters", "Every character as you see it, including spaces and line breaks; an emoji counts as 1"],
            ["Characters (no spaces)", "Characters minus spaces, tabs and line breaks"],
            ["Lines", "Line breaks plus one, so a trailing line break adds an empty line"],
            ["Paragraphs", "Blocks separated by at least one empty line"],
            ["Words", "Unicode word segmentation: letters and digits in any script, with apostrophes, hyphens and decimal points kept inside the word"],
            ["Unique Words", "Distinct words, ignoring case: The and the are one word"],
            ["Sentences", "Unicode sentence segmentation, so 3.14, e.g. and titles such as Mr. and Dr. do not end a sentence"],
            ["Reading Time", "Total words divided by 200, rounded up to whole minutes"],
            ["Character frequency", "Letters and digits in any script, case folded, top 15"],
          ]}
        />
        <P>
          <strong>Type-Token Ratio</strong> is the number of unique words (types) divided by the
          total number of words (tokens), as a percentage. It is a simple measure of{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">lexical diversity</Ext>, and
          not the same as{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">lexical density</Ext>, which
          counts content words (nouns, verbs, adjectives) against all words. The ratio drops as a text gets longer, because common words repeat: 201 copies of
          the same word give 0.5%. Compare it only between texts of similar length.
        </P>
      </Section>

      <Section title="Words, sentences and characters in any language">
        <P>
          Words and sentences are found with the{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode text segmentation</Ext>{" "}
          rules that browsers use for word selection and line breaking, through{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Characters are counted the same way, as the characters a reader sees. Some examples:
        </P>
        <Table
          caption="How common inputs are counted"
          head={["Input", "Result", "Why"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Total Words 2, Longest Word e-mail", "Apostrophes and hyphens inside a word keep it whole"],
            [<C key="i">café</C>, "Total Words 1, Longest Word café (4 characters)", "Accented letters are letters, typed precomposed or with a combining accent"],
            [<C key="i">Привет мир</C>, "Total Words 2, Reading Time 1 minute", "Any script counts"],
            [<C key="i">你好世界，我是学生</C>, "Total Words 4", "Chinese, Japanese and Thai are split into words without spaces"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Total Words 5, Average Sentence Length 5.0 words", "A decimal point or an abbreviation does not end a sentence"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Total Words 7, Average Sentence Length 3.5 words", "Titles such as Mr. and Dr. do not end a sentence"],
            [<C key="i">😀 👍🏽</C>, "Characters 3, Characters (no spaces) 2", "An emoji, even with a skin tone, is one character"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Lines 3", "The trailing line break starts a third line"],
          ]}
        />
        <P>
          Because characters are counted as they appear on screen, the numbers can be lower than
          JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          or an HTML <C>maxlength</C> limit, which count UTF-16 code units, where an emoji takes 2
          or more. Sentence detection knows common English abbreviations; an unusual abbreviation
          followed by a capital letter may still start a new sentence.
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
      question: "What is the type-token ratio?",
      answer:
        "It is the number of unique words divided by the total number of words, shown as a percentage, a measure of vocabulary variety. It falls as a text gets longer, so compare it only between texts of similar length.",
    },
    {
      question: "Why is my word count different from my word processor's?",
      answer:
        "This tool uses Unicode word segmentation rather than splitting on spaces, so punctuation, dashes and symbols standing alone are not words, while don't and e-mail count as one word each. Chinese and Japanese text is split into dictionary words, where some word processors count every character as a word.",
    },
    {
      question: "How are emoji counted?",
      answer:
        "As one character each. The tool counts the characters you see (grapheme clusters), so an emoji, a flag or an emoji with a skin tone counts once, even though JavaScript's String length counts it as two or more.",
    },
  ],
};
