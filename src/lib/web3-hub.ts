import type { GuideFaq } from "@/guides/types";

// English copy of the /web3 hub (src/app/[locale]/web3/page.tsx). Every tool of
// the "web3" category appears in exactly one group (checked by a test), so a
// new Web3 tool cannot silently miss the hub.

export interface HubToolEntry {
  id: string;
  /** Link text: a descriptive anchor, not just the tool name. */
  anchor: string;
  /** The question the tool answers, in one sentence. */
  summary: string;
}

export interface HubGroup {
  title: string;
  tools: HubToolEntry[];
  note?: string;
}

export const web3HubGroups: HubGroup[] = [
  {
    title: "Smart contract tools",
    tools: [
      { id: "function-selector", anchor: "Function selector calculator", summary: "Get the 4-byte selector of a Solidity function signature." },
      { id: "abi-encoder", anchor: "ABI encoder and decoder", summary: "Encode arguments into calldata, or decode calldata back into values." },
      { id: "event-topic", anchor: "Event topic calculator", summary: "Compute topic0, the hash of an event signature that logs are filtered by." },
      { id: "method-id-finder", anchor: "method ID finder", summary: "Find which function signatures match a 4-byte method ID; the search opens on 4byte.directory." },
      { id: "contract-storage-slot", anchor: "storage slot calculator", summary: "Find the slot of a mapping value, a nested mapping entry or a dynamic array element." },
      { id: "proxy-implementation-checker", anchor: "proxy implementation checker", summary: "Read the implementation, admin and beacon of EIP-1967, EIP-1822, beacon and ERC-1167 proxies." },
      { id: "create2-address-predictor", anchor: "CREATE2 address calculator", summary: "Compute the address a factory will deploy to, with every hashing step shown." },
      { id: "contract-size-calculator", anchor: "Contract size calculator", summary: "Check bytecode against the 24,576-byte contract size limit of EIP-170." },
    ],
  },
  {
    title: "Encoding, hashing and signatures",
    tools: [
      { id: "keccak-hash", anchor: "Keccak-256 hash calculator", summary: "Hash text or hex with Keccak-256, the hash Ethereum uses everywhere." },
      { id: "eip712-hasher", anchor: "EIP-712 hash calculator", summary: "Get the domain separator, struct hash and final digest of EIP-712 typed data." },
      { id: "ecdsa-signature", anchor: "ECDSA signature parser", summary: "Split a 65-byte signature into the r, s and v values that contracts take." },
      { id: "signature-verifier", anchor: "Signature verifier", summary: "Recover the signer of a signed message (personal_sign) and compare it with an address." },
    ],
  },
  {
    title: "Addresses and keys",
    tools: [
      { id: "address-checksum", anchor: "EIP-55 address checksum", summary: "Convert an address to its mixed-case checksummed form, or check one." },
      { id: "ens-resolver", anchor: "ENS name resolver", summary: "Resolve an ENS name such as vitalik.eth to its Ethereum address." },
      { id: "private-key-to-address", anchor: "private key to address", summary: "Derive the Ethereum address of a private key." },
      { id: "multi-chain-address-deriver", anchor: "Multi-chain address deriver", summary: "Derive EVM addresses from a private key or a mnemonic and derivation path." },
      { id: "mnemonic-generator", anchor: "BIP39 mnemonic generator and validator", summary: "Generate a test mnemonic, or check a phrase's words and checksum." },
    ],
    note: "Never paste a private key or seed phrase that controls real funds into any website, this one included. Use throwaway test keys and the well-known test mnemonics.",
  },
  {
    title: "Transactions, gas and units",
    tools: [
      { id: "transaction-decoder", anchor: "Transaction decoder", summary: "Decode a raw signed transaction into its fields: to, value, gas, fees and data." },
      { id: "gas-estimator", anchor: "Gas cost estimator", summary: "Estimate a transaction's cost in ETH and USD from a gas price and ETH price you enter." },
      { id: "eth-unit-converter", anchor: "ETH unit converter", summary: "Convert between wei, gwei and ETH." },
      { id: "token-decimals-converter", anchor: "Token decimals converter", summary: "Convert between a human-readable token amount and its raw integer amount." },
    ],
  },
  {
    title: "Testing and debugging",
    tools: [
      { id: "foundry-cheatcode-generator", anchor: "Foundry cheatcode generator", summary: "Generate vm.prank, vm.deal, vm.warp and other Foundry test cheatcodes." },
      { id: "block-timestamp-converter", anchor: "Block number and timestamp converter", summary: "Estimate a block number from a time, or a time from a block number, using each chain's average block time." },
      { id: "revert-reason-decoder", anchor: "revert reason decoder", summary: "Decode Error(string), Panic(uint256) and custom errors from revert data or a failed transaction." },
      { id: "trace-visualizer", anchor: "Transaction trace visualizer", summary: "Draw a transaction's call tree from debug_traceTransaction on an RPC you provide." },
    ],
  },
  {
    title: "Security and upgrades",
    tools: [
      { id: "bytecode-differ", anchor: "Bytecode differ", summary: "Compare two bytecodes, pasted or read from two addresses through an RPC." },
      { id: "access-control-visualizer", anchor: "Access control visualizer", summary: "Paste an ABI, or read a deployed contract over RPC, to see its owner, roles, role admins and privileged functions." },
      { id: "delegatecall-analyzer", anchor: "Delegatecall storage analyzer", summary: "Check that a proxy and its implementation use compatible storage layouts." },
    ],
  },
  {
    title: "Tokens, NFTs, DeFi and governance",
    tools: [
      { id: "erc20-permit-generator", anchor: "ERC-20 permit (EIP-2612) typed data", summary: "Build the EIP-2612 Permit typed data and its EIP-712 digest for a wallet to sign. It never asks for a private key." },
      { id: "nft-metadata-validator", anchor: "NFT metadata validator", summary: "Check NFT metadata JSON, pasted or fetched from a token URI, against common standards." },
      { id: "token-uri-generator", anchor: "Token URI generator", summary: "Build token URIs for IPFS, Arweave and data URIs." },
      { id: "uniswap-price-calculator", anchor: "Uniswap price calculator", summary: "Calculate pool prices, slippage and impermanent loss." },
      { id: "token-launch-calculator", anchor: "Token launch calculator", summary: "Work out the numbers for creating a liquidity pool at launch." },
      { id: "timelock-transaction-builder", anchor: "Timelock transaction builder", summary: "Build calldata and an execution time for a timelock governance proposal." },
      { id: "safe-batch-builder", anchor: "Safe batch transaction builder", summary: "Build a batch of transactions for a Safe multisig." },
    ],
  },
];

