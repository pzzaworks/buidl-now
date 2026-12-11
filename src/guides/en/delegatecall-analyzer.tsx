import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall storage collision analyzer",
  features: [
    "Assign slots and offsets to state variables with Solidity's packing rules",
    "Size mappings, arrays, structs, enums, strings and contract types",
    "Skip constant, immutable and transient variables, which use no slot",
    "Flag different variables of a proxy and an implementation that share storage",
    "Flag type mismatches between variables at the same position",
    "Detect a __gap array and report how many slots it reserves",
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
          The analysis is a text parser that runs in your browser. The source is not compiled, not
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
            ["Dangerous", "A proxy variable and a different implementation variable share bytes of storage (high)"],
            ["Warning", "Only type mismatches between variables at the same position (medium)"],
            ["Safe", "No conflicts"],
          ]}
        />
        <P>
          The same variable declared on both sides, with the same name and type at the same slot
          and offset, is shared storage and not a conflict, so two identical layouts are{" "}
          <strong>Safe</strong>. A missing <C>__gap</C> does not change the verdict; it adds the
          recommendation to add one.
        </P>
      </Section>

      <Section title="How slots are assigned">
        <P>
          The tool reads the state variables of the contracts you paste, in order, and follows
          the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity storage layout rules
          </Ext>
          . Declarations with or without a visibility keyword count; local variables inside
          functions, comments and string contents do not.
        </P>
        <List>
          <Item>
            Value types are packed in declaration order: <C>bool</C> and enums take 1 byte,{" "}
            <C>address</C> and contract or interface types 20, <C>uintN</C> N/8, <C>bytesN</C> N,
            and user-defined value types the size of their underlying type. A variable that does
            not fit in the rest of the current slot starts the next one, so{" "}
            <C>uint128 a; uint128 b;</C> share slot 0 at offsets 0 and 16.
          </Item>
          <Item>
            Mappings, dynamic arrays, <C>string</C> and <C>bytes</C> take one full slot.
          </Item>
          <Item>
            Structs and fixed-size arrays start a new slot and occupy whole slots, and the
            variable after them starts a new slot too. A <C>uint256[49] private __gap</C> after{" "}
            <C>bool public paused;</C> in slot 2 therefore starts at slot 3 and reports
            &quot;Storage gap detected: 49 slots reserved for future variables&quot;.
          </Item>
          <Item>
            <C>constant</C>, <C>immutable</C> and <C>transient</C> variables take no storage slot
            and are left out of the list.
          </Item>
        </List>
        <P>
          For the declarations it recognizes, the slots match the layout solc reports. Paste struct, enum and{" "}
          <C>type ... is ...</C> definitions together with the variables so their sizes are
          known; a type name that the paste does not define is treated as a contract or
          interface type (20 bytes). Paste base contracts first, in inheritance order, because
          imports are not followed.
        </P>
        <P>
          A declaration whose size cannot be worked out, such as a struct from a library like{" "}
          <C>Checkpoints.Trace224 private _history;</C>, a function-type variable or an array
          whose length is not a number or a constant from the paste, is listed under the layout
          as &quot;Not laid out: _history. Their size is unknown here, so the slots after them
          may be wrong.&quot; An ABI holds no storage information, so pasting one gives &quot;No
          storage variables&quot; on that side.
        </P>
        <P>
          For an authoritative layout, ask the compiler: <C>forge inspect MyContract storageLayout</C>{" "}
          with Foundry, or the <C>storageLayout</C> output selection of solc, lists every
          variable with its slot, offset and type.
        </P>
      </Section>

      <Section title="Upgrades between implementation versions">
        <P>
          You can also paste one implementation version into the proxy field and the next into
          the implementation field. Variables that stay in place are shared, so identical
          layouts are <strong>Safe</strong>. A variable inserted before existing ones shifts
          them: with <C>uint256 public fee;</C> added above <C>address public owner;</C> and{" "}
          <C>uint256 public total;</C>, the tool reports <strong>Dangerous</strong> with
          &quot;Storage collision at slot 0: owner (proxy) conflicts with fee
          (implementation)&quot;. A renamed variable in the same place is reported as a
          collision too, so check those by hand.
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
        "It reads the state variables of both pasted sources, assigns slots and offsets with Solidity's layout rules, and reports different variables that share storage, type mismatches at the same position, and whether the implementation has a __gap array.",
    },
    {
      question: "Can I use it to compare two versions of an implementation?",
      answer:
        "Yes, for a first check. Paste the old version into the proxy field and the new one into the implementation field: variables that keep their name, type and position are shared and not flagged, while inserted or reordered variables show up as collisions. Renamed variables are flagged as well, and inherited contracts must be pasted, so confirm with forge inspect or the OpenZeppelin upgrades plugins.",
    },
    {
      question: "Why are some of my variables missing from the result?",
      answer:
        "constant, immutable and transient variables use no storage slot, so they are left out on purpose. Declarations whose size is unknown, such as a struct from a library, are listed as not laid out. Inherited contracts are not followed, so paste base contracts first.",
    },
    {
      question: "What is a storage gap?",
      answer:
        "A fixed-size array such as uint256[50] private __gap at the end of a base contract. It reserves slots so a later version can add variables without shifting the storage of contracts that inherit from it; you shrink the gap by the number of slots you add.",
    },
  ],
};
