import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { Base64TextTool } from '../base64-text'

// Checks the examples in src/guides/en/base64-text.tsx against the tool.

function convert(mode: 'Encode' | 'Decode', input: string) {
  cleanup()
  render(<Base64TextTool />)
  fireEvent.click(screen.getAllByRole('button', { name: mode })[0])
  fireEvent.change(document.querySelector('textarea:not([readonly])')!, { target: { value: input } })
  fireEvent.click(screen.getAllByRole('button', { name: mode })[1])
  return {
    output: (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value,
    error: screen.queryByRole('alert')?.textContent ?? '',
  }
}

const INVALID = 'Invalid Base64. Use only A-Z, a-z, 0-9, + and /, with optional = padding at the end.'
const NOT_UTF8 =
  'The Base64 decodes to bytes that are not valid UTF-8 text, such as an image or other binary data.'

describe('base64-text guide examples', () => {
  it('encodes and decodes ASCII', () => {
    expect(convert('Encode', 'Hello, World!').output).toBe('SGVsbG8sIFdvcmxkIQ==')
    expect(convert('Decode', 'SGVsbG8sIFdvcmxkIQ==').output).toBe('Hello, World!')
    expect(convert('Decode', 'SGVsbG8sIFdvcmxkIQ').output).toBe('Hello, World!')
    expect(convert('Decode', 'SGVs bG8=').output).toBe('Hello')
  })

  it('encodes and decodes UTF-8 text', () => {
    expect(convert('Encode', 'é').output).toBe('w6k=')
    expect(convert('Encode', 'café').output).toBe('Y2Fmw6k=')
    expect(convert('Encode', '€').output).toBe('4oKs')
    expect(convert('Encode', '😀').output).toBe('8J+YgA==')
    expect(convert('Encode', 'Привет').output).toBe('0J/RgNC40LLQtdGC')
    expect(convert('Decode', 'w6k=').output).toBe('é')
    expect(convert('Decode', 'Y2Fmw6k=').output).toBe('café')
    expect(convert('Decode', '8J+YgA==').output).toBe('😀')
  })

  it('matches the snippets in the guide', () => {
    expect(Buffer.from('café', 'utf8').toString('base64')).toBe('Y2Fmw6k=')
    expect(Buffer.from('Y2Fmw6k=', 'base64').toString('utf8')).toBe('café')
  })

  it('reports base64url, invalid input and binary data', () => {
    expect(convert('Decode', 'PDw_Pz8-Pg==')).toEqual({ output: '', error: INVALID })
    expect(convert('Decode', 'PDw/Pz8+Pg==').output).toBe('<<???>>')
    expect(convert('Decode', 'abc$')).toEqual({ output: '', error: INVALID })
    expect(convert('Decode', 'A')).toEqual({ output: '', error: INVALID })
    expect(convert('Decode', '6Q==')).toEqual({ output: '', error: NOT_UTF8 })
    expect(convert('Decode', 'iVBORw0KGgo=')).toEqual({ output: '', error: NOT_UTF8 })
  })
})
