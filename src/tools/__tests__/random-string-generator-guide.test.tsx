import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { RandomStringGeneratorTool } from '../random-string-generator'

// Backs the character sets, limits and entropy figures in
// src/guides/en/random-string-generator.tsx.

function generate(type: RegExp, length: string, count = '1') {
  cleanup()
  render(<RandomStringGeneratorTool />)
  fireEvent.click(screen.getByRole('button', { name: type }))
  fireEvent.change(screen.getByPlaceholderText('32'), { target: { value: length } })
  fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: count } })
  fireEvent.click(screen.getByRole('button', { name: /generate string/i }))
  const output = screen
    .getAllByRole('textbox')
    .find((el) => el.hasAttribute('readonly')) as HTMLInputElement | HTMLTextAreaElement
  return output.value.split('\n')
}

describe('random string generator guide examples', () => {
  it('produces lowercase hex', () => {
    const [value] = generate(/^hex$/i, '64')
    expect(value).toMatch(/^[0-9a-f]{64}$/)
  })

  it('produces digits only for Numeric', () => {
    expect(generate(/^numeric$/i, '6')[0]).toMatch(/^[0-9]{6}$/)
  })

  it('produces A-Z, a-z and 0-9 for Alphanumeric', () => {
    expect(generate(/alphanumeric/i, '512')[0]).toMatch(/^[A-Za-z0-9]{512}$/)
  })

  it('falls back to 32 for 0 and clamps the length to 512', () => {
    expect(generate(/alphanumeric/i, '0')[0]).toHaveLength(32)
    expect(generate(/alphanumeric/i, '9999')[0]).toHaveLength(512)
  })

  it('caps the count at 100', () => {
    expect(generate(/^hex$/i, '8', '1000')).toHaveLength(100)
  })

  it('matches the entropy figures', () => {
    expect(32 * Math.log2(16)).toBe(128)
    expect(64 * Math.log2(16)).toBe(256)
    expect((32 * Math.log2(62)).toFixed(1)).toBe('190.5')
    expect((6 * Math.log2(10)).toFixed(1)).toBe('19.9')
    expect(Math.ceil(128 / Math.log2(62))).toBe(22)
    expect(Math.round(22 * Math.log2(62))).toBe(131)
    expect(Math.log2(62).toFixed(2)).toBe('5.95')
    expect(Math.log2(10).toFixed(2)).toBe('3.32')
    expect(Math.log2(88).toFixed(2)).toBe('6.46')
  })
})
