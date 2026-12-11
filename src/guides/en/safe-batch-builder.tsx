import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe Batch Transaction Builder",
  features: [
    "Any number of transactions, each with a to address, a value in wei and hex calldata",
    "Network picker for the chainId, or any custom chain ID",
    "Batch file in the Safe Transaction Builder format, with the same meta.checksum the app writes",
    "Download as a .json file to drop onto the Transaction Builder, or copy the JSON",
    "Checks every address, value and calldata before generating",
  ],
  body: (
    <>
      <Section title="Build a Safe transaction batch">
        <P>
          Choose the <strong>Network</strong> of your Safe (or <strong>Other (enter chain
          ID)</strong> to type a <strong>Chain ID</strong>). Each card is one transaction: fill in{" "}
          <strong>To Address</strong>, <strong>Value (in Wei)</strong> and{" "}
          <strong>Data (Hex)</strong>, and press <strong>+ Add Transaction</strong> for the next one
          (<strong>Remove</strong> deletes a card once there is more than one). Press{" "}
          <strong>Generate Batch</strong> to get the <strong>Batch JSON Output</strong>.
        </P>
        <P>
          The output is a batch file for the Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          app. The Transaction Builder imports files, not pasted text: press{" "}
          <strong>Download JSON File</strong> to save it as <C>safe-batch-1.json</C> (the number
          is the chain ID), open the Transaction Builder in your Safe and drag and drop the file
          onto it, or click its drop area to choose the file. The Safe then proposes all
          transactions as one multisig transaction that the owners sign once. If any call in the
          batch reverts, the whole batch reverts.
        </P>
        <P>
          The tool runs in your browser and makes no network request. It does not connect to
          your Safe or a wallet, and it does not check that the calldata does what you intend.
        </P>
      </Section>

      <Section title="Worked example: send ETH and USDC in one batch">
        <P>
          Network Ethereum (chain ID 1). Transaction 1 sends 0.01 ETH (
          <C>10000000000000000</C> wei) with empty data. Transaction 2 calls mainnet USDC with
          value <C>0</C> and the calldata of{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, which is 1 USDC
          because USDC has 6 decimals. Both recipients are public Hardhat/Anvil test accounts.
        </P>
        <Pre label="Batch JSON Output">{exampleJson}</Pre>
        <P>
          The calldata is the selector <C>0xa9059cbb</C> followed by the recipient and the amount,
          each padded to 32 bytes. <C>createdAt</C> is the moment you pressed{" "}
          <strong>Generate Batch</strong>, in milliseconds, so the checksum changes with every
          generation.
        </P>
      </Section>

      <Section title="The batch file format">
        <Table
          head={["Field", "What the tool writes", "Notes"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Batch file format version"],
            [<C key="f">chainId</C>, "The selected network, as a string", "Decimal chain ID"],
            [<C key="f">createdAt</C>, "Current time in ms", "Informational"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "The Transaction Builder version whose format this follows"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "The tool does not know your Safe or owner"],
            [<C key="f">meta.checksum</C>, "keccak256 of the batch", "See below"],
            [<C key="f">transactions[].to</C>, "Your address, as typed", "Checksummed or all lowercase"],
            [<C key="f">transactions[].value</C>, "Your value, as a string", "Wei, as a whole number"],
            [<C key="f">transactions[].data</C>, "Your calldata", <><C>0x</C> for a plain transfer</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "The tool does not take an ABI"],
          ]}
        />
        <P>
          There is no <C>operation</C> field: the format has none, and the Transaction Builder
          proposes every entry as a normal call.
        </P>
        <SubSection title="The checksum">
          <P>
            On import the Transaction Builder recomputes <C>meta.checksum</C> and, when it is
            missing or does not match, warns that the batch contains changed properties. The tool
            computes it exactly like the app&apos;s <C>checksum.ts</C>: the batch without{" "}
            <C>meta.checksum</C> and with <C>meta.name</C> set to <C>null</C> is serialised with
            sorted keys, and the checksum is the keccak256 hash of that string. The test suite
            checks the implementation against the checksum fixture of the app&apos;s own tests.
            Because <C>meta.name</C> is excluded, you can rename the batch in the file without a
            warning; changing any other value triggers it.
          </P>
        </SubSection>
        <SubSection title="Pick the right network">
          <P>
            The Transaction Builder compares <C>chainId</C> with the network of the open Safe and
            warns that the batch is from another chain when they differ. The list covers
            networks such as <C>10</C> (OP Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base),{" "}
            <C>42161</C> (Arbitrum One) and <C>11155111</C> (Sepolia); any other chain ID can be
            typed as a positive whole number.
          </P>
        </SubSection>
      </Section>

      <Section title="Validation and common mistakes">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["All transactions must have a 'to' address", "A card has an empty To Address."],
            [<C key="m">Invalid address: 0x1234</C>, "Not 0x plus 40 hex characters, or a mixed-case address with a wrong checksum."],
            [<C key="m">Invalid value: 0.5</C>, "The value is not a whole number of wei (also 1e18, -1 or 1,000)."],
            [<C key="m">Data must be 0x followed by an even number of hex digits: 0xzz</C>, "The calldata is not hex, lacks 0x or has an odd length."],
            [<C key="m">Invalid chain ID: 0. Enter a positive whole number, e.g. 11155111</C>, "The custom chain ID is empty, zero or not a whole number."],
          ]}
        />
        <List>
          <Item>
            <strong>Value in ETH instead of wei.</strong> The value is in wei. The{" "}
            <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink> turns 0.01 ETH into{" "}
            <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Token amounts without decimals.</strong> Token amounts go inside the
            calldata, in the token&apos;s smallest unit: 1 USDC is <C>1000000</C>, 1 DAI is{" "}
            <C>1000000000000000000</C>. The{" "}
            <ToolLink id="token-decimals-converter">token decimals converter</ToolLink> does the
            conversion.
          </Item>
          <Item>
            <strong>Calldata that is valid hex but wrong.</strong> The tool checks the form, not
            the meaning. Build calldata from the{" "}
            <ToolLink id="function-selector">function selector</ToolLink> plus the{" "}
            <ToolLink id="abi-encoder">ABI-encoded</ToolLink> arguments, and check it with the{" "}
            <ToolLink id="method-id-finder">method ID finder</ToolLink>.
          </Item>
          <Item>
            <strong>Sending ETH to a token contract.</strong> A token transfer has value{" "}
            <C>0</C>; the ETH value goes only on transactions that should receive ETH.
          </Item>
        </List>
      </Section>

      <Section title="Build the same batch in code">
        <P>viem builds the calldata the tool expects in the data field:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Inside a Safe App, the Safe Apps SDK&apos;s <C>sdk.txs.send({"{ txs }"})</C> proposes
          such an array as one batch; that is what the Transaction Builder calls after import.
          For governance flows with a delay, see the{" "}
          <ToolLink id="timelock-transaction-builder">timelock transaction builder</ToolLink>.
          More tools are in the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I import a batch into the Safe Transaction Builder?",
      answer:
        "Pick your Safe's network, generate the batch and press Download JSON File. Open the Transaction Builder app in your Safe and drag and drop the file onto it, or click the drop area to choose the file. Review the listed transactions, then create the batch and have the owners sign it.",
    },
    {
      question: "Why does the Transaction Builder warn about changed properties or another chain?",
      answer:
        "The changed-properties warning means meta.checksum does not match the file, which happens when the file was edited after it was generated (renaming meta.name is the exception). The chain warning appears when chainId differs from the Safe's network; generate again with the right network.",
    },
    {
      question: "Is the value in ETH or wei?",
      answer:
        "Wei, as a whole number written as a decimal string. 0.01 ETH is 10000000000000000. Token amounts are not set here: they are part of the calldata, in the token's smallest unit.",
    },
    {
      question: "Can I make a DelegateCall with the Transaction Builder?",
      answer:
        "No. Its batch file format has no operation field and every entry is proposed as a normal call, so this tool has no DelegateCall option. Delegatecalls run code with the Safe's own storage and can change its owners; use them only with audited contracts and a flow built for them.",
    },
    {
      question: "What happens if one transaction in a Safe batch fails?",
      answer:
        "The batch is executed through Safe's MultiSend, which reverts all transactions if any one of them fails. Nothing in the batch takes effect, though the executor still pays gas.",
    },
  ],
};
