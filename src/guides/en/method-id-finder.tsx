import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method ID Lookup: 4-Byte Selector to Function Signature",
  features: [
    "Looks up a 4-byte method ID on 4byte.directory in a new tab",
    "Accepts the ID with or without a 0x or 0X prefix, in any letter case",
    "Checks that the ID is exactly 8 hex characters before searching",
    "One-click example searches for ERC-20 transfer, approve and transferFrom",
  ],
  body: (
    <>
      <Section title="Look up a 4-byte method ID">
        <P>
          Paste the method ID into the <strong>Method ID (4 bytes)</strong> field and press{" "}
          <strong>Search on 4byte.directory</strong>. A new browser tab opens the{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext> search for that ID, which
          lists the function signatures people have registered for it. The tool does not fetch or
          show the results itself; they are on the page that opens.
        </P>
        <P>
          The ID may be written with or without a <C>0x</C> or <C>0X</C> prefix, in upper or
          lower case, and spaces around it are trimmed. The tool always searches the lowercase
          form, so <C>0xa9059cbb</C>, <C>a9059cbb</C> and <C>0XA9059CBB</C> all open{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. The buttons
          under <strong>Common Examples</strong> fill the field with the ERC-20{" "}
          <C>transfer</C>, <C>approve</C> or <C>transferFrom</C> ID and run the same search
          straight away. <strong>Reset</strong> clears the field and any error.
        </P>
        <SubSection title="Input errors">
          <Table
            caption="Inputs the tool rejects"
            head={["Input", "Message"]}
            rows={[
              ["Empty field", "Please enter a method ID"],
              [<C key="i">0xa9059cb</C>, "Invalid method ID format. Must be 4 bytes (8 hex characters)"],
              ["Full calldata (more than 8 hex characters)", "Invalid method ID format. Must be 4 bytes (8 hex characters)"],
              [<C key="i">0x0xa9059cbb</C>, "Same message: only one prefix is removed"],
              [<C key="i">transfer(address,uint256)</C>, "Same message: use the function selector tool for this direction"],
            ]}
          />
          <P>
            If you copied the whole input data of a transaction, keep only the first 10
            characters (<C>0x</C> plus 8 hex digits).
          </P>
        </SubSection>
      </Section>

      <Section title="What is sent, and to whom">
        <P>
          Nothing leaves the page while you type. When you press Search or an example, your browser opens
          4byte.directory with the method ID in the address, so that site receives the ID and
          sees your visit like any other page load. Nothing else from the page is included.
        </P>
      </Section>

      <Section title="Where a method ID comes from">
        <P>
          The method ID, or function selector, is the first 4 bytes of a contract call&apos;s
          calldata. It is the start of the Keccak-256 hash of the function&apos;s canonical
          signature, as defined in the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI specification
          </Ext>
          . A hash cannot be reversed, so finding the signature for an ID means looking it up in a
          collection of signatures someone has already hashed. These are the IDs you will see most:
        </P>
        <Table
          caption="Common ERC-20 method IDs"
          head={["Method ID", "Signature"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Block explorers show the input data of a transaction; if you have the raw signed
          transaction instead, the <ToolLink id="transaction-decoder">transaction decoder</ToolLink>{" "}
          extracts its data field.
        </P>
      </Section>

      <Section title="Reading the results: collisions and fake entries">
        <P>
          4byte.directory is a public, user-submitted database, and 4 bytes allow only about 4.3
          billion values. One ID can therefore have several signatures:{" "}
          <C>burn(uint256)</C> and <C>collate_propagate_storage(bytes16)</C> both hash to{" "}
          <C>0x42966c68</C>. Signatures can also be crafted on purpose to match a known ID and
          make a call look harmless. Treat a result as a candidate, then check it:
        </P>
        <List ordered>
          <Item>
            Recompute the ID from the candidate with the{" "}
            <ToolLink id="function-selector">function selector calculator</ToolLink>.
          </Item>
          <Item>
            Decode the arguments with the candidate&apos;s parameter types (next section). A wrong
            candidate usually fails to decode or gives values that make no sense, such as an
            address with leading zero bytes.
          </Item>
          <Item>
            Where the contract is verified on a block explorer, its source or ABI is the
            authority, not the database.
          </Item>
        </List>
        <P>
          No result does not mean the call is invalid, only that nobody has submitted that
          signature. Also check what kind of hash you have: revert data starts with a 4-byte
          error selector (try the{" "}
          <ToolLink id="revert-reason-decoder">revert reason decoder</ToolLink>), and a 32-byte
          log topic is an event hash (see the <ToolLink id="event-topic">event topic calculator</ToolLink>).
        </P>
      </Section>

      <Section title="Decode the arguments once you know the signature">
        <P>
          Calldata is the method ID followed by the ABI-encoded arguments. Take this{" "}
          <C>transfer</C> call:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Remove the first 4 bytes, put <C>0x</C> in front of the rest, and decode it in the{" "}
          <ToolLink id="abi-encoder">ABI decoder</ToolLink> with types <C>address,uint256</C>:
        </P>
        <Pre label="Decoded Values">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          If you leave the method ID in, the decoder reads every word 4 bytes off and returns
          nonsense without an error, here the address{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> and a 77-digit number.
        </P>
        <P>
          In code, viem&apos;s <C>decodeFunctionData</C> matches the ID and decodes the arguments
          in one step when you have the ABI:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          More tools for reading transactions are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I find the function behind a 4-byte method ID?",
      answer:
        "Paste the ID, for example 0xa9059cbb, into the tool and press Search on 4byte.directory. A new tab opens the database's matches for that ID, here transfer(address,uint256). Confirm the match against the contract's verified source when it exists.",
    },
    {
      question: "Why does one method ID have several signatures?",
      answer:
        "A method ID is only 4 bytes of a Keccak-256 hash, so different signatures can collide, and the database accepts any signature that hashes to the ID, including ones crafted to imitate known functions. burn(uint256) and collate_propagate_storage(bytes16) both give 0x42966c68.",
    },
    {
      question: "Does this tool send my data anywhere?",
      answer:
        "Only when you press Search or an example: the browser opens 4byte.directory with the method ID in the URL, so that site receives the ID. Validation happens on the page and nothing is sent while you type.",
    },
    {
      question: "What if 4byte.directory has no match?",
      answer:
        "The signature has simply not been submitted. Look for the contract's verified source or ABI on a block explorer, check whether the 4 bytes are an error selector from revert data instead of a function, or guess a signature and compare its selector with the function selector calculator.",
    },
  ],
};
