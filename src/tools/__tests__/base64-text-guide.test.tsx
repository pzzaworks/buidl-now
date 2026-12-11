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
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value
}

describe('base64-text guide examples', () => {
  it('encodes and decodes ASCII', () => {
    expect(convert('Encode', 'Hello, World!')).toBe('SGVsbG8sIFdvcmxkIQ==')
    expect(convert('Decode', 'SGVsbG8sIFdvcmxkIQ==')).toBe('Hello, World!')
    expect(convert('Decode', 'SGVsbG8sIFdvcmxkIQ')).toBe('Hello, World!')
    expect(convert('Decode', 'SGVs bG8=')).toBe('Hello')
  })

  it('works on single bytes rather than UTF-8', () => {
    expect(convert('Encode', 'é')).toBe('6Q==')
    expect(Buffer.from('é', 'utf8').toString('base64')).toBe('w6k=')
    expect(convert('Encode', '€')).toBe('')
    expect(convert('Encode', '😀')).toBe('')
    expect(convert('Decode', 'w6k=')).toBe('Ã©')
    expect(convert('Decode', 'Y2Fmw6k=')).toBe('cafÃ©')
  })

  it('matches the UTF-8 snippets in the guide', () => {
    const bytes = new TextEncoder().encode('café')
    expect(btoa(String.fromCharCode(...bytes))).toBe('Y2Fmw6k=')
    expect(Buffer.from('Y2Fmw6k=', 'base64').toString('utf8')).toBe('café')
  })

  it('rejects base64url and invalid input', () => {
    expect(convert('Decode', 'PDw_Pz8-Pg==')).toBe('')
    expect(convert('Decode', 'PDw/Pz8+Pg==')).toBe('<<???>>')
    expect(convert('Decode', 'abc$')).toBe('')
    expect(convert('Decode', 'A')).toBe('')
  })
})
