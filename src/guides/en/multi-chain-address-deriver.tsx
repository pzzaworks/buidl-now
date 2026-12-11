import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Default; first address (Hardhat account #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Second address (account #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Third address (account #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Second account, first address"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Four-level legacy layout"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Multi-chain EVM address deriver",
  features: [
    "Derives an EVM address from a 12, 15, 18, 21 or 24-word mnemonic or a private key",
    "Checks the phrase against the BIP-39 English word list and checksum before deriving",
    "Ignores letter case and extra spaces or line breaks in the phrase",
    "Custom BIP-32 derivation path, default m/44'/60'/0'/0/0",
    "One-click common Ethereum paths",
    "Shows the address for Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche and Base with explorer links",
    "Masked private key field",
    "Runs in the browser without a network request",
  ],
  body: (
    <>
      <Section title="Derive an EVM address from a seed phrase or key">
        <P>
          Pick the <strong>Input Type</strong>: <strong>Mnemonic Phrase</strong> (the default) or{" "}
          <strong>Private Key</strong>. For a phrase, type the words and, if needed, change the{" "}
          <strong>Derivation Path</strong>; for a key, paste 64 hex characters with or without{" "}
          <C>0x</C> into the masked field. Press <strong>Derive Addresses</strong>.
        </P>
        <P>
          Under <strong>Addresses Across Chains</strong> the tool lists Ethereum (chain ID 1), BSC
          (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain (43114) and Base
          (8453). Each card has a copy button and a <strong>View on Explorer</strong> link. Below
          them, <strong>Common Derivation Paths</strong> offers four paths with a{" "}
          <strong>Use</strong> button; it only fills the path field, so press{" "}
          <strong>Derive Addresses</strong> again to see the new address.{" "}
          <strong>Reset &amp; Clear Data</strong> clears the inputs and results.
        </P>
        <P>
          All seven cards always show the same address. The tool derives one Ethereum-style
          address and lists the chains that use it; it does not produce Bitcoin, Solana, Cosmos
          or other non-EVM addresses. The account is the same on each chain, but balances,
          nonces and contract state are separate.
        </P>
      </Section>

      <Section title="Example with the public test phrase">
        <P>
          The phrase below is the default of Hardhat and Anvil. It is published everywhere and
          anything sent to its addresses on a public network is taken within seconds, so use it
          only to learn and test.
        </P>
        <Pre label="Public test mnemonic">{testPhrase}</Pre>
        <Table head={["Path", "Address", "Note"]} rows={pathRows} />
        <P>
          The phrase passes the word list and checksum checks. Switching to{" "}
          <strong>Private Key</strong> and pasting account #0&apos;s private key, the
          first key Hardhat and Anvil print at startup, gives the same{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> as the default path, because that path
          is how the key was derived from the phrase.
        </P>
      </Section>

      <Section title="How a phrase becomes an address">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            stretches the phrase into a 64-byte seed with PBKDF2-HMAC-SHA512, 2048 rounds, salt{" "}
            <C>mnemonic</C> plus an optional passphrase.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            turns the seed into a master key and walks the path one level at a time. An apostrophe
            marks a hardened level.
          </Item>
          <Item>
            The key at the end of the path gives the address: secp256k1 public key, Keccak-256,
            last 20 bytes.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          fixes the meaning of each level: <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          Purpose is 44, and coin type 60 is Ether in the{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          registry. EVM networks such as BSC and Polygon reuse coin type 60, which is why one
          phrase gives the same address on all of them.
        </P>
        <SubSection title="Which path does my wallet use?">
          <P>
            Most wallets, including MetaMask and the Hardhat and Anvil test accounts, count
            addresses in the last level: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. Ledger Live
            counts accounts in the third level instead: <C>m/44&apos;/60&apos;/i&apos;/0/0</C>.
            Older Ledger and MyEtherWallet setups used four levels, <C>m/44&apos;/60&apos;/0&apos;/i</C>.
            If a restored wallet shows an empty account, try these layouts before assuming the
            phrase is wrong.
          </P>
          <P>
            The field accepts any BIP-32 path, including other coin types. With{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (Bitcoin&apos;s coin type) the tool still
            prints an Ethereum address, <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> for the
            test phrase, not a Bitcoin address.
          </P>
        </SubSection>
      </Section>

      <Section title="Input rules and error messages">
        <List>
          <Item>
            <strong>12, 15, 18, 21 or 24 words.</strong> Any other count gives, for example,{" "}
            <C>Mnemonic must have 12, 15, 18, 21 or 24 words (got 3)</C>.
          </Item>
          <Item>
            <strong>Case and spacing do not matter.</strong> The phrase is Unicode
            NFKD-normalized and lowercased, and any run of spaces, tabs or line breaks counts as
            one separator. <C>Test test test ... junk</C> with a capital T, the phrase in
            capitals, one word per line or a trailing space all derive account #0,{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Phone keyboards that capitalise
            the first word are harmless.
          </Item>
          <Item>
            <strong>Every word must be in the BIP-39 English word list.</strong> Unknown words
            are listed in the error, so <C>junky</C> in place of <C>junk</C> gives{" "}
            <C>Not in the BIP-39 English word list: junky</C>.
          </Item>
          <Item>
            <strong>The checksum must match.</strong> The last word carries a few bits of
            SHA-256 checksum over the others, which catches most swapped or wrong words. Twelve
            times <C>test</C> uses only valid words but fails it:{" "}
            <C>Invalid BIP-39 checksum: every word is in the word list, but the phrase does not check out. Look for a mistyped, swapped or missing word.</C>{" "}
            A typo that still passes the checksum (about 1 in 16 for 12 words) derives a
            different wallet, so compare the result with the address you expect.
          </Item>
          <Item>
            <strong>No passphrase.</strong> A wallet protected with a BIP-39 passphrase (the
            &quot;25th word&quot;) derives different addresses, which this tool cannot reproduce.
          </Item>
          <Item>
            <strong>Path errors.</strong> A path not starting with <C>m</C> gives{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. The path is ignored in
            private key mode.
          </Item>
          <Item>
            <strong>Private key errors.</strong> An empty field gives{" "}
            <C>Private key is required</C>, the wrong length gives{" "}
            <C>Invalid private key length (should be 64 hex characters)</C>, and non-hex
            characters give the library&apos;s{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Safety and privacy">
        <P>
          The tool derives everything in your browser with viem&apos;s{" "}
          <C>mnemonicToAccount</C> and <C>privateKeyToAccount</C>. It makes no network request and
          stores nothing. A <strong>View on Explorer</strong> link opens the explorer in a new
          tab only when you click it, and sends it the address, never the phrase or key.
        </P>
        <P>
          A seed phrase controls every address on every path and every chain. Never type one that
          holds real funds into a website you have not audited, including this one: extensions
          and malware can read the page. Use test phrases here, and derive real addresses on a
          hardware wallet or offline with a library. A phrase that has been pasted into a web page
          should be treated as exposed.
        </P>
        <P>
          Related tools: <ToolLink id="private-key-to-address">private key to address</ToolLink>{" "}
          for a single key, and the <ToolLink id="address-checksum">address checksum</ToolLink>{" "}
          converter to check an address you copied.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Is my address the same on every EVM chain?",
      answer:
        "Yes. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain and Base derive the address from the same key in the same way, so one key or phrase gives one address on all of them. Balances, nonces and contract state are still separate per chain.",
    },
    {
      question: "What derivation path does MetaMask use?",
      answer:
        "MetaMask uses m/44'/60'/0'/0/i, where i is 0 for the first address, 1 for the second and so on. This is also the tool's default path. Ledger Live uses m/44'/60'/i'/0/0 instead.",
    },
    {
      question: "Why does my seed phrase give a different address than my wallet?",
      answer:
        "Usually the wallet uses another derivation path or has a BIP-39 passphrase. The tool rejects unknown words and phrases that fail the BIP-39 checksum, but a typo that happens to pass the checksum still derives a different, valid-looking wallet. Letter case and spacing make no difference.",
    },
    {
      question: "Can this tool derive Bitcoin or Solana addresses?",
      answer:
        "No. It derives one EVM address and lists it for seven EVM chains. Changing the coin type in the path still produces an Ethereum-style address.",
    },
    {
      question: "Is it safe to enter my mnemonic here?",
      answer:
        "The tool runs in your browser and makes no network request, but a phrase that holds real funds should never be typed into a website. Use test phrases here and derive real addresses on a hardware wallet or offline.",
    },
  ],
};
