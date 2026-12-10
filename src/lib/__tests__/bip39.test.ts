import { describe, it, expect, vi, afterEach } from 'vitest'
import { english } from 'viem/accounts'
import {
  MNEMONIC_WORD_COUNTS,
  entropyToMnemonic,
  generateMnemonic,
  validateMnemonic,
} from '../bip39'

const hexToBytes = (hex: string) =>
  Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => parseInt(byte, 16))

// English test vectors from the BIP39 spec (trezor/python-mnemonic vectors.json)
const VECTORS: Array<[string, string]> = [
  [
    '00000000000000000000000000000000',
    'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
  ],
  [
    '7f7f7f7f7f7f7f7f7f7f7f7f7f7f7f7f',
    'legal winner thank year wave sausage worth useful legal winner thank yellow',
  ],
  [
    '80808080808080808080808080808080',
    'letter advice cage absurd amount doctor acoustic avoid letter advice cage above',
  ],
  [
    'ffffffffffffffffffffffffffffffff',
    'zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo wrong',
  ],
  [
    '000000000000000000000000000000000000000000000000',
    'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon agent',
  ],
  [
    '0000000000000000000000000000000000000000000000000000000000000000',
    'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon art',
  ],
  [
    'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
    'zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo vote',
  ],
]

afterEach(() => {
  vi.restoreAllMocks()
})

describe('entropyToMnemonic', () => {
  it.each(VECTORS)('encodes %s per the BIP39 spec', (entropy, expected) => {
    expect(entropyToMnemonic(hexToBytes(entropy))).toBe(expected)
  })

  it('rejects entropy lengths outside the spec', () => {
    expect(() => entropyToMnemonic(new Uint8Array(15))).toThrow(RangeError)
    expect(() => entropyToMnemonic(new Uint8Array(17))).toThrow(RangeError)
    expect(() => entropyToMnemonic(new Uint8Array(36))).toThrow(RangeError)
  })
})

describe('generateMnemonic', () => {
  it('uses the full 2048-word English list', () => {
    expect(english).toHaveLength(2048)
  })

  it('draws entropy from crypto.getRandomValues', () => {
    const spy = vi
      .spyOn(crypto, 'getRandomValues')
      .mockImplementation(<T extends ArrayBufferView | null>(array: T): T => {
        if (array instanceof Uint8Array) array.fill(0)
        return array
      })

    expect(generateMnemonic(12)).toBe(VECTORS[0][1])
    expect(spy).toHaveBeenCalledTimes(1)
    expect((spy.mock.calls[0][0] as Uint8Array).length).toBe(16)
  })

  it.each(MNEMONIC_WORD_COUNTS)('generates a checksum-valid %i-word mnemonic', (count) => {
    const mnemonic = generateMnemonic(count)
    expect(mnemonic.split(' ')).toHaveLength(count)
    expect(validateMnemonic(mnemonic)).toEqual({ isValid: true })
  })
})

describe('validateMnemonic', () => {
  it.each(VECTORS)('accepts the spec vector for %s', (_entropy, mnemonic) => {
    expect(validateMnemonic(mnemonic)).toEqual({ isValid: true })
  })

  it('normalizes case and whitespace', () => {
    expect(validateMnemonic(`  ${VECTORS[1][1].toUpperCase().replace(/ /g, '\n ')}  `)).toEqual({
      isValid: true,
    })
  })

  it('rejects a bad checksum', () => {
    // Same words as the all-zero vector but with the wrong final (checksum) word
    const mnemonic = 'abandon '.repeat(11) + 'abandon'
    expect(validateMnemonic(mnemonic)).toEqual({ isValid: false, reason: 'checksum' })
  })

  it('rejects unsupported word counts', () => {
    expect(validateMnemonic('abandon '.repeat(13).trim())).toEqual({
      isValid: false,
      reason: 'wordCount',
      count: 13,
    })
  })

  it('reports words missing from the English list', () => {
    const mnemonic = VECTORS[0][1].replace(/about$/, 'notaword')
    expect(validateMnemonic(mnemonic)).toEqual({
      isValid: false,
      reason: 'unknownWords',
      words: ['notaword'],
    })
  })
})
