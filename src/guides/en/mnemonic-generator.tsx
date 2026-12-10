import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39 mnemonic generator and validator",
  features: [
    "Generate 12, 15, 18, 21 or 24-word BIP39 mnemonics",
    "Entropy from crypto.getRandomValues",
    "Full 2048-word BIP39 English word list",
    "Validate word count, unknown words and the SHA-256 checksum",
  ],
  body: (
    <>
      <Section title="Generate or validate a BIP39 mnemonic">
        <P>
          The tool has two modes. <strong>Generate</strong> picks fresh random entropy with the
          browser&apos;s <C>crypto.getRandomValues</C> and encodes it as a 12, 15, 18, 21 or
          24-word phrase from the official 2048-word English list. <strong>Validate</strong> checks
          a phrase you paste and tells you exactly what is wrong with it:
        </P>
        <List>
          <Item>
            <strong>Word count</strong>: BIP39 only defines 12, 15, 18, 21 and 24 words, so a
            13-word phrase is rejected before anything else.
          </Item>
          <Item>
            <strong>Unknown words</strong>: every word must be on the English list. A typo such
            as <C>yelow</C> is reported by name.
          </Item>
          <Item>
            <strong>Checksum</strong>: when every word exists, the tool recomputes the SHA-256
            checksum. Swapping the last two words of{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            leaves only real words but fails this check.
          </Item>
        </List>
        <P>
          Case and extra spaces or line breaks are ignored. The phrase is processed in your
          browser; the tool does not send or store it. Even so, treat anything you type into a
          web page as exposed: use this page for test wallets, development fixtures and learning,
          and never for a seed phrase that holds real funds.
        </P>
      </Section>

      <Section title="How BIP39 works">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          turns random bytes into words a person can write down:
        </P>
        <List ordered>
          <Item>Generate ENT bits of entropy, a multiple of 32 between 128 and 256.</Item>
          <Item>
            Hash the entropy with SHA-256 and take the first ENT / 32 bits as the checksum (4 bits
            for 128-bit entropy, 8 bits for 256-bit).
          </Item>
          <Item>Append the checksum to the entropy and cut the result into 11-bit groups.</Item>
          <Item>
            Each group is a number from 0 to 2047, an index into the word list: 0 is{" "}
            <C>abandon</C>, 2047 is <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Words", "Entropy (ENT)", "Checksum (CS)", "Total bits"]}
          rows={[
            ["12", "128 bits", "4 bits", "132"],
            ["15", "160 bits", "5 bits", "165"],
            ["18", "192 bits", "6 bits", "198"],
            ["21", "224 bits", "7 bits", "231"],
            ["24", "256 bits", "8 bits", "264"],
          ]}
        />
        <P>
          The checksum sits in the last word. In a 12-word phrase that word carries 7 bits of
          entropy and 4 checksum bits, so once the first 11 words are fixed only 2<sup>7</sup> =
          128 of the 2048 words produce a valid phrase. In a 24-word phrase the last word has 3
          entropy bits and 8 checksum bits, leaving 8 valid choices. That is why a phrase made of
          12 words picked by hand is almost always invalid, and why the all-zero test vector ends
          in <C>about</C> rather than a twelfth <C>abandon</C>:
        </P>
        <Pre label="BIP39 test vector">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          A wallet then stretches the phrase into a seed with PBKDF2-HMAC-SHA512: the password is
          the mnemonic, the salt is the string <C>mnemonic</C> followed by an optional passphrase,
          and the function runs 2048 iterations to produce a 512-bit (64-byte) seed. This page
          stops at the mnemonic; it does not compute seeds or take a passphrase. The
          generator&apos;s results match the 24 English vectors of the reference implementation (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), which the tool&apos;s tests check one by one.
        </P>
      </Section>

      <Section title="From mnemonic to addresses">
        <P>
          A mnemonic becomes addresses through the seed and a derivation path. For Ethereum the
          usual path is <C>m/44&apos;/60&apos;/0&apos;/0/0</C>: purpose 44 (BIP44), coin type 60
          (Ether), account 0, the external chain 0, and address index 0. The apostrophe marks a
          hardened step. Increase the last number for the next address of the same wallet.
        </P>
        <Table
          head={["Path", "Address for the all-zero test phrase"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          To <ToolLink id="multi-chain-address-deriver">derive addresses from a mnemonic</ToolLink>,
          use the multi-chain address deriver: it takes a 12 or 24-word phrase and a path and
          shows the EVM address, which is the same on Ethereum, BSC, Polygon, Arbitrum, Optimism,
          Avalanche and Base. It does not verify the checksum, so validate the phrase here first;
          a mistyped but existing word still gives you an address, just for a different wallet. If
          you already have a raw private key, the{" "}
          <ToolLink id="private-key-to-address">private key to address</ToolLink> tool skips the
          mnemonic step.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Safety rules for seed phrases">
        <List>
          <Item>
            A seed phrase is the wallet. Anyone who sees it can move every asset on every address
            it derives, on every chain.
          </Item>
          <Item>
            Only type test phrases into websites, including this one. Generate a real wallet&apos;s
            phrase on a hardware wallet or an offline machine, and write it on paper or metal, not
            in a note app or cloud document.
          </Item>
          <Item>
            Never share a phrase with support staff, airdrop sites or browser pop-ups. No
            legitimate service asks for it.
          </Item>
          <Item>
            Do not invent a phrase by picking words yourself. Human choices have little entropy,
            and the last word would almost never pass the checksum.
          </Item>
          <Item>
            A phrase that has been pasted into a web page, a chat or a screenshot should be
            treated as burned: move the funds to a new wallet.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I check if a seed phrase is valid?",
      answer:
        "Switch the tool to Validate, paste the phrase and press Validate Mnemonic. It checks that there are 12, 15, 18, 21 or 24 words, that each word is on the BIP39 English list, and that the SHA-256 checksum matches. Only do this with test phrases, never with a phrase that holds real funds.",
    },
    {
      question: "What is a BIP39 checksum?",
      answer:
        "It is the first ENT/32 bits of the SHA-256 hash of the entropy, appended before the bits are split into words: 4 bits for a 12-word phrase and 8 bits for a 24-word phrase. A wallet recomputes it on import, so most typos and swapped words are caught before you restore the wrong wallet.",
    },
    {
      question: "Why are only some last words valid in a 12-word phrase?",
      answer:
        "The last word holds 7 bits of entropy and the 4 checksum bits, and the checksum depends on all the entropy before it. With the first 11 words fixed, only 128 of the 2048 words give a matching checksum. In a 24-word phrase the last word carries 8 checksum bits, so only 8 words fit.",
    },
    {
      question: "What is the difference between 12 and 24 words?",
      answer:
        "A 12-word phrase encodes 128 bits of entropy plus a 4-bit checksum, and a 24-word phrase encodes 256 bits plus an 8-bit checksum. Both are far beyond brute force today; 24 words gives a larger margin at the cost of more words to back up. BIP39 also defines 15, 18 and 21 words, and this tool generates all five sizes.",
    },
    {
      question: "How do I convert a mnemonic to an Ethereum address?",
      answer:
        "The phrase is turned into a 512-bit seed with PBKDF2-HMAC-SHA512, then a BIP32 key is derived along a path, usually m/44'/60'/0'/0/0 for the first Ethereum address. This page does not do that step; the multi-chain address deriver on this site does, with viem's mnemonicToAccount.",
    },
    {
      question: "Is it safe to enter my seed phrase online?",
      answer:
        "No. This tool processes the phrase in your browser and does not send or store it, but any web page, browser extension or malware on your machine could still read what you type. Use online tools only with test phrases, and keep real seed phrases on a hardware wallet or offline.",
    },
  ],
};
