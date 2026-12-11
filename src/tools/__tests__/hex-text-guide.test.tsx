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
  return {
    output: (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value,
    error: screen.queryByRole('alert')?.textContent ?? '',
  }
}

const INVALID = 'Invalid hex. Use only the digits 0-9 and a-f, optionally with spaces and a leading 0x.'
const ODD = 'Hex must have an even number of digits: every byte is written as two digits.'
const NOT_UTF8 = 'The hex decodes to bytes that are not valid UTF-8 text.'

describe('hex-text guide examples', () => {
  it('encodes ASCII text', () => {
    expect(encode('Hello')).toBe('48656c6c6f')
    expect(encode('Hello World')).toBe('48656c6c6f20576f726c64')
  })

  it('decodes with spaces and a 0x or 0X prefix', () => {
    expect(decode('48656c6c6f').output).toBe('Hello')
    expect(decode('48 65 6c 6c 6f').output).toBe('Hello')
    expect(decode('0x48656c6c6f').output).toBe('Hello')
    expect(decode('0X48656C6C6F').output).toBe('Hello')
  })

  it('encodes and decodes UTF-8 bytes', () => {
    expect(encode('é')).toBe('c3a9')
    expect(encode('€')).toBe('e282ac')
    expect(encode('😀')).toBe('f09f9880')
    expect(['é', '€', '😀'].map((c) => Buffer.from(c, 'utf8').toString('hex'))).toEqual(['c3a9', 'e282ac', 'f09f9880'])
    expect(decode('c3a9').output).toBe('é')
    expect(decode('e282ac').output).toBe('€')
    expect(decode('f09f9880').output).toBe('😀')
  })

  it('reports invalid input', () => {
    expect(decode('48656c6c6')).toEqual({ output: '', error: ODD })
    expect(decode('48:65')).toEqual({ output: '', error: INVALID })
    expect(decode('4G')).toEqual({ output: '', error: INVALID })
    expect(decode('e9')).toEqual({ output: '', error: NOT_UTF8 })
    expect(decode('d83d')).toEqual({ output: '', error: NOT_UTF8 })
  })

  it('matches the viem snippet', () => {
    expect(stringToHex('Hello')).toBe('0x48656c6c6f')
    expect(hexToString('0x48656c6c6f')).toBe('Hello')
  })
})
