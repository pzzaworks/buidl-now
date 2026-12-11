import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { PasswordGeneratorTool, SYMBOLS } from '../password-generator'

// Backs the length handling and symbol set in src/guides/en/password-generator.tsx.
// The entropy table itself is asserted in password-generator.test.tsx.

function generate(length: string) {
  cleanup()
  render(<PasswordGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText('16'), { target: { value: length } })
  fireEvent.click(screen.getByRole('button', { name: 'Generate Password' }))
  const output = screen.getAllByRole('textbox').find((el) => el.hasAttribute('readonly')) as
    | HTMLInputElement
    | undefined
  return output?.value
}

describe('password generator guide examples', () => {
  it('has 26 symbols', () => {
    expect(SYMBOLS).toBe('!@#$%^&*()_+-=[]{}|;:,.<>?')
    expect(SYMBOLS.length).toBe(26)
  })

  it('clamps 0 and 2 up to 4 and 500 down to 128', () => {
    expect(generate('0')).toHaveLength(4)
    expect(generate('2')).toHaveLength(4)
    expect(generate('500')).toHaveLength(128)
  })

  it('falls back to 16 for an empty length', () => {
    expect(generate('')).toHaveLength(16)
  })

  it('shows nothing when every character type is unchecked', () => {
    render(<PasswordGeneratorTool />)
    for (const label of ['Lowercase (a-z)', 'Uppercase (A-Z)', 'Numbers (0-9)', 'Symbols (!@#$%^&*...)']) {
      fireEvent.click(screen.getByLabelText(label))
    }
    fireEvent.click(screen.getByRole('button', { name: 'Generate Password' }))
    expect(screen.queryByText('Generated Password')).not.toBeInTheDocument()
  })

  it('matches the entropy figures for dropping symbols', () => {
    expect(Math.round(20 * Math.log2(62))).toBe(119)
    expect(Math.round(18 * Math.log2(62))).toBe(107)
    expect(Math.round(16 * Math.log2(88))).toBe(103)
  })
})
