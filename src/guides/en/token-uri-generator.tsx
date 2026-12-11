import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT token URI generator",
  features: [
    "Base64 data URI (data:application/json;base64) from NFT metadata JSON",
    "Checks that the JSON parses and has name, description and image",
    "Example ipfs://, ar:// and gateway URL formats",
    "Pretty-printed metadata preview",
    "Copy buttons on every output",
  ],
  body: (
    <>
      <Section title="What the generator produces">
        <P>
          Paste your metadata into <strong>NFT Metadata JSON</strong> and press{" "}
          <strong>Generate URIs</strong>. The JSON must parse and contain <C>name</C>,{" "}
          <C>description</C> and <C>image</C>, otherwise you get &quot;Invalid JSON format&quot; or
          &quot;Metadata must include at least: name, description, and image&quot;. The output has an
          IPFS section, five gateway URLs, an Arweave section, a <strong>Base64 Data URI</strong>, a
          pretty-printed preview and a storage comparison. All sections appear whichever{" "}
          <strong>Storage Type</strong> button is selected.
        </P>
        <P>
          Only the data URI is a real token URI. As the tool&apos;s own note says, the CID and the
          Arweave ID are simulated: they come from the sum of the character codes of the formatted JSON,
          written in base 36 and padded with zeros. For this metadata:
        </P>
        <Pre label="Input">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Output">{`
ipfs:// URI       ipfs://Qm000000000000000000000000000000000000000009ip
ar:// URI         ar://00000000000000000000000000000000000000009ip
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
        <P>
          That &quot;CID&quot; has the length of a CIDv0 but contains <C>0</C>, which the base58
          alphabet does not use, so no gateway can resolve it. Two metadata files with the same
          characters in a different order, such as names <C>AB</C> and <C>BA</C>, even get the same
          value. Never put the IPFS, gateway or Arweave outputs in a contract; use them only to see the
          URI formats.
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
              <>The hash of the content: a CIDv0 starts with <C>Qm</C> (46 base58 characters), a CIDv1 usually with <C>bafy</C></>,
            ],
            ["IPFS gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Any HTTP gateway serving the same CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "The 43-character ID of the upload transaction; served at https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "The metadata itself, encoded in the URI"],
          ]}
        />
        <P>
          A real CID is computed from the bytes you upload, so it only exists once you add the file with{" "}
          <C>ipfs add</C>, a local IPFS node or a pinning service; see{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">content addressing in the IPFS docs</Ext>.
          Changing one byte of the JSON changes the CID. An Arweave ID likewise comes from the{" "}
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

      <Section title="Edge cases and known problems">
        <List>
          <Item>
            <strong>Non-ASCII text.</strong> The data URI is encoded with the browser&apos;s{" "}
            <C>btoa</C>, which treats each character as one Latin-1 byte. A name like <C>Café</C> is
            encoded as a single <C>0xE9</C> byte, which a UTF-8 decoder reads as <C>Caf�</C>. Characters
            outside Latin-1, such as emoji, stop the generation with the browser&apos;s encoding error.
            Encode such metadata as UTF-8 bytes before base64, for example with{" "}
            <C>{'Buffer.from(json, "utf8").toString("base64")'}</C> in Node.js.
          </Item>
          <Item>
            <strong>Retired gateways.</strong> The Cloudflare (<C>cloudflare-ipfs.com</C>) and Infura (
            <C>ipfs.infura.io</C>) host names in the gateway list no longer resolve in public DNS.
            ipfs.io and dweb.link still serve public content; pinning providers offer their own gateways.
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
        "No. The tool says the CID and Arweave ID are simulated: they are built from a sum of character codes, contain characters that are not valid in a CIDv0, and resolve nowhere. Get a real CID by uploading the file to IPFS. The Base64 data URI is the only output you can use as a token URI.",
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
      question: "Why does the data URI show a broken character for accented letters?",
      answer:
        "The tool encodes with the browser's btoa, which writes characters as Latin-1 bytes instead of UTF-8. Accented Latin letters decode as a replacement character, and emoji make the generation fail. Encode the JSON as UTF-8 before base64 for metadata with such characters.",
    },
  ],
};
