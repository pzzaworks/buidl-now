import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Set msg.sender (and tx.origin) for the next call or until stopPrank"],
  ["Balance", "vm.deal, hoax", "Set an ETH balance; hoax also pranks"],
  ["Time", "vm.warp, skip, rewind", "Set or move block.timestamp"],
  ["Block", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Set block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Fake return data for a call, or assert that a call happens"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry cheatcode generator",
  features: [
    "Browse 17 Foundry cheatcodes and forge-std helpers in five categories",
    "Search by name or description",
    "Syntax, parameter types and an example snippet for each entry",
    "Generate a one-line call from your own arguments, with required fields and literal checks",
    "Copy the generated line or the example with one click",
  ],
  body: (
    <>
      <Section title="Generate a cheatcode call">
        <P>
          Pick a category (<strong>All</strong>, <strong>Pranking</strong>, <strong>Balance</strong>,{" "}
          <strong>Time</strong>, <strong>Block</strong> or <strong>Mock</strong>) or type in{" "}
          <strong>Search cheatcodes...</strong>, which matches both the name and the description, so
          searching <C>timestamp</C> finds <C>vm.warp</C>, <C>skip</C> and <C>rewind</C>. Click an
          entry to see its <strong>Syntax</strong>, one input per parameter and an{" "}
          <strong>Example Usage</strong> block. Fill in the parameters and press{" "}
          <strong>Generate Code</strong>.
        </P>
        <P>
          The generator writes the function to call, your values in order and a closing{" "}
          <C>);</C>. Values are pasted as typed, so Solidity variables, unit literals and{" "}
          <C>abi.encode</C> calls work. Every field is required; an empty one is reported instead
          of filled in:
        </P>
        <Pre label="Generated Code">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Fill in every parameter: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Two kinds of literal are rewritten so the line compiles:</P>
        <List>
          <Item>
            A hex address in an <C>address</C> field gets its EIP-55 checksum, because Solidity
            rejects address literals without one: 40 hex digits of <C>ab</C> become{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. A mixed-case address whose
            checksum does not match is rejected as a likely typo, and a <C>0x</C> value that is not
            40 hex digits is rejected too.
          </Item>
          <Item>
            <C>0x</C> hex in a <C>bytes</C> field becomes a hex string literal, since a bare{" "}
            <C>0x70a08231</C> is a number in Solidity: <C>0x70A08231</C> is written as{" "}
            <C>hex&quot;70a08231&quot;</C>. An odd number of hex digits is an error.
          </Item>
        </List>
        <P>
          Anything else is not checked, so a misspelled variable only fails when you run{" "}
          <C>forge build</C>. Keep the Example Usage block nearby for context.
        </P>
      </Section>

      <Section title="What the 17 entries cover">
        <P>
          Cheatcodes are functions on the <C>vm</C> instance that the forge-std <C>Test</C> contract
          exposes. Foundry intercepts calls to the cheatcode address and changes the test EVM instead of
          running code. The full list is in the{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry cheatcodes reference</Ext>{" "}
          and in forge-std&apos;s{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>.
        </P>
        <Table caption="Cheatcode categories in the generator" head={["Category", "Entries", "What they do"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> lasts for exactly one external call; <C>vm.startPrank</C> lasts until{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> must come before the code that makes the call, and{" "}
          <C>vm.mockCall</C> stays active until <C>vm.clearMockedCalls</C> or the end of the test.
        </P>
      </Section>

      <Section title="Cheatcodes, overloads and forge-std helpers">
        <P>
          Two entries are overloads of the cheatcode above them and generate a call to it:{" "}
          <strong>vm.prank with origin</strong> writes <C>vm.prank(alice, bob);</C> using{" "}
          <C>prank(address msgSender, address txOrigin)</C>, and{" "}
          <strong>vm.mockCall with value</strong> writes{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          using <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> and <C>hoax</C> are not cheatcodes but helpers in forge-std&apos;s{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>,
          inherited by <C>Test</C>, so the generator calls them without the <C>vm.</C> prefix:{" "}
          <C>skip(1 days);</C>, <C>rewind(3600);</C> and <C>hoax(alice, 10 ether);</C>. Do not add{" "}
          <C>vm.</C> by hand: <C>vm.hoax</C> does not exist, and <C>vm.skip</C> is a different
          cheatcode, <C>vm.skip(bool)</C>, which marks the current test as skipped.
        </P>
      </Section>

      <Section title="Common mistakes in tests">
        <List>
          <Item>
            <strong>Prank consumed early.</strong> <C>vm.prank</C> applies to the next external call,
            including a getter you call to build an argument. Compute arguments first, or use{" "}
            <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Wrong units.</strong> <C>vm.deal</C> and <C>vm.fee</C> take wei. Typing{" "}
            <C>100 ether</C> or <C>20 gwei</C> into the field is clearer than counting zeros.
          </Item>
          <Item>
            <strong>Warp instead of skip.</strong> <C>vm.warp(86400)</C> sets the timestamp to 86400,
            near 1970. To move forward from now, use <C>skip(1 days)</C> or{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>. To find a real timestamp, use the{" "}
            <ToolLink id="block-timestamp-converter">block timestamp converter</ToolLink>.
          </Item>
          <Item>
            <strong>Mock data that does not match.</strong> <C>vm.mockCall</C> matches on calldata,
            so build it with <C>abi.encodeWithSelector</C> or check the selector with the{" "}
            <ToolLink id="function-selector">function selector calculator</ToolLink>. Raw arguments can
            be produced with the <ToolLink id="abi-encoder">ABI encoder</ToolLink>.
          </Item>
          <Item>
            <strong>deal on a token.</strong> <C>vm.deal(address, uint256)</C> sets ETH only. For ERC-20
            balances forge-std has a separate <C>deal(token, to, amount)</C> helper.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          The generator is a static list and a string builder that run in your browser. Your inputs are
          not sent anywhere and nothing calls a node or a Foundry instance.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is the difference between vm.prank and vm.startPrank?",
      answer:
        "vm.prank sets msg.sender for the next external call only. vm.startPrank sets it for every call until vm.stopPrank. Both have an overload with a second address that also sets tx.origin.",
    },
    {
      question: "Why does vm.skip not compile in my test?",
      answer:
        "skip(uint256) is a forge-std helper inherited from Test and is called without the vm. prefix. vm.skip is a different cheatcode that takes a bool and marks the test as skipped. The same applies to rewind and hoax, which have no vm. versions. The generator writes all three without vm.",
    },
    {
      question: "How do I set both msg.sender and tx.origin in Foundry?",
      answer:
        "Call vm.prank(sender, origin) for one call or vm.startPrank(sender, origin) for several. The generator's 'vm.prank with origin' entry generates the one-call version.",
    },
    {
      question: "How do I mock a call that sends ETH?",
      answer:
        "Use the four-argument overload vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). It only matches calls with that exact value. The generator's 'vm.mockCall with value' entry generates it.",
    },
    {
      question: "Does the generator check my arguments?",
      answer:
        "Partly. Every field is required, hex addresses are checksummed (and a wrong mixed-case checksum is rejected), and 0x hex for a bytes parameter becomes a hex\"...\" literal. Other values are pasted as typed, so the compiler is the first thing that checks variable names and expressions.",
    },
  ],
};
