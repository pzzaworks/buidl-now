import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { UnicodeEscapeTool } from '../unicode-escape'

// Checks the examples in src/guides/en/unicode-escape.tsx against the tool.

type Format = 'Javascript' | 'Python' | 'Css' | 'Html'

function convert(mode: 'Encode' | 'Decode', format: Format, input: string, encodeAll = false) {
  cleanup()
  render(<UnicodeEscapeTool />)
  fireEvent.click(screen.getAllByRole('button', { name: mode })[0])
  fireEvent.click(screen.getByRole('button', { name: format }))
  if (encodeAll) fireEvent.click(screen.getByLabelText('Encode all characters (including ASCII)'))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getAllByRole('button', { name: mode })[1])
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

describe('unicode-escape guide examples', () => {
  it.each([
    ['Javascript', 'caf\\u00e9 \\ud83d\\ude00\\u000a'],
    ['Python', 'caf\\u00e9 \\U0001f600\\u000a'],
    ['Css', 'caf\\e9  \\1f600 \\a '],
    ['Html', 'caf&#xe9; &#x1f600;&#xa;'],
  ] as const)('escapes café 😀 and a line break in %s', (format, expected) => {
    expect(convert('Encode', format, 'café 😀\n')).toBe(expected)
  })

  it('escapes every character with Encode all', () => {
    expect(convert('Encode', 'Javascript', 'Hi!', true)).toBe('\\u0048\\u0069\\u0021')
    expect(convert('Encode', 'Css', 'Hi!', true)).toBe('\\48 \\69 \\21 ')
    expect(convert('Encode', 'Html', 'Hi!', true)).toBe('&#x48;&#x69;&#x21;')
  })

  it('makes invisible characters visible', () => {
    expect(convert('Encode', 'Javascript', 'a​b c')).toBe('a\\u200bb\\u00a0c')
  })

  it.each([
    ['Javascript', '\\u0048\\u0069 \\ud83d\\ude00', 'Hi 😀'],
    ['Python', '\\U0001f600 caf\\u00e9', '😀 café'],
    ['Css', 'caf\\e9 \\1F600 !', 'café😀!'],
    ['Html', '&#x48;&#105; &#x1F600;', 'Hi 😀'],
    ['Javascript', '\\u{1F600} \\x41 \\n', '\\u{1F600} \\x41 \\n'],
    ['Python', '\\N{BULLET}', '\\N{BULLET}'],
    ['Html', '&amp; &eacute;', '&amp; &eacute;'],
    ['Css', '\\110000', 'Error: Invalid input'],
  ] as const)('decodes %s input %s', (format, input, expected) => {
    expect(convert('Decode', format, input)).toBe(expected)
  })
})
