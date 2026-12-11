// The Web3 tools that make network requests, and where each request goes,
// checked against the tool sources: every tool not listed here computes in the
// browser without a network request. The footer privacy note is built from
// this list, so it cannot drift from the tools.

export type RunsWhere = "browser" | "rpc" | "url" | "server";

export const web3NetworkUse: { id: string; where: RunsWhere; detail: string }[] = [
  { id: "proxy-implementation-checker", where: "rpc", detail: "Reads code and storage through the RPC URL in the form (a public Ethereum mainnet endpoint by default), from your browser." },
  { id: "revert-reason-decoder", where: "rpc", detail: "Transaction mode only: fetches the receipt and transaction and replays the call through the RPC URL you enter. Revert data mode makes no request." },
  { id: "trace-visualizer", where: "rpc", detail: "Calls debug_traceTransaction on the RPC URL you enter, from your browser." },
  { id: "bytecode-differ", where: "rpc", detail: "Address mode only: reads both contracts' code with eth_getCode through the RPC URL you enter." },
  { id: "access-control-visualizer", where: "rpc", detail: "Address mode only: reads the contract's code, proxy slots and owner and role functions through the RPC URL in the form (a public Ethereum mainnet endpoint by default), from your browser." },
  { id: "nft-metadata-validator", where: "url", detail: "URI mode fetches the metadata URL you give it from your browser; ipfs:// links go through the ipfs.io gateway." },
  { id: "ens-resolver", where: "server", detail: "Without a custom RPC, the name is resolved by a Buidl Now! server route that queries public Ethereum RPC endpoints. With your own RPC URL, the browser queries it directly." },
];
