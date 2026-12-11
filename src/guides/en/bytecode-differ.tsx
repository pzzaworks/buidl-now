import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM bytecode diff: compare two contracts",
  features: [
    "Compare two pasted bytecodes byte by byte",
    "Fetch the deployed code of two addresses with eth_getCode over any EVM RPC",
    "Similarity score and a side-by-side diff of matching and differing runs",
    "Shows the Solidity metadata of each bytecode separately from the code",
  ],
  body: (
    <>
      <Section title="Compare two bytecodes">
        <P>
          In <strong>Direct Bytecode</strong> mode, paste one bytecode into{" "}
          <strong>Bytecode 1 (hex)</strong> and the other into <strong>Bytecode 2 (hex)</strong>,
          then press <strong>Compare Bytecode</strong>. In <strong>Fetch from RPC</strong> mode,
          enter an <strong>RPC URL</strong> and two contract addresses instead; the tool reads both
          with <C>eth_getCode</C> at the latest block, fills the two bytecode fields with the
          result and compares them.
        </P>
        <P>The result has three parts:</P>
        <List>
          <Item>
            the <strong>Similarity Score</strong>, with <strong>Bytecodes are identical</strong>{" "}
            at 100% or the number of differing runs otherwise;
          </Item>
          <Item>
            the <strong>Metadata Hash</strong> of each side, when the tool finds Solidity metadata
            at the end;
          </Item>
          <Item>
            the <strong>Diff View</strong>, which lists the code as alternating runs of matching
            bytes (green) and differing bytes (red), followed by the two metadata blocks (yellow).
          </Item>
        </List>
        <P>
          Direct mode runs entirely in your browser and sends nothing. Fetch mode sends two{" "}
          <C>eth_getCode</C> requests from your browser to the RPC URL you enter, so that
          provider sees both addresses. The field has no default; paste the RPC URL of the chain
          the contracts are on.
        </P>
      </Section>

      <Section title="How the score is computed">
        <P>
          Both inputs are lowercased and lose their <C>0x</C>. If an input ends in a Solidity
          metadata trailer, the tool cuts it off (more on that below) and compares only the code
          before it. It then walks both codes one byte at a time by position: a byte counts as a
          match only when the other bytecode has the same byte at the same offset. The score is
          the number of matching bytes divided by the length of the longer code.
        </P>
        <Table
          caption="Scores for small example bytecodes"
          head={["Change between the two inputs", "Result"]}
          rows={[
            ["Same code, different metadata hash", "100%, Bytecodes are identical"],
            ["One byte changed in 21 bytes of code", "95.24%, 1 difference(s) detected"],
            ["One byte inserted near the end of the same code", "72.73%, 1 difference(s) detected"],
            [<><C>0x</C> on both sides (no code)</>, "0%, 0 difference(s) detected"],
          ]}
        />
        <P>
          The comparison is positional, not an alignment. One inserted or removed byte shifts
          everything after it, and the rest of the code shows as different even when it is the
          same. A low score therefore means &quot;not identical&quot;, not &quot;mostly
          rewritten&quot;. The difference count is the number of red runs, not the number of
          bytes.
        </P>
      </Section>

      <Section title="Solidity metadata and why identical source can differ">
        <P>
          The Solidity compiler appends a CBOR-encoded map to the runtime code, followed by its
          length in two bytes. With default settings it holds an IPFS hash of the contract&apos;s
          metadata file and the compiler version, and the length is <C>0x0033</C> (51 bytes). The{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity metadata docs
          </Ext>{" "}
          describe the layout, and <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          defines CBOR:
        </P>
        <Pre label="Default Solidity metadata trailer">{metadataExample}</Pre>
        <P>
          The metadata file includes source hashes and settings, so a changed comment, file path
          or compiler setting changes the hash while the executable code stays the same. That is
          why the tool reports two builds that differ only there as identical and shows the two
          hashes separately. Sourcify calls this a{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>.
        </P>
        <P>Other reasons two deployments of the same source have different code:</P>
        <List>
          <Item>
            <strong>Immutables.</strong> Values assigned to <C>immutable</C> variables in the
            constructor are written into the runtime code, so two deployments with different
            constructor arguments differ at those offsets.
          </Item>
          <Item>
            <strong>Compiler version and settings.</strong> A different solc version, optimizer
            setting or <C>viaIR</C> produces different code.
          </Item>
          <Item>
            <strong>Linked libraries.</strong> Library addresses are part of the code.
          </Item>
        </List>
        <P>
          Constructor arguments are not part of the runtime code that <C>eth_getCode</C>{" "}
          returns. They are appended to the creation code in the deployment transaction.
        </P>
      </Section>

      <Section title="How the metadata is found">
        <P>
          The tool reads the last two bytes of each input as the length of the CBOR blob before
          them, and cuts off that many bytes plus the two length bytes. It only does so when the
          blob fits inside the input and starts like Solidity&apos;s metadata: a CBOR map header
          from <C>a1</C> to <C>a5</C> followed by a text key such as <C>ipfs</C>,{" "}
          <C>bzzr0</C> or <C>solc</C>. Because the split position comes from the length, a{" "}
          <C>a264</C> that happens to appear inside the code stays code, and a change after it
          is scored: in that case the tool reports <strong>95.83%</strong> and{" "}
          <strong>1 difference(s) detected</strong> for the 24-byte example code.
        </P>
        <List>
          <Item>
            A default Solidity trailer shows as 102 hex characters starting with{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            With <C>bytecodeHash: &quot;none&quot;</C> the trailer holds only the compiler
            version and ends in <C>000a</C>; it is recognized too and shows as{" "}
            <C>a164736f6c6343</C> plus the 3-byte version.
          </Item>
          <Item>
            When the last two bytes do not point at such a map, nothing is cut off and the whole
            input is compared as code. That covers Vyper, contracts compiled without metadata and
            creation code with constructor arguments appended.
          </Item>
          <Item>
            Input is not validated as hex. Spaces or line breaks inside it are compared as if they
            were bytes.
          </Item>
        </List>
        <P>
          For a strict answer, compare the full hex strings or their hashes. With Foundry,{" "}
          <C>cast code $ADDRESS --rpc-url $RPC_URL</C> prints the deployed code of an address, and
          the <ToolLink id="keccak-hash">Keccak-256 tool</ToolLink> in hex mode turns each one
          into a 32-byte hash you can compare by eye.
        </P>
      </Section>

      <Section title="Typical uses">
        <List>
          <Item>
            Before and after a proxy upgrade, find both implementations with the{" "}
            <ToolLink id="proxy-implementation-checker">proxy implementation checker</ToolLink>,
            then fetch and compare them here.
          </Item>
          <Item>
            Check that the same contract was deployed on two chains (fetch each address with its
            own chain&apos;s RPC and paste the results in direct mode).
          </Item>
          <Item>
            Compare a local build with the deployed code, using <C>deployedBytecode</C> from the
            artifact rather than the creation code.
          </Item>
        </List>
        <P>
          To see how close a build is to the 24 KB deployment limit, use the{" "}
          <ToolLink id="contract-size-calculator">contract size calculator</ToolLink>. A 4-byte
          value that differs inside the dispatcher is often a function selector; look it up with
          the <ToolLink id="function-selector">function selector tool</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Why does the same Solidity source produce different bytecode?",
      answer:
        "The compiler appends a metadata hash that changes with comments, file paths and settings. Immutable values set in the constructor, linked library addresses, the compiler version and optimizer settings also change the deployed code.",
    },
    {
      question: "Does the bytecode differ ignore metadata?",
      answer:
        "Yes, when it finds it. The tool reads the CBOR length from the last 2 bytes, checks that the bytes before it start with a Solidity metadata map, and then shows that trailer as metadata and leaves it out of the similarity score. Without a recognizable trailer the whole input is compared as code.",
    },
    {
      question: "Why is the similarity score so low for a small change?",
      answer:
        "Bytes are compared by position. A single inserted or removed byte shifts everything after it, so the rest of the code no longer lines up even if it is unchanged.",
    },
    {
      question: "Does this tool send my bytecode anywhere?",
      answer:
        "Direct Bytecode mode runs entirely in your browser. Fetch from RPC mode sends eth_getCode requests for the two addresses from your browser to the RPC URL you enter.",
    },
  ],
};
