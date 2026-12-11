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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS Name Resolver",
  features: [
    "Resolves a .eth name or subname to its Ethereum address on mainnet",
    "ENSIP-15 name normalization before the .eth check and the lookup",
    "Clear error, with the reason, for names that fail normalization",
    "Lookup through the Universal Resolver, which also handles wildcard subnames",
    "Fallback across three public Ethereum RPC endpoints",
    "Optional custom RPC URL, queried straight from the browser with CCIP-Read enabled",
    "EIP-55 checksummed result with a copy button",
  ],
  body: (
    <>
      <Section title="Resolve an ENS name to an address">
        <P>
          Type a name such as <C>vitalik.eth</C> into <strong>ENS Name</strong> and press{" "}
          <strong>Resolve Address</strong>. The tool reads the name&apos;s Ethereum address
          record on mainnet and shows it under <strong>Resolved Ethereum Address</strong>, in
          EIP-55 checksummed form, ready to copy. For <C>vitalik.eth</C> that is{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          The answer is live data: it is whatever address the name&apos;s owner has set in the
          resolver right now, and the owner can change it at any time. Resolve the name again
          just before you send funds, and compare the full address rather than the first and
          last few characters.
        </P>
        <P>
          The tool does forward resolution only: name to Ethereum address. It does not look up
          the primary name of an address (reverse resolution), avatars, text records or
          addresses for other chains.
        </P>
      </Section>

      <Section title="How ENS resolution works">
        <P>
          The <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> stores names in a
          registry contract on Ethereum mainnet. Each name points to a resolver contract, and the
          resolver holds the records: the Ethereum address, addresses on other chains, text
          records and so on. A name is identified on chain by its namehash, a recursive keccak256
          of its labels, so the exact spelling of every label matters.
        </P>
        <P>
          The tool uses viem&apos;s <C>getEnsAddress</C>, which sends one call to the{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          That contract finds the right resolver for the name, including a parent&apos;s
          wildcard resolver (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) for
          subnames that have no entry of their own, and returns the address record.
        </P>
        <SubSection title="Name normalization (ENSIP-15)">
          <P>
            Before the lookup the name is normalized under{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, the same rules the ENS
            app and wallets apply. Normalization lowercases letters and maps equivalent
            characters to one form, so <C>Vitalik.eth</C> and <C> vitalik.eth </C> both resolve
            as <C>vitalik.eth</C>, and <C>nick.ETH</C> as <C>nick.eth</C>: the <C>.eth</C>{" "}
            suffix is checked after normalization. Names that cannot be normalized can never be
            registered, so the tool rejects them without a network request and shows why, for
            example{" "}
            <C>Invalid ENS name, it fails ENSIP-15 normalization: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Input", "Normalized", "Why"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Letters are lowercased"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "The suffix is lowercased too"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "An underscore is allowed at the start of a label"],
              [<C key="i">a_b.eth</C>, "Invalid", <>An underscore anywhere else is not: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Invalid", <>Empty label: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Invalid", <>Spaces are not allowed: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Offchain names (CCIP-Read)">
          <P>
            Some names keep their records off mainnet: the resolver answers with an{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> error that tells the client which gateway URL to ask. Names
            under <C>base.eth</C>, for example, work this way. The default lookup runs on a
            server and does not follow those gateway URLs, so such a name fails with{" "}
            <strong>Failed to resolve ENS name</strong>. Add a custom RPC URL (below) to resolve
            it: that lookup runs in your browser with CCIP-Read turned on.
          </P>
        </SubSection>
      </Section>

      <Section title="Use your own RPC endpoint">
        <P>
          Open <strong>Advanced Settings</strong> and paste an Ethereum mainnet endpoint into{" "}
          <strong>Custom RPC URL (optional)</strong>, for example one from your node provider
          with your API key. With a custom URL the tool does not use its server route at all:
          your browser sends the request to your endpoint directly, follows CCIP-Read gateway
          lookups, and gives up after a 10-second timeout and one retry. The endpoint must be
          an Ethereum mainnet RPC, because ENS names live on mainnet; a testnet or L2 endpoint
          will not resolve them. Your browser has to be allowed to call it, so an endpoint that
          blocks cross-origin requests shows <strong>Failed to resolve ENS name</strong>.
        </P>
      </Section>

      <Section title="Error messages and what they mean">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["Please enter an ENS name", "The field is empty."],
            [
              "ENS name must end with .eth",
              <>
                The normalized name does not end in <C>.eth</C>, for example <C>vitalik.com</C>{" "}
                or plain <C>vitalik</C>. DNS names such as <C>.com</C> or <C>.xyz</C> are not
                supported. Letter case does not matter: <C>nick.ETH</C> is accepted.
              </>,
            ],
            [
              "Invalid ENS name, it fails ENSIP-15 normalization: ...",
              "The name contains a character or label that ENSIP-15 does not allow; the reason follows the colon. No request is sent.",
            ],
            [
              "ENS name is too long (at most 253 characters)",
              "The name is longer than a DNS name may be. No request is sent.",
            ],
            [
              "ENS name not found or not registered",
              "The name has no Ethereum address record or is not registered.",
            ],
            [
              "Failed to resolve ENS name",
              "Every RPC endpoint failed or timed out, the custom RPC could not be reached, or the name needs an offchain (CCIP-Read) lookup and no custom RPC is set.",
            ],
          ]}
        />
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Trusting a look-alike name.</strong> Normalization maps equivalent
            characters, but it cannot tell you that a name you were sent is the one you meant.
            Check the spelling, and check the resolved address against a source you trust.
          </Item>
          <Item>
            <strong>Assuming the address is permanent.</strong> The owner of a name, or of its
            parent, can point it somewhere else, and an expired name can be registered by
            someone new.
          </Item>
          <Item>
            <strong>Confusing the address record with the owner.</strong> The address a name
            resolves to is a record the owner sets; it does not have to be the owner&apos;s own
            wallet.
          </Item>
          <Item>
            <strong>Expecting reverse resolution.</strong> A name resolving to an address does
            not mean that address has set the name as its primary name.
          </Item>
        </List>
      </Section>

      <Section title="Privacy: this tool makes network requests">
        <P>
          Resolving a name needs data from Ethereum, so this tool, unlike most Buidl Now!
          tools, does not run only in your browser:
        </P>
        <List>
          <Item>
            <strong>Without a custom RPC</strong>, your browser sends the name to a Buidl Now!
            server route, which queries public Ethereum RPC endpoints (PublicNode, 1RPC and dRPC,
            in that order) until one answers. Those providers see the name as part of an{" "}
            <C>eth_call</C>. The route never accepts an RPC URL from the request, and it does not
            follow CCIP-Read gateways.
          </Item>
          <Item>
            <strong>With a custom RPC</strong>, nothing goes through the Buidl Now! server: your
            browser calls your endpoint directly, and, for offchain names, the gateway URL the
            name&apos;s resolver points to. Your API key stays in your browser.
          </Item>
        </List>
      </Section>

      <Section title="Resolve ENS names in code">
        <P>The tool&apos;s lookup is the standard viem call:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          In ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> returns the same
          address. Always normalize user input before hashing or resolving a name, or the
          namehash will not match the registered one.
        </P>
        <P>
          To check a pasted address, use the{" "}
          <ToolLink id="address-checksum">address checksum tool</ToolLink>. To verify that a
          signed message came from the resolved address, use the{" "}
          <ToolLink id="signature-verifier">signature verifier</ToolLink>. More tools are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I find the Ethereum address of an ENS name?",
      answer:
        "Type the .eth name into the resolver and press Resolve Address. The tool normalizes the name with ENSIP-15, asks the ENS Universal Resolver on Ethereum mainnet for its Ethereum address record and shows the checksummed address. For vitalik.eth that is 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Why does my ENS name say not found?",
      answer:
        "The name has no Ethereum address record or is not registered. A registered name whose owner never set an address record also returns not found. A name with characters that fail ENSIP-15 normalization, such as a space or an underscore that is not at the start of a label, gets a separate Invalid ENS name error with the reason instead.",
    },
    {
      question: "Why do base.eth and other offchain names fail to resolve?",
      answer:
        "Their records live off mainnet and are fetched through an EIP-3668 CCIP-Read gateway. The tool's default server lookup does not follow gateway URLs, so add an Ethereum mainnet RPC URL under Advanced Settings: that lookup runs in your browser with CCIP-Read enabled.",
    },
    {
      question: "Does the ENS resolver send my query to a server?",
      answer:
        "Without a custom RPC, yes: the name goes to a Buidl Now! server route that queries public Ethereum RPC providers. With a custom RPC URL, your browser queries that endpoint directly and nothing passes through the Buidl Now! server.",
    },
    {
      question: "Can an ENS name's address change?",
      answer:
        "Yes. The address is a record that the name's owner can update at any time, and an expired name can be registered by someone else. Resolve the name again right before sending funds.",
    },
  ],
};
