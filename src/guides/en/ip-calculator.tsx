import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "IP address and subnet calculator",
  features: [
    "Subnet mask, wildcard mask, network and broadcast address from an IPv4 address and prefix",
    "First and last usable host, total addresses and usable host count",
    "RFC 3021 handling of /31 and /32",
    "Classful address class (A to E)",
    "Address type from the IANA special-purpose registry: private, CGNAT, documentation, loopback, link-local, multicast, reserved, broadcast or public",
    "Binary view of the address and the subnet mask",
  ],
  body: (
    <>
      <Section title="Calculate a subnet from an IP address">
        <P>
          Type an IPv4 address in <strong>IP Address</strong> and press <strong>Calculate</strong>.
          The prefix length can go straight into the address (<C>192.168.1.100/24</C>) or into{" "}
          <strong>CIDR Prefix (optional)</strong>. When both are filled in, the prefix written after
          the slash wins, and when neither is, the tool uses <C>/24</C>. So <C>8.8.8.8</C> on its
          own is calculated as <C>8.8.8.8/24</C>.
        </P>
        <P>The result is split into four boxes:</P>
        <List>
          <Item>
            <strong>Network Information</strong>: the address with its prefix, the subnet mask, the
            wildcard mask, the network and broadcast addresses and the classful IP class.
          </Item>
          <Item>
            <strong>Host Range</strong>: the first and last host, the total number of addresses in
            the block and how many of them are usable by hosts.
          </Item>
          <Item>
            <strong>Address Type</strong>: whether the address you typed is public or falls in a
            special-purpose block such as private, CGNAT, documentation or loopback space.
          </Item>
          <Item>
            <strong>Binary Representation</strong>: the address and the mask written as 32 bits in
            four dotted octets, so you can see where the network part ends.
          </Item>
        </List>
        <P>
          For <C>192.168.1.100/24</C> the binary view puts the two side by side. The 24 ones of the
          mask cover the first three octets, which are the network part; the last octet is the
          host part:
        </P>
        <Pre label="Binary Representation">{`
IP Address   11000000.10101000.00000001.01100100
Subnet Mask  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="How the numbers are worked out">
        <P>
          A prefix length <C>/n</C> means the first <C>n</C> of the 32 bits identify the network.
          Everything else follows from that, as described in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Subnet mask</strong>: <C>n</C> one bits followed by zeros. <C>/20</C> is{" "}
            <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Wildcard mask</strong>: the mask with every bit flipped, <C>0.0.15.255</C> for{" "}
            <C>/20</C>. Cisco ACLs and OSPF network statements take this form instead of a mask.
          </Item>
          <Item>
            <strong>Network address</strong>: the address AND the mask, so all host bits are zero.
          </Item>
          <Item>
            <strong>Broadcast address</strong>: the network address with all host bits set to one.
          </Item>
          <Item>
            <strong>Total addresses</strong>: <C>2^(32 - n)</C>. <strong>Usable hosts</strong> is
            that number minus 2, because the network and broadcast addresses are not assigned to
            hosts.
          </Item>
        </List>
        <Table
          caption="Example subnet calculations"
          head={["Input", "Mask", "Network", "Broadcast", "Host range", "Total / usable"]}
          rows={prefixRows}
        />
        <P>
          The address you type does not have to be the network address. <C>172.20.3.4/20</C> is a
          host inside <C>172.20.0.0/20</C>, and the tool reports that block.
        </P>
      </Section>

      <Section title="/31 and /32 are special">
        <P>
          Subtracting two addresses makes no sense for the smallest blocks, so the tool treats them
          the way routers do. A <C>/31</C> has two addresses and both are usable:{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> allows it on
          point-to-point links, where no broadcast address is needed. A <C>/32</C> is a single
          host route, used for loopback interfaces and in firewall rules. In both cases the first
          host is the network address and the last host is the broadcast address.
        </P>
        <P>
          A <C>/30</C> is the classic point-to-point block: four addresses, two of them usable.
          Using <C>/31</C> instead saves half the space on every link.
        </P>
      </Section>

      <Section title="Address class and address type">
        <P>
          The <strong>IP Class</strong> comes from the first octet under the old classful scheme:
          A below 128, B from 128 to 191, C from 192 to 223, D (multicast) from 224 to 239 and E
          (reserved) from 240 up. CIDR replaced classes for routing, so the class only tells you
          the default mask an old system would assume. A <C>10.1.2.3/16</C> network is still
          reported as Class A.
        </P>
        <P>
          <strong>Address Type</strong> looks at the address you entered (not the rest of the
          block) and checks it against the{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            IANA IPv4 special-purpose address registry
          </Ext>{" "}
          and the multicast range:
        </P>
        <Table
          caption="Address types the calculator recognizes"
          head={["Shown as", "Range", "Defined in"]}
          rows={[
            ["This network", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Private (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Shared address space (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Private (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["IETF protocol assignments", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Documentation (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Private (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Benchmarking", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Documentation (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Documentation (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Reserved", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Limited broadcast", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Public", "everything else", ""],
          ]}
        />
        <P>
          Anything other than Public is not ordinary internet unicast space. For example{" "}
          <C>100.64.1.1</C> shows as <C>Shared address space (CGNAT)</C>, the range carriers use
          behind their NAT, <C>192.0.2.10</C> shows as <C>Documentation (192.0.2.0/24)</C> and{" "}
          <C>0.0.0.0</C> shows as <C>This network</C>. A few small blocks the registry lists as
          globally reachable, such as the AS112 blocks, are reported as Public.
        </P>
      </Section>

      <Section title="Input rules and errors">
        <List>
          <Item>
            IPv4 only. An IPv6 address such as <C>2001:db8::1</C> gives{" "}
            <C>Invalid IP address format. Use format: x.x.x.x</C>; with a prefix like{" "}
            <C>/64</C> you get <C>CIDR must be between 0 and 32</C> first.
          </Item>
          <Item>
            The address needs exactly four octets from 0 to 255, written with decimal digits
            only. <C>192.168.1/24</C>, <C>192.168.1.300</C> and <C>192.168.1.1abc</C> are
            rejected with the same format error. The prefix must be digits too:{" "}
            <C>10.1.2.3/24abc</C> gives <C>CIDR must be between 0 and 32</C>.
          </Item>
          <Item>
            Leading zeros are read as decimal: <C>010.000.000.001/8</C> is <C>10.0.0.1</C>. Some
            system functions such as <C>inet_aton</C> read a leading zero as octal, so avoid zero
            padding in configuration files.
          </Item>
          <Item>
            An empty field gives <C>Please enter an IP address</C>. <strong>Reset</strong> clears
            both fields and the result.
          </Item>
        </List>
        <P>
          The calculation is plain bit arithmetic in your browser. The address is not sent
          anywhere, so you can paste internal ranges safely.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          To list the CIDR blocks for a start and end address, or to split a block into smaller
          subnets, use the <ToolLink id="cidr-calculator">CIDR calculator</ToolLink>. To convert a
          single octet or a mask between binary, decimal and hex, use the{" "}
          <ToolLink id="number-base">number base converter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I find the network address of an IP?",
      answer:
        "Apply the subnet mask to the address with a bitwise AND, which sets all host bits to zero. For 172.20.3.4/20 the mask is 255.255.240.0 and the network address is 172.20.0.0. Enter the address and prefix in the calculator to get it directly.",
    },
    {
      question: "How many usable hosts are in a /24?",
      answer:
        "A /24 has 256 addresses. The network address and the broadcast address are reserved, which leaves 254 usable hosts, for example 192.168.1.1 to 192.168.1.254 in 192.168.1.0/24.",
    },
    {
      question: "Why does a /31 show 2 usable hosts?",
      answer:
        "RFC 3021 allows /31 networks on point-to-point links, where no network or broadcast address is needed, so both addresses can be assigned. The calculator follows that rule for /31 and treats a /32 as one usable host.",
    },
    {
      question: "What is a wildcard mask?",
      answer:
        "It is the subnet mask with every bit inverted: 0 bits mark the part that must match and 1 bits the part that can vary. For a /24 the mask is 255.255.255.0 and the wildcard mask is 0.0.0.255. Cisco access lists and OSPF configuration use it.",
    },
    {
      question: "Does the calculator support IPv6?",
      answer:
        "No. It works with IPv4 addresses and prefixes from /0 to /32. An IPv6 address is rejected with an invalid format error.",
    },
  ],
};
