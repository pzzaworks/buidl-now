import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { RandomStringGeneratorTool } from '../random-string-generator'

// Backs the character sets, limits, messages and entropy figures in
// src/guides/en/random-string-generator.tsx.

const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?'
const CUSTOM_LABELS = ['Lowercase (a-z)', 'Uppercase (A-Z)', 'Numbers (0-9)', 'Symbols (!@#$%...)']

function run(type: RegExp, length: string, count = '1', toggle: string[] = []) {
  cleanup()
  render(<RandomStringGeneratorTool />)
  fireEvent.click(screen.getByRole('button', { name: type }))
  for (const label of toggle) fireEvent.click(screen.getByLabelText(label))
  fireEvent.change(screen.getByPlaceholderText('32'), { target: { value: length } })
  fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: count } })
  fireEvent.click(screen.getByRole('button', { name: /generate string/i }))
}

function output() {
  return screen
    .queryAllByRole('textbox')
    .find((el) => el.hasAttribute('readonly')) as HTMLInputElement | HTMLTextAreaElement | undefined
}

function generate(type: RegExp, length: string, count = '1', toggle: string[] = []) {
  run(type, length, count, toggle)
  return (output() as HTMLInputElement | HTMLTextAreaElement).value.split('\n')
}

function messages(type: RegExp, length: string, count = '1', toggle: string[] = []) {
  run(type, length, count, toggle)
  expect(output()).toBeUndefined()
  return screen.getAllByRole('alert').map((el) => el.textContent)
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

  it('starts at a length of 32 and accepts 1 to 512', () => {
    cleanup()
    render(<RandomStringGeneratorTool />)
    expect(screen.getByPlaceholderText('32')).toHaveValue(32)
    expect(generate(/alphanumeric/i, '1')[0]).toHaveLength(1)
    expect(generate(/alphanumeric/i, '512')[0]).toHaveLength(512)
  })

  it('rejects 0, empty and out-of-range values with the quoted messages', () => {
    for (const length of ['0', '', '-3', '9999']) {
      expect(messages(/alphanumeric/i, length)).toEqual([
        'Length must be a whole number from 1 to 512.',
      ])
    }
    for (const count of ['0', '', '1000']) {
      expect(messages(/^hex$/i, '8', count)).toEqual([
        'Number of strings must be a whole number from 1 to 100.',
      ])
    }
  })

  it('generates up to 100 strings', () => {
    expect(generate(/^hex$/i, '8', '100')).toHaveLength(100)
  })

  it('starts Custom with lowercase, uppercase and numbers ticked', () => {
    cleanup()
    render(<RandomStringGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: /custom/i }))
    const [lower, upper, numbers, symbols] = CUSTOM_LABELS.map((label) => screen.getByLabelText(label))
    expect(lower).toBeChecked()
    expect(upper).toBeChecked()
    expect(numbers).toBeChecked()
    expect(symbols).not.toBeChecked()
  })

  it('shows the quoted message for an empty Custom set and generates nothing', () => {
    expect(messages(/custom/i, '32', '1', CUSTOM_LABELS.slice(0, 3))).toEqual([
      'Select at least one character set to generate a string.',
    ])
  })

  it('draws from the 26 symbols when only Symbols is ticked', () => {
    const [value] = generate(/custom/i, '512', '1', CUSTOM_LABELS)
    expect(new Set(SYMBOLS).size).toBe(26)
    expect([...value].every((c) => SYMBOLS.includes(c))).toBe(true)
    expect(value).toHaveLength(512)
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
