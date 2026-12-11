import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createHash } from 'node:crypto'
import { hexToBytes, keccak256, stringToBytes } from 'viem'
import { KeccakHashTool } from '../keccak-hash'
import { AbiEncoderTool } from '../abi-encoder'

// Every hash quoted in src/guides/en/keccak-hash.tsx, produced by typing the input
// into the real component and reading its Keccak-256 Hash field.

type Mode = 'Text' | 'Hex'

function run(mode: Mode, input: string): { hash: string; error: string | null } {
  render(<KeccakHashTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(document.querySelector('textarea') as HTMLTextAreaElement, { target: { value: input } })
  const hash = (screen.getByText('Keccak-256 Hash').parentElement?.querySelector('input') as HTMLInputElement).value
  const error = screen.queryByRole('alert')?.textContent ?? null
  cleanup()
  return { hash, error }
}

const hashOf = (mode: Mode, input: string) => run(mode, input).hash

const invalidHex =
  'Invalid hex. Use only the digits 0-9 and a-f, with an optional 0x prefix and no spaces. To hash this as a string, switch to Text.'
const oddLength =
  'Invalid hex: the input has an odd number of digits, so it is not a whole number of bytes. Add a leading 0 if you meant one.'

const empty = '0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470'
const deadbeefBytes = '0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1'

describe('keccak guide: the tool UI', () => {
  it('shows the buttons and labels the guide names', () => {
    render(<KeccakHashTool />)
    for (const name of ['Text', 'Hex', 'Hash', 'Reset']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(screen.getByText('Keccak-256 Hash')).toBeInTheDocument()
    expect(screen.getByText(/^Input/)).toBeInTheDocument()
  })

  it('re-hashes the same input when the mode changes', () => {
    render(<KeccakHashTool />)
    fireEvent.change(document.querySelector('textarea') as HTMLTextAreaElement, { target: { value: 'deadbeef' } })
    const output = screen.getByText('Keccak-256 Hash').parentElement?.querySelector('input') as HTMLInputElement
    expect(output.value).toBe('0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f')
    fireEvent.click(screen.getByRole('button', { name: 'Hex' }))
    expect(output.value).toBe(deadbeefBytes)
  })
})

describe('keccak guide: example table', () => {
  it.each([
    ['Text', 'Hello, World!', '0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f'],
    ['Text', 'transfer(address,uint256)', '0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b'],
    ['Text', 'deadbeef', '0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f'],
    ['Text', '0xdeadbeef', '0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0'],
    ['Hex', '0xdeadbeef', deadbeefBytes],
    ['Text', 'abc', '0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45'],
  ] as [Mode, string, string][])('%s %s', (mode, input, hash) => {
    expect(hashOf(mode, input)).toBe(hash)
  })
})

describe('keccak guide: hex parser details', () => {
  it('accepts hex with or without 0x and in upper case', () => {
    expect(hashOf('Hex', 'deadbeef')).toBe(deadbeefBytes)
    expect(hashOf('Hex', '0xDEADBEEF')).toBe(deadbeefBytes)
  })

  it('ignores surrounding whitespace', () => {
    expect(run('Hex', '  0xdeadbeef\n')).toEqual({ hash: deadbeefBytes, error: null })
  })

  it('refuses an odd number of digits', () => {
    expect(run('Hex', '0xabc')).toEqual({ hash: '', error: oddLength })
    expect(hashOf('Hex', '0x0abc')).toBe(keccak256(hexToBytes('0x0abc')))
  })

  it('refuses invalid hex instead of hashing it as text', () => {
    expect(run('Hex', 'zz')).toEqual({ hash: '', error: invalidHex })
    expect(run('Hex', '0xde ad')).toEqual({ hash: '', error: invalidHex })
  })

  it('hashes 0x-looking input in Text mode as text', () => {
    expect(hashOf('Text', '0xdeadbeef')).toBe('0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0')
    expect(hashOf('Text', '0xdeadbeef')).toBe(keccak256(stringToBytes('0xdeadbeef')))
  })

  it('switching from Hex to Text clears the error and hashes the text', () => {
    render(<KeccakHashTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Hex' }))
    fireEvent.change(document.querySelector('textarea') as HTMLTextAreaElement, { target: { value: 'zz' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid hex.')
    fireEvent.click(screen.getByRole('button', { name: 'Text' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    const output = screen.getByText('Keccak-256 Hash').parentElement?.querySelector('input') as HTMLInputElement
    expect(output.value).toBe(keccak256(stringToBytes('zz')))
  })

  it('shows nothing for an empty box and the empty hash for 0x', () => {
    expect(hashOf('Text', '')).toBe('')
    expect(hashOf('Hex', '0x')).toBe(empty)
  })
})

describe('keccak guide: Keccak-256 against SHA3-256', () => {
  it('gives the FIPS 202 values from Node crypto', () => {
    expect(createHash('sha3-256').update('abc').digest('hex')).toBe(
      '3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532',
    )
    expect(createHash('sha3-256').update('').digest('hex')).toBe(
      'a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a',
    )
  })
})

describe('keccak guide: common mistakes', () => {
  it('changes with case and a trailing line break', () => {
    expect(hashOf('Text', 'hello')).toBe('0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8')
    expect(hashOf('Text', 'Hello')).toBe('0x06b3dfaec148fb1bb2b066f10ec285e7c9bf402ab32aa78a5d38e34566810cd2')
    expect(hashOf('Text', 'hello\n')).not.toBe(hashOf('Text', 'hello'))
  })

  it('abi.encodePacked("ab", "c") and ("a", "bc") are the same text', () => {
    expect(hashOf('Text', 'ab' + 'c')).toBe(hashOf('Text', 'a' + 'bc'))
  })
})

describe('keccak guide: mapping slot via the ABI encoder', () => {
  it('encodes the key and slot, then hashes them in Hex mode', () => {
    render(<AbiEncoderTool />)
    const boxes = screen.getAllByRole('textbox')
    fireEvent.change(boxes[0], { target: { value: 'address,uint256' } })
    fireEvent.change(boxes[1], { target: { value: '["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 0]' } })
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
    const encoded = (screen.getByText('Encoded Data').parentElement?.querySelector('textarea') as HTMLTextAreaElement).value
    cleanup()
    expect(encoded).toBe(
      '0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000000000000000000',
    )
    expect(hashOf('Hex', encoded)).toBe('0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33')
  })
})

describe('keccak guide: viem snippet', () => {
  it('hashes UTF-8 and raw bytes', () => {
    expect(keccak256(stringToBytes('Hello, World!'))).toBe(
      '0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f',
    )
    expect(keccak256(hexToBytes('0xdeadbeef'))).toBe(deadbeefBytes)
  })
})
