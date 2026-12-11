import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 zero)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Smart contract access control visualizer",
  features: [
    "Classify an ABI as AccessControl, Ownable or role-based from its function names",
    "Group privileged functions under OWNER, DEFAULT_ADMIN_ROLE and conventional roles",
    "Warnings for single-step ownership transfer, renounceOwnership and unguarded functions",
    "Analyze a deployed contract without an ABI or API key, following proxies to the implementation",
    "Read owner, pending owner, default admin, paused state, role admins and role members on-chain",
  ],
  body: (
    <>
      <Section title="Analyze who controls a contract">
        <P>
          The tool has two input modes. In <strong>Direct ABI</strong>, paste the contract&apos;s
          ABI into <strong>Contract ABI (JSON)</strong>. In <strong>Contract Address</strong>,
          enter the address and keep or replace the <strong>RPC URL</strong>. Then press{" "}
          <strong>Analyze Access Control</strong>.
        </P>
        <P>The result shows:</P>
        <List>
          <Item>
            the <strong>Access Control Type</strong>: <C>AccessControl</C> when the functions
            include <C>hasRole</C> and <C>getRoleAdmin</C>, <C>Ownable</C> with <C>owner</C> and{" "}
            <C>transferOwnership</C>, <C>Roles</C> with only <C>hasRole</C>, otherwise{" "}
            <C>Unknown</C>;
          </Item>
          <Item><strong>Security Warnings</strong>, when any apply;</Item>
          <Item>
            the <strong>Role Hierarchy</strong>, with each role indented under its admin role;
          </Item>
          <Item>
            <strong>Roles and Functions</strong>, the functions grouped under each role;
          </Item>
          <Item>
            <strong>State-Changing Functions</strong> whose names contain <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> or{" "}
            <C>revoke</C>, as a checklist to verify by hand.
          </Item>
        </List>
        <P>
          ABI mode runs entirely in your browser. Address mode sends read-only JSON-RPC requests
          from your browser to the RPC URL in the field, which starts as a public Ethereum
          mainnet endpoint (<C>https://ethereum-rpc.publicnode.com</C>), so that provider sees the
          address. For another EVM chain, paste that chain&apos;s RPC URL.
        </P>
      </Section>

      <Section title="Reading an ABI: an Ownable example">
        <P>
          The ABI analysis works from function names and mutability, not from the code. An ABI
          with <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C> and <C>withdraw</C> gives:
        </P>
        <Pre label="Result">{`
Access Control Type   Ownable
Security Warnings     Single-step ownership transfer detected - consider using two-step transfer
                      renounceOwnership() present - ensure it's intentional to allow abandoning the contract
Roles and Functions   OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
State-Changing        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          <C>MINTER_ROLE</C> here is a label, not an on-chain role: functions whose names contain{" "}
          <C>mint</C>, <C>pause</C>, <C>burn</C> or <C>upgrade</C> are grouped under the matching
          conventional role name. Only in an <C>AccessControl</C> contract do those roles get{" "}
          <C>DEFAULT_ADMIN_ROLE</C> as their assumed admin, which puts them one level below it in
          the hierarchy. Functions that take an argument whose name contains <C>role</C> are
          also collected under a <C>ROLE_BASED_ACCESS</C> group.
        </P>
        <P>
          Because it is name-based, the ABI mode cannot tell whether <C>setFee</C> is really
          guarded by <C>onlyOwner</C>, and ordinary functions such as an ERC-20{" "}
          <C>transfer</C> appear in the state-changing list. Read the source to confirm each one.
          The ABI must be a JSON array; a whole build artifact such as{" "}
          <C>{`{"abi": [...]}`}</C> is rejected, so paste only its <C>abi</C> value.
        </P>
      </Section>

      <Section title="Analyzing a deployed contract by address">
        <P>
          Address mode needs no ABI and no explorer API key. It first finds out whether the
          address is a proxy (ERC-1167 clone, EIP-1967 implementation or beacon slot, EIP-1822
          slot, an <C>implementation()</C> function, or the older OpenZeppelin{" "}
          <C>org.zeppelinos.proxy.implementation</C> slot) and then reads the code of the
          implementation. Solidity&apos;s function dispatcher compares the call&apos;s 4-byte
          selector against constants pushed onto the stack, so the tool scans the bytecode for
          the selectors of a fixed list of known functions: the Ownable and Ownable2Step
          functions, the AccessControl functions with the enumerable getters, <C>defaultAdmin</C>,
          the <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>,{" "}
          <C>BURNER_ROLE</C> and <C>UPGRADER_ROLE</C> getters, <C>paused</C>, <C>pause</C>,{" "}
          <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>, <C>upgradeTo</C> and{" "}
          <C>upgradeToAndCall</C>.
        </P>
        <P>
          It then calls the read functions it found, through the proxy, and shows them under{" "}
          <strong>On-Chain State</strong>: the proxy type and implementation, the proxy admin,
          the <C>owner()</C>, <C>pendingOwner()</C> and <C>defaultAdmin()</C> addresses, the{" "}
          <C>paused()</C> value, and for each known role its admin from <C>getRoleAdmin</C> and,
          on AccessControlEnumerable contracts, its member count with up to 10 members. The
          admin read from the chain replaces the assumed one in the hierarchy.
        </P>
        <P>
          Functions with other names, or with different parameter types, are not in the list
          and are not reported, and custom roles with other names are not read. For a full
          picture, paste the verified ABI in Direct ABI mode as well.
        </P>
      </Section>

      <Section title="Role identifiers">
        <P>
          In{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          , a role is a <C>bytes32</C>, usually the keccak256 hash of its name. Every role has an
          admin role whose holders can grant and revoke it, and <C>DEFAULT_ADMIN_ROLE</C> is the
          default admin of every role, including itself. These are the ids the tool uses:
        </P>
        <Table caption="Role ids used by the visualizer" head={["Role", "Derivation", "Id"]} rows={roleRows} />
        <P>
          To compute the id of any other role name, hash it with the{" "}
          <ToolLink id="keccak-hash">Keccak-256 tool</ToolLink>.
        </P>
      </Section>

      <Section title="What the warnings mean">
        <List>
          <Item>
            <strong>Single-step ownership transfer</strong>: the contract has{" "}
            <C>transferOwnership</C> but no <C>acceptOwnership</C>. A typo in the new owner
            address hands the contract to an address nobody controls. OpenZeppelin&apos;s
            Ownable2Step makes the new owner accept first.
          </Item>
          <Item>
            <strong>renounceOwnership() present</strong>: the owner can give up ownership for
            good, which also disables every <C>onlyOwner</C> function.
          </Item>
          <Item>
            <strong>Privileged functions detected but no access control found</strong>: a
            function with <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> or{" "}
            <C>withdraw</C> in its name exists, but nothing guards it: no <C>owner</C>,{" "}
            <C>hasRole</C>, <C>getRoleAdmin</C> or <C>defaultAdmin</C>, no function that takes a
            role argument, no <C>onlyX</C> helper and no OpenZeppelin 2.x role function such as{" "}
            <C>isMinter</C>. The conventional role groups (MINTER_ROLE for <C>mint</C> and so on)
            are only name groupings and do not count as access control, so an ABI with a lone{" "}
            <C>mint</C> gets the warning. The standard <C>burn(uint256)</C> and{" "}
            <C>burnFrom(address,uint256)</C> of ERC20Burnable are not counted as privileged, since
            they only burn the caller&apos;s own or approved tokens.
          </Item>
          <Item>
            <strong>State-changing functions</strong>: more than five functions with{" "}
            <C>set</C>, <C>change</C> or <C>update</C> in their names.
          </Item>
        </List>
        <P>
          Once you know the owner or admin, check what it is. A plain account means one key
          controls the contract; a multisig or a timelock adds signers or a delay. For proxies,
          the <ToolLink id="proxy-implementation-checker">proxy implementation checker</ToolLink>{" "}
          shows the implementation and admin slots, and the{" "}
          <ToolLink id="timelock-transaction-builder">timelock transaction builder</ToolLink>{" "}
          helps prepare admin calls that go through a timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I find out who owns a smart contract?",
      answer:
        "Call its owner() function, or use the Contract Address mode of this tool: it detects owner(), pendingOwner() and defaultAdmin() in the bytecode, calls them over the RPC URL you give and shows the addresses, following a proxy to its implementation first.",
    },
    {
      question: "What is DEFAULT_ADMIN_ROLE?",
      answer:
        "In OpenZeppelin AccessControl it is the role with id 0x00. It is the default admin of every role, including itself, so its holders can grant and revoke all roles that have no other admin set.",
    },
    {
      question: "Do I need the ABI to analyze a deployed contract?",
      answer:
        "No. Address mode looks for the selectors of known access control functions in the deployed bytecode and reads the on-chain state. Functions with other names are not found, so pasting the verified ABI in Direct ABI mode gives a more complete list.",
    },
    {
      question: "Why does the tool show roles the contract does not have?",
      answer:
        "In ABI mode, roles are inferred from function names: a function containing mint is grouped under MINTER_ROLE even in an Ownable contract that has no roles. Treat the role names as groups of privileged functions and confirm the real checks in the source.",
    },
    {
      question: "Does the visualizer send my data anywhere?",
      answer:
        "Direct ABI mode runs only in your browser. Contract Address mode sends read-only JSON-RPC requests from your browser to the RPC URL in the form, a public Ethereum mainnet endpoint by default.",
    },
  ],
};
