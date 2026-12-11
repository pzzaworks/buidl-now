import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (point-to-point)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "CIDR calculator: ranges, blocks and subnet splits",
  features: [
    "Convert a CIDR block to its first and last address, subnet mask and size",
    "Convert a start and end IPv4 address to the smallest list of CIDR blocks",
    "Split a CIDR block into equal subnets with a longer prefix, paged 256 at a time",
    "Usable host count for each subnet, with /31 and /32 handled",
    "Quick reference of common prefix sizes",
  ],
  body: (
    <>
      <Section title="Three CIDR conversions in one place">
        <P>The calculator has three independent panels. Each one has its own button:</P>
        <List>
          <Item>
            <strong>CIDR to IP Range</strong>: enter a block such as <C>10.0.0.0/8</C> and press{" "}
            <strong>Convert to Range</strong> to get the <strong>Start IP</strong>,{" "}
            <strong>End IP</strong>, <strong>Subnet Mask</strong> and{" "}
            <strong>Total Addresses</strong>.
          </Item>
          <Item>
            <strong>IP Range to CIDR</strong>: enter a start and an end address and press{" "}
            <strong>Convert to CIDR</strong> to get the list of blocks that covers exactly that
            range.
          </Item>
          <Item>
            <strong>Split CIDR into Smaller Subnets</strong>: enter a block and a{" "}
            <strong>New Prefix</strong> and press <strong>Split Subnet</strong> to list every
            subnet of that size inside the block.
          </Item>
        </List>
        <P>
          Errors from any panel appear in one banner at the top of the tool, and{" "}
          <strong>Reset All</strong> clears all three panels at once. Everything is computed in
          your browser with 32-bit integer arithmetic; no address leaves the page.
        </P>
      </Section>

      <Section title="CIDR notation in short">
        <P>
          A CIDR block is an IPv4 address followed by a prefix length:{" "}
          <C>192.168.1.0/24</C> means the first 24 bits are fixed and the last 8 can take any
          value, which gives 2^8 = 256 addresses. The format is defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Each step down in
          prefix length doubles the block, and a block always starts on a multiple of its own
          size.
        </P>
        <Table
          caption="Common IPv4 prefix sizes"
          head={["Prefix", "Subnet mask", "Addresses", "Usable hosts"]}
          rows={prefixRows}
        />
        <P>
          The tool shows a shorter version of this table under <strong>Quick Reference</strong>.
          Usable hosts are the total minus the network and broadcast addresses, except for{" "}
          <C>/31</C>, where <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext>{" "}
          lets both addresses be used on point-to-point links, and <C>/32</C>, a single host.
        </P>
      </Section>

      <Section title="CIDR to IP range">
        <P>
          The address part does not have to be the start of the block. The tool masks off the
          host bits first, so a host address shows the block it belongs to:
        </P>
        <Pre label="Convert to Range">{`
192.168.1.77/26

Start IP         192.168.1.64
End IP           192.168.1.127
Subnet Mask      255.255.255.192
Total Addresses  64
`}</Pre>
        <P>
          Without a slash and a prefix the input is rejected with{" "}
          <C>Invalid CIDR notation. Use format: x.x.x.x/prefix</C>. The address needs four octets
          from 0 to 255 written in plain decimal digits, so <C>192.168.1.1abc/24</C> is rejected
          too, and the prefix must be between 0 and 32.
        </P>
      </Section>

      <Section title="IP range to CIDR blocks">
        <P>
          Firewall rules, cloud security groups and allow lists often accept CIDR blocks only. When
          a range does not line up with a power-of-two boundary, it takes several blocks to cover
          it. The tool walks from the start address and each time picks the largest aligned block
          that still fits before the end address:
        </P>
        <Pre label="Convert to CIDR: 10.0.0.5 to 10.0.0.20">{`
CIDR Blocks (5)
10.0.0.5/32 (1 address)
10.0.0.6/31 (2 addresses)
10.0.0.8/29 (8 addresses)
10.0.0.16/30 (4 addresses)
10.0.0.20/32 (1 address)
`}</Pre>
        <P>
          The five blocks add up to the 16 addresses from <C>.5</C> to <C>.20</C>, with no gaps and
          no overlap. An aligned range collapses to a single block: <C>192.168.0.0</C> to{" "}
          <C>192.168.3.255</C> gives <C>192.168.0.0/22 (1,024 addresses)</C>. Ranges can cross any
          boundary, including the middle of the address space: <C>127.255.255.254</C> to{" "}
          <C>128.0.0.1</C> gives <C>127.255.255.254/31</C> and <C>128.0.0.0/31</C>, and the whole
          space from <C>0.0.0.0</C> to <C>255.255.255.255</C> is <C>0.0.0.0/0</C>. A start address
          higher than
          the end gives <C>Invalid IP range</C>, and leaving either field empty gives{" "}
          <C>Please enter both start and end IP addresses</C>.
        </P>
      </Section>

      <Section title="Split a block into subnets">
        <P>
          Splitting is how you carve an address plan: a VPC into per-zone subnets, a site block
          into VLANs. Going from prefix <C>/p</C> to <C>/n</C> produces 2^(n - p) subnets of 2^(32
          - n) addresses each. Each line shows the subnet, its first and last address and its
          usable host count:
        </P>
        <Pre label="Split Subnet: 10.0.0.0/16 into /18">{`
Resulting Subnets (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16,382 usable)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16,382 usable)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16,382 usable)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16,382 usable)
`}</Pre>
        <List>
          <Item>
            The new prefix must be longer than the current one. Splitting a <C>/24</C> into{" "}
            <C>/24</C> returns{" "}
            <C>Invalid CIDR or prefix. New prefix must be larger than current prefix.</C>
          </Item>
          <Item>
            An empty <strong>New Prefix</strong> gives <C>Please enter a valid prefix length</C>.
          </Item>
          <Item>
            A host address is first reduced to its network: <C>10.0.0.77/24</C> split into{" "}
            <C>/25</C> gives <C>10.0.0.0/25</C> and <C>10.0.0.128/25</C>, 126 usable each.
          </Item>
          <Item>
            Splitting into <C>/31</C> counts 2 usable addresses per subnet, following RFC 3021.
          </Item>
          <Item>
            Large splits are shown 256 subnets per page. Splitting <C>10.0.0.0/8</C> into{" "}
            <C>/30</C> gives <C>Resulting Subnets (4,194,304)</C> and starts with{" "}
            <C>Showing 1 to 256 of 4,194,304</C>; use <strong>Previous</strong>,{" "}
            <strong>Next</strong> or the <strong>Page</strong> field (1 to 16,384 here) to move
            through the list. Page 16,384 ends at <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Cloud providers reserve some addresses in every subnet on top of the network and
          broadcast addresses. AWS, for example,{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            reserves five per subnet
          </Ext>
          , so a <C>/24</C> there has 251 usable addresses, not 254.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          For a single address with its wildcard mask, address class, address type and binary
          view, use the <ToolLink id="ip-calculator">IP address calculator</ToolLink>. To check a
          mask or an octet in binary or hex, use the{" "}
          <ToolLink id="number-base">number base converter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How many IP addresses are in a CIDR block?",
      answer:
        "2 to the power of (32 minus the prefix length). A /24 has 256 addresses, a /16 has 65,536 and a /8 has 16,777,216. Usable hosts are two fewer, except for /31 and /32.",
    },
    {
      question: "How do I convert an IP range to CIDR?",
      answer:
        "Enter the start and end address in IP Range to CIDR and press Convert to CIDR. The tool returns the shortest list of aligned blocks that covers the range exactly. For 10.0.0.5 to 10.0.0.20 that is 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 and 10.0.0.20/32.",
    },
    {
      question: "How do I split a /24 into smaller subnets?",
      answer:
        "Pick a longer prefix: a /25 gives 2 subnets of 128 addresses, a /26 gives 4 of 64 and a /27 gives 8 of 32. In the tool, enter 192.168.1.0/24 with New Prefix 26 to get 192.168.1.0/26, .64/26, .128/26 and .192/26, each with 62 usable hosts.",
    },
    {
      question: "What is the first and last IP of 10.0.0.0/8?",
      answer:
        "The first address is 10.0.0.0 and the last is 10.255.255.255, with subnet mask 255.0.0.0 and 16,777,216 addresses in total.",
    },
  ],
};
