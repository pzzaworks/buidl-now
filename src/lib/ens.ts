import { createPublicClient, http, type Address } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

// DNS caps a full name at 253 characters; anything longer is not a valid ENS name.
const ENS_NAME_MAX_LENGTH = 253;

export type EnsNameCheck =
  | { ok: true; name: string }
  | { ok: false; reason: "empty" | "tooLong" | "notEth" }
  /** `detail` is the normalizer's explanation, e.g. "underscore allowed only at start". */
  | { ok: false; reason: "invalid"; detail: string };

/**
 * Normalizes a name with ENSIP-15 and checks that the result is a `.eth` name.
 * The suffix is checked after normalization, so `nick.ETH` becomes `nick.eth`.
 */
export function checkEnsName(input: string): EnsNameCheck {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, reason: "empty" };
  }
  if (trimmed.length > ENS_NAME_MAX_LENGTH) {
    return { ok: false, reason: "tooLong" };
  }

  let name: string;
  try {
    name = normalize(trimmed);
  } catch (error) {
    // The normalizer wraps quoted labels in left-to-right marks; they are invisible
    // in an LTR message and only get in the way when the text is copied.
    const detail = error instanceof Error ? error.message.replace(/[\u200e\u200f]/g, "") : "";
    return { ok: false, reason: "invalid", detail };
  }

  if (!name.endsWith(".eth")) {
    return { ok: false, reason: "notEth" };
  }
  return { ok: true, name };
}

/** Returns the normalized `.eth` name, or null when the input is not a resolvable ENS name. */
export function normalizeEnsName(input: string): string | null {
  const check = checkEnsName(input);
  return check.ok ? check.name : null;
}

interface ResolveOptions {
  /**
   * Follow EIP-3668 offchain lookups. These fetch gateway URLs chosen by the
   * name's resolver contract, so server-side callers must keep this off.
   */
  ccipRead: boolean;
}

/**
 * Resolves a normalized ENS name to its address through the Universal Resolver.
 * Returns null when the name has no address; throws when the RPC call fails.
 */
export async function resolveEnsAddress(
  normalizedName: string,
  rpcUrl: string,
  { ccipRead }: ResolveOptions,
): Promise<Address | null> {
  const client = createPublicClient({
    chain: mainnet,
    transport: http(rpcUrl, { timeout: 10_000, retryCount: 1 }),
    ...(ccipRead ? {} : { ccipRead: false as const }),
  });
  return client.getEnsAddress({ name: normalizedName });
}
