import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "List compare: find differences between two lists",
  features: [
    "Items only in list 1, only in list 2 and in both lists",
    "One item per line, with surrounding spaces trimmed and empty lines ignored",
    "Duplicates listed once in every result",
    "Item count for each result",
    "One-click copy of each result",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Compare two lists">
        <P>
          Paste one list into <strong>List 1</strong> and another into <strong>List 2</strong>,
          one item per line, and press <strong>Compare Lists</strong>. You get three results, each
          with its item count and a copy button: <strong>Only in List 1</strong>,{" "}
          <strong>Only in List 2</strong> and <strong>In Both Lists</strong>.
        </P>
        <P>The rules are simple and exact:</P>
        <List>
          <Item>Each line is one item. Spaces and tabs at the start and end of a line are trimmed.</Item>
          <Item>Empty lines are ignored.</Item>
          <Item>
            Matching is exact and case-sensitive: <C>Bob@example.com</C> and{" "}
            <C>bob@example.com</C> are different items.
          </Item>
          <Item>
            Duplicates are removed from the results. Each result lists an item once, in the order
            it first appears in its list (In Both Lists follows the order of list 1).
          </Item>
        </List>
        <P>
          The comparison runs in your browser; the tool does not send or store your lists.
        </P>
      </Section>

      <Section title="How to compare two lists in 3 steps">
        <List ordered>
          <Item>Paste the first list into List 1, one item per line.</Item>
          <Item>Paste the second list into List 2.</Item>
          <Item>
            Press <strong>Compare Lists</strong>, then copy the result you need with the copy icon
            next to its heading. <strong>Reset</strong> clears both lists.
          </Item>
        </List>
      </Section>

      <Section title="Only in list 1, only in list 2, in both">
        <P>
          The three results are basic set operations. If A is list 1 and B is list 2,{" "}
          <strong>Only in List 1</strong> is the difference A minus B,{" "}
          <strong>Only in List 2</strong> is B minus A, and <strong>In Both Lists</strong> is the
          intersection of A and B. The two &quot;only&quot; results together form the symmetric
          difference: every item that is in exactly one of the lists.
        </P>
        <Pre label="Example">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          In a Venn diagram, <C>apple</C> sits in the left circle only, <C>grape</C> in the right
          circle only, and <C>banana</C> and <C>orange</C> in the overlap.
        </P>
      </Section>

      <Section title="Common uses">
        <P>
          Typical jobs: finding which newsletter subscribers are missing from a CRM export, which
          SKUs are in the warehouse report but not in the shop, or which usernames joined or left a
          group between two exports. Here is an email list with the usual mess, a stray space, a
          repeat and different letter case:
        </P>
        <Pre label="Email lists">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          The indented duplicate of <C>alice@example.com</C> is trimmed and listed once, but{" "}
          <C>Bob@example.com</C> and <C>bob@example.com</C> do not match because case differs. See
          the tips below for how to fix that.
        </P>
        <SubSection title="Comparing Excel or Google Sheets columns">
          <P>
            Select one column in your spreadsheet, copy it and paste it into List 1; do the same
            with the other column for List 2. Each cell arrives on its own line, and Windows line
            endings are handled because every line is trimmed. Copy one column at a time: if you
            copy several columns, each row is pasted as one line with tabs between the cells, and
            the whole row becomes a single item.
          </P>
        </SubSection>
        <SubSection title="Comparing wallet address lists">
          <P>
            Comparing an allowlist against token holders or airdrop claimers works the same way,
            with one catch. Ethereum addresses are often written in the mixed-case{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 checksum</Ext> format, while
            many exports use lowercase. <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> and its
            lowercase form are the same address but different text, so they do not match. Convert
            both lists to lowercase with the{" "}
            <ToolLink id="case-converter">case converter</ToolLink> first. To check or produce the
            checksummed form of a single address, use the{" "}
            <ToolLink id="address-checksum">address checksum tool</ToolLink>.
          </P>
        </SubSection>
      </Section>

      <Section title="Tips for clean results">
        <Table
          caption="Common problems and fixes"
          head={["Problem", "Fix"]}
          rows={[
            [
              "Same item with different letter case",
              <>
                <ToolLink id="case-converter">Normalize letter case</ToolLink> of both lists first
              </>,
            ],
            [
              "Comma-separated list on one line",
              "Replace each comma with a line break in your editor first; a whole line counts as one item",
            ],
            [
              "Results needed in alphabetical order",
              <>
                Paste the result into the <ToolLink id="line-sorter">line sorter</ToolLink>
              </>,
            ],
            [
              "Duplicates inside one list",
              <>
                The results are already deduplicated; to clean a single list, use{" "}
                <ToolLink id="remove-duplicates">remove duplicates</ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Only spaces at the ends of a line are trimmed. Spaces inside an item still count, so{" "}
          <C>New  York</C> with two spaces does not match <C>New York</C>.
        </P>
      </Section>

      <Section title="List compare vs text compare">
        <P>
          List compare ignores order and position: it only asks whether an item exists in the
          other list. That is what you want for sets of things such as emails, IDs or addresses.
          When order matters, for example two versions of a document, a contract or a config file,
          use the <ToolLink id="text-comparer">tool to compare texts where order matters</ToolLink>
          , which highlights added and removed words or characters in place.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I compare two lists and find the differences?",
      answer:
        "Paste each list into its box, one item per line, and press Compare Lists. Only in List 1 and Only in List 2 show the items missing from the other list, each with a count and a copy button.",
    },
    {
      question: "How do I find items that are in both lists?",
      answer:
        "After you press Compare Lists, the In Both Lists result shows every item that appears in both lists, once each, in the order of list 1. This is the intersection of the two lists.",
    },
    {
      question: "Is the comparison case-sensitive?",
      answer:
        "Yes. Items must match exactly, so Apple and apple are different. Convert both lists to the same case with the case converter first if case should not matter.",
    },
    {
      question: "Can I compare comma-separated lists?",
      answer:
        "Not directly: each line is one item, so a comma-separated line is treated as a single item. Replace the commas with line breaks first, for example with find and replace in your editor.",
    },
    {
      question: "How do I compare two Excel columns online?",
      answer:
        "Copy one column from Excel or Google Sheets and paste it into List 1, then paste the other column into List 2 and press Compare Lists. Each cell becomes one line; copy one column at a time, because a multi-column row is treated as a single item.",
    },
    {
      question: "Are duplicates removed?",
      answer:
        "Yes, in the results. If an item appears several times in a list, it is listed once in the result it belongs to. Your input is not changed.",
    },
  ],
};
