import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { MorseCodeTool, morseTimeline } from '../morse-code'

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

  it('drops unsupported characters', () => {
    expect(convert('encode', '# ok')).toBe('/ --- -.-')
  })

  it('keeps line breaks in both directions', () => {
    expect(convert('encode', 'Hello\nWorld')).toBe('.... . .-.. .-.. ---\n.-- --- .-. .-.. -..')
    expect(convert('decode', '.... . .-.. .-.. ---\n.-- --- .-. .-.. -..')).toBe('HELLO\nWORLD')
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

  it('plays standard 1, 3 and 7 unit gaps', () => {
    // "A B": dot, 1-unit gap, dash, 7-unit word gap, dash, then dots with 1-unit gaps.
    expect(morseTimeline('.- / -...')).toEqual([
      { tone: true, units: 1 },
      { tone: false, units: 1 },
      { tone: true, units: 3 },
      { tone: false, units: 7 },
      { tone: true, units: 3 },
      { tone: false, units: 1 },
      { tone: true, units: 1 },
      { tone: false, units: 1 },
      { tone: true, units: 1 },
      { tone: false, units: 1 },
      { tone: true, units: 1 },
    ])
    // Letter gap is 3 units; a line break is a word gap.
    expect(morseTimeline('. .\n.').filter((s) => !s.tone).map((s) => s.units)).toEqual([3, 7])
  })
})
