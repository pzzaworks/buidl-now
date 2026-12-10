import { getAddress, isAddress, maxUint256, type Address } from "viem";
import { hashEip712, type Eip712Hashes } from "./eip712";

// EIP-2612 permit typed data (https://eips.ethereum.org/EIPS/eip-2612). The
// token verifies a signature over the EIP-712 digest of
//   Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
// in the domain EIP712Domain(string name,string version,uint256 chainId,address verifyingContract).
// This module only builds and hashes that typed data; signing is left to a
// wallet, so it never handles a private key.

export const permitTypes = {
  EIP712Domain: [
    { name: "name", type: "string" },
    { name: "version", type: "string" },
    { name: "chainId", type: "uint256" },
    { name: "verifyingContract", type: "address" },
  ],
  Permit: [
    { name: "owner", type: "address" },
    { name: "spender", type: "address" },
    { name: "value", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
} as const;

/** Form values, all as typed. */
export interface PermitInput {
  name: string;
  version: string;
  chainId: string;
  verifyingContract: string;
  owner: string;
  spender: string;
  value: string;
  nonce: string;
  deadline: string;
}

export type PermitField = keyof PermitInput;

export type PermitErrorKind = "empty" | "address" | "uint256" | "chainId";

export class PermitInputError extends Error {
  constructor(
    readonly field: PermitField,
    readonly kind: PermitErrorKind,
  ) {
    super(`Invalid ${field} (${kind})`);
  }
}

/** The JSON payload of eth_signTypedData_v4; uint256 values as decimal strings. */
export interface PermitTypedData {
  types: typeof permitTypes;
  primaryType: "Permit";
  domain: { name: string; version: string; chainId: number; verifyingContract: Address };
  message: { owner: Address; spender: Address; value: string; nonce: string; deadline: string };
}

function address(input: PermitInput, field: PermitField): Address {
  const value = input[field].trim();
  if (!isAddress(value, { strict: false })) throw new PermitInputError(field, "address");
  // A mixed-case address must carry a valid EIP-55 checksum.
  if (value !== value.toLowerCase() && value.slice(2) !== value.slice(2).toUpperCase() && !isAddress(value)) {
    throw new PermitInputError(field, "address");
  }
  return getAddress(value);
}

function uint256(input: PermitInput, field: PermitField): string {
  const value = input[field].trim();
  if (!/^\d+$/.test(value) || BigInt(value) > maxUint256) throw new PermitInputError(field, "uint256");
  return BigInt(value).toString();
}

/** Validates the form and returns the typed data to sign. */
export function buildPermitTypedData(input: PermitInput): PermitTypedData {
  // Name and version are hashed byte for byte, so they are not trimmed.
  if (input.name === "") throw new PermitInputError("name", "empty");
  if (input.version === "") throw new PermitInputError("version", "empty");
  const chainId = input.chainId.trim();
  if (!/^\d+$/.test(chainId) || !Number.isSafeInteger(Number(chainId)) || Number(chainId) === 0) {
    throw new PermitInputError("chainId", "chainId");
  }

  return {
    types: permitTypes,
    primaryType: "Permit",
    domain: {
      name: input.name,
      version: input.version,
      chainId: Number(chainId),
      verifyingContract: address(input, "verifyingContract"),
    },
    message: {
      owner: address(input, "owner"),
      spender: address(input, "spender"),
      value: uint256(input, "value"),
      nonce: uint256(input, "nonce"),
      deadline: uint256(input, "deadline"),
    },
  };
}

/** Domain separator, Permit struct hash and the EIP-712 digest the owner signs. */
export function hashPermit(typedData: PermitTypedData): Eip712Hashes {
  return hashEip712({
    domain: typedData.domain,
    types: typedData.types,
    primaryType: typedData.primaryType,
    message: typedData.message,
  });
}

/** A viem snippet that signs `typedData` with a connected wallet and submits permit(). */
export function permitSigningSnippet(typedData: PermitTypedData): string {
  const { domain, message } = typedData;
  return `// npm install viem
import { createWalletClient, custom, parseAbi, parseSignature } from 'viem';

// The owner signs in their own wallet (eth_signTypedData_v4); no private key is handled here.
const wallet = createWalletClient({ transport: custom(window.ethereum) });
const [account] = await wallet.requestAddresses(); // must be ${message.owner}

const signature = await wallet.signTypedData({
  account,
  domain: {
    name: ${JSON.stringify(domain.name)},
    version: ${JSON.stringify(domain.version)},
    chainId: ${domain.chainId},
    verifyingContract: '${domain.verifyingContract}',
  },
  types: {
    Permit: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'nonce', type: 'uint256' },
      { name: 'deadline', type: 'uint256' },
    ],
  },
  primaryType: 'Permit',
  message: {
    owner: '${message.owner}',
    spender: '${message.spender}',
    value: ${message.value}n,
    nonce: ${message.nonce}n,
    deadline: ${message.deadline}n,
  },
});

// permit() takes the signature split into v, r and s.
const { r, s, yParity } = parseSignature(signature);
const v = 27 + yParity;

// Anyone (usually the spender) can now submit it on chain ${domain.chainId}:
await wallet.writeContract({
  account,
  address: '${domain.verifyingContract}',
  abi: parseAbi([
    'function permit(address owner, address spender, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s)',
  ]),
  functionName: 'permit',
  args: ['${message.owner}', '${message.spender}', ${message.value}n, ${message.deadline}n, v, r, s],
  chain: null,
});`;
}
