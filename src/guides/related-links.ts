// Contextual links from tool pages that have no long-form guide to the pages
// that cover the same task in depth, so near-duplicate tools point at the
// strongest page for a query instead of competing with it. Like the guides,
// anchors are written per locale; a locale without entries shows no links.
// Paths are locale-agnostic ("/tools/<id>", "/web3").

export interface RelatedLink {
  href: string;
  anchor: string;
}

const relatedLinks: Partial<Record<string, Partial<Record<string, RelatedLink[]>>>> = {
  en: {
    "base64-text": [{ href: "/tools/rot13", anchor: "Decode ROT13" }],
    "block-timestamp-converter": [
      { href: "/tools/epoch-converter", anchor: "Unix timestamp converter" },
    ],
    "bytecode-differ": [
      { href: "/tools/proxy-implementation-checker", anchor: "Find the implementation first" },
      { href: "/tools/diff-viewer", anchor: "Line diff for source code" },
    ],
    "cron-generator": [{ href: "/tools/cron-parser", anchor: "Check the next run times" }],
    "crontab-guru": [
      { href: "/tools/cron-parser", anchor: "Cron parser with next run times and syntax guide" },
    ],
    "delegatecall-analyzer": [
      { href: "/tools/proxy-implementation-checker", anchor: "Proxy implementation checker" },
      { href: "/tools/contract-storage-slot", anchor: "Storage slot calculator" },
    ],
    "diff-viewer": [
      {
        href: "/tools/text-comparer",
        anchor: "Compare two texts word by word or character by character",
      },
      { href: "/tools/list-comparer", anchor: "Compare two lists where order does not matter" },
    ],
    "erc20-permit-generator": [
      { href: "/tools/eip712-hasher", anchor: "Inspect the EIP-712 digest" },
    ],
    "hex-text": [{ href: "/tools/binary-text", anchor: "Binary decoder" }],
    "html-formatter": [{ href: "/tools/xml-formatter", anchor: "Format XML" }],
    "json-path": [{ href: "/tools/json-formatter", anchor: "Format JSON first" }],
    "json-yaml": [{ href: "/tools/json-formatter", anchor: "JSON formatter" }],
    "jwt-decoder": [
      { href: "/tools/epoch-converter", anchor: "Convert exp and iat timestamps" },
    ],
    "keccak-hash": [
      { href: "/tools/create2-address-predictor", anchor: "CREATE2 address calculator" },
    ],
    "line-sorter": [{ href: "/tools/list-comparer", anchor: "List compare" }],
    "method-id-finder": [
      { href: "/tools/revert-reason-decoder", anchor: "Revert reason decoder" },
    ],
    "morse-code": [{ href: "/tools/rot13", anchor: "ROT13 decoder" }],
    "multi-chain-address-deriver": [
      { href: "/tools/mnemonic-generator", anchor: "Validate a BIP39 mnemonic" },
    ],
    "nanoid-generator": [{ href: "/tools/uuid-generator", anchor: "UUID generator" }],
    "nft-metadata-validator": [
      { href: "/tools/json-formatter", anchor: "Validate JSON syntax" },
    ],
    "number-base": [{ href: "/tools/binary-text", anchor: "Binary to text" }],
    "private-key-to-address": [
      { href: "/tools/mnemonic-generator", anchor: "BIP39 mnemonic generator" },
    ],
    "random-string-generator": [{ href: "/tools/uuid-generator", anchor: "Random UUIDs" }],
    "remove-duplicates": [
      { href: "/tools/list-comparer", anchor: "Find items missing from a list" },
    ],
    "signature-verifier": [{ href: "/tools/eip712-hasher", anchor: "EIP-712 hash calculator" }],
    "transaction-decoder": [
      { href: "/tools/revert-reason-decoder", anchor: "Decode why it reverted" },
    ],
    "whitespace-remover": [{ href: "/tools/text-comparer", anchor: "Text compare" }],
    "xml-json": [{ href: "/tools/xml-formatter", anchor: "Format XML online" }],
  },
  es: {
    "nanoid-generator": [
      { href: "/tools/password-generator", anchor: "Contraseñas aleatorias" },
    ],
    "random-string-generator": [
      { href: "/tools/password-generator", anchor: "Generador de contraseñas" },
    ],
  },
};

export function getRelatedLinks(locale: string, toolId: string): RelatedLink[] {
  return relatedLinks[locale]?.[toolId] ?? [];
}
