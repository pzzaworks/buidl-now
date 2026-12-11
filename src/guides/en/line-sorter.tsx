import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Line sorter: sort lines alphabetically and remove duplicates",
  features: [
    "Sort lines in ascending (A to Z) or descending (Z to A) order",
    "Case-insensitive or case-sensitive comparison",
    "Remove duplicate lines, keeping the first occurrence",
    "Remove empty and whitespace-only lines",
    "Copy the sorted result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Sort a list of lines">
        <P>
          Paste your list into <strong>Input Text (one item per line)</strong>, pick a{" "}
          <strong>Sort Order</strong>, set the three options and press <strong>Sort Lines</strong>.
          The result appears in <strong>Sorted Output</strong> with a copy button. Nothing happens
          until you press the button, so you can change the options and sort again as often as you
          like. <strong>Reset</strong> clears both the input and the output.
        </P>
        <List>
          <Item>
            <strong>Ascending (A → Z)</strong> or <strong>Descending (Z → A)</strong> sets the
            direction. Ascending is selected when the page opens.
          </Item>
          <Item>
            <strong>Case Sensitive</strong> (off by default) decides whether <C>Apple</C> and{" "}
            <C>apple</C> count as the same text, both for sorting and for duplicate removal.
          </Item>
          <Item>
            <strong>Remove Duplicates</strong> (off by default) keeps only the first occurrence of
            each line.
          </Item>
          <Item>
            <strong>Remove Empty Lines</strong> (on by default) drops blank lines and lines that
            contain only spaces or tabs.
          </Item>
        </List>
        <P>
          The steps always run in the same order: empty lines are removed first, then duplicates,
          and only then are the remaining lines sorted.
        </P>
      </Section>

      <Section title="How the options change the result">
        <P>All four results below start from the same six lines, one of them blank:</P>
        <Pre label="Input">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Sorted output for each combination of options"
          head={["Options", "Sorted Output"]}
          rows={[
            ["Defaults (ascending, not case sensitive)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Remove Duplicates", <C key="o">Apple, banana, cherry</C>],
            ["Remove Duplicates + Case Sensitive", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Remove Duplicates + Descending (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          The output is one line per item; the table joins them with commas only to save space.
          A few details are worth knowing:
        </P>
        <List>
          <Item>
            With Case Sensitive off, lines that differ only in case are equal, so they stay in the
            order they had in the input: <C>Apple</C> came before <C>apple</C>, and{" "}
            <C>banana</C> before <C>Banana</C>.
          </Item>
          <Item>
            Duplicate removal keeps the spelling it saw first. <C>banana</C> appears before{" "}
            <C>Banana</C> in the input, so the lowercase one survives.
          </Item>
          <Item>
            With Case Sensitive on, the lowercase line comes before the capitalised one when they
            are otherwise the same. This is dictionary order, not the ASCII order of a plain{" "}
            <C>sort</C> command, where every capital letter comes before every lowercase letter.
          </Item>
        </List>
      </Section>

      <Section title="Sort order and collation">
        <P>
          Lines are compared with JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>
          , which follows the collation rules of your browser&apos;s language. These rules come
          from the{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>, so
          accented letters sort next to their base letter (<C>é</C> near <C>e</C>) instead of after{" "}
          <C>z</C>. Some languages have their own rules, such as Swedish placing <C>å</C> after{" "}
          <C>z</C>, so the exact order of non-English text can depend on the browser&apos;s
          language setting.
        </P>
      </Section>

      <Section title="Common surprises">
        <List>
          <Item>
            <strong>Numbers sort as text.</strong> The comparison is character by character, so{" "}
            <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> becomes <C>10</C>, <C>100</C>, <C>2</C>,{" "}
            <C>9</C>. Pad numbers with leading zeros (<C>002</C>, <C>009</C>, <C>010</C>) if you
            need numeric order.
          </Item>
          <Item>
            <strong>Leading spaces count.</strong> Lines are not trimmed, and a space sorts before
            letters, so <C>{"  zebra"}</C> lands above <C>apple</C>. Remove indentation first if it
            is not meaningful.
          </Item>
          <Item>
            <strong>Trailing spaces break duplicate removal.</strong> <C>apple</C> and{" "}
            <C>{"apple "}</C> (with a space at the end) are different lines, so both are kept.
          </Item>
          <Item>
            <strong>Blank lines go to the top.</strong> If you turn Remove Empty Lines off, an
            empty line sorts before everything else in ascending order: <C>b</C>, blank,{" "}
            <C>a</C> gives a blank first line followed by <C>a</C> and <C>b</C>.
          </Item>
          <Item>
            <strong>Empty input gives nothing.</strong> Sorting an empty box shows no output, and
            so does input that becomes empty after blank lines are removed.
          </Item>
        </List>
      </Section>

      <Section title="Related text tools">
        <List>
          <Item>
            To find which lines appear in one list but not another, use the{" "}
            <ToolLink id="list-comparer">list comparer</ToolLink>.
          </Item>
          <Item>
            To see what changed between two versions of a file, use the{" "}
            <ToolLink id="text-comparer">text comparer</ToolLink> or the{" "}
            <ToolLink id="diff-viewer">diff viewer</ToolLink>. Sorting both sides first hides
            changes that are only reordering.
          </Item>
          <Item>
            To count how often each word occurs in a text, use{" "}
            <ToolLink id="word-frequency">word frequency</ToolLink>.
          </Item>
          <Item>
            To normalise case before sorting, run the lines through the{" "}
            <ToolLink id="case-converter">case converter</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          Sorting, deduplication and blank-line removal all happen in your browser. The tool does
          not send your list anywhere and does not store it, so it is fine for lists of email
          addresses, hostnames or wallet addresses, as long as you trust the device you are on.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I sort lines alphabetically?",
      answer:
        "Paste your text with one item per line, keep Ascending (A → Z) selected and press Sort Lines. Choose Descending (Z → A) for reverse order. The result appears in Sorted Output with a copy button.",
    },
    {
      question: "How do I remove duplicate lines?",
      answer:
        "Tick Remove Duplicates before pressing Sort Lines. The first occurrence of each line is kept. With Case Sensitive off, lines that differ only in upper and lower case count as duplicates.",
    },
    {
      question: "Why does 10 come before 2?",
      answer:
        "The sorter compares lines as text, character by character, and the character 1 comes before 2. To sort numbers by value with this tool, pad them with leading zeros so they all have the same length.",
    },
    {
      question: "Why were two lines that look the same both kept?",
      answer:
        "Lines are compared exactly as written, so a trailing space, a tab or a different kind of space makes them different. With Case Sensitive on, a difference in capitalisation also keeps both lines.",
    },
  ],
};
