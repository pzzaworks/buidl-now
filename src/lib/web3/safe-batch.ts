import { isAddress, isHex, keccak256, maxUint256, stringToBytes, type Hex } from "viem";

// Batch files for Safe's Transaction Builder app.
//
// The format and the checksum follow the app's source, safe-global/safe-react-apps
// (apps/tx-builder): src/typings/models.ts (BatchFile), src/lib/checksum.ts
// (calculateChecksum) and src/store/transactionLibraryContext.tsx
// (generateBatchFile, which this mirrors field for field).

/** Version of the Transaction Builder app (apps/tx-builder/package.json) whose format this follows. */
export const SAFE_TX_BUILDER_VERSION = "1.18.3";

export interface SafeBatchTransaction {
  to: string;
  value: string;
  data: string;
  contractMethod: null;
  contractInputsValues: null;
}

export interface SafeBatchFileMeta {
  name: string;
  description: string;
  txBuilderVersion: string;
  createdFromSafeAddress: string;
  createdFromOwnerAddress: string;
  checksum?: string;
}

export interface SafeBatchFile {
  version: string;
  chainId: string;
  createdAt: number;
  meta: SafeBatchFileMeta;
  transactions: SafeBatchTransaction[];
}

/** Any value JSON.parse can return, plus undefined (serialised as null, like the app). */
export type ChecksumJson =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly ChecksumJson[]
  | { readonly [key: string]: ChecksumJson };

// JSON.stringify drops undefined properties; the app maps them to null so the
// checksum survives a save and reload. Same here.
const stringifyReplacer = (_key: string, value: unknown) => (value === undefined ? null : value);

function isJsonArray(json: ChecksumJson): json is readonly ChecksumJson[] {
  return Array.isArray(json);
}

/**
 * Byte-for-byte port of serializeJSONObject from apps/tx-builder/src/lib/checksum.ts:
 * objects become `{` + JSON of their sorted keys + each value followed by `,` + `}`,
 * arrays become `[` + comma-joined values + `]`, everything else JSON.stringify.
 */
export function serializeForChecksum(json: ChecksumJson): string {
  if (isJsonArray(json)) {
    return `[${json.map((element) => serializeForChecksum(element)).join(",")}]`;
  }
  if (typeof json === "object" && json !== null) {
    const keys = Object.keys(json).sort();
    let acc = `{${JSON.stringify(keys, stringifyReplacer)}`;
    for (const key of keys) {
      acc += `${serializeForChecksum(json[key])},`;
    }
    return `${acc}}`;
  }
  return `${JSON.stringify(json, stringifyReplacer)}`;
}

/**
 * The Transaction Builder's checksum: keccak256 of the serialised batch with
 * meta.name set to null (web3.utils.sha3 of the UTF-8 string). On import the
 * app deletes meta.checksum and recomputes this; a mismatch shows the
 * "changed properties" warning. Pass the file without its checksum.
 */
export function calculateSafeBatchChecksum(batch: {
  readonly meta: { readonly [key: string]: ChecksumJson };
  readonly [key: string]: ChecksumJson;
}): Hex {
  const serialized = serializeForChecksum({ ...batch, meta: { ...batch.meta, name: null } });
  return keccak256(stringToBytes(serialized));
}

/** A positive decimal chain ID without leading zeros, e.g. "1" or "11155111". */
export function isValidChainId(chainId: string): boolean {
  return /^[1-9]\d*$/.test(chainId);
}

/** A wei amount: a decimal integer string from 0 to 2^256 - 1. */
export function isValidWei(value: string): boolean {
  return /^(?:0|[1-9]\d*)$/.test(value) && BigInt(value) <= maxUint256;
}

/** Calldata: 0x followed by an even number of hex digits ("0x" for none). */
export function isValidCalldata(data: string): boolean {
  return isHex(data, { strict: true }) && data.length % 2 === 0;
}

export function isValidAddress(address: string): boolean {
  return isAddress(address);
}

export interface SafeBatchInput {
  chainId: string;
  createdAt: number;
  name: string;
  description: string;
  transactions: { to: string; value: string; data: string }[];
}

/** Builds the batch file in the app's field order and adds meta.checksum. */
export function buildSafeBatchFile(input: SafeBatchInput): SafeBatchFile {
  const batch: SafeBatchFile = {
    version: "1.0",
    chainId: input.chainId,
    createdAt: input.createdAt,
    meta: {
      name: input.name,
      description: input.description,
      txBuilderVersion: SAFE_TX_BUILDER_VERSION,
      createdFromSafeAddress: "",
      createdFromOwnerAddress: "",
    },
    transactions: input.transactions.map((tx) => ({
      to: tx.to,
      value: tx.value,
      data: tx.data,
      contractMethod: null,
      contractInputsValues: null,
    })),
  };
  return { ...batch, meta: { ...batch.meta, checksum: calculateSafeBatchChecksum(toChecksumJson(batch)) } };
}

/** Views the typed file as plain JSON for the checksum. */
function toChecksumJson(batch: SafeBatchFile) {
  return {
    version: batch.version,
    chainId: batch.chainId,
    createdAt: batch.createdAt,
    meta: { ...batch.meta },
    transactions: batch.transactions.map((tx) => ({ ...tx })),
  };
}
