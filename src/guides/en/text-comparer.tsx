import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Text Compare: find the differences between two texts",
  features: [
    "Word-level diff for prose, emails and contracts",
    "Character-level diff for IDs, hashes and one-letter typos",
    "Added text highlighted in green, removed text in red with strikethrough",
    "Additions, deletions and unchanged counters",
    "Runs in your browser, no account needed",
  ],
  body: (
    <>
      <Section title="Compare two texts online">
        <P>
          Paste the original text into the first box (<strong>Original Text</strong>) and the
          changed version into the second (<strong>Modified Text</strong>), pick{" "}
          <strong>Word Level</strong> or <strong>Character Level</strong>, and press{" "}
          <strong>Compare Texts</strong>. The result shows both versions merged into one: added
          text in green, removed text in red and struck through, and the rest unchanged. Above it,
          three counters report the number of additions, deletions and unchanged parts.
        </P>
        <P>
          It is free, needs no account, and the comparison runs in your browser: the tool does not
          send or store the texts you paste.
        </P>
      </Section>

      <Section title="How to compare two texts">
        <List ordered>
          <Item>Paste the original text into <strong>Original Text</strong>.</Item>
          <Item>Paste the changed text into <strong>Modified Text</strong>.</Item>
          <Item>
            Choose <strong>Word Level</strong> (the default) or <strong>Character Level</strong>.
          </Item>
          <Item>
            Press <strong>Compare Texts</strong>. If you switch modes afterwards, press it again to
            recompute.
          </Item>
          <Item>
            Read the <strong>Differences</strong> box (green for added, red struck through for
            removed) and the <strong>Additions</strong>, <strong>Deletions</strong> and{" "}
            <strong>Unchanged</strong> counters.
          </Item>
        </List>
      </Section>

      <Section title="Word, character or line diff: which one to use">
        <P>
          The mode decides what counts as one unit of change. Pick the one that matches how your
          text is structured:
        </P>
        <Table
          caption="Diff modes and what they are best for"
          head={["Mode", "Best for", "Example"]}
          rows={[
            ["Word (this tool)", "Prose, emails, contracts, release notes", <C key="w">brown fox</C>],
            ["Character (this tool)", "IDs, hashes, one-letter typos, spelling", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer">Line (Diff Viewer)</ToolLink>,
              "Source code, config files, CSV, formatted JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Word mode">
          <P>
            Word mode splits the text into words and runs of whitespace and compares those tokens.
            A changed word is shown as the old word removed and the new word added, which is how
            people read edits to sentences. Punctuation stays attached to its word, so{" "}
            <C>grey.</C> and <C>gray.</C> are two different words.
          </P>
        </SubSection>
        <SubSection title="Character mode">
          <P>
            Character mode compares one character at a time. Use it when the change is inside a
            word: a typo, a digit in an invoice number, a letter in a hash or an address. On whole
            sentences it can be noisy, because it also matches single letters that two different
            words happen to share.
          </P>
        </SubSection>
        <SubSection title="Line mode (Diff Viewer)">
          <P>
            This tool has no line mode. For code and config files use the{" "}
            <ToolLink id="diff-viewer">line-by-line diff with line numbers</ToolLink>: it marks each
            line as added (+) or removed (-) and numbers the lines of both versions, which is what
            you want when a file has hundreds of lines and only a few changed.
          </P>
        </SubSection>
      </Section>

      <Section title="Reading the result">
        <P>
          Green text exists only in the modified version (an addition). Red, struck-through text
          exists only in the original (a deletion). Everything else is unchanged and appears once.
          When a word is replaced, the removed word is shown first, then the added one.
        </P>
        <P>
          Here is a worked example in Word mode. Below, <C>[-x-]</C> stands for red struck-through
          text and <C>{"{+x+}"}</C> for green text:
        </P>
        <Pre label="Word mode">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          The counters count parts, not lines or characters of text. In Word mode a part is one
          word or one run of whitespace, so the 15 unchanged parts are 7 words plus the 8 spaces
          between them. In Character mode every character is a part. The same short pair shows the
          difference between the modes:
        </P>
        <Pre label="Word vs character">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Word mode reports two replaced words (2 additions, 2 deletions). Character mode pinpoints
          the exact letters: one removed <C>u</C>, one <C>e</C> replaced by <C>a</C> (1 addition, 2
          deletions). For an ID such as <C>INV-2024-0042</C> against <C>INV-2024-0043</C>,
          Character mode shows <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Compare files, lists, code and web pages">
        <SubSection title="Two text files">
          <P>
            The tool does not open files. Open each file in an editor, copy its content and paste
            it into the two boxes. That works for any plain-text format: .txt, .md, .csv, logs,
            subtitles. Word or PDF documents need their text copied out first.
          </P>
        </SubSection>
        <SubSection title="Two lists (order does not matter)">
          <P>
            A text diff cares about order: the same items in a different order show up as changes.
            To find which emails, SKUs or addresses are missing from one list, use{" "}
            <ToolLink id="list-comparer">compare two lists</ToolLink> instead. It returns the items
            only in list 1, only in list 2 and in both.
          </P>
        </SubSection>
        <SubSection title="Code and config files">
          <P>
            Code is organized in lines, so a line diff is easier to review. Use the{" "}
            <ToolLink id="diff-viewer">Diff Viewer</ToolLink>. For compiled smart contracts, the{" "}
            <ToolLink id="bytecode-differ">Bytecode Differ</ToolLink> compares EVM bytecode and
            separates the compiler metadata at the end, which often differs even when the logic is
            the same.
          </P>
        </SubSection>
        <SubSection title="Two web pages">
          <P>
            The tool does not fetch URLs. Copy the visible text of each page (or its page source, if
            you care about the markup) and paste both versions. Copying the source of two
            deployments is a quick way to spot a changed meta tag or script.
          </P>
        </SubSection>
        <SubSection title="JSON and XML">
          <P>
            Two JSON or XML documents with the same data can differ only in spacing and line breaks.
            Run both through the <ToolLink id="json-formatter">JSON formatter</ToolLink> or the{" "}
            <ToolLink id="xml-formatter">XML formatter</ToolLink> first so they share one layout,
            then compare the formatted output, ideally line by line in the Diff Viewer.
          </P>
        </SubSection>
      </Section>

      <Section title="Private by design: processed in your browser">
        <P>
          The comparison is plain JavaScript running in the page. The tool makes no network
          request with your text, does not save it and does not create share links, so drafts,
          contracts or customer data you paste are not sent to or stored by the tool. There is no
          login and nothing to install. Closing or reloading the tab clears both boxes.
        </P>
      </Section>

      <Section title="How the comparison works">
        <P>
          The tool computes the{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            longest common subsequence
          </Ext>{" "}
          (LCS) of the two token lists: words and whitespace runs in Word mode, characters in
          Character mode. Tokens in that common subsequence are unchanged. Tokens of the original
          that are not in it are deletions, and tokens of the modified text that are not in it are
          additions. This is the same idea behind the classic{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext> utility, applied to words or
          characters instead of lines. Matching is exact, so case and spacing count.
        </P>
      </Section>

      <Section title="Limits worth knowing">
        <List>
          <Item>
            <strong>Size.</strong> LCS fills a table with one cell per pair of tokens, so the work
            grows with the product of the two lengths. Two 5,000-character texts in Character mode
            mean about 25 million cells. Pages of text are fine; very large inputs get slow and can
            freeze the tab. Word mode handles longer texts than Character mode.
          </Item>
          <Item>
            <strong>No ignore options.</strong> There is no ignore-case or ignore-whitespace
            switch: <C>Hello</C> and <C>hello</C> differ, and so do one and two spaces. Normalize
            both texts first with the <ToolLink id="case-converter">case converter</ToolLink> or
            the <ToolLink id="whitespace-remover">whitespace remover</ToolLink>.
          </Item>
          <Item>
            <strong>No merge or saving.</strong> The tool shows differences; it does not merge
            versions, keep history or create links to a comparison.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I compare two texts online?",
      answer:
        "Paste the original into Original Text and the changed version into Modified Text, choose Word Level or Character Level, and press Compare Texts. Added text is shown in green, removed text in red with strikethrough, and counters show the number of additions, deletions and unchanged parts.",
    },
    {
      question: "Is my text uploaded or stored when I compare it?",
      answer:
        "No. The comparison runs as JavaScript in your browser. The tool does not send your text to a server, does not save it and creates no share links.",
    },
    {
      question: "What is the difference between word and character comparison?",
      answer:
        "Word mode compares whole words, so a changed word shows as one word removed and one added. Character mode compares single characters and pinpoints a changed letter or digit, which suits IDs, hashes and typos but is noisier on prose.",
    },
    {
      question: "Can I compare two files online?",
      answer:
        "Yes, by pasting their content: open each file, copy the text and paste it into the two boxes. The tool does not upload or open files itself. For code or config files, the Diff Viewer shows a line-by-line diff with line numbers.",
    },
    {
      question: "How do I compare two lists and find missing items?",
      answer:
        "Use the List Comparer, which ignores order and returns the items only in list 1, only in list 2 and in both. A text diff is order-sensitive, so it reports reordered items as changes.",
    },
    {
      question: "Can I compare two web pages?",
      answer:
        "Not by URL: the tool does not fetch pages. Copy the visible text or the page source of each page and paste both versions to see what changed.",
    },
    {
      question: "Is there a size limit?",
      answer:
        "There is no fixed limit, but the comparison builds a table whose size is the product of the two input lengths, in your browser. Pages of text compare quickly; very long inputs, especially in Character mode, get slow and can freeze the tab.",
    },
    {
      question: "Does it ignore case or extra spaces?",
      answer:
        "No. Matching is exact, so a change in letter case or in the number of spaces counts as a difference. Normalize both texts first with the case converter or the whitespace remover if those changes do not matter to you.",
    },
  ],
};
