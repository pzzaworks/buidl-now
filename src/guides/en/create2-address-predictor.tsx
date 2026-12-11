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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 Address Calculator",
  features: [
    "CREATE2 contract address from deployer, salt and init code (EIP-1014)",
    "Init code or a precomputed init code hash",
    "Salt as 32-byte hex or a decimal number padded to 32 bytes",
    "Numbered calculation steps: init code hash, 85-byte packed input, keccak256 and the last 20 bytes",
    "EIP-55 checksummed result",
    "Vanity prefix search over salts 0 to 99,999",
  ],
  body: (
    <>
      <Section title="Calculate a CREATE2 address">
        <P>
          Enter three values and press <strong>Calculate Address</strong>. The{" "}
          <strong>deployer</strong> is the contract that executes <C>CREATE2</C>, usually a
          factory, not the wallet that sends the transaction. The <strong>salt</strong> is 32 bytes
          of hex (<C>0x</C> plus 64 digits) or a decimal number, which the tool left-pads to 32
          bytes, the same as <C>bytes32(uint256(n))</C>. The third input is the{" "}
          <strong>init code</strong> (creation bytecode), or, if you tick{" "}
          <strong>I have the init code hash</strong>, its keccak256 hash.
        </P>
        <P>
          The result is the predicted address in{" "}
          <ToolLink id="address-checksum">EIP-55 address checksum</ToolLink> format, followed by a
          numbered list of every intermediate value: the init code hash, the deployer, the padded
          salt, the 85-byte packed input, its keccak256 hash and the last 20 bytes. You can check
          each step by hand with a <ToolLink id="keccak-hash">Keccak-256 hash calculator</ToolLink>.
          The calculation runs in your browser with no network call; the tool does not send or
          store your inputs.
        </P>
      </Section>

      <Section title="How the CREATE2 address is calculated">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> defines the address
          as:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="The formula, byte by byte">
          <Table
            head={["Part", "Bytes", "What it is"]}
            rows={[
              [<C key="c">0xff</C>, "1", "A constant prefix"],
              ["address", "20", "The deployer (the contract that runs CREATE2)"],
              ["salt", "32", "Any 32-byte value the deployer chooses"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash of the creation bytecode"],
              ["Total hashed", "85", "keccak256 gives 32 bytes; the address is the last 20"],
            ]}
          />
          <P>
            Example 4 of the EIP, with deployer <C>0x00000000000000000000000000000000deadbeef</C>,
            salt <C>3405691582</C> (typed as a decimal, it becomes <C>0x...cafebabe</C>) and init
            code <C>0xdeadbeef</C>, shows every step the tool prints:
          </P>
          <Pre label="Calculation steps">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code vs init code hash">
          <P>
            Init code is the creation bytecode: the constructor logic plus the runtime code it
            returns, with the ABI-encoded constructor arguments appended at the end. It is not the
            runtime bytecode you see on a block explorer after deployment. If a script or library
            already gives you <C>keccak256(initCode)</C>, paste that hash instead; the result is
            identical, and it saves pasting a long bytecode string.
          </P>
        </SubSection>
        <SubSection title="Why 0xff">
          <P>
            CREATE hashes the RLP encoding of <C>[sender, nonce]</C>. EIP-1014 explains that{" "}
            <C>0xff</C> can only start an RLP encoding of data many petabytes long, so a CREATE2
            input can never collide with a CREATE input, and the two schemes cannot produce the
            same address.
          </P>
        </SubSection>
      </Section>

      <Section title="Worked example: check the EIP-1014 test vectors">
        <P>
          Paste any row into the tool and compare. These are examples 0, 1 and 2 from the EIP, and
          the tool returns exactly these addresses:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Address"]} rows={vectorRows} />
        <P>
          Each input changes the result on its own. Rows 0 and 1 differ only in the deployer, rows
          1 and 2 only in the salt. Example 3 of the EIP keeps row 0&apos;s deployer and salt but
          uses init code <C>0xdeadbeef</C>, and the address becomes{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE vs CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Address from",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, last 20 bytes
              </>,
              <>
                <C>0xff</C>, deployer, salt and <C>keccak256(init_code)</C>
              </>,
            ],
            ["Depends on deployment order", "Yes, through the nonce", "No"],
            ["Known before deployment", "Only if you know the future nonce", "Yes, from the inputs alone"],
            ["Same inputs, same address", "No, the nonce only goes up", "Yes; deploying fails while code already exists there"],
          ]}
        />
        <P>This page calculates CREATE2 addresses only; it does not compute nonce-based CREATE addresses.</P>
      </Section>

      <Section title="Common mistakes that give the wrong address">
        <List>
          <Item>
            <strong>Your wallet as the deployer.</strong> When a factory deploys, the factory&apos;s
            address goes into the hash, not the address that signed the transaction.
          </Item>
          <Item>
            <strong>Runtime bytecode instead of creation code.</strong> Use the compiler&apos;s{" "}
            <C>bytecode</C> output, not <C>deployedBytecode</C> or code read from the chain.
          </Item>
          <Item>
            <strong>Missing constructor arguments.</strong> They are part of the init code, so{" "}
            <ToolLink id="abi-encoder">ABI-encode constructor arguments</ToolLink> and append them
            to the bytecode. Different arguments give a different address.
          </Item>
          <Item>
            <strong>A salt that is not 32 bytes.</strong> <C>0x1234</C> is rejected; either type
            the number in decimal or pad it to 64 hex digits yourself. Note that{" "}
            <C>0x00...01</C> (padded on the left) and <C>0x01...00</C> are different salts.
          </Item>
          <Item>
            <strong>Assuming the address is the same on every chain.</strong> It is only the same
            where the same factory exists at the same address and the init code is byte-identical
            (same compiler settings, same constructor arguments).
          </Item>
          <Item>
            <strong>Chains with their own VM.</strong> On ZKsync Era, contracts compiled for EraVM
            get addresses from a different formula (it hashes a <C>zksyncCreate2</C> prefix and
            the constructor input as well), per the{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync docs
            </Ext>
            . This tool implements the Ethereum formula only.
          </Item>
        </List>
        <P>
          A very large init code can also fail to deploy at all; you can{" "}
          <ToolLink id="contract-size-calculator">check contract size against the 24 KB limit</ToolLink>.
        </P>
      </Section>

      <Section title="Deterministic deployment factories">
        <P>
          Because the deployer is part of the hash, getting the same address on many chains needs
          the same factory at the same address on each of them. Two factories are common:
        </P>
        <List>
          <Item>
            The{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>{" "}
            at <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Its calldata is the 32-byte salt
            followed by the init code. It is Foundry&apos;s default <C>create2_deployer</C>: a
            broadcasting <C>forge script</C> routes <C>new Contract{"{salt: ...}"}()</C> through
            it, and <C>cast create2</C> uses it when you pass no <C>--deployer</C>.
          </Item>
          <Item>
            The <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> singleton
            factory at <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, with{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. The EIP&apos;s status is Stagnant.
          </Item>
        </List>
        <P>
          Before relying on either, check that it has code at that address on your target chain.
          This tool does not check the chain or deploy anything.
        </P>
      </Section>

      <Section title="Find a vanity address with salt search">
        <P>
          Switch to <strong>Vanity Mode</strong>, enter the deployer, the init code (or its hash)
          and a hex prefix, and press <strong>Find Vanity Salt</strong>. The tool tries salts 0,
          1, 2 and so on up to 99,999 in your browser and stops at the first address that starts
          with the prefix (case is ignored). The matching salt is shown and copied into the salt
          field, so you can switch back and see the full calculation. With the deterministic
          deployment proxy as deployer, init code <C>0x00</C> and prefix <C>cafe</C>, it finds
          salt 22486 (<C>0x...57d6</C>) and <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Each extra hex character makes a match 16 times rarer: a 4-character prefix takes 65,536
          tries on average and a 5-character one 1,048,576. Over 100,000 salts, a 3-character
          prefix is practically certain, a 4-character prefix turns up about 78% of the time and a
          5-character prefix about 9%. Only prefixes are matched. For longer patterns or suffixes,
          use a dedicated multi-threaded or GPU salt miner, such as <C>cast create2</C> below.
        </P>
      </Section>

      <Section title="Compute it in code">
        <P>In Solidity, a factory can predict its own deployments (the same code the tool shows):</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          With <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, pass
          either <C>bytecode</C> or <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          With Foundry, <C>cast compute-address</C> takes <C>--salt</C> plus{" "}
          <C>--init-code</C> or <C>--init-code-hash</C>, and <C>cast create2</C> mines salts with{" "}
          <C>--starts-with</C>, <C>--ends-with</C> or <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          For more calculators like this one, see <PageLink href="/?category=web3">all Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I calculate a CREATE2 contract address?",
      answer:
        "Hash 0xff, the 20-byte deployer address, the 32-byte salt and keccak256 of the init code together (85 bytes) with keccak256, and keep the last 20 bytes. The calculator above does this from the deployer, salt and init code (or its hash) and lists every intermediate value.",
    },
    {
      question: "What is the difference between CREATE and CREATE2?",
      answer:
        "CREATE derives the address from the sender and its nonce, so it depends on how many contracts were deployed before. CREATE2 uses the deployer, a salt and the init code hash, so the address is known before deployment and is the same every time the same inputs are used.",
    },
    {
      question: "Do constructor arguments change the CREATE2 address?",
      answer:
        "Yes. The ABI-encoded constructor arguments are appended to the creation bytecode, and that whole init code is hashed. Change one argument and the init code hash, and with it the address, changes.",
    },
    {
      question: "Is a CREATE2 address the same on every chain?",
      answer:
        "Only if the same factory is deployed at the same address on each chain and the init code is byte-identical. Chains with their own VM, such as ZKsync Era for EraVM contracts, use a different derivation, so the address differs there.",
    },
    {
      question: "What is the salt in CREATE2 and how long must it be?",
      answer:
        "The salt is a 32-byte value chosen by the deployer, so one factory can put the same code at many different addresses. It must be exactly 32 bytes; this tool also accepts a decimal number and left-pads it, so 1 becomes 0x00...01.",
    },
    {
      question: "Can I get a vanity contract address with CREATE2?",
      answer:
        "Yes, by trying salts until the address has the pattern you want. The tool's vanity mode tries salts 0 to 99,999 for a hex prefix, which is enough for 3 characters and often for 4. Each extra character needs 16 times more tries, so longer prefixes need a dedicated salt miner.",
    },
  ],
};
