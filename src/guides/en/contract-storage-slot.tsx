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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage on 2026-12-10.

export const guide: ToolGuide = {
  heading: "Solidity Storage Slot Calculator",
  features: [
    "Storage slot of a mapping value: keccak256(h(k) . p)",
    "Mapping keys: address, uintN, intN, bytes1 to bytes32, bool, string and bytes",
    "Nested mappings with any number of keys, showing the slot after each key",
    "Dynamic array elements, with packing for elements of 32 bytes or less",
    "Multi-slot array elements (64 or 96 bytes)",
    "Base slot as a decimal number or a previous 0x result",
  ],
  body: (
    <>
      <Section title="Calculate a mapping storage slot">
        <P>
          In <strong>Mapping</strong> mode, enter the mapping&apos;s own slot number, pick the key
          type and enter the key, then press <strong>Calculate</strong>. The result is the
          32-byte slot that holds the value. For nested mappings, press{" "}
          <strong>Add nested key</strong> once per extra level; the tool shows the slot after
          each key and the final slot last. In <strong>Dynamic array</strong> mode, enter the
          array&apos;s slot, the element index and the element size in bytes to get the element&apos;s
          slot and its byte offset inside that slot.
        </P>
        <P>
          The calculation runs in your browser with no network call, and the tool does not send
          or store your input. It does not read the chain either: to see the value at the slot,
          use <C>eth_getStorageAt</C> as shown below.
        </P>
      </Section>

      <Section title="How Solidity lays out storage">
        <P>
          Contract storage is a map from 32-byte slot numbers to 32-byte words. State variables
          get slots in declaration order, starting at 0 (inherited contracts first). The rules
          from the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity storage layout docs
          </Ext>
          :
        </P>
        <List>
          <Item>The first item in a slot is stored lower-order aligned (at the right end).</Item>
          <Item>Value types use only as many bytes as they need.</Item>
          <Item>If a value does not fit in what is left of a slot, it goes to the next slot.</Item>
          <Item>Structs and array data always start a new slot, and so does the item after them.</Item>
          <Item>
            Mappings and dynamic arrays take one slot at their position, but their contents live
            at hashed slots computed from it.
          </Item>
        </List>
        <SubSection title="Finding the base slot of a variable">
          <P>
            Do not count by hand if you can avoid it. With Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> prints every variable with its slot,
            byte offset and type. With solc, request <C>storageLayout</C> in the standard JSON{" "}
            <C>outputSelection</C>. Both read the same compiler output, which also covers
            inherited variables.
          </P>
        </SubSection>
        <SubSection title="Packing of small values">
          <P>
            WETH9 declares <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, then{" "}
            <C>mapping balanceOf</C> and <C>mapping allowance</C>. Each string takes a full slot,
            so <C>decimals</C> is alone in slot 2 (the word ends in <C>0x12</C>, which is 18), and{" "}
            <C>balanceOf</C> is slot 3. Two <C>uint128</C> variables declared next to each other
            would share one slot, the first in the low 16 bytes.
          </P>
        </SubSection>
      </Section>

      <Section title="Mapping slot formula">
        <P>
          For a mapping at slot <C>p</C>, the docs give the value for key <C>k</C> at:
        </P>
        <Pre label="Solidity docs">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Here <C>.</C> is concatenation and <C>p</C> is written as 32 bytes. For value types,{" "}
          <C>h</C> pads the key to 32 bytes the way it is stored in memory: addresses and
          unsigned integers left-padded with zeros, negative integers sign-extended,{" "}
          <C>bytesN</C> right-padded, <C>bool</C> as 0 or 1. In Solidity that is{" "}
          <C>keccak256(abi.encode(key, slot))</C>. Do not use <C>abi.encodePacked</C> for value
          keys: it does not pad, so it hashes different bytes.
        </P>
        <SubSection title="Address and uint keys">
          <P>
            For <C>mapping(address =&gt; uint256) balances</C> at slot 0 and key{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, the slot is{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. The same key
            in WETH9&apos;s <C>balanceOf</C> (slot 3) is at{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. A{" "}
            <C>uint</C> key can be typed in decimal or hex; <C>0x01</C> and <C>1</C> give the same
            slot.
          </P>
        </SubSection>
        <SubSection title="string and bytes keys (unpadded)">
          <P>
            For <C>string</C> and <C>bytes</C> keys, <C>h(k)</C> is the raw data with no padding
            and no length, so the hash input is the key bytes followed by the 32-byte slot. For{" "}
            <C>mapping(string =&gt; uint256)</C> at slot 1, the key <C>alice</C> is at{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Choose the{" "}
            <C>string</C> key type and type the text as is; choose <C>bytes</C> for 0x hex data.
          </P>
        </SubSection>
      </Section>

      <Section title="Nested mappings">
        <P>
          A nested mapping applies the formula once per key, outermost first: the slot found for
          the first key becomes <C>p</C> for the second. The docs&apos; example declares{" "}
          <C>uint x</C> at slot 0 and{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> at slot 1, where{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Set the slot to 1, the first
          key to <C>uint</C> 4, add a nested <C>uint</C> key 9, and the tool shows:
        </P>
        <Table
          head={["Step", "Slot"]}
          rows={[
            [<>After key 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>After key 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          The tool returns the struct&apos;s first slot. Struct members follow the packing rules
          from there: <C>a</C> and <C>b</C> share the first slot, so <C>c</C> is one slot later.
          Add the member&apos;s slot offset yourself. A <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> works the same way with two address keys:
          owner first, then spender.
        </P>
      </Section>

      <Section title="Dynamic arrays, bytes and strings">
        <P>
          A dynamic array at slot <C>p</C> stores its length at <C>p</C>. Its data starts at{" "}
          <C>keccak256(p)</C> and is laid out like a static array: one element after the other,
          sharing slots when elements are 16 bytes or less. For <C>uint256[]</C> at slot 2, the
          data starts at{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> and element 5
          is at <C>...5ad3</C> (start + 5).
        </P>
        <Table
          head={["Element size", "Per slot", "Example: index 40 in an array at slot 2"]}
          rows={[
            ["32 bytes (uint256, bytes32)", "1", "start + 40, offset 0"],
            ["20 bytes (address)", "1", "start + 40, offset 0"],
            ["16 bytes (uint128)", "2", "start + 20, offset 0"],
            ["1 byte (uint8, bool)", "32", "start + 1, offset 8"],
            ["64 bytes (2-slot struct)", "1 element per 2 slots", "start + 80, offset 0"],
          ]}
        />
        <P>
          The offset is counted in bytes from the right (low-order) end of the slot, so a{" "}
          <C>uint8</C> at offset 8 is the ninth byte from the right. Pick the element size in the
          tool; for structs, use 64 or 96 for structs that fill two or three whole slots.
        </P>
        <P>
          <C>bytes</C> and <C>string</C> state variables are explained here but not calculated
          by the tool. Up to 31 bytes, the data sits left-aligned in the variable&apos;s own slot
          and the lowest byte holds <C>length * 2</C>. WETH9&apos;s slot 0 holds{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: the text{" "}
          <C>Wrapped Ether</C> and <C>0x1a</C> (13 * 2). From 32 bytes on, the slot holds{" "}
          <C>length * 2 + 1</C> and the data starts at <C>keccak256(p)</C>, so the lowest bit
          tells short and long apart.
        </P>
      </Section>

      <Section title="Read the value with eth_getStorageAt">
        <P>
          Once you have the slot, any node returns the raw 32-byte word. With viem (the snippet
          the tool generates):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry has the same steps on the command line: <C>cast index</C> computes a mapping
          slot and <C>cast storage</C> reads it. In tests, <C>vm.store(target, slot, value)</C>{" "}
          writes a slot directly, for example to give an account a token balance; you can{" "}
          <ToolLink id="foundry-cheatcode-generator">generate vm.store cheatcodes</ToolLink>.
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          To check a hash step by hand, use the{" "}
          <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> tool on the key bytes followed by the 32-byte slot.
        </P>
      </Section>

      <Section title="Upgradeable contracts: fixed and namespaced slots">
        <P>
          A proxy and its implementation share one storage space, so proxies keep their own data
          at hashed slots far from slot 0. <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          puts the implementation address at{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, which is{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. You can{" "}
          <ToolLink id="proxy-implementation-checker">read EIP-1967 proxy slots</ToolLink> of a
          deployed proxy, and{" "}
          <ToolLink id="delegatecall-analyzer">check storage layout compatibility</ToolLink>{" "}
          before an upgrade.
        </P>
        <P>
          Newer patterns move whole groups of variables away from slot 0: ERC-7201 namespaced
          storage (<C>cast index-erc7201 &lt;id&gt;</C> computes its base slot), and
          Solidity&apos;s <C>layout at</C> specifier, as in{" "}
          <C>contract C is A, B layout at 42</C>, which shifts the slots of a contract&apos;s
          state variables. This tool does not compute ERC-7201 slots; once you have a base slot,
          you can enter it here in hex and calculate mapping and array slots from it. For more
          tools, see the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I compute the storage slot of a mapping in Solidity?",
      answer:
        "Take the mapping's own slot p and the key k, pad the key to 32 bytes (unless it is a string or bytes key), and hash: keccak256(abi.encode(k, p)). For mapping(address => uint256) at slot 0 and key 0xd8dA...6045, that is 0xfca351f4...4a33. The calculator above does this for every key type.",
    },
    {
      question: "How are nested mappings stored?",
      answer:
        "Each level applies the mapping formula to the slot of the level above, outermost key first: data[a][b] is at keccak256(b . keccak256(a . p)). Add one nested key per level in the tool and it shows the slot after each key.",
    },
    {
      question: "Where are dynamic array elements stored?",
      answer:
        "The array's slot p holds its length, and the elements start at keccak256(p). Element i of a uint256[] is at keccak256(p) + i; smaller elements share slots, so 32 uint8 values fit in one slot. The Dynamic array mode returns the slot and the byte offset.",
    },
    {
      question: "How do I find which slot a state variable uses?",
      answer:
        "Ask the compiler: forge inspect MyContract storageLayout, or the storageLayout output of solc's standard JSON, lists every variable with its slot and offset. Counting by hand works for simple contracts but is easy to get wrong with inheritance and packing.",
    },
    {
      question: "How do I read a mapping value with eth_getStorageAt?",
      answer:
        "Compute the slot, then call eth_getStorageAt with the contract address, the slot and a block tag, or use viem's getStorageAt or cast storage. The result is the raw 32-byte word, so packed values must be cut out by offset and size.",
    },
    {
      question: "Why is my calculated storage slot wrong?",
      answer:
        "The usual causes are a wrong base slot (inheritance or packing), abi.encodePacked instead of abi.encode for a value key, the wrong key type, or reading a proxy's implementation instead of the proxy. Also check that you added the struct member offset if the value is inside a struct.",
    },
  ],
};
