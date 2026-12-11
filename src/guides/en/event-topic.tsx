import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Event Topic Calculator (topic0)",
  features: [
    "Full 32-byte topic0 hash from an event signature or a full Solidity declaration",
    "Shows the canonical signature that was hashed",
    "Updates as you type, with a Calculate button to recalculate",
    "Works for any event, including tuple and array parameters",
    "Copy the topic with one click",
  ],
  body: (
    <>
      <Section title="Calculate an event topic">
        <P>
          Type the event signature, for example <C>Transfer(address,address,uint256)</C>, or paste
          the declaration from the contract, such as{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, into
          the <strong>Event Signature</strong> field. As you type, the{" "}
          <strong>Canonical signature</strong> field shows the string that is hashed and the{" "}
          <strong>Event Topic (Topic0 - 32 bytes)</strong> field shows the topic, each with a copy
          button. <strong>Calculate</strong> recalculates and <strong>Reset</strong> clears
          everything.
        </P>
        <P>
          Input that cannot be parsed shows an error instead of a topic. A bare name like{" "}
          <C>Transfer</C> gives{" "}
          <em>
            Not a valid event signature. Use a form like Transfer(address,address,uint256) or event
            Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          The signature is parsed with{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem&apos;s parseAbiItem</Ext> and hashed
          with <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> in your browser.
          No network request is made.
        </P>
      </Section>

      <Section title="What topic0 is">
        <P>
          Each log an EVM contract emits carries up to four 32-byte <strong>topics</strong> and a{" "}
          <strong>data</strong> field. For a normal (non-anonymous) Solidity event, the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            ABI specification
          </Ext>{" "}
          puts the Keccak-256 hash of the event signature in topic0, the{" "}
          <C>indexed</C> parameters in topics 1 to 3, and the other parameters ABI-encoded in
          data. An ERC-20 transfer of 10^18 base units from{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> to{" "}
          <C>0x1111111111111111111111111111111111111111</C> looks like this:
        </P>
        <Pre label="ERC-20 Transfer log">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Nodes index topics, so topic0 is how you ask for &quot;every Transfer event&quot; without
          reading every log. Unlike a function selector, which keeps only the first 4 bytes, the
          topic is the whole 32-byte hash.
        </P>
        <SubSection title="Indexed parameters and anonymous events">
          <List>
            <Item>
              A non-anonymous event can have up to three <C>indexed</C> parameters. An{" "}
              <C>anonymous</C> event has no topic0 at all and can index four, which also means it
              cannot be filtered by signature.
            </Item>
            <Item>
              An indexed value type (<C>address</C>, <C>uint256</C>, <C>bool</C>, <C>bytes32</C>...)
              is stored left-padded to 32 bytes, as in topics[1] above.
            </Item>
            <Item>
              An indexed reference type (<C>string</C>, <C>bytes</C>, arrays, structs) is stored as
              the Keccak-256 hash of its value, so the original cannot be read back from the log. An
              indexed <C>string</C> holding <C>hello</C> is the topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, which the{" "}
              <ToolLink id="keccak-hash">Keccak-256 tool</ToolLink> gives for that text.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topics of common token events">
        <Table
          caption="topic0 of ERC-20, ERC-721 and ERC-1155 events"
          head={["Event signature", "Standards", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20 and ERC-721 <C>Transfer</C> have the same signature and therefore the same
          topic0. The difference is in what is indexed: ERC-721 indexes the token id, so its
          Transfer log has four topics and empty data, while ERC-20&apos;s has three topics and the
          amount in data. Check the topic count before decoding a log matched only on topic0.
        </P>
      </Section>

      <Section title="The canonical signature the ABI hashes">
        <P>
          topic0 is the hash of the canonical signature: the event name and the comma-separated
          parameter types, with no <C>event</C> keyword, no <C>indexed</C>, no parameter names
          and no spaces. Hashing the declaration as raw text gives a different, useless hash; the
          text <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>{" "}
          hashes to <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. The
          tool therefore parses the input and rebuilds the canonical signature first, so all of
          these give <C>Transfer(address,address,uint256)</C> and the correct topic{" "}
          <C>0xddf252ad...523b3ef</C>:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, because <C>uint</C> is expanded to{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Inline tuples are expanded too: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          becomes <C>OrderFilled((address,uint256)[],bytes32)</C>, topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          The tool cannot see your type definitions, so a struct written by name, as in{" "}
          <C>event Deposited(Order order)</C>, gives{" "}
          <em>
            Unknown type &quot;Order&quot;. Write a struct as a tuple of its member types, such as
            (address,uint256), and an enum as uint8.
          </em>{" "}
          Write contract types as <C>address</C> too. A <C>function</C> or <C>error</C>{" "}
          declaration is refused with a pointer to the function selector tool. The name stays
          case-sensitive.
        </P>
      </Section>

      <Section title="Filter logs by topic">
        <P>
          With raw JSON-RPC, pass topics to{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          by position. <C>null</C> matches anything, and an address topic is the address padded to
          32 bytes. This filter returns Transfer logs where the sender is{" "}
          <C>0xd8dA...6045</C>:
        </P>
        <Pre label="eth_getLogs params">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem computes the topic for you, and its <C>toEventSelector</C> also accepts a full
          declaration, which it normalises before hashing:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          In Solidity, a non-anonymous event exposes its topic as <C>Transfer.selector</C>, a{" "}
          <C>bytes32</C>. In ethers v6, <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          returns the same hash but hashes the text as it is, so it needs the canonical form; copy it
          from the <strong>Canonical signature</strong> field.
        </P>
        <P>
          To decode the non-indexed values in a log&apos;s data, paste it into the{" "}
          <ToolLink id="abi-encoder">ABI decoder</ToolLink> with their types. For the 4-byte
          selectors of functions and errors, use the{" "}
          <ToolLink id="function-selector">function selector calculator</ToolLink>. More tools are
          in the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is topic0 in an Ethereum log?",
      answer:
        "For a non-anonymous Solidity event, topic0 is the Keccak-256 hash of the event's canonical signature, such as Transfer(address,address,uint256). It identifies which event a log is, so you can filter logs by it. Indexed parameters follow in topics 1 to 3.",
    },
    {
      question: "What is the ERC-20 Transfer event topic?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, the keccak256 hash of Transfer(address,address,uint256). ERC-721 Transfer has the same signature and the same topic0, but indexes the token id, so its logs have four topics instead of three.",
    },
    {
      question: "Why does my event topic not match the logs?",
      answer:
        "Check the canonical signature the tool shows. If it differs from the event in the contract, a type is wrong: a struct must be written as a tuple of its member types and a contract type as address. If your code computes the topic itself, it must hash exactly that canonical string; the event keyword, indexed, parameter names and spaces all change the hash.",
    },
    {
      question: "Why can't I read an indexed string from a log?",
      answer:
        "Indexed reference types, such as string, bytes, arrays and structs, are stored as the Keccak-256 hash of their value, because a topic is only 32 bytes. You can check whether a log matches a known value by hashing it, but you cannot recover the value from the topic.",
    },
    {
      question: "Do anonymous events have a topic0?",
      answer:
        "No. An anonymous event does not store its signature hash, so all of its topics are indexed parameters and it can index four instead of three. It cannot be filtered by event signature.",
    },
  ],
};
