import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT token URI generator",
  features: [
    "IPFS CIDv1 computed from the SHA-256 of your metadata, with gateway URLs",
    "Arweave-format ar:// placeholder and Base64 data URI (data:application/json;base64)",
    "Storage Type buttons switch between the IPFS, Arweave and data URI outputs",
    "UTF-8 encoding, so accented letters and emoji survive",
    "Checks that the JSON parses and has name, description and image",
    "Copy buttons on every output",
  ],
  body: (
    <>
      <Section title="What the generator produces">
        <P>
          Paste your metadata into <strong>NFT Metadata JSON</strong> and press{" "}
          <strong>Generate URIs</strong>. The JSON must parse and contain <C>name</C>,{" "}
          <C>description</C> and <C>image</C>, otherwise you get &quot;Invalid JSON format&quot; or
          &quot;Metadata must include at least: name, description, and image&quot;. The tool formats the
          JSON with 2-space indentation, shows it as the <strong>Metadata Preview</strong> and computes
          every output from those exact bytes (UTF-8, no trailing newline). The{" "}
          <strong>Storage Type</strong> buttons pick which output is shown:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: the <C>ipfs://</C> URI, the CID, and gateway URLs on ipfs.io,
            dweb.link, Pinata and 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: an <C>ar://</C> URI and its <C>https://arweave.net/</C> URL.
          </Item>
          <Item>
            <strong>Data URI</strong>: the metadata itself as a <strong>Base64 Data URI</strong>.
          </Item>
        </List>
        <P>
          Switching after generating needs no new run. Everything is computed in your browser, and the
          tool says so: &quot;Computed locally in your browser: nothing is uploaded or pinned.&quot; For
          this metadata:
        </P>
        <Pre label="Input">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Output">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="How the identifiers are computed">
        <P>
          The CID is a CIDv1 with the <C>raw</C> codec and a SHA-256 multihash, written in base32 (it
          starts with <C>bafkrei</C>). That is what <C>ipfs add --cid-version=1</C> returns for a file of
          up to 256 KiB, which covers almost any metadata file: the tool gives{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> for an empty file, the same
          value IPFS gives. A pinning service can still return a different CID for the same file when it
          uses CIDv0 (<C>Qm...</C>), wraps the file in a UnixFS node or chunks it differently, so put the
          CID your service returns in the contract. A gateway URL works only after the file is pinned
          somewhere.
        </P>
        <P>
          The Arweave value is only a placeholder in the right format: 43 base64url characters of the
          metadata&apos;s SHA-256. A real Arweave transaction ID is the hash of the signed upload
          transaction, so it exists only after you upload; replace the placeholder with it. Because both
          values come from a real hash, any change to the JSON, even reordering characters, gives
          different identifiers.
        </P>
      </Section>

      <Section title="Token URI formats">
        <P>
          A token URI is the string <C>tokenURI(tokenId)</C> returns in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (or <C>uri(id)</C> in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). It points to the metadata
          JSON, and wallets and marketplaces fetch it from there.
        </P>
        <Table
          caption="Token URI schemes"
          head={["Scheme", "Form", "Where the identifier comes from"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>The hash of the content: a CIDv0 starts with <C>Qm</C> (46 base58 characters), a CIDv1 with <C>bafy</C> for a UnixFS file or directory and <C>bafkrei</C> for a raw block</>,
            ],
            ["IPFS gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Any HTTP gateway serving the same CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "The 43-character ID of the upload transaction; served at https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "The metadata itself, encoded in the URI"],
          ]}
        />
        <P>
          A CID is computed from the bytes of the file, so changing one byte of the JSON changes it; see{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">content addressing in the IPFS docs</Ext>.
          The content is reachable only once you add it with <C>ipfs add</C>, a local IPFS node or a
          pinning service. An Arweave ID comes from the{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext> upload. Data URIs follow{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Using the data URI on chain">
        <P>
          The data URI is the base64 of the JSON as the preview shows it, indented with 2 spaces. A
          contract can return it directly, which keeps the metadata on chain at the cost of storage gas.
          Most on-chain collections build the string inside <C>tokenURI</C> instead of storing it:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          Pretty-printing adds bytes you pay for on chain; minify the JSON with the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink> if you store it. For files hosted on
          IPFS, the usual pattern is a base URI such as <C>ipfs://&lt;CID&gt;/</C> plus the token ID, which
          is what OpenZeppelin&apos;s <C>ERC721</C> does when you override <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Edge cases">
        <List>
          <Item>
            <strong>Non-ASCII text.</strong> The data URI encodes the JSON as UTF-8 before base64, so a
            name like <C>Café 🚀</C> decodes back unchanged. The CID and the Arweave placeholder are
            computed from the same UTF-8 bytes.
          </Item>
          <Item>
            <strong>Gateway rate limits.</strong> Public gateways such as ipfs.io and dweb.link throttle
            heavy use and answer HTTP 429. Pinning providers offer their own dedicated gateways.
          </Item>
          <Item>
            <strong>Gateways in contracts.</strong> Store <C>ipfs://</C> URIs, not gateway URLs. A
            gateway can go away, while any client can resolve an <C>ipfs://</C> URI through the gateway it
            trusts.
          </Item>
          <Item>
            <strong>Pinning.</strong> IPFS content stays available only while some node keeps it. Pin
            your metadata and images with a service or your own node.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          Everything runs in your browser: the tool encodes the JSON locally, makes no network request
          and uploads nothing to IPFS or Arweave. Before uploading the real files, check the JSON with
          the <ToolLink id="nft-metadata-validator">NFT metadata validator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Is the CID from this tool a real IPFS hash?",
      answer:
        "It is a real CIDv1 (raw codec, SHA-256) of the metadata as the preview shows it, computed in your browser, and matches what ipfs add --cid-version=1 returns for a file of up to 256 KiB. Nothing is uploaded or pinned, and a pinning service using CIDv0 or other settings returns a different CID for the same file, so use the CID your service gives you. The Arweave value is only a correctly formatted placeholder until you upload.",
    },
    {
      question: "What is the format of an NFT token URI?",
      answer:
        "Usually ipfs://<CID>/<file>, an https:// URL, ar://<transaction ID> for Arweave, or data:application/json;base64,<base64 JSON> for metadata stored on chain. The contract's tokenURI(tokenId) returns that string and clients fetch the JSON from it.",
    },
    {
      question: "How do I store NFT metadata fully on chain?",
      answer:
        "Return a data URI from tokenURI: base64-encode the metadata JSON and prefix it with data:application/json;base64,. Contracts usually build the JSON in tokenURI and encode it with a Base64 library such as OpenZeppelin's, rather than storing a fixed string.",
    },
    {
      question: "Does the data URI support accented letters and emoji?",
      answer:
        "Yes. The tool encodes the JSON as UTF-8 bytes before base64, so any Unicode text decodes back unchanged. JSON text is UTF-8 by definition (RFC 8259), which is what clients decoding the URI expect.",
    },
  ],
};
