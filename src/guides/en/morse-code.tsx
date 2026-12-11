import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Morse code translator with audio",
  features: [
    "Translate text to Morse code",
    "Decode Morse code to text",
    "Letters, digits and 18 punctuation marks",
    "Play the Morse code as a 600 Hz tone",
    "Built-in A-Z and 0-9 reference chart",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Translate text to Morse code and back">
        <P>
          Choose <strong>Text to Morse</strong> or <strong>Morse to Text</strong>, type or paste
          your input and press <strong>Convert to Morse</strong> or{" "}
          <strong>Convert to Text</strong>. The result appears below with a copy button.{" "}
          <strong>Reset</strong> clears the input and the result and stops any playback. Below
          the tool, the <strong>Morse Code Reference</strong> lists the codes for A to Z and 0 to
          9.
        </P>
        <Pre label="Text to Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          The output uses <C>.</C> for a dot and <C>-</C> for a dash, one space between letters
          and <C>/</C> between words. Upper and lower case give the same code, because Morse has
          no case.
        </P>
        <P>
          Line breaks are kept. Each line is translated on its own, so text on several lines
          gives Morse on the same number of lines, and decoding that Morse restores the line
          breaks:
        </P>
        <Pre label="Two lines">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Decoding Morse code">
        <P>
          Write the code the same way: dots and dashes, a single space between letters, and{" "}
          <C>/</C> between words. Two spaces in a row also count as a word gap, and each line of
          Morse decodes to one line of text. The decoded text comes out in capitals.
        </P>
        <Table
          caption="Decoding examples"
          head={["Morse Code Input", "Text Output"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          A code that matches no character is shown as <C>?</C>, which makes typos easy to find.
          Only the ASCII period and hyphen are read as dot and dash. Codes copied from a page
          that uses the bullet <C>•</C> or the minus sign <C>−</C>, or separates letters with{" "}
          <C>|</C>, decode to <C>?</C>; replace those characters first.
        </P>
      </Section>

      <Section title="Supported characters">
        <P>
          The translator knows the 26 letters, the 10 digits and 18 punctuation marks:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. The letters, digits and most
          punctuation follow the international standard,{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>. A
          few of the symbols, such as <C>!</C>, <C>$</C>, <C>_</C> and <C>;</C>, are not in that
          recommendation but are widely used by radio amateurs.
        </P>
        <Table
          caption="Selected punctuation codes"
          head={["Character", "Code", "Character", "Code"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>When encoding, characters outside this set are left out without a warning:</P>
        <List>
          <Item>
            Accented letters, other scripts and symbols such as <C>#</C> are dropped, but the
            spaces around them still produce word gaps: <C># ok</C> becomes{" "}
            <C>/ --- -.-</C>.
          </Item>
          <Item>
            Prosigns are not supported. <C>SOS</C> is encoded as three letters with gaps,{" "}
            <C>... --- ...</C>, while radio operators send it as one unbroken signal.
          </Item>
        </List>
      </Section>

      <Section title="Listening to the code">
        <P>
          After converting text to Morse, press <strong>Play Audio</strong> to hear it; the button
          turns into <strong>Stop Audio</strong> while it plays. The sound is generated in the
          browser with the Web Audio API as a 600 Hz sine tone:
        </P>
        <List>
          <Item>a dot lasts 80 ms and a dash 240 ms, three times as long;</Item>
          <Item>the pause between the dots and dashes of one letter is 80 ms (1 unit);</Item>
          <Item>
            the pause between letters is 240 ms (3 units) and between words 560 ms (7 units). A
            line break plays as a word gap.
          </Item>
        </List>
        <P>
          These are the standard timings, and an 80 ms dot corresponds to a speed of 15 words per
          minute by the usual PARIS standard, so the playback also works for timing practice.
        </P>
      </Section>

      <Section title="How Morse code is structured">
        <P>
          Morse code gives frequent letters short codes: <C>E</C> is a single dot and <C>T</C> a
          single dash, while rarer letters like <C>Q</C> (<C>--.-</C>) take four elements.
          Timing carries the rest of the meaning: a dash is three dots long, the gap inside a
          letter is one dot, between letters three dots and between words seven dots. Written
          Morse replaces those gaps with spaces and slashes.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Translation and audio both run in your browser. The tool sends nothing over the network
          and stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="binary-text">Binary to text converter</ToolLink> for another code made of
            two symbols.
          </Item>
          <Item>
            <ToolLink id="rot13">ROT13 encoder</ToolLink> for a simple letter substitution.
          </Item>
          <Item>
            <ToolLink id="ascii-art">ASCII art generator</ToolLink> for large text banners.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I translate text to Morse code?",
      answer:
        "Choose Text to Morse, type the text and press Convert to Morse. Letters are separated by spaces and words by a slash, for example SOS becomes ... --- ...",
    },
    {
      question: "How do I decode Morse code?",
      answer:
        "Choose Morse to Text, enter dots and dashes with a space between letters and a slash between words, and press Convert to Text. Unknown codes are shown as a question mark.",
    },
    {
      question: "Does the translator keep line breaks?",
      answer:
        "Yes. Each line is translated separately, so Hello and World on two lines become .... . .-.. .-.. --- and .-- --- .-. .-.. -.. on two lines, and decoding gives HELLO and WORLD on two lines again.",
    },
    {
      question: "Can I hear the Morse code?",
      answer:
        "Yes. After converting text to Morse, press Play Audio. The code plays as a 600 Hz tone with 80 ms dots, about 15 words per minute, with the standard gaps of 1, 3 and 7 dot lengths. Stop Audio ends it.",
    },
    {
      question: "Which characters are supported?",
      answer:
        "The letters A to Z, the digits 0 to 9 and 18 punctuation marks: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Other characters, such as accented letters, are skipped when encoding, while line breaks are kept.",
    },
  ],
};
