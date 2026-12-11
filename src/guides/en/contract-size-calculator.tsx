import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Smart contract size calculator (EIP-170 24 KB limit)",
  features: [
    "Byte size of hex bytecode, with or without the 0x prefix",
    "Share of the 24,576-byte EIP-170 limit and the bytes remaining",
    "Three status levels with optimization tips near the limit",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Measure a contract's bytecode size">
        <P>
          Paste hex into <strong>Contract Bytecode (Hex)</strong> and press{" "}
          <strong>Calculate Size</strong>. The tool strips a leading <C>0x</C>, checks that the
          rest is hexadecimal with an even number of digits and counts two hex digits as one byte. You get the size in bytes and KB, a progress bar against the
          24,576-byte limit, the <strong>Current Size</strong> and the <strong>Remaining</strong>{" "}
          bytes.
        </P>
        <P>
          As a small, checkable example, the runtime code of an ERC-1167 minimal proxy is 45 bytes:
        </P>
        <Pre label="Input and result">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Contract size is within safe limits
45 bytes (0.04 KB)   Size Limit Progress 0.2%   Remaining 24531 bytes
`}</Pre>
        <P>
          Everything is computed in your browser. Your bytecode is not sent anywhere, and nothing
          is stored. The tool measures compiled bytecode only; it does not estimate a size from
          Solidity source, because the real size depends on the compiler version, the optimizer
          and every inherited contract and library.
        </P>
      </Section>

      <Section title="The EIP-170 limit and what counts">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, active on Ethereum since
          the Spurious Dragon fork, makes contract creation fail when the code it returns is longer
          than <C>0x6000</C> bytes, which is 24,576. That returned code is the runtime code, the
          bytes that end up at the contract address. A contract of exactly 24,576 bytes still
          deploys; one more byte does not.
        </P>
        <P>
          The creation code (initcode) that runs the constructor has its own, larger limit since
          Shanghai: <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> caps it at
          twice the code limit, 49,152 bytes. This tool only compares against 24,576, so paste the
          runtime code to get a meaningful answer:
        </P>
        <Table
          caption="Where to find the runtime bytecode"
          head={["Source", "Field or command"]}
          rows={[
            ["Hardhat artifact", <C key="h">deployedBytecode</C>],
            ["Foundry artifact (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["A deployed contract", <><C>eth_getCode</C>, or <C>cast code</C> with Foundry</>],
          ]}
        />
        <P>
          The <C>bytecode</C> field of an artifact is the creation code. It is longer than the
          runtime code, because it also holds the constructor and a copy of the runtime code, so
          measuring it overstates the size that EIP-170 checks. The Solidity metadata appended to
          the end of the runtime code, described in the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity docs</Ext>, is
          part of the deployed code and counts toward the limit.
        </P>
      </Section>

      <Section title="How the status levels are set">
        <Table
          caption="Status thresholds used by the calculator"
          head={["Size in bytes", "Status shown"]}
          rows={[
            ["Below 20,480", "Contract size is within safe limits"],
            ["20,480 to 24,576", "Contract is approaching the size limit - consider optimization"],
            ["24,577 and above", "Contract exceeds the 24KB limit and will fail to deploy!"],
          ]}
        />
        <P>
          The limit is inclusive, so the red status means the contract cannot be deployed: 24,576
          bytes shows the yellow status with 100.0% and 0 bytes remaining, and 24,577 bytes is the
          first size shown in red. Outside the safe range the tool also lists optimization tips
          and short code samples, including a Hardhat snippet that reads{" "}
          <C>deployedBytecode</C> from the artifact and strips the <C>0x</C> before halving the
          length.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Spaces or line breaks inside the hex.</strong> Only leading and trailing
            whitespace is trimmed; anything else returns{" "}
            <C>Bytecode must be valid hexadecimal</C>.
          </Item>
          <Item>
            <strong>Unlinked libraries.</strong> Bytecode that still has a{" "}
            <C>__$...$__</C> link placeholder is not hex and gets the same error. Link the library
            or replace the placeholder with a 20-byte address of the same length first.
          </Item>
          <Item>
            <strong>Truncated copies.</strong> An odd number of hex digits, such as <C>0x123</C>,
            is rejected with{" "}
            <C>Bytecode has an odd number of hex digits</C>, because part of the bytecode is
            probably missing.
          </Item>
          <Item>
            <strong>Trusting a local test run.</strong> Development networks can lift the limit,
            for example Hardhat&apos;s <C>allowUnlimitedContractSize</C> option or Anvil&apos;s{" "}
            <C>--disable-code-size-limit</C>. A contract that deploys there can still fail on a
            public chain.
          </Item>
        </List>
      </Section>

      <Section title="Getting under the limit">
        <P>
          Enabling the optimizer with a low <C>runs</C> value favors smaller code over cheaper
          calls. Custom errors instead of <C>require</C> strings remove the strings from the
          bytecode. Moving code into external library functions or into separate contracts (for
          example behind a proxy or as facets) splits the size across several deployments. Measure
          again after each change; with Foundry, <C>forge build --sizes</C> prints the runtime and
          initcode size of every contract in a project.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          To see which bytes changed between two builds, you can{" "}
          <ToolLink id="bytecode-differ">compare the two bytecodes</ToolLink>. If you split a
          contract behind a proxy, <ToolLink id="delegatecall-analyzer">check the storage
          layout</ToolLink> of proxy and implementation, and{" "}
          <ToolLink id="proxy-implementation-checker">find the implementation of a deployed
          proxy</ToolLink> to measure the code that really runs.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is the maximum size of a smart contract on Ethereum?",
      answer:
        "24,576 bytes (0x6000) of runtime code, set by EIP-170. A contract of exactly 24,576 bytes deploys; anything longer makes the creation fail. Since Shanghai, EIP-3860 also limits the creation code (initcode) to 49,152 bytes.",
    },
    {
      question: "Should I paste bytecode or deployedBytecode?",
      answer:
        "Paste the runtime code: deployedBytecode in Hardhat artifacts, deployedBytecode.object in Foundry artifacts, or the result of eth_getCode for a deployed contract. The bytecode field is the creation code, which also contains the constructor, so it overstates the size EIP-170 checks.",
    },
    {
      question: "How does the calculator count bytes?",
      answer:
        "It removes a leading 0x, checks that the rest is hexadecimal with an even number of digits and divides the number of hex digits by two. The result is compared with 24,576 bytes to get the percentage and the remaining bytes.",
    },
    {
      question: "Can it estimate the size from Solidity source?",
      answer:
        "No. The size of compiled code depends on the compiler version, optimizer settings, imports and inheritance, so any estimate from source lines would be misleading. Compile the contract and paste its runtime bytecode, or run forge build --sizes with Foundry.",
    },
    {
      question: "How do I reduce my contract size?",
      answer:
        "Enable the optimizer with a low runs value, replace revert strings with custom errors, remove unused code, and move logic into external libraries or separate contracts behind a proxy. Measure again after each change.",
    },
  ],
};
