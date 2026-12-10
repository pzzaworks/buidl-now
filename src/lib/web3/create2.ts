import { concat, getAddress, keccak256, type Address, type Hex } from "viem";

// CREATE2 address derivation, EIP-1014 (https://eips.ethereum.org/EIPS/eip-1014):
//   address = keccak256(0xff ++ deployer ++ salt ++ keccak256(init_code))[12:]
// 1 + 20 + 32 + 32 = 85 bytes are hashed and the last 20 bytes of the hash are
// the address.

export type Create2InputErrorCode =
  | "saltInvalid"
  | "initCodeInvalid"
  | "initCodeHashInvalid";

export class Create2InputError extends Error {
  constructor(readonly code: Create2InputErrorCode, message: string) {
    super(message);
  }
}

const maxUint256 = (1n << 256n) - 1n;

/**
 * A salt as 32 bytes: a 0x-prefixed 64-digit hex value as is, or a decimal
 * number left-padded to 32 bytes (the same as `bytes32(uint256(n))`).
 */
export function normalizeSalt(input: string): Hex {
  const salt = input.trim();
  if (/^0x[0-9a-fA-F]{64}$/.test(salt)) {
    return salt.toLowerCase() as Hex;
  }
  if (/^\d+$/.test(salt)) {
    const value = BigInt(salt);
    if (value <= maxUint256) {
      return `0x${value.toString(16).padStart(64, "0")}`;
    }
  }
  throw new Create2InputError(
    "saltInvalid",
    "Salt must be 32 bytes of hex (0x + 64 hex digits) or a decimal number below 2^256.",
  );
}

/** keccak256 of creation bytecode (constructor code plus ABI-encoded constructor arguments). */
export function hashInitCode(initCode: string): Hex {
  const code = initCode.trim();
  if (!/^0x([0-9a-fA-F]{2})*$/.test(code)) {
    throw new Create2InputError(
      "initCodeInvalid",
      "Init code must be 0x followed by an even number of hex digits.",
    );
  }
  return keccak256(code as Hex);
}

export function normalizeInitCodeHash(input: string): Hex {
  const hash = input.trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
    throw new Create2InputError(
      "initCodeHashInvalid",
      "Init code hash must be 32 bytes: 0x followed by 64 hex digits.",
    );
  }
  return hash.toLowerCase() as Hex;
}

export interface Create2Result {
  /** EIP-55 checksummed address. */
  address: Address;
  /** The 85 hashed bytes: 0xff ++ deployer ++ salt ++ initCodeHash. */
  preimage: Hex;
  /** keccak256(preimage); the address is its last 20 bytes. */
  hash: Hex;
}

export function computeCreate2Address({
  deployer,
  salt,
  initCodeHash,
}: {
  deployer: Address;
  salt: Hex;
  initCodeHash: Hex;
}): Create2Result {
  const preimage = concat(["0xff", deployer, salt, initCodeHash]);
  const hash = keccak256(preimage);
  return { address: getAddress(`0x${hash.slice(-40)}`), preimage, hash };
}
