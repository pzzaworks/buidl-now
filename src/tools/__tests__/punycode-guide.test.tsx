import { describe, it, expect } from 'vitest'
import { domainToASCII, domainToUnicode } from 'node:url'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { PunycodeTool } from '../punycode'

// Checks the examples in src/guides/en/punycode.tsx against the tool and Node's encoder.

function convert(mode: 'encode' | 'decode', input: string) {
  cleanup()
  render(<PunycodeTool />)
  if (mode === 'decode') fireEvent.click(screen.getByRole('button', { name: 'Decode (Punycode to Unicode)' }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'encode' ? 'Encode to Punycode' : 'Decode to Unicode' }))
  return {
    output: (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value ?? '',
    error: screen.queryByRole('alert')?.textContent ?? '',
  }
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
  ])('encodes %s like Node does and decodes it back', (input, expected) => {
    expect(convert('encode', input)).toEqual({ output: expected, error: '' })
    expect(domainToASCII(input)).toBe(expected)
    expect(convert('decode', expected)).toEqual({ output: input, error: '' })
  })

  it('keeps ASCII labels as typed', () => {
    expect(convert('encode', 'MÜNCHEN.DE').output).toBe('xn--mnchen-3ya.DE')
  })

  it('converts only the host of a URL or email address', () => {
    expect(convert('encode', 'https://münchen.de/path').output).toBe('https://xn--mnchen-3ya.de/path')
    expect(convert('encode', 'https://user@bücher.example:8080/straße?q=ü#top').output).toBe(
      'https://user@xn--bcher-kva.example:8080/straße?q=ü#top',
    )
    expect(convert('encode', 'info@münchen.de').output).toBe('info@xn--mnchen-3ya.de')
    expect(convert('decode', 'https://xn--mnchen-3ya.de/path').output).toBe('https://münchen.de/path')
  })

  it('converts one domain per line', () => {
    expect(convert('encode', 'münchen.de\nbücher.example').output).toBe('xn--mnchen-3ya.de\nxn--bcher-kva.example')
  })

  it('decodes xn-- labels', () => {
    expect(convert('decode', 'xn--mnchen-3ya.de').output).toBe('münchen.de')
    expect(convert('decode', 'XN--MNCHEN-3YA.de').output).toBe('münchen.de')
    expect(convert('decode', 'xn--80ak6aa92e.com').output).toBe('аррӏе.com')
    expect(domainToUnicode('xn--80ak6aa92e.com')).toBe('аррӏе.com')
  })

  it.each([
    ['xn--zz!.com', 'Label xn--zz!: Invalid Punycode: invalid digit'],
    ['xn--a', 'Label xn--a: U+0080 is not allowed in a domain name (control, whitespace, private-use or unassigned character)'],
    ['xn--abc-.com', 'Label xn--abc-: Invalid Punycode: the label decodes to plain ASCII, which must not carry the xn-- prefix'],
    ['xn--mnchen-3y.de', 'Label xn--mnchen-3y: Invalid Punycode: unexpected end of input'],
    ['https:///path', 'No hostname found. Enter a domain such as münchen.de, or a URL such as https://münchen.de/path.'],
  ])('reports an error for %s', (input, error) => {
    expect(convert('decode', input)).toEqual({ output: '', error })
  })

  it('rejects characters that cannot appear in a domain', () => {
    expect(convert('encode', 'mün chen.de')).toEqual({
      output: '',
      error:
        'Label mün chen: U+0020 is not allowed in a domain name (control, whitespace, private-use or unassigned character)',
    })
  })
})
