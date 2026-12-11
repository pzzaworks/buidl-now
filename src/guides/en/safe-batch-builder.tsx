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
// 1767225600000 ms). The import behaviour of Safe's Transaction Builder is taken
// from its source, safe-global/safe-react-apps (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.16.3"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null,
      "operation": 0
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null,
      "operation": 0
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe Batch Transaction Builder",
  features: [
    "Any number of transactions, each with a to address, a value in wei and hex calldata",
    "Call or DelegateCall operation per transaction",
    "Batch JSON in the Safe Transaction Builder file format (version 1.0)",
    "Checks every address, value and data prefix before generating",
    "Copy button for the generated JSON",
  ],
  body: (
    <>
      <Section title="Build a Safe transaction batch">
        <P>
          Each card is one transaction. Fill in <strong>To Address</strong>,{" "}
          <strong>Value (in Wei)</strong> and <strong>Data (Hex)</strong>, choose{" "}
          <strong>Call (0)</strong> or <strong>DelegateCall (1)</strong>, and press{" "}
          <strong>+ Add Transaction</strong> for the next one (<strong>Remove</strong> deletes a
          card once there is more than one). Press <strong>Generate Batch</strong> to get the{" "}
          <strong>Batch JSON Output</strong>, which the copy button puts on your clipboard.
        </P>
        <P>
          The JSON follows the batch file format of the Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          app. Save it as a <C>.json</C> file and load that file into the Transaction Builder of
          your Safe; the Safe then proposes all transactions as one multisig transaction that the
          owners sign once. If any call in the batch reverts, the whole batch reverts.
        </P>
        <P>
          The tool runs in your browser and makes no network request. It does not connect to
          your Safe or a wallet, and it does not check that the calldata does what you intend.
        </P>
      </Section>

      <Section title="Worked example: send ETH and USDC in one batch">
        <P>
          Transaction 1 sends 0.01 ETH (<C>10000000000000000</C> wei) with empty data. Transaction
          2 calls mainnet USDC with value <C>0</C> and the calldata of{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, which is 1 USDC
          because USDC has 6 decimals. Both recipients are public Hardhat/Anvil test accounts.
        </P>
        <Pre label="Batch JSON Output">{exampleJson}</Pre>
        <P>
          The calldata is the selector <C>0xa9059cbb</C> followed by the recipient and the amount,
          each padded to 32 bytes. <C>createdAt</C> is the moment you pressed{" "}
          <strong>Generate Batch</strong>, in milliseconds.
        </P>
      </Section>

      <Section title="The batch file format">
        <Table
          head={["Field", "What the tool writes", "Notes"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Batch file format version"],
            [<C key="f">chainId</C>, <C key="w">&quot;1&quot;</C>, "Always Ethereum mainnet; edit it for other networks"],
            [<C key="f">createdAt</C>, "Current time in ms", "Informational"],
            [<C key="f">meta</C>, "Name, description, txBuilderVersion", "No checksum and no Safe address"],
            [<C key="f">transactions[].to</C>, "Your address, as typed", "Must be 0x plus 40 hex characters"],
            [<C key="f">transactions[].value</C>, "Your value, as a string", "Wei, as a decimal integer"],
            [<C key="f">transactions[].data</C>, "Your calldata", <><C>0x</C> for a plain transfer</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "The tool does not take an ABI"],
            [<C key="f">operation</C>, "0 or 1", "Not part of the Transaction Builder format (see below)"],
          ]}
        />
        <SubSection title="Set the chainId before importing">
          <P>
            The tool always writes <C>&quot;chainId&quot;: &quot;1&quot;</C>. The Transaction
            Builder compares it with the network of the open Safe and warns that the batch is from
            another chain when they differ. Replace it with the decimal chain id of your network,
            as a string: <C>&quot;10&quot;</C> for OP Mainnet, <C>&quot;137&quot;</C> for Polygon,{" "}
            <C>&quot;8453&quot;</C> for Base, <C>&quot;42161&quot;</C> for Arbitrum One or{" "}
            <C>&quot;11155111&quot;</C> for Sepolia.
          </P>
        </SubSection>
        <SubSection title="Checksum warning">
          <P>
            Files saved by the Transaction Builder carry a <C>meta.checksum</C>, and on import it
            warns that the batch contains changed properties when the checksum is missing or does
            not match. This tool writes no checksum, so expect that warning; review the
            transactions it lists before you continue.
          </P>
        </SubSection>
        <SubSection title="Call vs DelegateCall">
          <P>
            The Transaction Builder reads only <C>to</C>, <C>value</C> and <C>data</C> (or{" "}
            <C>contractMethod</C> and <C>contractInputsValues</C>) from each entry; its format has
            no <C>operation</C> field, so transactions loaded through it are proposed as normal
            calls even if you chose <strong>DelegateCall (1)</strong>. A delegatecall runs the
            target&apos;s code with the Safe&apos;s own storage and balance, so it can change
            owners, modules or the threshold; only use it with a contract you have audited and
            through a flow that explicitly supports it.
          </P>
        </SubSection>
      </Section>

      <Section title="Validation and common mistakes">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["All transactions must have a 'to' address", "A card has an empty To Address."],
            [<C key="m">Invalid address: 0x1234</C>, "The address is not 0x plus 40 hex characters."],
            [<C key="m">Invalid value: -1</C>, "The value is not a number, or is negative."],
            [<C key="m">Data must start with 0x: a9059cbb</C>, "The calldata lacks the 0x prefix."],
          ]}
        />
        <List>
          <Item>
            <strong>Value in ETH instead of wei.</strong> The value is in wei. The check accepts
            anything JavaScript reads as a non-negative number, so <C>0.5</C> and <C>1e18</C>{" "}
            pass and are copied into the JSON unchanged. Enter a plain integer; the{" "}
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
            <strong>Malformed calldata.</strong> Only the <C>0x</C> prefix is checked; <C>0xzz</C>{" "}
            is accepted. Build calldata from the{" "}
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
        "Generate the batch, copy the JSON, save it as a .json file and load that file in the Transaction Builder app of your Safe. Set chainId to your network's decimal chain id first, since the tool always writes 1. Review the listed transactions, then create the batch and have the owners sign it.",
    },
    {
      question: "Why does the Transaction Builder warn about changed properties or another chain?",
      answer:
        "Files it saves itself carry a checksum, and this tool writes none, so the Transaction Builder reports changed properties. The chain warning appears when the file's chainId differs from the Safe's network; edit chainId before importing.",
    },
    {
      question: "Is the value in ETH or wei?",
      answer:
        "Wei, as a decimal integer string. 0.01 ETH is 10000000000000000. Token amounts are not set here: they are part of the calldata, in the token's smallest unit.",
    },
    {
      question: "Does the DelegateCall option work with the Safe Transaction Builder?",
      answer:
        "The tool writes operation 1 into the JSON, but the Transaction Builder's file format has no operation field and loads every entry as a normal call. Delegatecalls run code with the Safe's own storage and can change its owners, so use them only with audited contracts and a flow that supports them.",
    },
    {
      question: "What happens if one transaction in a Safe batch fails?",
      answer:
        "The batch is executed through Safe's MultiSend, which reverts all transactions if any one of them fails. Nothing in the batch takes effect, though the executor still pays gas.",
    },
  ],
};
