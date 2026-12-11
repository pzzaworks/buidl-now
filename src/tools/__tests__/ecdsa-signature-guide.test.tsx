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

function parse(value: string): { fields: string[]; error: string | null } {
  render(<EcdsaSignatureTool />)
  fireEvent.change(screen.getByPlaceholderText(/^0xabcdef/), { target: { value } })
  const fields = Array.from(document.querySelectorAll<HTMLInputElement>('input')).map((input) => input.value)
  const error = document.querySelector('div.text-sm.font-medium')?.textContent?.trim() ?? null
  cleanup()
  return { fields, error }
}

const withV = (v: string) => `${signature.slice(0, 130)}${v}`

describe('ECDSA signature guide', () => {
  it('matches viem for the example signature', async () => {
    expect(await account.signMessage({ message: 'Hello World!' })).toBe(signature)
    expect(parseSignature(signature)).toEqual({ r, s, v: 28n, yParity: 1 })
    expect(await recoverMessageAddress({ message: 'Hello World!', signature })).toBe(
      '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
    )
  })

  it('splits the 65-byte signature into r, s, v and y parity', () => {
    expect(parse(signature)).toEqual({ fields: [r, s, '0x1c (28)', '1 (odd)'], error: null })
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
    ['1d', '0x1d (29)', '0 (Chain ID: -3)'],
    ['02', '0x02 (2)', '1 (Chain ID: -17)'],
  ])('reads v byte %s', (v, shownV, parity) => {
    expect(parse(withV(v)).fields.slice(2)).toEqual([shownV, parity])
  })

  it('shows a 64-byte compact signature without decoding y parity from s', () => {
    expect(serializeCompactSignature(signatureToCompactSignature(parseSignature(signature)))).toBe(compact)
    expect(parse(compact).fields).toEqual([
      r,
      '0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157',
      'Not present (64-byte signature)',
      'Not present (requires 65-byte signature)',
    ])
    // Decoding it as EIP-2098 gives back the 65-byte signature.
    expect(serializeSignature(compactSignatureToSignature(parseCompactSignature(compact)))).toBe(signature)
  })

  it('parses a high-s signature without a warning', async () => {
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
    expect(parse(highS)).toEqual({
      fields: [r, '0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea', '0x1b (27)', '0 (even)'],
      error: null,
    })
  })

  it.each([
    ['capital 0X prefix', `0X${signature.slice(2)}`, 'Invalid hex string'],
    ['non-hex text', 'hello', 'Invalid hex string'],
    ['63 bytes', signature.slice(0, 128), 'Signature must be 64 or 65 bytes (128 or 130 hex characters)'],
    ['66 bytes', `${signature}00`, 'Signature must be 64 or 65 bytes (128 or 130 hex characters)'],
  ])('rejects a %s', (_name, value, error) => {
    expect(parse(value)).toEqual({ fields: [], error })
  })
})
