import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  recoverMessageAddress,
  serializeCompactSignature,
  serializeSignature,
  signatureToCompactSignature,
  type Hex,
} from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { EcdsaSignatureTool } from '../ecdsa-signature'

// Every signature, component and message quoted in src/guides/en/ecdsa-signature.tsx.
// The signature is "Hello World!" signed with personal_sign by the demo private
// key 1, a trivially guessable key that must never hold funds.

afterEach(cleanup)

const account = privateKeyToAccount('0x0000000000000000000000000000000000000000000000000000000000000001')
const r = '0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4'
const s = '0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157'
const signature = `${r}${s.slice(2)}1c` as Hex
const compact = `${r}d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157` as Hex
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b` as Hex
const n = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n

interface Parsed {
  fields: string[]
  error: string | null
  warnings: string | null
  note: string | null
}

function parse(value: string): Parsed {
  render(<EcdsaSignatureTool />)
  fireEvent.change(screen.getByPlaceholderText(/^0xabcdef/), { target: { value } })
  const fields = Array.from(document.querySelectorAll<HTMLInputElement>('input')).map((input) => input.value)
  const error = document.querySelector('div.text-sm.font-medium')?.textContent?.trim() ?? null
  const warnings = screen.queryByTestId('ecdsa-warnings')?.textContent?.trim() ?? null
  const note = screen.queryByTestId('ecdsa-compact-note')?.textContent?.trim() ?? null
  cleanup()
  return { fields, error, warnings, note }
}

const withV = (v: string) => `${signature.slice(0, 130)}${v}`

const HIGH_S_WARNING =
  "High s: s is greater than n/2. EIP-2 rejects this form in transactions, and libraries such as OpenZeppelin's ECDSA reject it too. The low-s twin (n - s with the opposite y parity) recovers the same signer."

describe('ECDSA signature guide', () => {
  it('matches viem for the example signature', async () => {
    expect(await account.signMessage({ message: 'Hello World!' })).toBe(signature)
    expect(parseSignature(signature)).toEqual({ r, s, v: 28n, yParity: 1 })
    expect(await recoverMessageAddress({ message: 'Hello World!', signature })).toBe(
      '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
    )
  })

  it('splits the 65-byte signature into r, s, v and y parity', () => {
    expect(parse(signature)).toEqual({ fields: [r, s, '0x1c (28)', '1 (odd)'], error: null, warnings: null, note: null })
    // Missing 0x and surrounding whitespace are accepted.
    expect(parse(signature.slice(2)).fields).toEqual([r, s, '0x1c (28)', '1 (odd)'])
    expect(parse(`  ${signature}\n`).fields).toEqual([r, s, '0x1c (28)', '1 (odd)'])
  })

  it.each([
    ['1b', '0x1b (27)', '0 (even)'],
    ['1c', '0x1c (28)', '1 (odd)'],
    ['00', '0x00 (0)', '0 (even)'],
    ['01', '0x01 (1)', '1 (odd)'],
    ['25', '0x25 (37)', '0 (Chain ID: 1)'],
    ['26', '0x26 (38)', '1 (Chain ID: 1)'],
    ['ff', '0xff (255)', '0 (Chain ID: 110)'],
  ])('reads v byte %s', (v, shownV, parity) => {
    const result = parse(withV(v))
    expect(result.fields.slice(2)).toEqual([shownV, parity])
    expect(result.warnings).toBeNull()
  })

  it.each([
    ['1d', '0x1d (29)', 29],
    ['02', '0x02 (2)', 2],
    ['22', '0x22 (34)', 34],
  ])('flags v byte %s as invalid instead of inventing a chain id', (v, shownV, decimal) => {
    expect(parse(withV(v))).toEqual({
      fields: [r, s, shownV, 'Unknown (invalid v)'],
      error: null,
      warnings: `v = ${decimal} is not a valid recovery value. Expected 27 or 28, 0 or 1, or an EIP-155 value of 35 or more (chainId × 2 + 35 + y parity).`,
      note: null,
    })
  })

  it('decodes a 64-byte EIP-2098 compact signature', () => {
    expect(serializeCompactSignature(signatureToCompactSignature(parseSignature(signature)))).toBe(compact)
    expect(parse(compact)).toEqual({
      fields: [r, s, '0x1c (28)', '1 (odd)'],
      error: null,
      warnings: null,
      note: 'Decoded as a 64-byte EIP-2098 compact signature. The second 32 bytes are yParityAndS = 0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157: its top bit is the y parity and the remaining bits are s.',
    })
    // viem agrees: the compact form expands back to the 65-byte signature.
    expect(serializeSignature(compactSignatureToSignature(parseCompactSignature(compact)))).toBe(signature)
    // A compact signature with y parity 0 keeps s unchanged.
    expect(parse(`${r}${s.slice(2)}`).fields).toEqual([r, s, '0x1b (27)', '0 (even)'])
  })

  it('warns about a high s and shows the low-s twin', async () => {
    const flipped = serializeSignature({
      r,
      s: `0x${(n - BigInt(s)).toString(16).padStart(64, '0')}`,
      yParity: 0,
    })
    expect(flipped).toBe(highS)
    expect(BigInt(s) <= n / 2n).toBe(true)
    expect(`0x${(n / 2n).toString(16)}`).toBe('0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0')
    expect(await recoverMessageAddress({ message: 'Hello World!', signature: highS })).toBe(
      '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
    )
    // The low-s twin of the high-s signature is the original signature.
    expect(parse(highS)).toEqual({
      fields: [r, '0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea', '0x1b (27)', '0 (even)', signature],
      error: null,
      warnings: HIGH_S_WARNING,
      note: null,
    })
    // Raw 0/1 and EIP-155 v values flip within their own style.
    expect(parse(`${highS.slice(0, 130)}00`).fields[4]).toBe(`${signature.slice(0, 130)}01`)
    expect(parse(`${highS.slice(0, 130)}25`).fields[4]).toBe(`${signature.slice(0, 130)}26`)
  })

  it('warns about a high s with an invalid v but cannot normalise it', () => {
    const result = parse(`${highS.slice(0, 130)}1d`)
    expect(result.fields).toHaveLength(4)
    expect(result.warnings).toContain(HIGH_S_WARNING)
    expect(result.warnings).toContain('v = 29 is not a valid recovery value.')
  })

  it('flags r or s outside 1 to n - 1', () => {
    const result = parse(`0x${'00'.repeat(32)}${s.slice(2)}1b`)
    expect(result.warnings).toBe(
      'r and s must both be between 1 and n - 1 (the secp256k1 group order). This is not a valid signature.',
    )
  })

  it.each([
    ['capital 0X prefix', `0X${signature.slice(2)}`, 'Invalid hex string'],
    ['non-hex text', 'hello', 'Invalid hex string'],
    ['63 bytes', signature.slice(0, 128), 'Signature must be 64 or 65 bytes (128 or 130 hex characters)'],
    ['66 bytes', `${signature}00`, 'Signature must be 64 or 65 bytes (128 or 130 hex characters)'],
  ])('rejects a %s', (_name, value, error) => {
    expect(parse(value)).toEqual({ fields: [], error, warnings: null, note: null })
  })
})

describe('ECDSA signature guide: labels', () => {
  it('labels the low-s field and the info list as the guide does', () => {
    render(<EcdsaSignatureTool />)
    fireEvent.change(screen.getByPlaceholderText(/^0xabcdef/), { target: { value: highS } })
    expect(screen.getByText('Normalized low-s signature')).toBeInTheDocument()
    // v = 0/1 is the raw y parity, not EIP-2098; the compact form is a 64-byte signature.
    expect(screen.getByText('0 or 1: Raw y parity (recovery id), as in typed transactions')).toBeInTheDocument()
    expect(screen.queryByText(/0 or 1: Modern EIP-2098/)).toBeNull()
  })
})
