import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit (EIP-2612) typed data generator",
  features: [
    "Build EIP-2612 Permit typed data in eth_signTypedData_v4 JSON",
    "Compute the domain separator, Permit struct hash and EIP-712 digest",
    "Validate addresses (with EIP-55 checksum), uint256 values and chain ID per field",
    "One-click USDC on Ethereum example",
    "Set the deadline to 24 hours from now",
    "viem snippet that signs in a wallet and calls permit()",
    "Never asks for a private key",
  ],
  body: (
    <>
      <Section title="Build a permit to sign">
        <P>
          Fill in the token&apos;s domain (<strong>Token Name</strong>, <strong>Version</strong>,{" "}
          <strong>Chain ID</strong>, <strong>Token Contract Address (verifyingContract)</strong>) and
          the approval (<strong>Owner Address</strong>, <strong>Spender Address</strong>,{" "}
          <strong>Value (raw units)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Deadline (Unix seconds)</strong>), then press{" "}
          <strong>Build Typed Data and Digest</strong>. <strong>Load USDC example</strong> fills in
          USDC on Ethereum with an approval to Uniswap&apos;s Permit2 and builds it at once.
        </P>
        <P>The tool returns:</P>
        <List>
          <Item>
            <strong>EIP-712 Digest (what the owner signs)</strong>, the 32-byte value a wallet signs;
          </Item>
          <Item>
            <strong>Domain Separator</strong>, to compare with the token&apos;s{" "}
            <C>DOMAIN_SEPARATOR()</C>;
          </Item>
          <Item>
            <strong>Permit Struct Hash</strong>, the hash of the approval itself;
          </Item>
          <Item>
            <strong>Typed Data (eth_signTypedData_v4 JSON)</strong>, ready for a wallet request;
          </Item>
          <Item>a viem snippet that asks a connected wallet to sign and then calls <C>permit()</C>.</Item>
        </List>
        <P>
          The tool does not sign anything and has no private key field. The owner signs the typed data
          in their own wallet, and the snippet splits the signature into <C>v</C>, <C>r</C> and{" "}
          <C>s</C> for the contract call.
        </P>
      </Section>

      <Section title="How EIP-2612 permits work">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> adds{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> to ERC-20. Instead of sending an{" "}
          <C>approve</C> transaction, the owner signs an{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext> message, and anyone can submit
          it. The token rebuilds the digest, recovers the signer, checks it is the owner, checks the
          deadline, uses up the nonce and sets the allowance. The digest is:
        </P>
        <Pre label="EIP-2612 digest">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          For <strong>Load USDC example</strong> (name <C>USD Coin</C>, version <C>2</C>, chain 1, owner{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, value <C>1000000000</C> (1,000 USDC), nonce
          0, deadline <C>1893456000</C>) the tool prints:
        </P>
        <Table
          caption="Hashes for the USDC example"
          head={["Output", "Value"]}
          rows={[
            ["Permit type hash", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain Separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit Struct Hash", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 Digest", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          The domain separator is the value USDC&apos;s own <C>DOMAIN_SEPARATOR()</C> returns on
          Ethereum mainnet. To see each EIP-712 step for any struct, use the{" "}
          <ToolLink id="eip712-hasher">EIP-712 hasher</ToolLink>.
        </P>
      </Section>

      <Section title="Get the domain exactly right">
        <P>
          Name and version are hashed byte for byte, and the tool does not trim them. One wrong
          character gives a different domain separator, the signature recovers to a different address,
          and <C>permit()</C> reverts. With the USDC example:
        </P>
        <Table
          caption="Domain separators for wrong USDC domain values"
          head={["Change", "Domain Separator"]}
          rows={[
            ["Correct (USD Coin, 2, chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Version 1 instead of 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Name USDC instead of USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 instead of 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Read the values from the contract, not from a token list: <C>name()</C>, <C>version()</C>{" "}
          when the token has it, or <C>eip712Domain()</C> from{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, which recent
          OpenZeppelin tokens implement. Most OpenZeppelin <C>ERC20Permit</C> tokens use version <C>1</C>; USDC uses{" "}
          <C>2</C>. If the tool&apos;s Domain Separator matches the token&apos;s{" "}
          <C>DOMAIN_SEPARATOR()</C>, the domain is right.
        </P>
      </Section>

      <Section title="Field rules and error messages">
        <List>
          <Item>
            <strong>Value</strong> is in the token&apos;s smallest unit: 1 USDC (6 decimals) is{" "}
            <C>1000000</C>. Convert human amounts with the{" "}
            <ToolLink id="token-decimals-converter">token decimals converter</ToolLink>. The maximum,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), is an unlimited approval.
          </Item>
          <Item>
            <strong>Nonce</strong> must equal <C>nonces(owner)</C> on the token right now. Each
            successful permit increments it, so a signature with an old nonce no longer works.
          </Item>
          <Item>
            <strong>Deadline</strong> is a Unix time in seconds; <strong>Set to 24 hours from now</strong>{" "}
            fills one in. A millisecond value is accepted but means a date far in the future. Check it with
            the <ToolLink id="epoch-converter">epoch converter</ToolLink>.
          </Item>
          <Item>
            <strong>Addresses</strong> may be lower case, which the tool checksums, or mixed case with a
            valid EIP-55 checksum. A broken checksum is rejected.
          </Item>
        </List>
        <P>Each error names the field, for example:</P>
        <Pre label="Error messages">{`
Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).
Value (raw units): enter a whole number from 0 to 2^256 - 1.
Chain ID: enter a positive whole number, such as 1 for Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokens that do not follow EIP-2612">
        <P>
          Not every ERC-20 has <C>permit</C>, and some use a different message. DAI on Ethereum mainnet
          signs <C>Permit(holder, spender, nonce, expiry, allowed)</C>, and UNI&apos;s domain has no
          version field. This tool builds neither. For tokens without a permit, Uniswap&apos;s Permit2 needs
          one ordinary approve to the Permit2 contract and then uses its own signed messages. Check the token&apos;s source
          before relying on a permit.
        </P>
      </Section>

      <Section title="Privacy and safety">
        <P>
          Everything is computed in your browser; the tool makes no network request and reads nothing
          from the chain. That also means it cannot check the nonce or the domain for you, so compare
          them with the contract yourself.
        </P>
        <P>
          A permit signature is as powerful as an approve transaction, and it costs the owner nothing to
          sign, which makes it a common phishing target. Before signing, check the spender, the value
          and the deadline in the wallet prompt. To inspect a signature afterwards,{" "}
          <ToolLink id="ecdsa-signature">split it into r, s and v</ToolLink> or{" "}
          <ToolLink id="signature-verifier">verify who signed it</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What does an EIP-2612 permit signature contain?",
      answer:
        "The owner signs the EIP-712 digest of Permit(owner, spender, value, nonce, deadline) in the token's domain: its name, version, chain ID and address. The token's permit function rebuilds this digest, recovers the signer and sets the allowance if the signer is the owner, the nonce matches and the deadline has not passed.",
    },
    {
      question: "Why does permit() revert with an invalid signature?",
      answer:
        "Usually the domain or the nonce is wrong. Compare the tool's Domain Separator with the token's DOMAIN_SEPARATOR(); if they differ, the name, version, chain ID or token address is off. Then check that the nonce equals nonces(owner) and that the deadline is still in the future.",
    },
    {
      question: "What version does USDC use for permit?",
      answer:
        "USDC on Ethereum uses the name USD Coin and version 2. With chain ID 1 and the USDC address this gives the domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, the same value USDC's DOMAIN_SEPARATOR() returns.",
    },
    {
      question: "Does this tool need my private key?",
      answer:
        "No. It only builds the typed data and the digest. The owner signs in their own wallet with eth_signTypedData_v4, and the included viem snippet shows how to request that signature and submit permit().",
    },
    {
      question: "Can I use this for DAI permits?",
      answer:
        "Not for DAI on Ethereum mainnet. It uses an older permit with holder, spender, nonce, expiry and a boolean allowed, so the typed data and digest differ from EIP-2612.",
    },
  ],
};
