import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PasswordGeneratorTool, buildCharset, LOWERCASE, UPPERCASE, NUMBERS, SYMBOLS } from '../password-generator'

describe('PasswordGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<PasswordGeneratorTool />)
    expect(screen.getByText('Password Length (4-128)')).toBeInTheDocument()
    expect(screen.getByText('Character Types')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate Password' })).toBeInTheDocument()
  })

  it('displays all character type options', () => {
    render(<PasswordGeneratorTool />)
    expect(screen.getByText('Lowercase (a-z)')).toBeInTheDocument()
    expect(screen.getByText('Uppercase (A-Z)')).toBeInTheDocument()
    expect(screen.getByText('Numbers (0-9)')).toBeInTheDocument()
    expect(screen.getByText('Symbols (!@#$%^&*...)')).toBeInTheDocument()
  })

  it('has default length of 16', () => {
    render(<PasswordGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('16')
    expect(lengthInput).toHaveValue(16)
  })

  it('generates a password', () => {
    render(<PasswordGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    fireEvent.click(generateButton)

    expect(screen.getByText('Generated Password')).toBeInTheDocument()
  })

  it('generates password with correct length', () => {
    render(<PasswordGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('16')
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    fireEvent.change(lengthInput, { target: { value: '20' } })
    fireEvent.click(generateButton)

    const inputs = screen.getAllByRole('textbox')
    const passwordInput = inputs.find(input => input.hasAttribute('readonly'))
    if (passwordInput) {
      const password = (passwordInput as HTMLInputElement).value
      expect(password.length).toBe(20)
    }
  })

  it('limits length to maximum of 128', () => {
    render(<PasswordGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('16')
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    fireEvent.change(lengthInput, { target: { value: '200' } })
    fireEvent.click(generateButton)

    const inputs = screen.getAllByRole('textbox')
    const passwordInput = inputs.find(input => input.hasAttribute('readonly'))
    if (passwordInput) {
      const password = (passwordInput as HTMLInputElement).value
      expect(password.length).toBe(128)
    }
  })

  it('limits length to minimum of 4', () => {
    render(<PasswordGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('16')
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    fireEvent.change(lengthInput, { target: { value: '2' } })
    fireEvent.click(generateButton)

    const inputs = screen.getAllByRole('textbox')
    const passwordInput = inputs.find(input => input.hasAttribute('readonly'))
    if (passwordInput) {
      const password = (passwordInput as HTMLInputElement).value
      expect(password.length).toBe(4)
    }
  })

  it('generates password with only lowercase when other options unchecked', () => {
    render(<PasswordGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    // Uncheck all except lowercase
    const uppercaseCheckbox = screen.getByRole('checkbox', { name: 'Uppercase (A-Z)' })
    const numbersCheckbox = screen.getByRole('checkbox', { name: 'Numbers (0-9)' })
    const symbolsCheckbox = screen.getByRole('checkbox', { name: 'Symbols (!@#$%^&*...)' })

    fireEvent.click(uppercaseCheckbox)
    fireEvent.click(numbersCheckbox)
    fireEvent.click(symbolsCheckbox)

    fireEvent.click(generateButton)

    const inputs = screen.getAllByRole('textbox')
    const passwordInput = inputs.find(input => input.hasAttribute('readonly'))
    if (passwordInput) {
      const password = (passwordInput as HTMLInputElement).value
      expect(password).toMatch(/^[a-z]+$/)
    }
  })

  it('does not generate password when all options are unchecked', () => {
    render(<PasswordGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    // Uncheck all options
    const lowercaseCheckbox = screen.getByRole('checkbox', { name: 'Lowercase (a-z)' })
    const uppercaseCheckbox = screen.getByRole('checkbox', { name: 'Uppercase (A-Z)' })
    const numbersCheckbox = screen.getByRole('checkbox', { name: 'Numbers (0-9)' })
    const symbolsCheckbox = screen.getByRole('checkbox', { name: 'Symbols (!@#$%^&*...)' })

    fireEvent.click(lowercaseCheckbox)
    fireEvent.click(uppercaseCheckbox)
    fireEvent.click(numbersCheckbox)
    fireEvent.click(symbolsCheckbox)

    fireEvent.click(generateButton)

    // Should not show generated password section
    expect(screen.queryByText('Generated Password')).not.toBeInTheDocument()
  })

  it('generates different passwords on each click', () => {
    render(<PasswordGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: 'Generate Password' })

    fireEvent.click(generateButton)
    const inputs1 = screen.getAllByRole('textbox')
    const password1 = inputs1.find(input => input.hasAttribute('readonly'))?.getAttribute('value')

    fireEvent.click(generateButton)
    const inputs2 = screen.getAllByRole('textbox')
    const password2 = inputs2.find(input => input.hasAttribute('readonly'))?.getAttribute('value')

    // Passwords should be different (extremely unlikely to be the same with 16 chars)
    expect(password1).not.toBe(password2)
  })

  it('all character type checkboxes are checked by default', () => {
    render(<PasswordGeneratorTool />)

    const lowercaseCheckbox = screen.getByRole('checkbox', { name: 'Lowercase (a-z)' })
    const uppercaseCheckbox = screen.getByRole('checkbox', { name: 'Uppercase (A-Z)' })
    const numbersCheckbox = screen.getByRole('checkbox', { name: 'Numbers (0-9)' })
    const symbolsCheckbox = screen.getByRole('checkbox', { name: 'Symbols (!@#$%^&*...)' })

    expect(lowercaseCheckbox).toBeChecked()
    expect(uppercaseCheckbox).toBeChecked()
    expect(numbersCheckbox).toBeChecked()
    expect(symbolsCheckbox).toBeChecked()
  })
})

// Facts printed in the Spanish guide (src/guides/es/password-generator.tsx).
describe('password pool sizes and entropy table', () => {
  const all = { lowercase: true, uppercase: true, numbers: true, symbols: true }

  it('uses 26 lowercase, 26 uppercase, 10 digits and 26 symbols', () => {
    expect(LOWERCASE).toHaveLength(26)
    expect(UPPERCASE).toHaveLength(26)
    expect(NUMBERS).toHaveLength(10)
    expect(SYMBOLS).toBe('!@#$%^&*()_+-=[]{}|;:,.<>?')
    expect(new Set(SYMBOLS).size).toBe(26)
    expect(new Set(buildCharset(all)).size).toBe(88)
  })

  it('builds the pools of the table columns', () => {
    expect(buildCharset({ ...all, uppercase: false, numbers: false, symbols: false })).toHaveLength(26)
    expect(buildCharset({ ...all, uppercase: false, symbols: false })).toHaveLength(36)
    expect(buildCharset({ ...all, symbols: false })).toHaveLength(62)
    expect(buildCharset(all)).toHaveLength(88)
    expect(buildCharset({ lowercase: false, uppercase: false, numbers: false, symbols: false })).toBe('')
  })

  it('matches the rounded entropy table, length * log2(pool)', () => {
    const pools = [26, 36, 62, 88]
    const bits = (length: number) => pools.map((pool) => Math.round(length * Math.log2(pool)))
    expect(bits(8)).toEqual([38, 41, 48, 52])
    expect(bits(12)).toEqual([56, 62, 71, 78])
    expect(bits(16)).toEqual([75, 83, 95, 103])
    expect(bits(20)).toEqual([94, 103, 119, 129])
    expect(bits(24)).toEqual([113, 124, 143, 155])
    expect(bits(32)).toEqual([150, 165, 191, 207])
    // Per-character figures quoted in the text
    expect(Math.log2(88).toFixed(2)).toBe('6.46')
    expect(Math.log2(10).toFixed(2)).toBe('3.32')
  })

  it('draws every character with crypto.getRandomValues', () => {
    const spy = vi.spyOn(crypto, 'getRandomValues')
    render(<PasswordGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Generate Password' }))
    // One 32-bit draw per character at least (more when a draw is rejected).
    expect(spy.mock.calls.length).toBeGreaterThanOrEqual(16)
    spy.mockRestore()
  })

  it('matches the other figures of the guide', () => {
    // Chance that a 16-character password from all 88 characters has no digit: (78/88)^16
    expect(((88 - NUMBERS.length) / 88) ** 16).toBeCloseTo(0.145, 3)
    // A 6-word passphrase from a 7776-word (6^5) Diceware list
    expect(Math.round(6 * Math.log2(7776))).toBe(78)
    expect(Math.log2(7776).toFixed(1)).toBe('12.9')
  })
})

describe('length input', () => {
  const generatedLength = (value: string) => {
    render(<PasswordGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('16'), { target: { value } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Password' }))
    const output = screen.getAllByRole('textbox').find((input) => input.hasAttribute('readonly'))
    return (output as HTMLInputElement).value.length
  }

  it('clamps 0 to the minimum of 4 instead of falling back to 16', () => {
    expect(generatedLength('0')).toBe(4)
  })

  it('uses the default of 16 when the field is empty', () => {
    expect(generatedLength('')).toBe(16)
  })
})
