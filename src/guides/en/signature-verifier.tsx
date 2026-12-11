import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Ethereum signature verifier (personal_sign)",
  features: [
    "Recovers the signer address of an EIP-191 personal_sign message signature",
    "Optional comparison with an expected signer address",
    "Accepts 65-byte signatures with v as 27/28 or 0/1, and 64-byte EIP-2098 compact signatures",
    "Clear error messages for malformed signatures and invalid expected addresses",
    "Multi-line messages, such as Sign-In with Ethereum text",
    "Runs in the browser with viem's recoverMessageAddress, without a network request",
  ],
  body: (
    <>
      <Section title="Verify a signed message">
        <P>
          Paste the exact text that was signed into <strong>Original Message</strong> and the
          signature into <strong>Signature (65 or 64 bytes hex)</strong>, then press{" "}
          <strong>Verify Signature</strong>. The tool recovers the address that produced the
          signature and shows it in <strong>Recovered Signer Address</strong>.
        </P>
        <P>
          If you also fill in <strong>Expected Signer Address (Optional)</strong>, the tool
          checks that it is a valid address, compares the two ignoring letter case, and shows{" "}
          <strong>Signature matches expected address</strong> or{" "}
          <strong>Signature does not match expected address</strong>. Results change only when
          you press the button again; <strong>Reset</strong> clears all fields.
        </P>
        <P>
          Try it with a signature made by the demo private key{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. It is a
          trivially guessable demo key that anyone can sign with, so its address must never hold
          funds:
        </P>
        <Pre label="Example">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="What gets signed: EIP-191 personal_sign">
        <P>
          The tool checks signatures made with <C>personal_sign</C> (in viem,{" "}
          <C>signMessage</C>; in ethers, <C>signer.signMessage</C>). These follow version{" "}
          <C>0x45</C> of <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: the
          wallet does not sign your text directly but the Keccak-256 hash of a prefixed version of
          it.
        </P>
        <Pre label="EIP-191 version 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          The length is the number of UTF-8 bytes, written in decimal. The prefix keeps a signed
          message from ever being a valid transaction. From the hash and the signature, ECDSA
          recovery on <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> gives the
          public key, and from that the address.
        </P>
        <SubSection title="Recovery always returns an address">
          <P>
            ECDSA recovery does not fail when the message is wrong; it returns a different
            address. A trailing space or a lowercase letter is enough:
          </P>
          <Table
            head={["Message", "Recovered address"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (trailing space)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            So a recovered address alone proves nothing. Always fill in the expected address, or
            compare the result yourself with the account you expect.
          </P>
        </SubSection>
      </Section>

      <Section title="Accepted formats and error messages">
        <List>
          <Item>
            <strong>Signature:</strong> 65 bytes as 130 hex characters, r then s then v. v may
            be 27/28 (<C>1b</C>/<C>1c</C>) or 0/1. A high-s signature is accepted and recovers the
            same signer, although many contracts reject it. The <C>0x</C> prefix is optional and
            spaces or line breaks around the signature are ignored.
          </Item>
          <Item>
            <strong>Compact signatures:</strong> 64 bytes (128 hex characters) are read as an{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> compact signature,
            r followed by <C>yParityAndS</C>, where the top bit of the second word is the y
            parity. Below the recovered address the tool notes{" "}
            <C>Read as a 64-byte EIP-2098 compact signature: the y parity comes from the top bit
            of the second 32 bytes.</C> <C>Hello World!</C> signed by the demo key has the compact
            form{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            and recovers <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Expected address:</strong> must be a valid address. Lowercase works, but a
            mixed-case address with a broken EIP-55 checksum, or any other invalid text, is
            rejected with{" "}
            <C>The expected signer address is not a valid address. Use 0x plus 40 hex characters;
            mixed case must have a correct EIP-55 checksum.</C>
          </Item>
        </List>
        <P>Anything else shows an error instead of a result:</P>
        <Table
          head={["Input", "Error"]}
          rows={[
            ["Empty message", <C key="e">Enter the message that was signed.</C>],
            ["Empty signature", <C key="e">Enter the signature.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">The signature is not a hex string.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                The signature must be 65 bytes (130 hex characters) or a 64-byte EIP-2098 compact
                signature (128 hex characters), but it has 4 hex characters.
              </C>,
            ],
            [
              "v = 37 (an EIP-155 transaction value)",
              <C key="e">Unsupported v value 37: a message signature uses 27 or 28 (or 0 or 1).</C>,
            ],
            [
              "r or s outside the curve order",
              <span key="e">
                <C>Could not recover a signer:</C> followed by the reason
              </span>,
            ],
          ]}
        />
        <P>
          To look at the parts of a signature, the{" "}
          <ToolLink id="ecdsa-signature">ECDSA signature parser</ToolLink> splits it into r, s and
          v.
        </P>
        <SubSection title="Messages are always text">
          <P>
            The message field is hashed as UTF-8 text, byte for byte, including line breaks. A
            message like <C>0x1234</C> is the six characters, not two bytes. If the app signed raw
            bytes (viem&apos;s <C>signMessage({"{ message: { raw } }"})</C>), the tool recovers a
            different address: for the bytes <C>0x1234</C> signed by the demo key it shows{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="What this tool does not verify">
        <List>
          <Item>
            <strong>EIP-712 typed data</strong> (<C>eth_signTypedData_v4</C>, permits, orders).
            The hash is built differently; compute it with the{" "}
            <ToolLink id="eip712-hasher">EIP-712 hash calculator</ToolLink>.
          </Item>
          <Item>
            <strong>Signatures over a raw 32-byte hash</strong> without the EIP-191 prefix.
          </Item>
          <Item>
            <strong>Smart contract wallets</strong> such as Safe. They are checked on chain with{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C>, which needs an RPC call. This tool works offline, so a
            contract wallet&apos;s signature will not recover to the wallet address.
          </Item>
          <Item>
            <strong>Sign-In with Ethereum rules.</strong> A SIWE message is plain{" "}
            <C>personal_sign</C> text, so the tool can recover its signer if you paste the whole
            message with its line breaks, but it does not check the domain, nonce or expiry.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Privacy">
        <P>
          Recovery runs in your browser with viem&apos;s <C>recoverMessageAddress</C>. The tool
          makes no network request and stores nothing. A signature reveals the signer&apos;s
          public key but not the private key, so checking one here exposes nothing secret.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I verify an Ethereum signed message?",
      answer:
        "Paste the exact message and the 65-byte signature (or a 64-byte EIP-2098 compact one), add the address you expect, and press Verify Signature. The tool recovers the signer from the EIP-191 personal_sign hash and tells you whether it matches the expected address.",
    },
    {
      question: "Why does the recovered address not match?",
      answer:
        "Most often the message differs by a character, a space or a line break, which makes recovery return a different address. Other causes are a signature over EIP-712 typed data or raw bytes, or a smart contract wallet, none of which this tool verifies.",
    },
    {
      question: "Which signature formats does the verifier accept?",
      answer:
        "A 65-byte r, s, v signature with v of 27, 28, 0 or 1, or a 64-byte EIP-2098 compact signature. The 0x prefix is optional and surrounding whitespace is ignored. Any other length, a non-hex character or another v value shows an error that says what is wrong.",
    },
    {
      question: "Can this tool verify EIP-712 or smart contract wallet signatures?",
      answer:
        "No. It only handles personal_sign (EIP-191) signatures from regular accounts. Typed data uses a different hash, and contract wallets are verified on chain through EIP-1271.",
    },
  ],
};
