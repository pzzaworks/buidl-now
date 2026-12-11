import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Required. Must be a string; over 50 characters gives a warning"],
  ["description", "20", "Required. Must be a string; over 1000 characters gives a warning"],
  ["image", "20", "Required. Must start with ipfs://, https://, http://, ar:// or data: (http:// gives a warning)"],
  ["attributes", "15", "Must be an array; each item should have trait_type and value"],
  ["external_url", "10", "Should start with http"],
  ["animation_url", "10", "Warns unless the URL ends in mp4, webm, mp3, wav, ogg, gltf, glb or html"],
  ["background_color", "5", "Six hex digits without #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT metadata validator",
  features: [
    "Validate pasted JSON or fetch metadata from an ipfs://, https:// or http:// URI",
    "Checks name, description, image, attributes, external_url, animation_url and background_color",
    "Compliance score from 0 to 100%",
    "Separate lists of errors and warnings",
    "Checks attribute display_type against OpenSea's values",
    "Preview of name, description, image URI and traits",
  ],
  body: (
    <>
      <Section title="Validate NFT metadata">
        <P>
          Choose <strong>JSON Input</strong> and paste the metadata, or <strong>URI Input</strong> and
          enter the URL your contract&apos;s <C>tokenURI</C> returns. Press{" "}
          <strong>Validate Metadata</strong>. The result shows a <strong>Compliance Score</strong>, a list
          of <strong>Errors</strong> and <strong>Warnings</strong> with their counts, and an{" "}
          <strong>OpenSea Preview</strong> with the name, the description, the first 50 characters of
          the image URI and each trait. When there are no errors you also get &quot;Metadata is valid
          and follows OpenSea/ERC-721/ERC-1155 standards!&quot;. Warnings do not make metadata invalid.
        </P>
        <P>This metadata scores 100% with no errors and no warnings:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="The metadata standards">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> defines an optional metadata
          extension: <C>tokenURI(tokenId)</C> returns a URI to a JSON file with <C>name</C>,{" "}
          <C>description</C> and <C>image</C>. Its schema lists the three fields but does not mark any of
          them as required; the validator treats all three as required because wallets and marketplaces
          expect them. <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> uses the same
          three fields, adds <C>decimals</C>, <C>properties</C> and <C>localization</C>, and lets the URI
          contain <C>{"{id}"}</C>, which clients replace with the token ID as 64 lower-case hex digits.
        </P>
        <P>
          The rest comes from{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea&apos;s metadata standards</Ext>
          , which most marketplaces follow: <C>attributes</C> with <C>trait_type</C>, <C>value</C> and an
          optional <C>display_type</C> (<C>number</C>, <C>boost_number</C>, <C>boost_percentage</C> or{" "}
          <C>date</C>), <C>external_url</C>, <C>animation_url</C>, <C>background_color</C> and{" "}
          <C>youtube_url</C>.
        </P>
      </Section>

      <Section title="How the score is calculated">
        <P>
          Each field adds points when it is present, up to 100. Then the checks run and add errors or
          warnings:
        </P>
        <Table caption="Fields, points and checks" head={["Field", "Points", "Check"]} rows={scoreRows} />
        <P>
          The score measures which fields exist, not whether they pass. An <C>image</C> with a bad
          protocol still earns its 20 points and adds an error, so read the error list rather than the
          number. Name, description and image alone score 60% with one warning: &quot;No
          &apos;attributes&apos; field (recommended for trait-based NFTs)&quot;. Any other top-level key
          besides <C>properties</C> and <C>youtube_url</C> adds an &quot;Unknown field&quot; warning.
        </P>
      </Section>

      <Section title="Common mistakes">
        <P>This metadata has six typical problems and still scores 60%:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="What the validator reports and how to fix it"
          head={["Message", "Fix"]}
          rows={[
            [<C key="m">Missing required field: &apos;description&apos;</C>, "Add a description string"],
            [<C key="m">&apos;image&apos; should use ipfs://, https://, ar://, or data: URI</C>, <>A bare CID is not a URI; write <C>ipfs://Qm...</C></>],
            [<C key="m">Attribute 0 missing &apos;trait_type&apos;</C>, "Name the trait (attributes are counted from 0)"],
            [<C key="m">Attribute 1 has invalid &apos;display_type&apos;: integer</C>, <>Use <C>number</C> for numeric traits</>],
            [<C key="m">&apos;background_color&apos; should be a 6-character hex color (without #)</C>, <>Write <C>0F172A</C></>],
            [<C key="m">{"Unknown field: {key} (may not be displayed on all platforms)"}</C>, "Move custom data into attributes, or ignore if intended"],
          ]}
        />
        <P>
          The unknown-field warning currently prints a literal <C>{"{key}"}</C> instead of the field
          name, so compare your keys with the known list above to find it.
        </P>
        <P>Know the checks the tool gets wrong or does not make:</P>
        <List>
          <Item>
            <C>image_data</C> (raw SVG, used by OpenSea) is not recognized: metadata that uses it instead
            of <C>image</C> gets a missing-image error.
          </Item>
          <Item>
            An <C>animation_url</C> without a file extension, such as{" "}
            <C>https://example.com/animation/1</C>, gets a warning about the extension{" "}
            <C>.com/animation/1</C>. It can be ignored if the server sends the right content type.
          </Item>
          <Item>
            ERC-1155 fields such as <C>decimals</C> and <C>localization</C> are reported as unknown.
          </Item>
          <Item>
            The tool does not open the image or animation URLs, so a dead link passes.
          </Item>
        </List>
      </Section>

      <Section title="Fetching from a URI and privacy">
        <P>
          In URI mode an <C>ipfs://</C> URI is rewritten to <C>https://ipfs.io/ipfs/</C> plus the rest of
          the path; any other value is fetched as typed. <C>ar://</C> is not rewritten, so use the{" "}
          <C>https://arweave.net/</C> URL instead. A server error is reported as, for example,{" "}
          <C>HTTP 404: Not Found</C>. The request comes from your browser, so the server must allow
          cross-origin requests, and that server (or ipfs.io) sees your IP address and the URL. For a{" "}
          <C>data:application/json;base64,...</C> URI, decode it with the{" "}
          <ToolLink id="base64-text">Base64 decoder</ToolLink> and paste the JSON.
        </P>
        <P>
          In JSON mode nothing leaves your browser. To tidy the JSON first, use the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink>; to produce URIs and a data URI for
          finished metadata, see the <ToolLink id="token-uri-generator">token URI generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What fields does NFT metadata need?",
      answer:
        "ERC-721 and ERC-1155 describe name, description and image. Marketplaces also read attributes (an array of trait_type and value), external_url, animation_url and background_color from the OpenSea metadata standard. The validator requires name, description and image and scores the rest.",
    },
    {
      question: "Why is my score below 100% even though there are no errors?",
      answer:
        "The score adds points for each field that is present: 20 each for name, description and image, 15 for attributes, 10 each for external_url and animation_url, and 5 for background_color. Missing optional fields lower the score without causing errors.",
    },
    {
      question: "Should the image use ipfs:// or https://?",
      answer:
        "Both are accepted. ipfs:// ties the image to its content hash and works with any IPFS gateway, which is why most collections use it. An https:// URL depends on that server staying online. A bare CID without ipfs:// is rejected.",
    },
    {
      question: "Why does background_color with # give a warning?",
      answer:
        "OpenSea's standard defines background_color as six hexadecimal characters without a leading #, for example 0F172A.",
    },
    {
      question: "Can it validate metadata straight from my contract?",
      answer:
        "Not directly: it does not call the contract. Read tokenURI(tokenId) with a block explorer or cast call, then paste the URI in URI Input mode. For data: URIs returned by on-chain metadata, decode the base64 part and paste the JSON.",
    },
  ],
};
