import type { Hex } from "viem";

/** Order n of the secp256k1 group. */
export const SECP256K1_N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;

/** Largest s allowed by EIP-2 (low-s rule): floor(n / 2). */
export const SECP256K1_HALF_N = SECP256K1_N / 2n;

const TOP_BIT = 1n << 255n;

export type YParity = 0 | 1;

/** How the recovery value of a signature was encoded. */
export type Recovery =
  /** v = 27 or 28, as in personal_sign, EIP-712 and Solidity's ecrecover. */
  | { kind: "legacy"; yParity: YParity }
  /** v = 0 or 1, the raw y parity (recovery id). */
  | { kind: "raw"; yParity: YParity }
  /** v = chainId * 2 + 35 + yParity (EIP-155 legacy transactions). */
  | { kind: "eip155"; yParity: YParity; chainId: number }
  /** EIP-2098 compact signature: y parity in the top bit of the second word. */
  | { kind: "compact"; yParity: YParity }
  /** Any other v value: no y parity can be derived. */
  | { kind: "invalid" };

export interface ParsedEcdsaSignature {
  /** 65-byte r || s || v, or 64-byte EIP-2098 r || yParityAndS. */
  format: "rsv" | "compact";
  r: Hex;
  s: Hex;
  /** The v byte, or 27 + yParity for a compact signature. */
  v: number;
  /** The raw second word of a compact signature. */
  yParityAndS?: Hex;
  recovery: Recovery;
  /** r and s are both in [1, n - 1]. */
  inRange: boolean;
  /** s > n / 2, which EIP-2 forbids (signature malleability). */
  highS: boolean;
  /**
   * The equivalent low-s signature in the same format (s' = n - s, y parity flipped),
   * when s is high and the y parity is known.
   */
  lowSSignature?: Hex;
}

export class SignatureParseError extends Error {
  constructor(readonly reason: "hex" | "length") {
    super(reason === "hex" ? "Invalid hex string" : "Signature must be 64 or 65 bytes");
    this.name = "SignatureParseError";
  }
}

const toWord = (value: bigint): string => value.toString(16).padStart(64, "0");

function recoveryFromV(v: number): Recovery {
  if (v === 27 || v === 28) return { kind: "legacy", yParity: v === 27 ? 0 : 1 };
  if (v === 0 || v === 1) return { kind: "raw", yParity: v };
  // EIP-155: only v >= 35 encodes a chain id. Values 2 to 26 and 29 to 34 are not valid.
  if (v >= 35) return { kind: "eip155", yParity: ((v - 35) & 1) as YParity, chainId: (v - 35) >> 1 };
  return { kind: "invalid" };
}

/** The v byte that encodes the opposite y parity in the same style. */
function flippedV(v: number, recovery: Recovery): number | undefined {
  switch (recovery.kind) {
    case "legacy":
      return v === 27 ? 28 : 27;
    case "raw":
      return v === 0 ? 1 : 0;
    case "eip155":
      return recovery.yParity === 0 ? v + 1 : v - 1;
    default:
      return undefined;
  }
}

/**
 * Splits a 65-byte (r, s, v) or 64-byte EIP-2098 (r, yParityAndS) signature. The 0x
 * prefix is optional and surrounding whitespace is ignored.
 */
export function parseEcdsaSignature(input: string): ParsedEcdsaSignature {
  let hex = input.trim();
  if (hex.startsWith("0x")) hex = hex.slice(2);
  if (!/^[0-9a-fA-F]+$/.test(hex)) throw new SignatureParseError("hex");
  if (hex.length !== 128 && hex.length !== 130) throw new SignatureParseError("length");
  hex = hex.toLowerCase();

  const r = BigInt(`0x${hex.slice(0, 64)}`);
  const second = BigInt(`0x${hex.slice(64, 128)}`);

  if (hex.length === 128) {
    // EIP-2098: the top bit of the second word is the y parity, the rest is s.
    const yParity: YParity = second & TOP_BIT ? 1 : 0;
    const s = second & (TOP_BIT - 1n);
    const highS = s > SECP256K1_HALF_N && s < SECP256K1_N;
    const lowS = SECP256K1_N - s;
    return {
      format: "compact",
      r: `0x${toWord(r)}`,
      s: `0x${toWord(s)}`,
      v: 27 + yParity,
      yParityAndS: `0x${toWord(second)}`,
      recovery: { kind: "compact", yParity },
      inRange: r > 0n && r < SECP256K1_N && s > 0n && s < SECP256K1_N,
      highS,
      lowSSignature: highS
        ? `0x${toWord(r)}${toWord(yParity === 0 ? lowS | TOP_BIT : lowS)}`
        : undefined,
    };
  }

  const v = parseInt(hex.slice(128, 130), 16);
  const recovery = recoveryFromV(v);
  const s = second;
  const highS = s > SECP256K1_HALF_N && s < SECP256K1_N;
  const lowV = highS ? flippedV(v, recovery) : undefined;
  return {
    format: "rsv",
    r: `0x${toWord(r)}`,
    s: `0x${toWord(s)}`,
    v,
    recovery,
    inRange: r > 0n && r < SECP256K1_N && s > 0n && s < SECP256K1_N,
    highS,
    lowSSignature:
      lowV === undefined
        ? undefined
        : `0x${toWord(r)}${toWord(SECP256K1_N - s)}${lowV.toString(16).padStart(2, "0")}`,
  };
}
