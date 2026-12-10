import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

/**
 * The A-Z, a-z and 0-9 rows of the ASCII table, as [character, 8-bit binary].
 * Exported so the tool's tests can check every row against the real encoder.
 */
export const asciiBinaryTable: ReadonlyArray<readonly [string, string]> = Array.from(
  uppercase + lowercase + digits,
  (char) => [char, toBits(char)] as const,
);

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Binary decoder: convert binary to text and text to binary",
  features: [
    "Decode binary (8-bit groups) to text",
    "Encode text to space-separated 8-bit binary",
    "UTF-8 support for accented letters, CJK characters and emoji",
    "Spaces and line breaks optional when decoding",
    "Clear errors for invalid digits, incomplete bytes and invalid UTF-8",
  ],
  body: (
    <>
      <Section title="Decode binary or encode text">
        <P>
          Pick a mode, paste your input and press the button. <strong>Decode</strong> turns a
          string of 0s and 1s into text: <C>01001000 01101001</C> becomes <C>Hi</C>.{" "}
          <strong>Encode</strong> goes the other way and writes every byte of your text as 8 binary
          digits, separated by single spaces.
        </P>
        <P>
          When decoding, spaces, tabs and line breaks are ignored, so <C>0100100001101001</C> and
          a bit dump split across several lines decode the same way. Text is handled as UTF-8, so
          accented letters, Chinese, Japanese or Korean characters and emoji convert in both
          directions, not only plain ASCII. The conversion runs in your browser; the tool does not
          send or store your input.
        </P>
      </Section>

      <Section title="How binary to text works">
        <P>
          Computers store text as bytes, and a byte is 8 bits. Decoding is three steps: split the
          bits into groups of 8, read each group as a number from 0 to 255, then decode that byte
          sequence as UTF-8 text. For plain ASCII each character is exactly one byte:
        </P>
        <Table
          caption="Decoding 01001000 01101001"
          head={["Binary", "Decimal", "Hex", "Character"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Characters outside ASCII need two to four bytes in UTF-8. The first bits of each byte
          say where it belongs: <C>0xxxxxxx</C> is a one-byte character, <C>110xxxxx</C>,{" "}
          <C>1110xxxx</C> and <C>11110xxx</C> start a two-, three- or four-byte character, and{" "}
          <C>10xxxxxx</C> marks a continuation byte. That is why the encoder can output more
          groups than your text has characters:
        </P>
        <Table
          caption="UTF-8 bytes of a few characters"
          head={["Character", "Code point", "Bytes", "Binary"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (Turkish dotless i)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          The byte layout is defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, section 3</Ext>.
          Encoding is simply the reverse: UTF-8 bytes first, then each byte padded to 8 binary
          digits.
        </P>
      </Section>

      <Section title="Errors you may see">
        <P>The decoder stops with a message instead of guessing when the input cannot be text:</P>
        <List>
          <Item>
            <strong>Invalid binary string. Only 0 and 1 are allowed.</strong> Something other than
            0, 1 or whitespace is in the input, such as a <C>2</C>, an <C>O</C> typed instead of a
            zero, or a comma between bytes. An empty input gives the same message.
          </Item>
          <Item>
            <strong>Binary string length must be a multiple of 8.</strong> The bit count does not
            split into whole bytes. The usual cause is a dropped leading zero:{" "}
            <C>1001000 01101001</C> has only 15 bits because <C>H</C> lost its first <C>0</C>. Pad
            each group back to 8 digits.
          </Item>
          <Item>
            <strong>These bytes are not valid UTF-8 text.</strong> The bits form whole bytes, but
            they do not decode as UTF-8, for example a lone <C>11101001</C> (a three-byte lead byte with nothing
            after it), a stray continuation byte like <C>10000000</C>, or an emoji cut short. Check
            for a missing or extra byte.
          </Item>
        </List>
      </Section>

      <Section title="ASCII binary table (A-Z, a-z, 0-9)">
        <P>
          Uppercase letters start with <C>010</C>, lowercase letters with <C>011</C>, and digits
          with <C>0011</C> followed by the digit in four bits. Upper and lower case differ in a
          single bit (value 32).
        </P>
        <Table
          caption="Binary codes of A-Z, a-z and 0-9"
          head={["Char", "Binary", "Char", "Binary", "Digit", "Binary"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Related encodings">
        <P>
          The same bytes can be written in other notations. Use the{" "}
          <ToolLink id="hex-text">hex to text converter</ToolLink> for two hex digits per byte,
          the <ToolLink id="base64-text">Base64 encoder and decoder</ToolLink> for compact
          text-safe transport. When the bits are a number rather than text,{" "}
          <ToolLink id="number-base">convert binary numbers to decimal or hex</ToolLink> with the
          number base converter. For dots and dashes instead of bits, try the{" "}
          <ToolLink id="morse-code">Morse code translator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert binary to text?",
      answer:
        "Choose Decode, paste the bits and press Decode. The tool removes whitespace, splits the bits into 8-bit bytes and decodes them as UTF-8, so 01001000 01101001 becomes Hi.",
    },
    {
      question: "What does 01001000 01101001 mean?",
      answer:
        "It is the word Hi. 01001000 is 72, the ASCII code of H, and 01101001 is 105, the code of i.",
    },
    {
      question: "Why must binary be a multiple of 8 bits?",
      answer:
        "Text is stored as bytes and each byte is 8 bits, so the decoder needs whole bytes. If the count is off, a group has usually lost a leading zero: pad it back to 8 digits.",
    },
    {
      question: "How do I convert text to binary?",
      answer:
        "Choose Encode, type or paste the text and press Encode. Each UTF-8 byte is written as 8 binary digits separated by a space, so A becomes 01000001.",
    },
    {
      question: "Does binary to text work with UTF-8 characters?",
      answer:
        "Yes. Encoding uses UTF-8, so é becomes 11000011 10101001 and 中 becomes three bytes, and decoding reads UTF-8 back. Bytes that are not valid UTF-8 produce an error instead of garbled text.",
    },
  ],
};
