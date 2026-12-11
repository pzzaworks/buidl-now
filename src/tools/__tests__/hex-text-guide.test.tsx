import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { hexToString, stringToHex } from 'viem'
import { HexTextTool } from '../hex-text'

// Checks the examples in src/guides/en/hex-text.tsx against the tool.

function encode(input: string) {
  cleanup()
  render(<HexTextTool />)
  fireEvent.change(document.querySelector('textarea:not([readonly])')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Encode to Hex' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value
}

function decode(input: string) {
  cleanup()
  render(<HexTextTool />)
  fireEvent.click(screen.getByRole('button', { name: 'Decode (Hex → Text)' }))
  fireEvent.change(document.querySelector('textarea:not([readonly])')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode to Text' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value
}

describe('hex-text guide examples', () => {
  it('encodes ASCII text', () => {
    expect(encode('Hello')).toBe('48656c6c6f')
    expect(encode('Hello World')).toBe('48656c6c6f20576f726c64')
  })

  it('decodes with spaces and a 0x prefix', () => {
    expect(decode('48656c6c6f')).toBe('Hello')
    expect(decode('48 65 6c 6c 6f')).toBe('Hello')
    expect(decode('0x48656c6c6f')).toBe('Hello')
  })

  it('uses character codes rather than UTF-8 for other characters', () => {
    expect(encode('é')).toBe('e9')
    expect(encode('€')).toBe('20ac')
    expect(encode('😀')).toBe('d83d')
    expect(['é', '€', '😀'].map((c) => Buffer.from(c, 'utf8').toString('hex'))).toEqual(['c3a9', 'e282ac', 'f09f9880'])
    expect(decode('c3a9')).toBe('Ã©')
  })

  it.each(['48656c6c6', '48:65', '4G', '0X48656c6c6f'])('rejects %s', (input) => {
    expect(decode(input)).toBe('')
  })

  it('matches the viem snippet', () => {
    expect(stringToHex('Hello')).toBe('0x48656c6c6f')
    expect(hexToString('0x48656c6c6f')).toBe('Hello')
  })
})
