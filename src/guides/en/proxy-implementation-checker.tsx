import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementation", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 logic (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Proxy Implementation Address Checker",
  features: [
    "Read the EIP-1967 implementation, admin and beacon slots over any EVM RPC",
    "Follow a beacon proxy to its implementation",
    "Detect ERC-1167 minimal proxies from their bytecode",
    "Fall back to the legacy EIP-1822 PROXIABLE slot and an implementation() function",
    "Show every storage slot read with its raw value",
    "Explorer links for Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon and BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Check a proxy's implementation">
        <P>
          Paste the proxy address, keep or replace the RPC URL and press <strong>Check Proxy</strong>.
          The RPC field starts with <C>https://eth.llamarpc.com</C>, a public Ethereum mainnet
          endpoint that needs no key. For any other EVM chain, paste that chain&apos;s RPC URL. The
          reads go from your browser straight to that URL, so the RPC provider sees the address you
          check.
        </P>
        <P>The result shows:</P>
        <List>
          <Item>the proxy type the tool detected and the chain ID the RPC reported;</Item>
          <Item>the implementation address, plus the admin and the beacon when those slots are set;</Item>
          <Item>every storage slot it read, with the raw 32-byte value;</Item>
          <Item>
            explorer links for Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon and BNB
            Smart Chain, picked from the chain ID (other chains get no links);
          </Item>
          <Item>a viem snippet that reads the implementation slot of this proxy.</Item>
        </List>
        <P>
          For other contract tools, such as the{" "}
          <ToolLink id="contract-storage-slot">storage slot calculator</ToolLink>, see the{" "}
          <PageLink href="/?category=web3">Web3 tools</PageLink> category.
        </P>
      </Section>

      <Section title="The EIP-1967 storage slots">
        <P>
          A proxy keeps its state and forwards every call with <C>delegatecall</C> to an
          implementation contract. The implementation address has to live in the proxy&apos;s own
          storage, in a slot the implementation&apos;s variables will never use.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fixes those slots, so
          any tool can find them:
        </P>
        <Table
          caption="EIP-1967 and EIP-1822 proxy storage slots"
          head={["Slot", "Derivation", "Value"]}
          rows={slotRows}
        />
        <P>
          The <C>- 1</C> is there so the hash has no known preimage: with a plain{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>, which ends in <C>...bbd</C>{" "}
          instead of <C>...bbc</C>, a crafted mapping key could in theory land on the slot. Each
          slot holds an address left-padded to 32 bytes, so the address is the last 20 bytes. The
          beacon slot is only meant to be used when the implementation slot is empty.
        </P>
        <P>
          EIP-1967 also defines the events that record changes: <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> and{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. The checker reads the current
          state only; for the upgrade history, query the proxy&apos;s <C>Upgraded</C> logs (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) with{" "}
          <C>eth_getLogs</C> or a block explorer.
        </P>
      </Section>

      <Section title="Proxy patterns and how each one is detected">
        <P>The checker runs these steps in order and stops at the first match:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: no code means the address is not a contract on this chain. Code
            that is exactly the ERC-1167 minimal proxy returns the implementation from the bytecode.
          </Item>
          <Item>The EIP-1967 implementation and admin slots.</Item>
          <Item>
            The EIP-1967 beacon slot, then a call to <C>implementation()</C> on the beacon.
          </Item>
          <Item>The EIP-1822 <C>PROXIABLE</C> slot.</Item>
          <Item>
            A call to <C>implementation()</C> on the contract itself, for custom proxies that expose
            it.
          </Item>
        </List>
        <P>If none of these finds an address, the tool says the contract does not look like a proxy.</P>
        <SubSection title="Transparent proxy">
          <P>
            OpenZeppelin&apos;s <C>TransparentUpgradeableProxy</C> stores the implementation in the
            EIP-1967 slot and an admin in the admin slot. Only the admin can upgrade, and calls
            from the admin are not forwarded to the implementation. In OpenZeppelin Contracts 5.x
            the proxy deploys its own <C>ProxyAdmin</C> contract, so the admin slot holds that
            contract and its <C>owner()</C> is who can upgrade.
          </P>
        </SubSection>
        <SubSection title="UUPS (ERC-1967 slot, ERC-1822 legacy slot)">
          <P>
            In UUPS proxies the upgrade function lives in the implementation, not the proxy.
            OpenZeppelin&apos;s <C>UUPSUpgradeable</C> stores the address in the EIP-1967
            implementation slot and uses ERC-1822&apos;s <C>proxiableUUID()</C> only as a
            compatibility check during upgrades, so the tool finds it in step 2. Older proxies built
            on the original{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> draft (status:
            Stagnant) keep the address at <C>keccak256(&quot;PROXIABLE&quot;)</C>, which step 4
            reads.
          </P>
          <P>
            For EIP-1967 proxies the tool adds a hint from the admin slot: set usually means a
            transparent proxy, empty is typical of UUPS. This is a heuristic, not a proof; read the
            implementation&apos;s code to confirm how upgrades are authorized.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            A <C>BeaconProxy</C> stores the address of a beacon contract and asks it for the
            implementation on every call. One upgrade of the beacon moves every proxy that points
            to it. The tool shows the beacon address and the implementation its{" "}
            <C>implementation()</C> function returns.
          </P>
        </SubSection>
        <SubSection title="Minimal proxies (ERC-1167 clones): not upgradeable, implementation is in the bytecode">
          <P>
            An <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> clone is 45 bytes of
            code with the implementation address written into it:
          </P>
          <Pre label="ERC-1167 runtime code">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            The 20 bytes in the middle (<C>bebebebe...</C> in the standard) are the implementation.
            Nothing can change them, so a clone is not upgradeable, and the tool reads no storage
            for it. Only that exact 45-byte form is recognized; the shorter vanity-address variant
            described in ERC-1167 falls through to the other checks.
          </P>
        </SubSection>
        <SubSection title="What the checker does not detect">
          <List>
            <Item>Diamonds (EIP-2535), which route each function to a different facet.</Item>
            <Item>
              Safe proxies, which keep their singleton address in storage slot 0. Read it yourself
              with <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Older OpenZeppelin proxies that predate EIP-1967 and use their own slots.</Item>
            <Item>Upgrade history and source verification of the implementation.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Read the slot yourself">
        <P>
          Any node answers <C>eth_getStorageAt</C> with the proxy address, the slot and a block tag.
          Set <C>PROXY</C> to the proxy address first:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          The answer is a 32-byte word. A result of{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> means the
          implementation is <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: drop the 12 zero
          bytes and checksum the rest. An all-zero word means the slot is empty. In viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> has shortcuts:{" "}
          <C>cast implementation</C> reads the EIP-1967 implementation slot (<C>--beacon</C> reads the
          beacon slot instead), <C>cast admin</C> reads the admin slot, and <C>cast storage</C>{" "}
          reads any slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          In a Hardhat project with the{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades plugin
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> and <C>getBeaconAddress</C> do the same, and{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> follows a beacon.
        </P>
      </Section>

      <Section title="Why it matters: upgrade risk">
        <P>
          Whoever controls the upgrade can replace the code behind the address, including the
          logic that moves your tokens. Before you integrate with or approve a proxy, find out who
          that is:
        </P>
        <List>
          <Item>
            <strong>Transparent</strong>: the admin slot. If it is a <C>ProxyAdmin</C> contract,
            follow its <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong>: the check in the implementation&apos;s upgrade function, often{" "}
            <C>owner()</C> or a role. You can{" "}
            <ToolLink id="access-control-visualizer">see who can upgrade</ToolLink> from the roles
            and owner functions.
          </Item>
          <Item>
            <strong>Beacon</strong>: whoever can change the beacon, usually its <C>owner()</C>.
          </Item>
        </List>
        <P>
          Then look at what that address is. An externally owned account (no code) means one key
          can upgrade at any time. A multisig needs several signers, and a timelock adds a delay so
          users can react before the change takes effect. When you are the one upgrading, you can{" "}
          <ToolLink id="timelock-transaction-builder">build a timelocked upgrade</ToolLink> or batch
          the call for a multisig with the{" "}
          <ToolLink id="safe-batch-builder">Safe batch builder</ToolLink>.
        </P>
        <P>
          Before pointing a proxy at new code,{" "}
          <ToolLink id="delegatecall-analyzer">check storage layout before an upgrade</ToolLink>: the
          new implementation must keep the existing variables in their slots. After an upgrade,
          read the implementation again with this checker and{" "}
          <ToolLink id="bytecode-differ">compare implementation bytecode</ToolLink> between the old
          and the new address.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I find the implementation address of a proxy contract?",
      answer:
        "Read the EIP-1967 implementation slot 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc with eth_getStorageAt and take the last 20 bytes. The checker above does this, and also handles beacon proxies, ERC-1167 clones, the legacy EIP-1822 slot and contracts with an implementation() function.",
    },
    {
      question: "What is the EIP-1967 implementation slot?",
      answer:
        "It is the storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), which is 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Standard proxies store the address of their logic contract there, left-padded to 32 bytes.",
    },
    {
      question: "What is the difference between transparent, UUPS and beacon proxies?",
      answer:
        "A transparent proxy has the upgrade function in the proxy itself, callable only by an admin. A UUPS proxy puts the upgrade function in the implementation. A beacon proxy asks a separate beacon contract for the implementation, so one beacon upgrade moves many proxies at once.",
    },
    {
      question: "How do I find who can upgrade a proxy?",
      answer:
        "For a transparent proxy, read the admin slot; if it holds a ProxyAdmin contract, check its owner(). For UUPS, check the access control on the implementation's upgrade function, often owner() or a role. For a beacon proxy, check who owns the beacon. Then find out whether that address is a single key, a multisig or a timelock.",
    },
    {
      question: "Why does the checker say my contract is not a proxy?",
      answer:
        "None of its checks found an address: the EIP-1967 implementation and beacon slots and the EIP-1822 slot are empty, the code is not an ERC-1167 clone, and the contract has no implementation() function. It may be a regular contract, or a pattern the tool does not read, such as a Diamond, a Safe proxy or an older custom proxy. Also check that the RPC URL belongs to the chain the contract is on.",
    },
    {
      question: "Does this work on chains other than Ethereum?",
      answer:
        "Yes, on any EVM chain: replace the default Ethereum mainnet RPC URL with an RPC URL of that chain. The slots are the same everywhere. Explorer links appear for Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon and BNB Smart Chain; on other chains you get the addresses without links.",
    },
  ],
};
