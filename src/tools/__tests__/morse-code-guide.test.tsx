import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { MorseCodeTool } from '../morse-code'

// Checks the examples in src/guides/en/morse-code.tsx against the tool.

function convert(mode: 'encode' | 'decode', input: string) {
  cleanup()
  render(<MorseCodeTool />)
  if (mode === 'decode') fireEvent.click(screen.getByRole('button', { name: 'Morse to Text' }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'encode' ? 'Convert to Morse' : 'Convert to Text' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

describe('morse-code guide examples', () => {
  it('encodes text', () => {
    expect(convert('encode', 'Hello, World!')).toBe('.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--')
    expect(convert('encode', 'SOS')).toBe('... --- ...')
    expect(convert('encode', '.,/?@=')).toBe('.-.-.- --..-- -..-. ..--.. .--.-. -...-')
  })

  it('drops unsupported characters and line breaks', () => {
    expect(convert('encode', '# ok')).toBe('/ --- -.-')
    expect(convert('encode', 'Hello\nWorld')).toBe(convert('encode', 'HELLOWORLD'))
  })

  it.each([
    ['... --- ...', 'SOS'],
    ['.... . .-.. .-.. --- / .-- --- .-. .-.. -..', 'HELLO WORLD'],
    ['.-  -...', 'A B'],
    ['........ .-', '?A'],
    ['•−', '?'],
    ['.-|-...', '?'],
  ])('decodes %s', (input, expected) => {
    expect(convert('decode', input)).toBe(expected)
  })
})
