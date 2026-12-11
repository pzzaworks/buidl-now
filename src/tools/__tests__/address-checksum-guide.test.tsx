import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { getAddress, isAddress, keccak256, toBytes } from 'viem'
import { AddressChecksumTool } from '../address-checksum'

// Every input, output and message quoted in src/guides/en/address-checksum.tsx.
// The test vectors are the ones listed in EIP-55, https://eips.ethereum.org/EIPS/eip-55

afterEach(cleanup)

const placeholder = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045'

function convert(value: string): { status: string; result: string | null } {
  render(<AddressChecksumTool />)
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to Checksum' }))
  const status =
    [
      'Already in correct checksum format (EIP-55)',
      'Converted to checksum format (EIP-55)',
      'Invalid checksum: the letter case does not match EIP-55',
      'Invalid Ethereum Address',
    ].find(
      (text) => screen.queryByText(text) !== null,
    ) ?? ''
  const inputs = Array.from(document.querySelectorAll('input')).map((input) => input.value)
  cleanup()
  return { status, result: inputs.length > 1 ? inputs[1] : null }
}

const vectors = [
  '0x52908400098527886E0F7030069857D2E4169EE7',
  '0x8617E340B3D01FA5F11F306F4090FD50E238070D',
  '0xde709f2102306220921060314715629080e2fb77',
  '0x27b1fdb04752bbc536007a920d24acb045561c26',
  '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
  '0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359',
  '0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB',
  '0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb',
]

const checksummed = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed'

describe('address checksum guide', () => {
  it.each(vectors)('accepts the EIP-55 vector %s as already checksummed', (vector) => {
    expect(getAddress(vector)).toBe(vector)
    expect(convert(vector)).toEqual({ status: 'Already in correct checksum format (EIP-55)', result: vector })
  })

  it('converts the all-lowercase and all-uppercase forms', () => {
    expect(convert('0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed')).toEqual({
      status: 'Converted to checksum format (EIP-55)',
      result: checksummed,
    })
    expect(convert('0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED')).toEqual({
      status: 'Converted to checksum format (EIP-55)',
      result: checksummed,
    })
  })

  it('flags a mixed-case address with a wrong checksum and still shows the EIP-55 form', () => {
    // Last letter flipped from d to D.
    expect(convert('0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD')).toEqual({
      status: 'Invalid checksum: the letter case does not match EIP-55',
      result: checksummed,
    })
    // viem's strict isAddress agrees, while getAddress silently returns the corrected form.
    expect(isAddress('0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD')).toBe(false)
    expect(getAddress('0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD')).toBe(checksummed)
    expect(isAddress('0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed')).toBe(true)
  })

  it('trims spaces and line breaks around the address', () => {
    expect(convert(' 0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed\n')).toEqual({
      status: 'Already in correct checksum format (EIP-55)',
      result: checksummed,
    })
  })

  it.each([
    '5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
    '0X5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
    '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeA',
    'vitalik.eth',
  ])('rejects %j', (value) => {
    expect(convert(value).status).toBe('Invalid Ethereum Address')
  })

  it('walks through the first ten characters of the EIP-55 rule', () => {
    const lower = '5aaeb6053f3e94c9b9a09f33669435e7ef1beaed'
    const hash = keccak256(toBytes(lower))
    expect(hash).toBe('0xd385650ce8fdc6db7ee3a091d34814dbc4ce18219ffae52182efff4034d707e5')
    expect(hash.slice(2, 12)).toBe('d385650ce8')
    const applied = Array.from(lower)
      .map((char, index) => (parseInt(hash[index + 2], 16) >= 8 ? char.toUpperCase() : char))
      .join('')
    expect(`0x${applied}`).toBe(checksummed)
    expect(applied.slice(0, 10)).toBe('5aAeb6053F')
  })
})
