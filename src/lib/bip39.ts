import { sha256 } from "viem";
import { english } from "viem/accounts";

/** Word counts defined by BIP39, mapping to 128, 160, 192, 224 and 256 bits of entropy. */
export const MNEMONIC_WORD_COUNTS = [12, 15, 18, 21, 24] as const;
export type MnemonicWordCount = (typeof MNEMONIC_WORD_COUNTS)[number];

const BITS_PER_WORD = 11;
const WORD_INDEX = new Map(english.map((word, index) => [word, index]));

export type MnemonicValidation =
  | { isValid: true }
  | { isValid: false; reason: "wordCount"; count: number }
  | { isValid: false; reason: "unknownWords"; words: string[] }
  | { isValid: false; reason: "checksum" };

function isMnemonicWordCount(count: number): count is MnemonicWordCount {
  return (MNEMONIC_WORD_COUNTS as readonly number[]).includes(count);
}

function bytesToBits(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(2).padStart(8, "0")).join("");
}

/** First ENT/32 bits of SHA-256(entropy), as a bit string. */
function checksumBits(entropy: Uint8Array): string {
  const checksumLength = (entropy.length * 8) / 32;
  return bytesToBits(sha256(entropy, "bytes")).slice(0, checksumLength);
}

/** Encodes 16, 20, 24, 28 or 32 bytes of entropy as a BIP39 English mnemonic. */
export function entropyToMnemonic(entropy: Uint8Array): string {
  if (entropy.length < 16 || entropy.length > 32 || entropy.length % 4 !== 0) {
    throw new RangeError("Entropy must be 16, 20, 24, 28 or 32 bytes");
  }

  const bits = bytesToBits(entropy) + checksumBits(entropy);
  const words: string[] = [];
  for (let offset = 0; offset < bits.length; offset += BITS_PER_WORD) {
    words.push(english[parseInt(bits.slice(offset, offset + BITS_PER_WORD), 2)]);
  }
  return words.join(" ");
}

/** Generates a mnemonic from fresh crypto.getRandomValues entropy. */
export function generateMnemonic(wordCount: MnemonicWordCount): string {
  // Each word carries 11 bits, of which 1/33 is checksum: ENT = words * 32 / 3 bits.
  const entropy = new Uint8Array((wordCount * 4) / 3);
  crypto.getRandomValues(entropy);
  return entropyToMnemonic(entropy);
}

/** Splits user input into normalized lowercase words. */
export function normalizeMnemonic(phrase: string): string[] {
  const normalized = phrase.normalize("NFKD").trim().toLowerCase();
  return normalized ? normalized.split(/\s+/) : [];
}

/** Checks word count, English wordlist membership and the SHA-256 checksum. */
export function validateMnemonic(phrase: string): MnemonicValidation {
  const words = normalizeMnemonic(phrase);
  if (!isMnemonicWordCount(words.length)) {
    return { isValid: false, reason: "wordCount", count: words.length };
  }

  const unknownWords = words.filter((word) => !WORD_INDEX.has(word));
  if (unknownWords.length > 0) {
    return { isValid: false, reason: "unknownWords", words: unknownWords };
  }

  const bits = words
    .map((word) => (WORD_INDEX.get(word) ?? 0).toString(2).padStart(BITS_PER_WORD, "0"))
    .join("");
  const entropyLength = (bits.length * 32) / 33;
  const entropy = new Uint8Array(entropyLength / 8);
  for (let i = 0; i < entropy.length; i++) {
    entropy[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }

  if (bits.slice(entropyLength) !== checksumBits(entropy)) {
    return { isValid: false, reason: "checksum" };
  }
  return { isValid: true };
}
