import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Number base converter: decimal, binary, octal and hex",
  features: [
    "Convert between decimal, binary, octal and hexadecimal",
    "Live conversion: edit any of the four fields",
    "Uppercase hexadecimal output",
    "Copy each value with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert a number between bases">
        <P>
          The tool has four linked fields: <strong>Decimal (Base 10)</strong>,{" "}
          <strong>Binary (Base 2)</strong>, <strong>Octal (Base 8)</strong> and{" "}
          <strong>Hexadecimal (Base 16)</strong>. Type into any of them and the other three update
          as you type; there is no convert button. Each field has a copy button, and{" "}
          <strong>Reset</strong> sets all four back to <C>0</C>. Clearing a field does the same.
        </P>
        <Table
          caption="Example conversions"
          head={["Decimal", "Binary", "Octal", "Hexadecimal"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          Hexadecimal output is uppercase, and lowercase input is uppercased in its own field:
          typing <C>ff</C> shows <C>FF</C> and decimal <C>255</C>. A <C>0x</C> prefix in the hex
          field is accepted, so <C>0x1F</C> gives <C>31</C>.
        </P>
      </Section>

      <Section title="How positional bases work">
        <P>
          In a positional system each digit is multiplied by the base raised to the power of its
          position, counted from 0 on the right. The same value reads differently in each base:
        </P>
        <Pre label="1000 in each base">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          One hex digit is exactly four bits and one octal digit is three, which is why hex is
          the usual way to write bytes, addresses and colors, and octal survives in Unix file
          permissions such as <C>755</C>. The conversion uses JavaScript&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt">
            parseInt
          </Ext>{" "}
          with an explicit radix, and <C>Number.prototype.toString(radix)</C> for the output.
        </P>
      </Section>

      <Section title="Large numbers lose precision">
        <P>
          Values are stored as JavaScript numbers, which are 64-bit floating point. Integers are
          exact only up to{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>
          , 2<sup>53</sup> - 1 = <C>9007199254740991</C>. Beyond that the results are rounded
          without any warning:
        </P>
        <List>
          <Item>
            Decimal <C>9007199254740993</C> becomes <C>9007199254740992</C>, and its hex is shown
            as <C>20000000000000</C>.
          </Item>
          <Item>
            Hex <C>FFFFFFFFFFFFFFFF</C> (the largest 64-bit unsigned value) shows decimal{" "}
            <C>18446744073709552000</C>; the exact value is <C>18446744073709551615</C>.
          </Item>
        </List>
        <P>
          So do not use this tool for 64-bit IDs, <C>uint256</C> values, wei balances, private
          keys or hashes. For token amounts, the{" "}
          <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink> works with big integers.
        </P>
      </Section>

      <Section title="Input quirks to know">
        <P>
          Parsing stops at the first character that is not a digit of the field&apos;s base, and
          the rest is ignored rather than reported as an error. This catches people out:
        </P>
        <Table
          caption="How unusual input is read"
          head={["Field", "You type", "Read as", "Note"]}
          rows={[
            ["Decimal", <C key="i">12abc</C>, <C key="r">12</C>, "The decimal field is rewritten to 12"],
            ["Decimal", <C key="i">3.9</C>, <C key="r">3</C>, "No fractions; the decimal part is dropped"],
            ["Decimal", <C key="i">1e3</C>, <C key="r">1</C>, "Scientific notation is not understood"],
            ["Binary", <C key="i">1012</C>, <C key="r">5</C>, "The binary field keeps 1012 as typed"],
            ["Hexadecimal", <C key="i">1G</C>, <C key="r">1</C>, "The hex field keeps 1G as typed"],
            ["Binary", <C key="i">-101</C>, <C key="r">-5</C>, "Shown as -5 in decimal, octal and hex"],
          ]}
        />
        <P>
          The decimal field does not accept negative numbers or text that starts with a
          non-digit; the keystroke is ignored and the fields keep their last value. The binary,
          octal and hex fields accept a leading minus sign and show a signed result, not a
          two&apos;s complement bit pattern. If the other fields show a smaller number than you
          expect, check your input for a stray character, such as a <C>2</C> in a binary number.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Every conversion runs in your browser. The tool sends nothing over the network and
          stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Turn text into its hex or binary bytes with <ToolLink id="hex-text">hex to text</ToolLink>{" "}
            and <ToolLink id="binary-text">binary to text</ToolLink>.
          </Item>
          <Item>
            Work out octal file modes such as <C>755</C> with the{" "}
            <ToolLink id="chmod-calculator">chmod calculator</ToolLink>.
          </Item>
          <Item>
            Convert a hex color to RGB and HSL with the{" "}
            <ToolLink id="color-converter">color converter</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert decimal to hexadecimal?",
      answer:
        "Type the number into the Decimal (Base 10) field. The Hexadecimal (Base 16) field updates as you type, in uppercase: 255 becomes FF and 1000 becomes 3E8.",
    },
    {
      question: "Can I paste a hex value with a 0x prefix?",
      answer:
        "Yes. In the hexadecimal field, 0x1F is read as 31. The prefix stays in that field, uppercased as 0X1F, while the other fields show the converted value.",
    },
    {
      question: "Why is my large number wrong?",
      answer:
        "The tool uses JavaScript numbers, which are exact only up to 9007199254740991 (2^53 - 1). Larger values are rounded silently, so FFFFFFFFFFFFFFFF shows 18446744073709552000 instead of 18446744073709551615. Use a big-integer tool for 64-bit and 256-bit values.",
    },
    {
      question: "Does the converter support negative numbers or fractions?",
      answer:
        "Fractions are not supported: 3.9 is read as 3. The decimal field ignores a minus sign, but the binary, octal and hexadecimal fields accept one and show a signed value, so binary -101 becomes -5. It does not produce two's complement.",
    },
  ],
};
