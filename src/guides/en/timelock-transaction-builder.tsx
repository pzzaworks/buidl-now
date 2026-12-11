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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol.

export const guide: ToolGuide = {
  heading: "Timelock Transaction Builder",
  features: [
    "Function selector from a function signature",
    "ETA as a Unix timestamp: the current time plus a delay in days and hours",
    "ETA in your browser's local date and time format",
    "Queue and execute JSON with the target, value, signature, data and eta arguments of a Compound-style Timelock",
  ],
  body: (
    <>
      <Section title="Build timelock queue and execute arguments">
        <P>
          Fill in <strong>Target Contract Address</strong> (the contract the timelock will
          call), <strong>Function Signature</strong> (for example{" "}
          <C>transfer(address,uint256)</C>), <strong>Value (ETH)</strong> and the delay in{" "}
          <strong>Delay (Days)</strong> and <strong>Delay (Hours)</strong>, then press{" "}
          <strong>Generate Timelock Data</strong>. The tool shows:
        </P>
        <List>
          <Item>
            <strong>Function Calldata</strong>: the 4-byte selector of the signature.
          </Item>
          <Item>
            <strong>ETA Timestamp (Unix)</strong>: the current time in seconds plus the delay.
          </Item>
          <Item>
            <strong>Execution Time (Human Readable)</strong>: the same moment in your
            browser&apos;s locale and time zone.
          </Item>
          <Item>
            <strong>Queue Transaction Data</strong> and <strong>Execute Transaction Data</strong>:
            the same JSON object with the five arguments of a Compound-style Timelock&apos;s{" "}
            <C>queueTransaction</C> and <C>executeTransaction</C>.
          </Item>
        </List>
        <P>
          Everything is computed in your browser and the tool makes no network request. It does
          not connect a wallet and does not send anything on chain.
        </P>
      </Section>

      <Section title="What the output does and does not contain">
        <P>
          Read this before you use the JSON on chain. The tool is a starting point, not a
          finished transaction:
        </P>
        <List>
          <Item>
            <strong>Parameters are not encoded.</strong> The{" "}
            <strong>Parameters (comma-separated)</strong> field is ignored, and{" "}
            <C>data</C> in the JSON is only the 4-byte selector.
          </Item>
          <Item>
            <strong>The value is not converted to wei.</strong> Whatever you type in{" "}
            <strong>Value (ETH)</strong>, such as <C>0.5</C>, is copied into the JSON as text.
            The contract expects wei.
          </Item>
          <Item>
            <strong>Invalid input shows nothing.</strong> A missing target or signature, a target
            that is not <C>0x</C> plus 40 characters, or a total delay of zero clears the output
            without an error message.
          </Item>
          <Item>
            <strong>Whole days and hours only.</strong> <C>1.5</C> days is read as 1 day; put
            the extra 12 in the hours field.
          </Item>
        </List>
      </Section>

      <Section title="How a Compound-style Timelock works">
        <P>
          The <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (also used by many Governor Alpha and Governor Bravo forks) lets only its{" "}
          <C>admin</C>, usually a governor contract, queue a call and run it later:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Rule", "Value in Compound's Timelock"]}
          rows={[
            ["Queue: eta must be at least", <C key="v">block.timestamp + delay</C>],
            ["Execute: not before", <C key="v">eta</C>],
            ["Execute: not after", <><C>eta + GRACE_PERIOD</C> (14 days), or the call is stale</>],
            ["Allowed delay", "MINIMUM_DELAY 2 days to MAXIMUM_DELAY 30 days"],
          ]}
        />
        <P>
          Execution must use the exact five arguments that were queued, because the timelock
          looks them up by <C>txHash</C>. That is why the tool shows the same JSON twice.
        </P>
        <SubSection title="How signature and data become the call">
          <P>
            When <C>signature</C> is empty, the timelock calls the target with <C>data</C> as
            is. When it is not empty, the timelock prepends the selector itself:{" "}
            <C>callData = bytes4(keccak256(signature)) ‖ data</C>. So with a signature set,{" "}
            <C>data</C> must hold only the ABI-encoded arguments, without a selector.
          </P>
        </SubSection>
      </Section>

      <Section title="Worked example: queue a token transfer">
        <P>
          Target mainnet USDC (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), signature{" "}
          <C>transfer(address,uint256)</C>, parameters{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC to a public test
          address), value <C>0</C> and a delay of 2 days. Generated at Unix time{" "}
          <C>1767225600</C>, the tool gives:
        </P>
        <Pre label="Queue Transaction Data">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0xa9059cbb",
  "eta": 1767398400
}
`}</Pre>
        <P>
          The ETA is 172,800 seconds (2 days) after the click. The <C>data</C> field needs
          fixing: queued as is, the timelock would call <C>0xa9059cbb</C> followed by{" "}
          <C>0xa9059cbb</C>, not a transfer. Since <C>signature</C> is set, replace{" "}
          <C>data</C> with the encoded arguments, which the{" "}
          <ToolLink id="abi-encoder">ABI encoder</ToolLink> produces from the types{" "}
          <C>address,uint256</C>:
        </P>
        <Pre label="data for transfer(0x3C44...93BC, 1000000)">{`
0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <P>
          Alternatively, set <C>signature</C> to an empty string and put the full calldata
          (selector plus arguments) in <C>data</C>. Both forms make the same call, but they
          produce different <C>txHash</C> values, so queue and execute with the same form.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>An ETA with no margin.</strong> The ETA is exactly the current time plus
            the delay. If you enter the timelock&apos;s exact delay, the queue transaction is
            mined some seconds later and reverts with{" "}
            <C>Estimated execution block must satisfy delay.</C> Add a buffer, for example an
            extra hour, or more if a governance vote must pass first.
          </Item>
          <Item>
            <strong>A non-canonical signature.</strong> The selector is keccak256 of the text
            exactly as typed. <C>transfer(address to, uint256 amount)</C> or a leading{" "}
            <C>function</C> keyword gives a different selector than{" "}
            <C>transfer(address,uint256)</C>, which is <C>0xa9059cbb</C>. Check it with the{" "}
            <ToolLink id="function-selector">function selector calculator</ToolLink>.
          </Item>
          <Item>
            <strong>Value in ETH instead of wei.</strong> Convert it with the{" "}
            <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink>: 0.5 ETH is{" "}
            <C>500000000000000000</C> wei.
          </Item>
          <Item>
            <strong>Reading the local time as UTC.</strong> The human-readable time uses your
            browser&apos;s time zone; the Unix timestamp is the value that goes on chain. The{" "}
            <ToolLink id="epoch-converter">epoch converter</ToolLink> shows it in UTC.
          </Item>
          <Item>
            <strong>Executing too late.</strong> After <C>eta</C> plus the 14-day grace period
            the call can no longer run and must be queued again.
          </Item>
        </List>
      </Section>

      <Section title="OpenZeppelin TimelockController is different">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin&apos;s TimelockController</Ext>{" "}
          does not use this JSON. Its <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          takes a relative <C>delay</C> instead of an absolute ETA, and <C>data</C> is the full
          calldata including the selector. <C>execute(target, value, payload, predecessor, salt)</C>{" "}
          repeats the same values. Build the calldata with the{" "}
          <ToolLink id="function-selector">selector</ToolLink> and the{" "}
          <ToolLink id="abi-encoder">ABI encoder</ToolLink>, or with viem&apos;s{" "}
          <C>encodeFunctionData</C>. If a Safe multisig proposes these calls, the{" "}
          <ToolLink id="safe-batch-builder">Safe batch builder</ToolLink> can bundle them. More
          tools are in the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How is a timelock ETA calculated?",
      answer:
        "The ETA is a Unix timestamp: the time you queue plus the timelock's delay. A Compound-style Timelock rejects a queue call whose eta is earlier than block.timestamp plus delay, so add a margin for the time it takes the transaction to be mined. The call can run from eta until eta plus the 14-day grace period.",
    },
    {
      question: "What goes in the data field of queueTransaction?",
      answer:
        "If signature is set, data holds only the ABI-encoded arguments, because the Timelock prepends the selector of the signature itself. If signature is empty, data is the full calldata including the selector. This builder puts only the selector in data and does not encode the parameters, so replace data before queueing.",
    },
    {
      question: "Why does queueTransaction revert with 'Estimated execution block must satisfy delay'?",
      answer:
        "The eta is less than the current block timestamp plus the timelock's delay. This happens when the eta was computed from the exact delay at an earlier moment. Recompute it with a buffer of extra time.",
    },
    {
      question: "Does this tool work with OpenZeppelin TimelockController?",
      answer:
        "Not directly. Its output follows Compound's queueTransaction and executeTransaction arguments. TimelockController's schedule and execute take the full calldata, a predecessor, a salt and a relative delay instead of an ETA.",
    },
  ],
};
