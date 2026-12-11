import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall storage collision analyzer",
  features: [
    "Assign slots and offsets to simple state variable declarations, with packing",
    "Flag variables of a proxy and an implementation that share a slot",
    "Flag type mismatches between variables at the same position",
    "Detect a uint256[N] __gap and report its size",
    "Safe, Warning or Dangerous verdict with recommendations",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Check a proxy and its implementation for slot collisions">
        <P>
          Paste the state variables of the proxy into <strong>Proxy Contract Source (or
          ABI)</strong> and those of the implementation into{" "}
          <strong>Implementation Contract Source (or ABI)</strong>, then press{" "}
          <strong>Analyze Storage Layout</strong>. The result shows a{" "}
          <strong>Safety Score</strong>, the conflicts it found, a{" "}
          <strong>Storage Layout Comparison</strong> with the slot, offset and size of every
          variable it recognized, and a list of recommendations.
        </P>
        <P>
          The analysis is plain text matching in your browser. The source is not compiled, not
          sent anywhere and not stored.
        </P>
      </Section>

      <Section title="Why delegatecall shares storage">
        <P>
          <C>delegatecall</C> runs another contract&apos;s code against the caller&apos;s
          storage, with the caller&apos;s <C>msg.sender</C> and <C>msg.value</C>. A proxy uses it
          to run the implementation&apos;s code on the proxy&apos;s own state. Storage is
          addressed by slot number, not by variable name: the implementation&apos;s first variable
          lives in slot 0 of the proxy, whatever the proxy itself keeps there. The{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity storage layout rules
          </Ext>{" "}
          decide which slot each variable gets.
        </P>
        <P>
          Early proxies declared the implementation address as an ordinary variable, so it sat in
          slot 0 and the implementation overwrote it. This is the case the tool checks:
        </P>
        <Pre label="Input">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Result">{`
Safety Score: Dangerous
Storage Conflicts (3)
Slot 0  high    Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)
Slot 1  high    Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)
Slot 0  medium  Type mismatch at slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fixed this by
          moving the proxy&apos;s own data to pseudo-random slots far from 0. A standard EIP-1967
          proxy declares no ordinary state variables, so the proxy field can be an empty{" "}
          <C>contract Proxy {"{}"}</C>. An implementation with <C>uint256 public total;</C> and a{" "}
          <C>uint256[50] private __gap;</C> then gets <strong>Safe</strong> and &quot;Storage gap
          detected: 50 slots reserved for future variables&quot;.
        </P>
      </Section>

      <Section title="How the verdict is reached">
        <Table
          caption="Conditions behind each Safety Score"
          head={["Safety Score", "When"]}
          rows={[
            ["Dangerous", "A proxy variable and an implementation variable overlap in the same slot (high)"],
            ["Warning", "Only type mismatches (medium), or the implementation has no __gap"],
            ["Safe", "No conflicts and a __gap in the implementation"],
          ]}
        />
        <P>
          Slots are assigned in the order the declarations appear. Each type gets its size in
          bytes (<C>address</C> 20, <C>bool</C> 1, <C>uintN</C> N/8, <C>bytesN</C> N, <C>string</C>{" "}
          and <C>bytes</C> 32), and a variable that still fits moves into the remaining bytes of
          the current slot, so <C>uint128 a; uint128 b;</C> share slot 0 at offsets 0 and 16. A
          line matching <C>uint256[N] ... __gap</C> reserves N slots.
        </P>
      </Section>

      <Section title="What the parser reads and what it misses">
        <P>
          Only lines that start with a <C>uint</C>, <C>int</C>, <C>bool</C>, <C>address</C>,{" "}
          <C>bytes</C> or <C>string</C> type, followed by <C>public</C>, <C>private</C> or{" "}
          <C>internal</C> and a name, are counted. Read the Storage Layout Comparison to see what
          was picked up, and keep these limits in mind:
        </P>
        <List>
          <Item>
            Declarations without a visibility keyword, such as <C>uint256 value;</C>, are
            skipped.
          </Item>
          <Item>
            <C>constant</C> and <C>immutable</C> variables use no storage, but the tool gives them
            a slot and names them <C>constant</C> or <C>immutable</C>, which shifts every later
            slot.
          </Item>
          <Item>
            Mappings, arrays other than <C>__gap</C>, structs, enums and contract-typed variables
            are skipped, although each of them takes at least one slot.
          </Item>
          <Item>
            A <C>__gap</C> that follows a partly filled slot is placed in that same slot instead
            of the next one: after <C>bool public paused;</C> in slot 1, the gap also starts at
            slot 1.
          </Item>
          <Item>
            Inherited contracts are not followed; only the text you paste is read. Paste the
            variables of the base contracts first, in inheritance order.
          </Item>
          <Item>
            An ABI holds no storage information, so pasting one gives &quot;No storage
            variables&quot; on that side.
          </Item>
        </List>
        <P>
          A Safe verdict therefore only covers the declarations the tool recognized. For an
          authoritative layout, ask the compiler: <C>forge inspect MyContract storageLayout</C>{" "}
          with Foundry, or the <C>storageLayout</C> output selection of solc, lists every
          variable with its slot, offset and type.
        </P>
      </Section>

      <Section title="Upgrades between implementation versions">
        <P>
          The tool compares a proxy with an implementation, not one implementation version with
          the next. If you paste V1 into the proxy field and V2 into the implementation field,
          every variable that stays in place is reported as a collision: two identical{" "}
          <C>address public owner;</C> declarations give <strong>Dangerous</strong>.
        </P>
        <P>For an upgrade, the rules are:</P>
        <List>
          <Item>keep every existing variable in the same order and with the same type;</Item>
          <Item>add new variables only after the existing ones, or take them out of the gap;</Item>
          <Item>
            when you add a variable, shrink <C>__gap</C> by the slots it uses so later variables
            keep their slots.
          </Item>
        </List>
        <P>
          OpenZeppelin&apos;s{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            guide to writing upgradeable contracts
          </Ext>{" "}
          explains these rules, and its upgrades plugins compare compiled layouts between
          versions. Newer contracts often avoid ordered layouts entirely with{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext> namespaced storage.
          To compute where a specific variable or mapping entry lives, use the{" "}
          <ToolLink id="contract-storage-slot">storage slot calculator</ToolLink>. To see which
          implementation a deployed proxy points to, use the{" "}
          <ToolLink id="proxy-implementation-checker">proxy implementation checker</ToolLink>,
          and <ToolLink id="bytecode-differ">compare the bytecode</ToolLink> of the old and new
          implementation after an upgrade.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is a storage collision in a proxy contract?",
      answer:
        "A proxy runs its implementation's code with delegatecall, so both use the proxy's storage. If the proxy keeps its own variable in a slot that the implementation also uses, writes from one overwrite the other. EIP-1967 avoids this by keeping proxy data in pseudo-random slots.",
    },
    {
      question: "What does the delegatecall analyzer check?",
      answer:
        "It reads simple state variable declarations from both pasted sources, assigns slots and offsets in order with packing, and reports overlapping slots between proxy and implementation, type mismatches at the same position, and whether the implementation has a uint256 __gap.",
    },
    {
      question: "Can I use it to compare two versions of an implementation?",
      answer:
        "No. It treats any proxy and implementation variables in the same slot as a collision, so variables that correctly stay in place between versions are flagged. Compare compiled storage layouts from forge inspect or the OpenZeppelin upgrades plugins instead.",
    },
    {
      question: "Why are some of my variables missing from the result?",
      answer:
        "The parser only reads value types, string and bytes declared with public, private or internal. Variables without a visibility keyword, mappings, structs, enums and arrays other than __gap are skipped, and inherited contracts are not followed.",
    },
    {
      question: "What is a storage gap?",
      answer:
        "A fixed-size array such as uint256[50] private __gap at the end of a base contract. It reserves slots so a later version can add variables without shifting the storage of contracts that inherit from it; you shrink the gap by the number of slots you add.",
    },
  ],
};