export interface HubTask {
  title: string;
  steps: { id: string; text: string }[];
}

// Task-led paths: tools chained in the order a developer uses them.
export const web3HubTasks: HubTask[] = [
  {
    title: "Debug a failed transaction",
    steps: [
      { id: "transaction-decoder", text: "Decode what was sent: the raw transaction in the transaction decoder, or just the calldata in the ABI decoder." },
      { id: "revert-reason-decoder", text: "Recover the error with the revert reason decoder: paste the revert data, or give the transaction hash and an RPC URL to replay the call." },
      { id: "trace-visualizer", text: "To see which inner call failed, draw the call tree with the trace visualizer. Your RPC must support debug_traceTransaction." },
    ],
  },
  {
    title: "Verify a proxy upgrade",
    steps: [
      { id: "proxy-implementation-checker", text: "Read the proxy's current implementation, admin and beacon with the proxy implementation checker." },
      { id: "bytecode-differ", text: "Compare the implementation's deployed bytecode with the build you expect in the bytecode differ." },
      { id: "delegatecall-analyzer", text: "Before the next upgrade, check that the new storage layout keeps the old one with the delegatecall storage analyzer." },
    ],
  },
  {
    title: "Prepare a gasless approval",
    steps: [
      { id: "eip712-hasher", text: "Write the EIP-2612 Permit typed data with the token's real domain (name, version, chain ID, token address) and compute the digest the wallet signs with the EIP-712 hash calculator." },
      { id: "ecdsa-signature", text: "After signing, split the 65-byte signature into the v, r and s that permit() takes with the ECDSA signature parser." },
    ],
  },
  {
    title: "Deploy to the same address on every chain",
    steps: [
      { id: "create2-address-predictor", text: "Compute the address with the CREATE2 address calculator from the factory, the salt and the init code. It is the same on every chain where the same factory is deployed at the same address." },
      { id: "contract-size-calculator", text: "Check the bytecode against the 24 KB limit with the contract size calculator before you deploy." },
    ],
  },
];

