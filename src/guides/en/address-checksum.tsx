import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["All caps", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["All caps", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["All lower", "0xde709f2102306220921060314715629080e2fb77"],
  ["All lower", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Mixed", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Mixed", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Mixed", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Mixed", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 address checksum converter",
  features: [
    "Converts any valid Ethereum address to its EIP-55 mixed-case checksum form",
    "Tells you whether the address you pasted was already correctly checksummed",
    "Flags a mixed-case address whose checksum is wrong, a sign of a typo",
    "Accepts lowercase, uppercase and mixed-case input, trimming spaces around it",
    "Rejects input that is not 0x plus 40 hex characters",
    "Copy button on the checksummed result",
    "Runs in the browser with viem's getAddress, without a network request",
  ],
  body: (
    <>
      <Section title="Checksum an Ethereum address">
        <P>
          Paste an address into <strong>Ethereum Address</strong> and press{" "}
          <strong>Convert to Checksum</strong>. The tool answers with one of four messages:
        </P>
        <List>
          <Item>
            <strong>Already in correct checksum format (EIP-55)</strong>: what you pasted is
            exactly the checksummed form, character for character.
          </Item>
          <Item>
            <strong>Converted to checksum format (EIP-55)</strong>: you pasted an all-lowercase or
            all-uppercase address, which carries no checksum. The checksummed form appears in{" "}
            <strong>Checksum Address (EIP-55)</strong> with a copy button.
          </Item>
          <Item>
            <strong>Invalid checksum: the letter case does not match EIP-55</strong>: you pasted
            a mixed-case address, but its casing is not the EIP-55 form. The tool still shows the
            EIP-55 form of the characters you entered, with a warning to confirm the address
            before using it.
          </Item>
          <Item>
            <strong>Invalid Ethereum Address</strong>: the input is not <C>0x</C> followed by
            exactly 40 hex characters.
          </Item>
        </List>
        <P>
          Spaces and line breaks around the address are trimmed. Apart from that, the input must
          be a lowercase <C>0x</C> followed by the 40 hex characters: a missing prefix, a capital{" "}
          <C>0X</C>, a truncated address or an ENS name such as <C>vitalik.eth</C> all give{" "}
          <strong>Invalid Ethereum Address</strong>. Editing the field clears the previous
          result, and <strong>Reset</strong> empties everything.
        </P>
      </Section>

      <Section title="Reading the result: unchecksummed versus a wrong checksum">
        <P>
          All three inputs below are the same 20 bytes, and each shows{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> as the EIP-55 form. The message is
          what tells them apart:
        </P>
        <Table
          head={["Input", "Message"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Converted to checksum format (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Converted to checksum format (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Invalid checksum: the letter case does not match EIP-55"],
          ]}
        />
        <P>
          The first two carry no checksum at all, so converting them is the normal case. Per
          EIP-55 they are valid, just unprotected. The third is mixed-case with its last letter
          flipped, which is exactly what a checksum is meant to catch: the address may have a
          typo, or it was edited by hand. Do not send funds to it until you have confirmed it
          from the original source, and do not copy the EIP-55 form shown under the warning as
          a fix, since it only re-cases the characters you entered.
        </P>
      </Section>

      <Section title="How EIP-55 works">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> hides a checksum in the
          letter case of the hex address, so the address stays the same length and stays
          compatible with software that ignores case:
        </P>
        <List ordered>
          <Item>Write the 40 hex characters in lowercase, without the <C>0x</C>.</Item>
          <Item>Hash that text (the ASCII characters, not the 20 bytes) with Keccak-256.</Item>
          <Item>
            For each position, if the address character is a letter <C>a</C> to <C>f</C> and the
            hash nibble at the same position is 8 or higher, write the letter in uppercase.
            Digits never change.
          </Item>
        </List>
        <P>For the EIP&apos;s test vector <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="First 10 characters">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          On average an address has 15 letters, so 15 check bits. The EIP puts the chance that a
          mistyped address still passes at 0.0247%. Because only letters carry the check, an
          address whose hash happens to give all-lowercase or all-uppercase letters is still
          correctly checksummed; the EIP&apos;s own vectors include such cases, and the tool
          reports all of them as already checksummed:
        </P>
        <Table head={["Kind", "EIP-55 test vector"]} rows={vectors} />
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Treating lowercase as wrong.</strong> An all-lowercase address is valid; it
            just has no checksum to protect it. Converting it adds the protection for whoever
            copies it next.
          </Item>
          <Item>
            <strong>Assuming case is part of the address.</strong> The checksum changes nothing on
            chain. <C>0x5aaeb6...</C> and <C>0x5aAeb6...</C> are the same account.
          </Item>
          <Item>
            <strong>Pasting a hard-coded address into Solidity.</strong> The compiler rejects an
            address literal that is not in checksum form, so convert it here first.
          </Item>
          <Item>
            <strong>Using the wrong library call to validate.</strong> In viem,{" "}
            <C>isAddress</C> is strict by default and returns false for a broken mixed-case
            checksum, while <C>getAddress</C> silently returns the corrected form. This tool
            compares your input with <C>getAddress</C> and flags the mismatch instead. ethers v6 <C>getAddress</C> throws on a mixed-case input with a
            wrong checksum.
          </Item>
          <Item>
            <strong>Chain-specific checksums.</strong> A few networks use{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, which mixes the
            chain id into the hash. This tool computes plain EIP-55 only.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Privacy and related tools">
        <P>
          The conversion runs in your browser with viem&apos;s <C>getAddress</C>. The tool makes
          no network request and does not store what you paste, so it never checks whether an
          address exists or holds funds.
        </P>
        <P>
          To compute the Keccak-256 hash yourself, use the{" "}
          <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> tool. To get the address that
          belongs to a key, use <ToolLink id="private-key-to-address">private key to address</ToolLink>
          ; to turn an ENS name into an address, use the{" "}
          <ToolLink id="ens-resolver">ENS resolver</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is an EIP-55 checksum address?",
      answer:
        "It is an Ethereum address written in mixed case, where the case of each letter encodes a checksum. A letter is uppercase when the matching nibble of the Keccak-256 hash of the lowercase address is 8 or higher. Wallets use it to catch typos before a transfer.",
    },
    {
      question: "How do I check if an Ethereum address has a valid checksum?",
      answer:
        "Paste it into the tool and press Convert to Checksum. Already in correct checksum format means the casing is right. Invalid checksum means a mixed-case address has the wrong casing, so confirm it from its source. Converted to checksum format means the input was all lowercase or all uppercase and had no checksum to check.",
    },
    {
      question: "Is a lowercase Ethereum address valid?",
      answer:
        "Yes. Lowercase and checksummed forms point to the same account. Lowercase simply carries no checksum, so a typo in it cannot be detected. The tool converts it to the checksummed form.",
    },
    {
      question: "Why does my address show as invalid?",
      answer:
        "The tool needs a lowercase 0x prefix followed by exactly 40 hex characters. Spaces around the address are trimmed, but a missing or capital 0X prefix, a shortened address or an ENS name is rejected.",
    },
  ],
};
