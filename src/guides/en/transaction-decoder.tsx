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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum Transaction Decoder",
  features: [
    "Decodes signed or unsigned serialized Ethereum transactions with viem's parseTransaction",
    "Legacy (with or without EIP-155 chain id), EIP-2930, EIP-1559, EIP-4844 and EIP-7702 envelopes",
    "Recovers the sender (From Address) and computes the transaction hash of signed transactions",
    "Shows type, chain id, EIP-55 checksummed recipient, value in wei and ETH, calldata, nonce and gas limit",
    "Gas price in wei and gwei for legacy and EIP-2930, max fee and priority fee in gwei for EIP-1559 and later, including zero fees",
    "Shows viem's parse error when the input is not a valid transaction",
  ],
  body: (
    <>
      <Section title="Decode a raw transaction">
        <P>
          Paste a serialized transaction (the <C>0x</C> hex string you pass to{" "}
          <C>eth_sendRawTransaction</C>, or the raw transaction a block explorer or wallet
          exports) into <strong>Raw Transaction (Hex)</strong> and press{" "}
          <strong>Decode Transaction</strong>. Under <strong>Decoded Transaction Fields</strong>{" "}
          the tool shows the transaction hash, the type, the chain ID, the sender, the recipient,
          the value in wei and in ETH, the calldata, the nonce, the gas limit and the fee fields
          that belong to the transaction type.
        </P>
        <P>
          Use it to check what a wallet or script is about to broadcast before you send it, or
          to read back a transaction you only have as hex. Decoding happens in your browser with{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem&apos;s parseTransaction</Ext>
          ; the tool makes no network request, so it cannot tell you whether the transaction was
          mined or whether it will succeed.
        </P>
        <P>
          A serialized transaction has no sender field. For a signed transaction the tool
          recovers the sender from the signature and shows it as <strong>From Address</strong>,
          and it shows the <strong>Transaction Hash</strong>, the Keccak-256 hash of the signed
          bytes (see below). An unsigned transaction has neither, so the tool says{" "}
          <C>Unsigned transaction: without a signature there is no sender to recover and no
          transaction hash.</C> Calldata is shown as raw hex, not decoded into a function call.
        </P>
      </Section>

      <Section title="Worked example: the EIP-155 test transaction">
        <P>
          The <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 specification</Ext>{" "}
          ends with a signed example: nonce 9, a 20 gwei gas price, 21,000 gas and 1 ETH to{" "}
          <C>0x3535...3535</C> on chain 1.
        </P>
        <Pre label="Input">{eip155Tx}</Pre>
        <Pre label="Decoded">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Data               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          An EIP-1559 transfer of 0.01 ETH signed with the demo private key{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (a trivially
          guessable demo key that must never hold funds) decodes with type <C>eip1559</C>,
          value{" "}
          <C>10000000000000000</C> wei, <strong>Max Fee Per Gas</strong> <C>30 gwei</C> and{" "}
          <strong>Max Priority Fee</strong> <C>1.5 gwei</C>. The sender is the demo key&apos;s
          address and the recipient is shown with its EIP-55 checksum:
        </P>
        <Pre label="EIP-1559 input">{eip1559Tx}</Pre>
        <Pre label="Decoded (excerpt)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Transaction types and their encoding">
        <P>
          A legacy transaction is a plain{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          list, so its first byte is <C>0xc0</C> or higher (the example starts with{" "}
          <C>0xf8</C>). Since{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>, newer transactions
          are a type byte followed by the RLP payload of that type. The tool reports the type
          under the name viem uses:
        </P>
        <Table
          head={["First byte", "Type shown", "Fee fields shown", "Spec"]}
          rows={[
            ["0xc0 to 0xff", <C key="t">legacy</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Only the fields common to all types are displayed. The access list (EIP-2930 and
          later), blob fee and blob hashes (EIP-4844), the authorization list (EIP-7702) and the
          signature values <C>v</C>, <C>r</C> and <C>s</C> are parsed but not shown; the
          signature is used to recover the sender.
        </P>
        <SubSection title="Chain ID and EIP-155">
          <P>
            Typed transactions carry the chain id as a field. A legacy transaction encodes it in
            the signature&apos;s <C>v</C> value: <C>v = chainId * 2 + 35</C> or <C>+ 36</C>. The
            example has <C>v = 0x25</C> (37), so chain 1. A legacy transaction signed before
            EIP-155, with <C>v</C> of 27 or 28, has no chain id; it is valid on every chain that
            still accepts such transactions, and the <strong>Chain ID</strong> field stays empty.
          </P>
        </SubSection>
      </Section>

      <Section title="Edge cases and errors">
        <List>
          <Item>
            <strong>Zero fees are shown.</strong> viem leaves a zero fee out of the parsed
            transaction, but the tool still shows every fee field of the type: a priority fee of
            0 reads <C>0 gwei</C> and a legacy gas price of 0 reads <C>0</C>.
          </Item>
          <Item>
            <strong>Contract creation.</strong> A transaction without a recipient deploys a
            contract: <strong>To Address</strong> is empty and <strong>Data</strong> holds the
            init code.
          </Item>
          <Item>
            <strong>Checksummed recipient.</strong> The recipient is encoded in lowercase, and
            the tool shows it in its EIP-55 checksummed form, the same as the{" "}
            <ToolLink id="address-checksum">address checksum tool</ToolLink>.
          </Item>
          <Item>
            <strong>Not a transaction.</strong> Input that does not parse shows viem&apos;s own
            message after <C>Error:</C>. For <C>0x1234</C> it is{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, because <C>0x12</C>{" "}
            is not a known type byte. A truncated transaction lists its missing attributes.
          </Item>
          <Item>
            <strong>A transaction hash is not a transaction.</strong> The 32-byte hash shown on
            explorers cannot be decoded; you need the full serialized bytes.
          </Item>
          <Item>
            <strong>Blob transactions with sidecars.</strong> An EIP-4844 transaction in its
            network form carries blobs, commitments and proofs after the signed payload. The hash
            covers only the signed transaction, so the tool hashes it without the sidecars.
          </Item>
          <Item>
            <strong>Invalid signature.</strong> If the signature values cannot be recovered,
            for example an <C>r</C> outside the curve order, the hash is still shown and{" "}
            <strong>From Address</strong> stays empty with <C>Could not recover the sender:</C>{" "}
            followed by the reason.
          </Item>
        </List>
      </Section>

      <Section title="How the sender and hash are derived">
        <P>
          The transaction hash is keccak256 of the serialized signed bytes. The{" "}
          <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> tool in Hex mode gives the same
          value for the EIP-155 example,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. The sender
          is recovered from the signature over the unsigned payload, which is what the tool does
          with viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          In ethers v6, <C>Transaction.from(raw)</C> parses the bytes and exposes{" "}
          <C>from</C> and <C>hash</C> for signed transactions.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          Look up the function behind the first four bytes of the calldata with the{" "}
          <ToolLink id="method-id-finder">method ID finder</ToolLink>, and decode the arguments
          that follow with the <ToolLink id="abi-encoder">ABI encoder and decoder</ToolLink>.
          Convert wei and gwei amounts with the{" "}
          <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink>. If a transaction
          failed on chain, the <ToolLink id="revert-reason-decoder">revert reason decoder</ToolLink>{" "}
          explains why. More tools are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I decode a raw Ethereum transaction?",
      answer:
        "Paste the 0x hex string into the decoder and press Decode Transaction. It parses the RLP or typed envelope with viem's parseTransaction and shows the type, chain id, recipient, value, calldata, nonce, gas limit and fee fields, plus the sender and the transaction hash for a signed transaction. In code, viem's parseTransaction or ethers' Transaction.from do the same.",
    },
    {
      question: "How does the decoder know the From address?",
      answer:
        "A serialized transaction has no from field: the sender is recovered from the signature with viem's recoverTransactionAddress, the same as ethers' Transaction.from(raw).from. An unsigned transaction has no signature, so the decoder shows no sender or hash for it.",
    },
    {
      question: "How do I tell which transaction type a raw transaction is?",
      answer:
        "Look at the first byte. 0x01 is EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 and 0x04 EIP-7702. A first byte of 0xc0 or higher means a legacy RLP list. The decoder shows the type as legacy, eip2930, eip1559, eip4844 or eip7702.",
    },
    {
      question: "How do I get the transaction hash from raw transaction hex?",
      answer:
        "The hash is keccak256 of the full serialized signed transaction. The decoder shows it as Transaction Hash for any signed transaction; in code, call keccak256(raw) in viem.",
    },
    {
      question: "Does the transaction decoder send my transaction anywhere?",
      answer:
        "No. Parsing runs in your browser and the tool makes no network request. It also cannot broadcast the transaction or check whether it was mined.",
    },
  ],
};
