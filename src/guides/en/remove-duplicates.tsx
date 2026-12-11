import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Remove duplicate lines from a list",
  features: [
    "Remove repeated lines and keep the first occurrence",
    "Original line order preserved",
    "Case-insensitive by default, with a Case Sensitive option",
    "Counts of original lines, unique lines and duplicates removed",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Remove duplicate lines">
        <P>
          Paste your list into <strong>Input Text (one line per item)</strong> and press{" "}
          <strong>Remove Duplicates</strong>. Every line is one item. The tool walks through the
          lines from top to bottom, keeps a line the first time it sees it and drops every later
          copy. Nothing is sorted, so the result keeps the order of your original list.
        </P>
        <P>
          Above the result you get three counts: <strong>Original Lines</strong>,{" "}
          <strong>Unique Lines</strong> and <strong>Duplicates Removed</strong>. The cleaned list
          appears in <strong>Output (Duplicates Removed)</strong> with a copy button.{" "}
          <strong>Reset</strong> clears both fields.
        </P>
        <Pre label="Input">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Output (default, case-insensitive)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Here the counts read 6 original lines, 3 unique lines and 3 duplicates removed. Note that{" "}
          <C>Apple</C> on line 3 is dropped because <C>apple</C> came first: when two lines differ
          only in case, the spelling of the first one wins.
        </P>
      </Section>

      <Section title="Case-sensitive or not">
        <P>
          By default the comparison ignores case, so <C>Apple</C>, <C>apple</C> and{" "}
          <C>APPLE</C> count as the same item. Tick <strong>Case Sensitive</strong> to treat them
          as different lines. Changing the option clears the current result, so press the button
          again afterwards.
        </P>
        <Table
          caption="The same input with and without Case Sensitive"
          head={["Mode", "Output", "Original", "Unique", "Removed"]}
          rows={[
            ["Default", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Case Sensitive", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Ignoring case uses JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          on each line before comparing. That is a simple lowercase mapping, not full Unicode case
          folding, so a few pairs that people read as equal stay separate: <C>Straße</C> and{" "}
          <C>STRASSE</C> are two different lines, and so are the Turkish <C>İstanbul</C> and{" "}
          <C>istanbul</C>.
        </P>
      </Section>

      <Section title="What counts as a duplicate">
        <P>
          Apart from the case option, two lines must match character for character. The most
          common surprise is whitespace:
        </P>
        <List>
          <Item>
            <strong>Trailing and leading spaces count.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (with a trailing space) and <C>{" apple"}</C> (with a leading space)
            are three different lines, so nothing is removed. Clean the list with the{" "}
            <ToolLink id="whitespace-remover">whitespace remover</ToolLink> first and press Trim
            Lines, then remove duplicates.
          </Item>
          <Item>
            <strong>Blank lines are lines too.</strong> The first empty line is kept and later
            empty lines are removed like any other repeat. The input <C>a</C>, empty, <C>b</C>,
            empty, <C>c</C> gives <C>a</C>, empty, <C>b</C>, <C>c</C>: 5 original lines, 4 unique,
            1 removed.
          </Item>
          <Item>
            <strong>Only whole lines are compared.</strong> Commas, tabs and other separators
            inside a line are part of the line. To dedupe a comma-separated list, put one item on
            each line first.
          </Item>
        </List>
      </Section>

      <Section title="The same job in code">
        <P>
          When the list lives in a file or a script, these keep the first occurrence and the
          original order, like this tool:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> also removes duplicates, but it sorts the lines as well, and{" "}
          <C>uniq</C> on its own only removes repeats that sit next to each other.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The lines are compared in your browser. The tool makes no network request with your
          text and does not store it, so it is fine for email lists, wallet address lists or log
          lines you would rather not upload.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="line-sorter">Sort lines</ToolLink> from A to Z or Z to A once the
            list is unique.
          </Item>
          <Item>
            <ToolLink id="list-comparer">Compare two lists</ToolLink> to find items that are in
            one list but not the other.
          </Item>
          <Item>
            <ToolLink id="word-frequency">Count word frequency</ToolLink> when you want to know how
            often each item repeats, not only remove the repeats.
          </Item>
          <Item>
            <ToolLink id="text-comparer">Compare two texts</ToolLink> line by line to see what
            changed.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I remove duplicate lines from a list?",
      answer:
        "Paste the list with one item per line and press Remove Duplicates. The tool keeps the first occurrence of each line, removes later copies and keeps the original order.",
    },
    {
      question: "Is the comparison case-sensitive?",
      answer:
        "Not by default: Apple and apple count as the same line, and the first spelling is kept. Tick Case Sensitive to treat lines that differ only in case as different items.",
    },
    {
      question: "Why are some duplicates not removed?",
      answer:
        "Lines must match character for character, so a trailing or leading space makes two lines different. Trim the lines with a whitespace remover first, then remove duplicates again.",
    },
    {
      question: "Does removing duplicates change the order of my lines?",
      answer:
        "No. Lines stay in their original order and only later repeats are removed. Sort the result separately if you need it sorted.",
    },
  ],
};
