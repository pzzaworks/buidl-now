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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet on 2026-12-10.

export const guide: ToolGuide = {
  heading: "EIP-712 Typed Data Hash Calculator",
  features: [
    "EIP-712 domain separator, struct hash and final 0x1901 digest",
    "Shows the domain type string, the primary type string and its type hash",
    "Derives EIP712Domain from the domain fields when the types omit it",
    "Nested structs, arrays, string, bytes, bytesN, integers, address and bool",
    "Error messages that name the missing or mistyped field",
    "One-click EIP-712 Mail example from the specification",
  ],
  body: (
    <>
      <Section title="Hash EIP-712 typed data">
        <P>
          Paste the four parts of a <C>signTypedData</C> payload: the <strong>domain</strong>{" "}
          JSON, the <strong>types</strong> JSON, the <strong>message</strong> JSON and the{" "}
          <strong>primary type</strong> (the struct being signed, such as <C>Permit</C> or{" "}
          <C>Mail</C>). Press <strong>Calculate Hash</strong> to get the domain separator (step
          1), the message struct hash (step 2) and the final digest a wallet signs (step 3), plus
          the domain type string, the primary type string and its type hash. Compare each value
          with what your contract computes to find where a signature goes wrong.
        </P>
        <P>
          You may leave <C>EIP712Domain</C> out of the types; the tool then builds it from the
          domain fields you filled in. Integers can be JSON numbers, decimal strings or 0x hex
          strings (use strings above 2^53). Hashing happens in your browser with{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, without a network
          call; the tool does not send or store your data. It hashes only: it does not sign and
          does not recover a signer.
        </P>
      </Section>

      <Section title="How the EIP-712 digest is built">
        <P>
          The <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 specification</Ext>{" "}
          defines three nested steps:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Step 1: the domain separator">
          <P>
            The domain is itself a struct, <C>EIP712Domain</C>, hashed with <C>hashStruct</C>. It
            binds a signature to one app, version, chain and contract, so a signature for a
            testnet or for another contract cannot be replayed.
          </P>
        </SubSection>
        <SubSection title="Step 2: typeHash and encodeData">
          <P>
            The type hash is keccak256 of the type string, for example{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            encodeData then writes each field as one 32-byte word in the order the type lists
            them, and keccak256 of type hash plus words is the struct hash.
          </P>
        </SubSection>
        <SubSection title="Step 3: the 0x1901 prefix and final digest">
          <P>
            EIP-712 is a version of the{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> signed data standard:{" "}
            <C>0x19</C> marks signed data that cannot be a valid RLP transaction, and the version
            byte <C>0x01</C> says the next 32 bytes are a domain separator. The digest is
            keccak256 of those 66 bytes plus the 32-byte struct hash.
          </P>
        </SubSection>
      </Section>

      <Section title="The EIP712Domain fields (and which you can leave out)">
        <Table
          head={["Field", "Type", "Meaning"]}
          rows={[
            [<C key="c">name</C>, "string", "Name of the app or protocol"],
            [<C key="c">version</C>, "string", "Current major version of the signing domain"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 chain id"],
            [<C key="c">verifyingContract</C>, "address", "The contract that verifies the signature"],
            [<C key="c">salt</C>, "bytes32", "A disambiguating salt, as a last resort"],
          ]}
        />
        <P>
          All five are optional: the spec says protocol designers only need to include the fields
          that make sense for their domain. The domain type must list exactly the fields the
          contract hashes, because <C>EIP712Domain(string name,string version,uint256 chainId)</C>{" "}
          and the four-field version give different separators for the same values. When the
          tool derives the domain type, it uses the fields present in your domain JSON in the
          order above; if your contract uses another order, put an explicit <C>EIP712Domain</C>{" "}
          in the types JSON. The tool shows the domain type it used so you can compare.
        </P>
        <P>
          To see what the contract uses, call its <C>DOMAIN_SEPARATOR()</C> view and compare it
          with step 1, or, if it implements{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, read the fields
          from <C>eip712Domain()</C>. Not every contract has it: mainnet USDC reverts on{" "}
          <C>eip712Domain()</C> but exposes <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Encoding rules that break signatures">
        <SubSection title="Nested structs and the type string">
          <P>
            A struct that references other structs appends their definitions to its type string,
            sorted by name. Click <strong>Load EIP-712 example</strong> to load the spec&apos;s
            Mail example, where <C>Mail</C> has two <C>Person</C> fields. The tool shows:
          </P>
          <Pre label="Mail example (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            These match the reference implementation that ships with the EIP. A nested struct
            value is encoded as its own <C>hashStruct</C>, so one wrong field deep inside changes
            every hash above it.
          </P>
        </SubSection>
        <SubSection title="string, bytes and arrays">
          <P>
            <C>string</C> and <C>bytes</C> values are encoded as keccak256 of their contents, not
            as ABI-encoded data. An array is encoded as keccak256 of the concatenated encodeData
            of its elements, which for an array of structs means their struct hashes. Fixed-size
            arrays such as <C>uint256[3]</C> must have exactly that many items.
          </P>
        </SubSection>
        <SubSection title="Integers, addresses and booleans">
          <P>
            Integers are sign-extended to 256 bits, addresses are encoded as <C>uint160</C> and
            booleans as 0 or 1, each in one 32-byte word. A field whose type in the JSON is{" "}
            <C>uint256</C> while the Solidity struct says <C>uint64</C> changes the type string
            and therefore the type hash, even if the value is the same.
          </P>
        </SubSection>
      </Section>

      <Section title="Worked example: ERC-2612 permit">
        <P>
          The domain below is mainnet USDC (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>) as
          read from the contract: <C>name()</C> returns <C>USD Coin</C> and <C>version()</C>{" "}
          returns <C>2</C>. The owner, spender, value, nonce and deadline are illustrative: 1 USDC
          (6 decimals), nonce 0 and a deadline of 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Inputs">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Output">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          The domain separator equals what the contract returns from <C>DOMAIN_SEPARATOR()</C>,
          and the type hash equals its <C>PERMIT_TYPEHASH()</C>, so the domain is right. With{" "}
          <C>version</C> set to <C>1</C> or <C>chainId</C> set to a testnet, the struct hash stays
          the same but the domain separator and digest change, and the token rejects the
          signature. For a real permit, read the owner&apos;s current nonce from{" "}
          <C>nonces(owner)</C>. To set up the Permit fields, see the{" "}
          <ToolLink id="erc20-permit-generator">ERC-20 permit (EIP-2612) generator</ToolLink>,
          then paste the domain and message here to check the hashes.
        </P>
      </Section>

      <Section title="Debugging a signature that will not verify">
        <P>Go through the hashes from the outside in: if the domain separator differs, the problem is in the domain; if only the struct hash differs, it is in the types or message.</P>
        <List>
          <Item>
            <strong>Wrong chainId.</strong> A signature made on a testnet does not verify on
            mainnet, and a wallet connected to the wrong network signs the wrong domain.
          </Item>
          <Item>
            <strong>Wrong verifyingContract.</strong> Behind a proxy, use the proxy address (the
            one users call), not the implementation.
          </Item>
          <Item>
            <strong>Version or name mismatch.</strong> Use the exact strings the contract hashes;
            USDC on mainnet is <C>USD Coin</C> and <C>2</C>, not <C>USDC</C> and <C>1</C>.
          </Item>
          <Item>
            <strong>Missing or extra domain fields.</strong> A domain with <C>salt</C>, or without{" "}
            <C>verifyingContract</C>, has a different domain type string.
          </Item>
          <Item>
            <strong>Field order or types differ from the Solidity struct.</strong> The type string
            must match the contract&apos;s type hash character for character.
          </Item>
          <Item>
            <strong>Nonce already used or deadline passed.</strong> The hashes can be right and
            the call still reverts.
          </Item>
        </List>
        <P>
          Once the digest matches, a signature problem is in the signature itself. You can{" "}
          <ToolLink id="ecdsa-signature">split a signature into r, s, v</ToolLink> to check its
          parts, or compute a type hash on its own with the{" "}
          <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> tool.
        </P>
      </Section>

      <Section title="Compute it in code">
        <P>viem takes the same four parts as the tool:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          In ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> returns the digest.
          Pass the types without <C>EIP712Domain</C>: ethers builds the domain type from the
          domain object and works out the primary type itself.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On chain, OpenZeppelin&apos;s <C>EIP712</C> contract builds the domain from{" "}
          <C>name</C>, <C>version</C>, the current chain id and <C>address(this)</C>, and{" "}
          <C>_hashTypedDataV4(structHash)</C> returns the digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          More tools for signing and contract work are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I compute an EIP-712 digest for signTypedData?",
      answer:
        "Paste the domain, types, message and primary type of the signTypedData payload into the calculator above and press Calculate Hash. The digest is keccak256 of 0x1901, the domain separator and the struct hash of the message; in code, viem's hashTypedData or ethers' TypedDataEncoder.hash return the same value.",
    },
    {
      question: "What is the EIP-712 domain separator?",
      answer:
        "It is the hashStruct of the EIP712Domain struct: the app name, version, chain id, verifying contract and optional salt. It ties a signature to one contract on one chain, so it cannot be replayed elsewhere. Contracts usually expose it as DOMAIN_SEPARATOR().",
    },
    {
      question: "Why does my EIP-712 signature not verify on-chain?",
      answer:
        "Usually the domain differs from the contract's: a wrong chainId, the implementation address instead of the proxy, a different name or version string, or an extra or missing domain field. If the domain separator matches, compare the type string and struct hash, then check the nonce and deadline.",
    },
    {
      question: "What does the 0x1901 prefix mean?",
      answer:
        "0x19 is the ERC-191 prefix that keeps signed data from being a valid Ethereum transaction, and 0x01 is the version byte for structured data, meaning the next 32 bytes are the domain separator. The struct hash of the message follows.",
    },
    {
      question: "Which EIP712Domain fields are required?",
      answer:
        "None individually: the spec lets each protocol include only the fields that make sense for it, from name, version, chainId, verifyingContract and salt. What matters is that the signer and the contract use exactly the same set, in the same order.",
    },
    {
      question: "How are nested structs and arrays hashed in EIP-712?",
      answer:
        "A nested struct field is encoded as the hashStruct of that struct, and its definition is appended to the parent's type string, sorted by name. An array is encoded as keccak256 of the concatenated encodings of its elements, and string and bytes values as keccak256 of their contents.",
    },
  ],
};
