import { describe, it, expect } from 'vitest'
import { domainToASCII } from 'node:url'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { PunycodeTool } from '../punycode'

// Checks the examples in src/guides/en/punycode.tsx against the tool and Node's encoder.

function convert(mode: 'encode' | 'decode', input: string) {
  cleanup()
  render(<PunycodeTool />)
  if (mode === 'decode') fireEvent.click(screen.getByRole('button', { name: 'Decode (Punycode to Unicode)' }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'encode' ? 'Encode to Punycode' : 'Decode to Unicode' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

describe('punycode guide examples', () => {
  it.each([
    ['münchen.de', 'xn--mnchen-3ya.de'],
    ['bücher.example', 'xn--bcher-kva.example'],
    ['faß.de', 'xn--fa-hia.de'],
    ['例え.テスト', 'xn--r8jz45g.xn--zckzah'],
    ['ドメイン名例.jp', 'xn--eckwd4c7cu47r2wf.jp'],
    ['😀.example', 'xn--e28h.example'],
    ['аpple.com', 'xn--pple-43d.com'],
  ])('encodes %s like Node does', (input, expected) => {
    expect(convert('encode', input)).toBe(expected)
    expect(domainToASCII(input)).toBe(expected)
  })

  it('keeps ASCII labels and does not parse URLs', () => {
    expect(convert('encode', 'MÜNCHEN.DE')).toBe('xn--mnchen-3ya.DE')
    expect(convert('encode', 'https://münchen.de/path')).toBe('xn--https://mnchen-osb.de/path')
  })

  it('decodes xn-- labels', () => {
    expect(convert('decode', 'xn--mnchen-3ya.de')).toBe('münchen.de')
    expect(convert('decode', 'xn--80ak6aa92e.com')).toBe('аррӏе.com')
  })

  it('returns an invalid label unchanged', () => {
    expect(convert('decode', 'xn--zz!.com')).toBe('xn--zz!.com')
  })
})
