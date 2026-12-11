import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Reverse string: flip text backwards online",
  features: [
    "Reverse text character by character as you type",
    "Works on multi-line text",
    "Swap the reversed text back into the input",
    "Character and word counts for the input",
    "Copy the reversed text with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Reverse any text">
        <P>
          Type or paste into <strong>Input Text</strong> and the reversed version appears in{" "}
          <strong>Reversed Text</strong> as you type, with a copy button. There is no button to
          press. Below the two fields, <strong>Characters</strong> and <strong>Words</strong> show
          counts for the input.
        </P>
        <Pre label="Input Text → Reversed Text">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Here <strong>Characters</strong> shows 13 and <strong>Words</strong> shows 2. Words are
          counted as runs of text separated by spaces, tabs or line breaks, so punctuation stays
          part of the word it touches.
        </P>
        <List>
          <Item>
            <strong>Swap Input/Output</strong> copies the reversed text into the input, which
            reverses it again. Swapping <C>stressed</C> gives <C>desserts</C> in the input and{" "}
            <C>stressed</C> back in the output. The button is disabled while there is nothing to
            swap.
          </Item>
          <Item>
            <strong>Reset</strong> clears the input, and with it the output and the counts.
          </Item>
        </List>
      </Section>

      <Section title="What gets reversed">
        <P>
          The whole input is reversed as one string, including spaces, punctuation and line
          breaks. That means the order of lines flips as well as the letters inside them, and the
          order of words flips too. It does not reverse word order while keeping each word
          readable.
        </P>
        <Table
          caption="Examples of reversed text"
          head={["Input Text", "Reversed Text", "Note"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Punctuation and spaces move too"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "A palindrome: same letters, spaces land elsewhere"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "A semordnilap: another word backwards"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "The second line comes first"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Reversed per character, not per byte"],
          ]}
        />
        <P>
          The last row matters for hex data. Reversing <C>0x1234</C> character by character gives{" "}
          <C>4321x0</C>, which is not a byte swap: the bytes <C>12 34</C> in reverse order are{" "}
          <C>34 12</C>. If you are converting between big-endian and little-endian, reverse the
          bytes in pairs of hex digits instead.
        </P>
      </Section>

      <Section title="Emoji and accented letters">
        <P>
          The tool reverses the string by its UTF-16 code units, the units JavaScript strings are
          made of. Letters, digits and most symbols in common scripts are one code unit each and
          reverse cleanly. Two kinds of character are not:
        </P>
        <List>
          <Item>
            <strong>Emoji and other characters outside the Basic Multilingual Plane</strong> are
            stored as a pair of code units called a{" "}
            <Ext href="https://www.unicode.org/faq/utf_bom.html#utf16-2">surrogate pair</Ext>.
            Reversing swaps the two halves, so <C>a😀b</C> comes out as <C>b</C>, two broken
            halves, then <C>a</C>, and usually renders as replacement boxes instead of the emoji.
            The emoji also counts as 2 in <strong>Characters</strong>, so <C>a😀b</C> shows 4.
          </Item>
          <Item>
            <strong>Combining marks</strong> such as U+0301 (combining acute accent) follow the
            letter they decorate. If <C>café</C> is typed as <C>e</C> plus the combining accent,
            the accent ends up at the very start of the reversed text instead of on the{" "}
            <C>e</C>. The precomposed <C>é</C> (U+00E9) is a single code unit and reverses to{" "}
            <C>éfac</C> as expected.
          </Item>
        </List>
        <P>
          If you need to keep emoji, flags or accented letters intact, reverse by grapheme
          clusters, the units a reader sees as one character. The{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode text segmentation</Ext>{" "}
          rules define them, and JavaScript exposes them through{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          :
        </P>
        <Pre label="JavaScript: reverse by grapheme cluster">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="When reversed text is useful">
        <List>
          <Item>Checking whether a word or phrase is a palindrome.</Item>
          <Item>Producing test strings for parsers, search indexes and sort routines.</Item>
          <Item>Puzzles, word games and simple mirror-text effects.</Item>
        </List>
        <P>
          Reversing is not encryption or obfuscation: anyone can undo it with the same tool.
        </P>
      </Section>

      <Section title="Related text tools">
        <P>
          For another simple letter transform, try the{" "}
          <ToolLink id="rot13">ROT13 cipher</ToolLink>. To see the code units and escapes behind
          an emoji or accent, use the{" "}
          <ToolLink id="unicode-escape">Unicode escape encoder</ToolLink> or the{" "}
          <ToolLink id="hex-text">hex encoder</ToolLink>. To change capitalisation, use the{" "}
          <ToolLink id="case-converter">case converter</ToolLink>, and for word, sentence and
          reading-time statistics, the <ToolLink id="text-analyzer">text analyzer</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The text is reversed in your browser as you type. The tool makes no network request
          with your input and does not store it.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I reverse a string online?",
      answer:
        "Type or paste your text into Input Text. The reversed version appears in Reversed Text immediately, with a copy button. Swap Input/Output moves the result back into the input.",
    },
    {
      question: "Does it reverse words or letters?",
      answer:
        "Letters. The whole text is reversed character by character, including spaces and line breaks, so both the letters inside each word and the order of the words are flipped.",
    },
    {
      question: "Why do emoji turn into boxes when reversed?",
      answer:
        "Emoji are stored as two UTF-16 code units, and the tool reverses code units, so the two halves swap places and no longer form a valid character. Reversing by grapheme cluster with Intl.Segmenter keeps them intact.",
    },
    {
      question: "How do I check if a word is a palindrome?",
      answer:
        "Paste it and compare the input with the reversed text: racecar reverses to racecar. For phrases, remove spaces and punctuation and convert to one case first, because the text is reversed exactly as written, so never odd or even comes back as neve ro ddo reven.",
    },
  ],
};