export type RunsWhere = "browser" | "rpc" | "url" | "server";

// What runs where, checked against the tool sources: every tool not listed
// here computes in the browser without a network request.
export const web3NetworkUse: { id: string; where: RunsWhere; detail: string }[] = [
  { id: "proxy-implementation-checker", where: "rpc", detail: "Reads code and storage through the RPC URL in the form (a public Ethereum mainnet endpoint by default), from your browser." },
  { id: "revert-reason-decoder", where: "rpc", detail: "Transaction mode only: fetches the receipt and transaction and replays the call through the RPC URL you enter. Revert data mode makes no request." },
  { id: "trace-visualizer", where: "rpc", detail: "Calls debug_traceTransaction on the RPC URL you enter, from your browser." },
  { id: "bytecode-differ", where: "rpc", detail: "Address mode only: reads both contracts' code with eth_getCode through the RPC URL you enter." },
  { id: "access-control-visualizer", where: "rpc", detail: "Address mode only: reads the contract's code, proxy slots and owner and role functions through the RPC URL in the form (a public Ethereum mainnet endpoint by default), from your browser." },
  { id: "nft-metadata-validator", where: "url", detail: "URI mode fetches the metadata URL you give it from your browser; ipfs:// links go through the ipfs.io gateway." },
  { id: "ens-resolver", where: "server", detail: "Without a custom RPC, the name is resolved by a Buidl Now! server route that queries public Ethereum RPC endpoints. With your own RPC URL, the browser queries it directly." },
];

export const web3HubFaqs: GuideFaq[] = [
  {
    question: "Are these Web3 tools free and do they need a wallet?",
    answer:
      "Yes, they are free and need no account. None of them asks you to connect a wallet: tools that need chain data read it through an RPC URL instead.",
  },
  {
    question: "Do the tools send my data to a server?",
    answer:
      "Most tools compute in your browser and do not send what you type. The proxy checker, the revert decoder's transaction mode, the trace visualizer and the address modes of the bytecode differ and the access control visualizer send JSON-RPC requests from your browser to the RPC URL you enter. The NFT metadata validator fetches the URL you give it, and the ENS resolver uses a Buidl Now! server route unless you enter your own RPC. The site also loads an analytics script.",
  },
  {
    question: "Is it safe to paste a private key or seed phrase?",
    answer:
      "Not one that controls real funds, on any website. The key and mnemonic tools compute locally, but a browser extension, a compromised device or a fake copy of a page can read what you paste. Use throwaway test keys and the well-known test mnemonics.",
  },
  {
    question: "Which chains are supported?",
    answer:
      "Computed values such as selectors, ABI data, hashes, CREATE2 addresses and storage slots are the same on every EVM chain. Tools that read the chain work on whichever chain your RPC URL points to; the proxy checker starts with an Ethereum mainnet endpoint and shows explorer links only for chains it knows. The block timestamp converter uses average block times for a fixed list of chains, so its results are estimates.",
  },
  {
    question: "How do I find a function or error by its method ID?",
    answer:
      "Enter the 4-byte ID in the method ID finder: it opens the matching signatures on 4byte.directory, a public signature database. Several signatures can share one selector, so confirm a match by hashing it with the function selector calculator. For revert data, the revert reason decoder recognizes Error(string) and Panic(uint256) by their selectors and decodes custom errors whose signature you paste.",
  },
  {
    question: "Are the tools open source?",
    answer: "Yes. The source code of the whole site, these tools included, is public on GitHub under the MIT license.",
  },
];
