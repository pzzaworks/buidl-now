import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { getAddress, keccak256, type Hex } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { PrivateKeyToAddressTool } from '../private-key-to-address'

// Every key, address and message quoted in src/guides/en/private-key-to-address.tsx.
// The key is the demo private key 1: trivially guessable, it must never hold funds.

afterEach(cleanup)

const testKey = '0x0000000000000000000000000000000000000000000000000000000000000001'
// A low demo key with hex letters, to check that upper and lower case digits are accepted.
const lettersKey = '0x0000000000000000000000000000000000000000000000000000000000abcdef'
const testAddress = '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'
const formatError = 'Error: Invalid private key format. Must be 64 hex characters (with or without 0x prefix)'
const n = 'fffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141'

function convert(value: string): { address: string | null; error: string | null } {
  render(<PrivateKeyToAddressTool />)
  fireEvent.change(screen.getByPlaceholderText('0x1234567890abcdef...'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to Address' }))
  const inputs = Array.from(document.querySelectorAll('input')).map((input) => input.value)
  const error = screen.queryByText(/^Error: /)?.textContent ?? null
  const success = screen.queryByText('Success!') !== null
  cleanup()
  return { address: success ? inputs[1] : null, error }
}

describe('private key to address guide', () => {
  it('derives the address of demo key 1, with or without 0x', () => {
    expect(privateKeyToAccount(testKey).address).toBe(testAddress)
    expect(convert(testKey)).toEqual({ address: testAddress, error: null })
    expect(convert(testKey.slice(2))).toEqual({ address: testAddress, error: null })
  })

  it('accepts lowercase and uppercase hex digits', () => {
    const lettersAddress = privateKeyToAccount(lettersKey).address
    expect(convert(lettersKey)).toEqual({ address: lettersAddress, error: null })
    expect(convert(`0x${lettersKey.slice(2).toUpperCase()}`)).toEqual({ address: lettersAddress, error: null })
  })

  it('shows each step of the derivation', () => {
    const publicKey = privateKeyToAccount(testKey).publicKey
    // For k = 1 this is the uncompressed secp256k1 generator point G from SEC 2.
    expect(publicKey).toBe(
      '0x0479be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8',
    )
    const hash = keccak256(`0x${publicKey.slice(4)}` as Hex)
    expect(hash).toBe('0xc0a6c424ac7157ae408398df7e5f4552091a69125d5dfcb7b8c2659029395bdf')
    expect(getAddress(`0x${hash.slice(-40)}`)).toBe(testAddress)
  })

  it('reports an empty field', () => {
    expect(convert('')).toEqual({ address: null, error: 'Error: Please enter a private key' })
  })

  it.each([
    ['capital 0X prefix', `0X${testKey.slice(2)}`],
    ['leading space', ` ${testKey}`],
    ['one byte short', testKey.slice(0, 64)],
    ['non-hex', `0x${'z'.repeat(64)}`],
  ])('rejects a key with a %s', (_name, value) => {
    expect(convert(value)).toEqual({ address: null, error: formatError })
  })

  it('rejects keys outside 1 <= k < n with the library error', () => {
    const rangeError =
      'Error: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0'
    expect(convert(`0x${'0'.repeat(64)}`)).toEqual({ address: null, error: rangeError })
    expect(convert(`0x${n}`).error).toMatch(/^Error: expected valid private key: 1 <= n < /)
    expect(BigInt(`0x${n}`).toString()).toBe(
      '115792089237316195423570985008687907852837564279074904382605163141518161494337',
    )
    // "About 1 in 2^128" random 32-byte values fall outside the range.
    const outside = 2n ** 256n - BigInt(`0x${n}`) + 1n
    expect(outside > 2n ** 128n && outside < 2n ** 129n).toBe(true)
  })

  it('fills the field with a random key but does not convert it', () => {
    render(<PrivateKeyToAddressTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Generate Random' }))
    const field = screen.getByPlaceholderText('0x1234567890abcdef...') as HTMLInputElement
    expect(field.value).toMatch(/^0x[0-9a-f]{64}$/)
    expect(field.type).toBe('password')
    expect(screen.queryByText('Public Address')).toBeNull()
  })
})
