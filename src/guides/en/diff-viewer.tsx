import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff Viewer: compare two texts line by line",
  features: [
    "Line-by-line diff with line numbers for both versions",
    "Word-by-word diff with inline highlighting",
    "Additions, deletions and unchanged counters",
    "Swap the original and modified text with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Compare two versions of a text">
        <P>
          Paste the old version into <strong>Original Text</strong> and the new one into{" "}
          <strong>Modified Text</strong>. Under <strong>Diff Mode</strong>, keep{" "}
          <strong>Line by Line</strong> (the default) or pick <strong>Word by Word</strong>, then
          press <strong>Compare</strong>. <strong>Swap</strong> exchanges the two inputs and{" "}
          <strong>Reset</strong> clears everything. Once a result is on screen, <strong>Swap</strong>{" "}
          and the mode buttons recompute it straight away, so it always matches the inputs and the
          selected mode.
        </P>
        <P>
          The result has two parts. <strong>Statistics</strong> counts additions, deletions and
          unchanged items (lines in line mode, words in word mode). <strong>Differences</strong>{" "}
          shows the merged view: added content in green, removed content in red, the rest as is.
        </P>
        <P>
          In line mode every row has four columns: the line number in the original, the line
          number in the modified text, a <C>+</C> or <C>-</C> marker, and the line itself. Here is
          a small config file where one value changed and one line was appended:
        </P>
        <Table
          caption="Line diff of two config files"
          head={["Original", "Modified", "", "Line"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          The statistics for this pair read <strong>Additions: 2</strong>,{" "}
          <strong>Deletions: 1</strong>, <strong>Unchanged: 2</strong>.
        </P>
      </Section>

      <Section title="How the diff is computed">
        <P>
          The tool finds the{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            longest common subsequence
          </Ext>{" "}
          (LCS) of the two inputs: the largest set of lines (or tokens) that appear in both, in the
          same order. Everything in the original that is not part of it is a deletion, everything
          in the modified text that is not part of it is an addition. This is the same idea behind
          the classic Unix{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>.
        </P>
        <P>A few consequences worth knowing when you read the output:</P>
        <List>
          <Item>
            There is no &quot;modified line&quot; type. A line that changed shows up as a removed
            line followed by an added line, as with <C>port=8080</C> and <C>port=9090</C> above.
          </Item>
          <Item>
            Lines are compared as exact strings. Case, indentation and trailing spaces all count,
            so <C>x</C> and <C>x</C> followed by two spaces give one deletion and one addition.
          </Item>
          <Item>
            The LCS table has one cell per pair of lines, so the work grows with the product of the
            two line counts. Files of a few thousand lines are fine; very large files make the page
            slow.
          </Item>
        </List>
      </Section>

      <Section title="Line by Line vs Word by Word">
        <P>
          <strong>Line by Line</strong> suits code, config files, CSV and anything else where the
          line is the unit of change. You get line numbers for both sides, which makes it easy to
          find a change in your editor.
        </P>
        <P>
          <strong>Word by Word</strong> splits both texts on runs of whitespace and diffs the
          resulting tokens, so it suits prose, commit messages and single long lines. The result is
          one block of text: removed words in red with a strikethrough, added words in green.
          Comparing <C>the quick brown fox</C> with <C>the quick red fox</C> marks{" "}
          <C>brown</C> as removed and <C>red</C> as added.
        </P>
        <P>
          The statistics count words only. That example reports <strong>Additions: 1</strong>,{" "}
          <strong>Deletions: 1</strong> and <strong>Unchanged: 3</strong>: <C>the</C>,{" "}
          <C>quick</C> and <C>fox</C>. The whitespace between words is still compared and kept in
          the output, so a change in spacing alone is highlighted but adds nothing to the counters:{" "}
          <C>a</C> and <C>b</C> separated by one space against the same words separated by two
          spaces reports 0 additions, 0 deletions and 2 unchanged. Word mode does not show line
          numbers. For character-level differences, such as
          one wrong letter in a hash or an ID, use the{" "}
          <ToolLink id="text-comparer">Text Comparer</ToolLink> in its character mode.
        </P>
      </Section>

      <Section title="Edge cases and surprises">
        <List>
          <Item>
            <strong>Trailing newline.</strong> The input is split on newlines, so text that ends
            with a newline has one extra, empty last line. Comparing <C>a</C>, <C>b</C> plus a
            final newline against the same two lines without it reports one deletion: an empty
            line 3.
          </Item>
          <Item>
            <strong>One empty side.</strong> An empty box has no lines. With an empty original and{" "}
            <C>hello</C> as the modified text you get a single addition and nothing else.
          </Item>
          <Item>
            <strong>Line endings.</strong> Browsers normalize the line breaks in a text box to LF,
            so a file with Windows CRLF endings and the same file with Unix LF endings compare as
            identical. To check line endings, use <C>git diff</C> or <C>file</C> on the command
            line.
          </Item>
          <Item>
            <strong>Editing after a compare.</strong> Typing in either box does not update the
            result; press <strong>Compare</strong> again. <strong>Swap</strong> and the mode
            buttons do update it: swapping <C>a</C> against <C>a</C>, <C>b</C> turns one addition
            into one deletion.
          </Item>
          <Item>
            <strong>Noise from formatting.</strong> Reformatted JSON or reordered lines show up as
            large changes. Format both sides the same way first with the{" "}
            <ToolLink id="json-formatter">JSON formatter</ToolLink>, strip stray spaces with the{" "}
            <ToolLink id="whitespace-remover">Whitespace Remover</ToolLink>, or sort both lists with
            the <ToolLink id="line-sorter">Line Sorter</ToolLink> when order does not matter.
          </Item>
        </List>
      </Section>

      <Section title="The same diff on the command line">
        <P>
          The line view carries the same information as a{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>
          . For the config example above, <C>diff -u a.conf b.conf</C> prints this hunk after its
          two file header lines:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git can diff any two files, tracked or not, with <C>--no-index</C>, and{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> gives the word view in a
          terminal:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Privacy and related tools">
        <P>
          The comparison runs entirely in your browser. The texts you paste are not uploaded or
          stored, so you can diff private config files or unpublished drafts.
        </P>
        <P>
          To compare two lists as sets (items only in A, only in B, or in both), use the{" "}
          <ToolLink id="list-comparer">List Comparer</ToolLink>. For deployed smart contracts, the{" "}
          <ToolLink id="bytecode-differ">Bytecode Differ</ToolLink> compares compiled code.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I compare two texts and see what changed?",
      answer:
        "Paste the old version into Original Text and the new version into Modified Text, choose Line by Line or Word by Word, and press Compare. Removed lines or words are shown in red, added ones in green, and the Statistics box counts additions, deletions and unchanged items.",
    },
    {
      question: "Why does a changed line appear as one deletion and one addition?",
      answer:
        "The diff is built from the longest common subsequence of the two texts, and two lines either match exactly or they do not. A line that changed is not in both texts, so it is listed as removed from the original and added in the modified text.",
    },
    {
      question: "Should I use line mode or word mode?",
      answer:
        "Use Line by Line for code, config files and data, where you want line numbers for both versions. Use Word by Word for prose or long single lines, where a change of one word would otherwise mark the whole line as different.",
    },
    {
      question: "Why does the diff show an empty line as removed?",
      answer:
        "The text is split on newlines, so a text that ends with a newline has an empty last line that the other version may not have. Remove the trailing newline from one side, or ignore that row.",
    },
    {
      question: "Is my text sent to a server?",
      answer:
        "No. The diff is computed in your browser and the texts are not uploaded or stored.",
    },
  ],
};
