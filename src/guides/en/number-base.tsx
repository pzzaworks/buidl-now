import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Number base converter: decimal, binary, octal and hex",
  features: [
    "Convert between decimal, binary, octal and hexadecimal",
    "Live conversion: edit any of the four fields",
    "Exact results for integers of any size",
    "Negative numbers in every base",
    "Flags invalid digits instead of guessing",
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
          Hexadecimal output is uppercase. The field you type in keeps your text as typed, so{" "}
          <C>ff</C> stays lowercase while decimal shows <C>255</C>. Each field also accepts its
          usual prefix, in either case: <C>0b</C> for binary, <C>0o</C> for octal and <C>0x</C>{" "}
          for hex. Binary <C>0b1010</C> gives <C>10</C>, octal <C>0o755</C> gives <C>493</C> and
          hex <C>0x1F</C> gives <C>31</C>.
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
          permissions such as <C>755</C>. The tool reads the digits one by one into a JavaScript{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          and writes the result with <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Large numbers stay exact">
        <P>
          Because the values are big integers rather than floating point numbers, there is no
          upper limit and no rounding, even past{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            Decimal <C>9007199254740993</C> converts to hex <C>20000000000001</C>.
          </Item>
          <Item>
            Hex <C>ffffffffffffffff</C>, the largest 64-bit unsigned value, gives decimal{" "}
            <C>18446744073709551615</C>.
          </Item>
          <Item>
            Sixty-four <C>F</C> digits, the largest <C>uint256</C>, give decimal{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          That makes the tool safe for 64-bit IDs, <C>uint256</C> values, hashes and private keys
          written as numbers. For token amounts with decimals, the{" "}
          <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink> handles the unit
          scaling.
        </P>
      </Section>

      <Section title="Negative numbers">
        <P>
          Every field accepts one leading minus sign, and the result keeps the sign in all four
          bases. Decimal <C>-255</C> shows binary <C>-11111111</C>, octal <C>-377</C> and hex{" "}
          <C>-FF</C>; binary <C>-101</C> shows <C>-5</C>. The minus goes before the prefix, as in{" "}
          <C>-0x1F</C>. The tool shows signed values, not a two&apos;s complement bit pattern.
        </P>
      </Section>

      <Section title="Invalid input">
        <P>
          Every character must be a digit of the field&apos;s base. When one is not, the tool
          names it below the field, clears the other three fields and keeps your text so you can
          fix it:
        </P>
        <Table
          caption="Messages for invalid input"
          head={["Field", "You type", "Message"]}
          rows={[
            ["Decimal", <C key="i">12abc</C>, <C key="m">“a” is not a valid base-10 digit</C>],
            ["Decimal", <C key="i">3.9</C>, <C key="m">“.” is not a valid base-10 digit</C>],
            ["Decimal", <C key="i">1e3</C>, <C key="m">“e” is not a valid base-10 digit</C>],
            ["Binary", <C key="i">1012</C>, <C key="m">“2” is not a valid base-2 digit</C>],
            ["Hexadecimal", <C key="i">1G</C>, <C key="m">“G” is not a valid base-16 digit</C>],
          ]}
        />
        <P>
          Fractions and scientific notation are not supported, so <C>3.9</C> and <C>1e3</C> are
          rejected rather than read as <C>3</C> or <C>1</C>. While you have typed only a minus
          sign or a prefix such as <C>0x</C>, the tool waits for digits without an error.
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
        "Yes. In the hexadecimal field, 0x1F is read as 31. The binary field accepts 0b and the octal field 0o in the same way. The prefix stays in the field you typed in, while the other fields show the converted value.",
    },
    {
      question: "Does it handle very large numbers?",
      answer:
        "Yes. The conversion uses BigInt, so there is no size limit and no rounding: hex ffffffffffffffff gives exactly 18446744073709551615, and 256-bit values convert exactly too.",
    },
    {
      question: "Does the converter support negative numbers or fractions?",
      answer:
        "Negative numbers are supported in every field: a leading minus sign gives a signed result in all bases, so decimal -255 becomes hex -FF and binary -101 becomes -5. It does not produce two's complement. Fractions are not supported, and 3.9 is reported as an invalid digit.",
    },
  ],
};
