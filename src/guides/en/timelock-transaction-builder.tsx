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
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Timelock Transaction Builder",
  features: [
    "Compound Timelock (queueTransaction) and OpenZeppelin TimelockController (schedule)",
    "ABI-encodes the target call from a function signature and comma-separated parameters",
    "Ready-to-send queue/schedule and execute calldata for the timelock contract",
    "ETA with a configurable safety margin, as a Unix timestamp and in local time",
    "Value in ETH converted to wei; every input is validated with a clear error message",
  ],
  body: (
    <>
      <Section title="Build timelock queue and execute calldata">
        <P>
          Pick the <strong>Timelock Type</strong>, then fill in <strong>Target Contract Address</strong>{" "}
          (the contract the timelock will call), <strong>Function Signature</strong> (for example{" "}
          <C>transfer(address,uint256)</C>), <strong>Parameters (comma-separated)</strong>,{" "}
          <strong>Value (ETH)</strong> and the delay in <strong>Delay (Days)</strong> and{" "}
          <strong>Delay (Hours)</strong>, and press <strong>Generate Timelock Data</strong>. The
          tool shows:
        </P>
        <List>
          <Item>
            <strong>Function Calldata</strong>: the selector plus the ABI-encoded parameters, the
            call the timelock will make to the target.
          </Item>
          <Item>
            The arguments of the queue (or schedule) and execute functions as JSON, and the same
            calls ABI-encoded as <strong>queueTransaction Calldata</strong> and{" "}
            <strong>executeTransaction Calldata</strong> (or <strong>schedule Calldata</strong>{" "}
            and <strong>execute Calldata</strong>). Send those to the timelock address, for
            example from a Safe or a governor proposal.
          </Item>
          <Item>
            The earliest execution time as a Unix timestamp and in your browser&apos;s locale and
            time zone.
          </Item>
        </List>
        <P>
          Everything is computed in your browser with viem and the tool makes no network request.
          It does not connect a wallet and does not send anything on chain. Invalid input shows a
          message above the results instead of output.
        </P>
      </Section>

      <Section title="Parameter syntax">
        <P>
          The signature may include parameter names and a leading <C>function</C> keyword;{" "}
          <C>function transfer(address to, uint256 amount)</C> is normalised to{" "}
          <C>transfer(address,uint256)</C> before the selector is computed. Parameters are
          separated by commas, in signature order:
        </P>
        <Table
          head={["Type", "Write it as", "Example"]}
          rows={[
            [<C key="t">address</C>, "0x plus 40 hex characters; mixed case must be a valid checksum", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Decimal or 0x hex, no exponent or separators; kept exact as a bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> or <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x hex, even length; bytesN must be exactly N bytes", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Plain text, or double quotes when it contains a comma", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Square brackets", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Parentheses", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Value (ETH)</strong> is a plain decimal number such as <C>0.5</C>, converted to
          wei (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, negative numbers and more than
          18 decimals are rejected. The delay fields take whole days and hours.
        </P>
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
          looks them up by <C>txHash</C>. That is why the queue and execute JSON are identical.
          The execute call must also carry <C>value</C> wei, since the timelock forwards it.
        </P>
        <SubSection title="Signature and data">
          <P>
            With a non-empty signature, the timelock builds the call as{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. So{" "}
            <C>data</C> must hold only the ABI-encoded arguments; a selector in <C>data</C> would
            appear twice. The tool fills <C>data</C> with the <strong>data Argument (Encoded
            Parameters)</strong> and <C>signature</C> with the canonical signature.
          </P>
        </SubSection>
        <SubSection title="The ETA safety margin">
          <P>
            The ETA is the current time plus the delay plus{" "}
            <strong>ETA Safety Margin (Minutes)</strong>, 10 minutes by default. Without a margin,
            the queue transaction is mined some seconds after the ETA was computed and reverts
            with <C>Estimated execution block must satisfy delay.</C> Raise the margin when the
            queue transaction first needs multisig signatures or a governance vote; set it to{" "}
            <C>0</C> to get exactly now plus the delay.
          </P>
        </SubSection>
      </Section>

      <Section title="Worked example: queue a token transfer">
        <P>
          Timelock type <strong>Compound Timelock</strong>, target mainnet USDC (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), signature{" "}
          <C>transfer(address,uint256)</C>, parameters{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC to a public test
          address), value <C>0</C>, a delay of 2 days and the default 10-minute margin. Generated
          at Unix time <C>1767225600</C>, the ETA is <C>1767399000</C> (172,800 seconds plus 600)
          and the tool gives:
        </P>
        <Pre label="Function Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Queue Transaction Data">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          The <C>data</C> is the function calldata without its selector <C>0xa9059cbb</C>. The
          tool also encodes the call to the timelock, which starts with the{" "}
          <C>queueTransaction</C> selector <C>0x3a66f901</C>:
        </P>
        <Pre label="queueTransaction Calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin&apos;s TimelockController</Ext>{" "}
          works differently: <C>schedule(target, value, data, predecessor, salt, delay)</C> takes
          the full calldata (selector included) and a relative <C>delay</C> in seconds, and the
          contract computes the ready time from the block of the schedule transaction, so no
          safety margin is needed. <C>execute(target, value, payload, predecessor, salt)</C>{" "}
          repeats the same values. <strong>Predecessor (bytes32)</strong> and{" "}
          <strong>Salt (bytes32)</strong> default to zero. There is no grace period: a ready
          operation stays executable until it is executed or cancelled.
        </P>
        <P>
          The same transfer with type <strong>OpenZeppelin TimelockController</strong> gives a{" "}
          <strong>Ready Timestamp (Unix)</strong> of <C>1767398400</C> and:
        </P>
        <Pre label="Schedule Transaction Data">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          The <strong>schedule Calldata</strong> starts with <C>0x01d5062a</C> and the{" "}
          <strong>execute Calldata</strong> with <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Validation messages">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["Invalid target address", "The target is not a valid address (or has a wrong checksum)."],
            [<C key="m">The signature takes 2 parameters, but 1 were given</C>, "The parameter count does not match the signature."],
            [<C key="m">Parameter 2 (uint256) is invalid: 1e6</C>, "A value does not fit its type; write integers in full."],
            [<C key="m">Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5</C>, <>For example <C>1,5</C> or <C>1e3</C>.</>],
            ["Delay days and hours must be whole non-negative numbers", <>For example <C>1.5</C> days; put the extra 12 in the hours field.</>],
            ["Delay must be greater than 0", "Both delay fields are empty or zero."],
          ]}
        />
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>The wrong timelock type.</strong> Compound&apos;s <C>data</C> has no selector
            and its <C>eta</C> is absolute; TimelockController&apos;s <C>data</C> is the full
            calldata and its <C>delay</C> is relative. Mixing them makes the call fail or do
            something else.
          </Item>
          <Item>
            <strong>A delay below the contract&apos;s minimum.</strong> Read <C>delay()</C>{" "}
            (Compound) or <C>getMinDelay()</C> (TimelockController) first; a shorter delay
            reverts.
          </Item>
          <Item>
            <strong>Too small a margin.</strong> If the queue transaction waits for multisig
            signatures for an hour, a 10-minute margin is not enough. The ETA is fixed when you
            press <strong>Generate Timelock Data</strong>.
          </Item>
          <Item>
            <strong>Reading the local time as UTC.</strong> The human-readable time uses your
            browser&apos;s time zone; the Unix timestamp is the value that goes on chain. The{" "}
            <ToolLink id="epoch-converter">epoch converter</ToolLink> shows it in UTC.
          </Item>
          <Item>
            <strong>Executing too late (Compound).</strong> After <C>eta</C> plus the 14-day
            grace period the call can no longer run and must be queued again.
          </Item>
        </List>
        <P>
          To check calldata, decode it with the{" "}
          <ToolLink id="abi-encoder">ABI encoder</ToolLink> or look up a selector with the{" "}
          <ToolLink id="function-selector">function selector calculator</ToolLink>. If a Safe
          multisig is the timelock&apos;s admin or proposer, the{" "}
          <ToolLink id="safe-batch-builder">Safe batch builder</ToolLink> turns the queue calldata
          into a Transaction Builder file. More tools are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How is a timelock ETA calculated?",
      answer:
        "For a Compound-style Timelock the ETA is a Unix timestamp: the current time plus the timelock's delay plus a safety margin (10 minutes by default in this tool). The contract rejects a queue call whose eta is earlier than block.timestamp plus delay, and the call can run from eta until eta plus the 14-day grace period. OpenZeppelin's TimelockController takes a relative delay instead, so it has no ETA argument.",
    },
    {
      question: "What goes in the data field of queueTransaction?",
      answer:
        "With a signature set, only the ABI-encoded arguments: the Timelock prepends bytes4(keccak256(signature)) itself, so a selector in data would appear twice. The tool shows this as the data Argument (Encoded Parameters) and uses it in the queue and execute calldata.",
    },
    {
      question: "Why does queueTransaction revert with 'Estimated execution block must satisfy delay'?",
      answer:
        "The eta is less than the current block timestamp plus the timelock's delay, usually because the queue transaction was mined later than planned. Generate again with a larger ETA safety margin.",
    },
    {
      question: "Does this tool work with OpenZeppelin TimelockController?",
      answer:
        "Yes. Choose OpenZeppelin TimelockController: data becomes the full calldata, the delay is passed in seconds, predecessor and salt default to zero, and the tool encodes the schedule and execute calls.",
    },
  ],
};
