import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { SlugGeneratorTool } from '../slug-generator'

// Checks the examples in src/guides/en/slug-generator.tsx against the tool.

function slug(input: string, option?: 'underscore' | 'keepCase' | 'noTransliterate') {
  cleanup()
  render(<SlugGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText(/Enter text to convert/), { target: { value: input } })
  if (option === 'underscore') fireEvent.click(screen.getByRole('button', { name: 'Underscore (_)' }))
  if (option === 'keepCase') fireEvent.click(screen.getByLabelText('Convert to lowercase'))
  if (option === 'noTransliterate') fireEvent.click(screen.getByLabelText('Transliterate special characters'))
  return (document.querySelector('input[readonly]') as HTMLInputElement | null)?.value ?? null
}

describe('slug-generator guide examples', () => {
  it.each([
    ['Hello World!', 'hello-world'],
    ['Crème Brûlée & Café', 'creme-brulee-cafe'],
    ['Top 10 Tips (2024 Edition)', 'top-10-tips-2024-edition'],
    ["Don't Stop Me Now", 'dont-stop-me-now'],
    ['C++ vs C#', 'c-vs-c'],
    ['--Already--slugged__text', 'already-slugged-text'],
    ["İstanbul'da Şehir Gezisi", 'istanbulda-sehir-gezisi'],
    ['Ærø Øl', 'aero-ol'],
    ['Ärger über Straße', 'arger-uber-strasse'],
    ['Szőlő és bor', 'szolo-es-bor'],
    ['Đorđe Łódź', 'dorde-lodz'],
  ])('%s -> %s', (input, expected) => {
    expect(slug(input)).toBe(expected)
  })

  it('applies the options', () => {
    expect(slug('Hello World!', 'underscore')).toBe('hello_world')
    expect(slug('Hello World!', 'keepCase')).toBe('Hello-World')
    expect(slug('Crème Brûlée & Café', 'noTransliterate')).toBe('crme-brle-caf')
  })

  it('keeps the Turkish dotted capital I with lowercase off', () => {
    expect(slug("İstanbul'da Şehir Gezisi", 'keepCase')).toBe('Istanbulda-Sehir-Gezisi')
    expect(slug('Ærø Øl Straße', 'keepCase')).toBe('Aero-Ol-Strasse')
  })

  it('shows no slug for non-Latin scripts', () => {
    expect(slug('Привет мир')).toBeNull()
  })
})
