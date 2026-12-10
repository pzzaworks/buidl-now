import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { UuidGeneratorTool } from '../uuid-generator'

// UUID v4 format regex
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

describe('UuidGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<UuidGeneratorTool />)
    expect(screen.getByText('Number of UUIDs (1-100)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Generate UUID/ })).toBeInTheDocument()
  })

  it('displays count input with default value', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')
    expect(countInput).toHaveValue(1)
  })

  it('generates a single UUID', () => {
    render(<UuidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.click(generateButton)

    expect(screen.getByText('Generated UUID (v4)')).toBeInTheDocument()
    const uuidInput = screen.getByRole('textbox', { hidden: false })
    // Just check the format of the UUID shown in the readonly input
    const inputs = screen.getAllByRole('textbox')
    const uuidValue = inputs.find(input => {
      const value = (input as HTMLInputElement).value
      return UUID_V4_REGEX.test(value)
    })
    expect(uuidValue).toBeDefined()
  })

  it('generates a valid UUID v4 format', () => {
    render(<UuidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.click(generateButton)

    const inputs = screen.getAllByRole('textbox')
    const uuidInput = inputs.find(input => input.hasAttribute('readonly'))
    if (uuidInput) {
      const value = (uuidInput as HTMLInputElement).value
      expect(value).toMatch(UUID_V4_REGEX)
    }
  })

  it('generates multiple UUIDs when count is greater than 1', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.change(countInput, { target: { value: '5' } })
    fireEvent.click(generateButton)

    expect(screen.getByText('Generated UUIDs (5)')).toBeInTheDocument()
  })

  it('limits count to maximum of 100', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.change(countInput, { target: { value: '150' } })
    fireEvent.click(generateButton)

    // Should only generate 100
    expect(screen.getByText('Generated UUIDs (100)')).toBeInTheDocument()
  })

  it('limits count to minimum of 1', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.change(countInput, { target: { value: '0' } })
    fireEvent.click(generateButton)

    // Should generate 1
    expect(screen.getByText('Generated UUID (v4)')).toBeInTheDocument()
  })

  it('handles invalid count input', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.change(countInput, { target: { value: 'abc' } })
    fireEvent.click(generateButton)

    // Should default to 1
    expect(screen.getByText('Generated UUID (v4)')).toBeInTheDocument()
  })

  it('changes button text based on count', () => {
    render(<UuidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    expect(screen.getByRole('button', { name: 'Generate UUID' })).toBeInTheDocument()

    fireEvent.change(countInput, { target: { value: '5' } })

    expect(screen.getByRole('button', { name: 'Generate UUIDs' })).toBeInTheDocument()
  })

  it('generates different UUIDs on each click', () => {
    render(<UuidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /Generate UUID/ })

    fireEvent.click(generateButton)
    const inputs1 = screen.getAllByRole('textbox')
    const uuid1 = inputs1.find(input => input.hasAttribute('readonly'))?.getAttribute('value')

    fireEvent.click(generateButton)
    const inputs2 = screen.getAllByRole('textbox')
    const uuid2 = inputs2.find(input => input.hasAttribute('readonly'))?.getAttribute('value')

    // UUIDs should be different (extremely unlikely to be the same)
    expect(uuid1).not.toBe(uuid2)
  })
})

describe('UuidGeneratorTool randomness source', () => {
  it('uses crypto.randomUUID for a single UUID', () => {
    const spy = vi.spyOn(crypto, 'randomUUID')
    render(<UuidGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: /Generate UUID/ }))
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mockRestore()
  })

  it('uses crypto.randomUUID for every UUID of a batch of 100, all unique and v4, one per line', () => {
    const spy = vi.spyOn(crypto, 'randomUUID')
    render(<UuidGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '100' } })
    fireEvent.click(screen.getByRole('button', { name: /Generate UUIDs/ }))
    expect(spy).toHaveBeenCalledTimes(100)
    spy.mockRestore()

    const output = screen.getAllByRole('textbox').find((el) => el.hasAttribute('readonly')) as HTMLTextAreaElement
    const lines = output.value.split('\n')
    expect(lines).toHaveLength(100)
    expect(new Set(lines).size).toBe(100)
    for (const line of lines) expect(line).toMatch(UUID_V4_REGEX)
  })
})

// Examples and numbers printed in the guide (src/guides/en/uuid-generator.tsx).
describe('UUID v4 facts used in the guide', () => {
  it('the annotated example is a v4 UUID with the RFC 9562 variant', () => {
    const example = '550e8400-e29b-41d4-a716-446655440000'
    expect(example).toMatch(UUID_V4_REGEX)
    const hex = example.replace(/-/g, '')
    expect(hex).toHaveLength(32)
    // Version: the high nibble of octet 6 (RFC 9562, section 4.2).
    expect(hex[12]).toBe('4')
    // Variant: the top two bits of octet 8 are 10 (RFC 9562, section 4.1).
    expect(parseInt(hex[16], 16).toString(2).padStart(4, '0').slice(0, 2)).toBe('10')
    expect(hex[16]).toBe('a')
  })

  it('the code-snippet checks hold', () => {
    expect('50b5d9bb-ce5d-4b8f-a7d0-99dede74f6e4').toMatch(UUID_V4_REGEX)
    expect('not-a-uuid').not.toMatch(UUID_V4_REGEX)
    // A version 1 UUID (the RFC 9562 DNS namespace ID) is not v4.
    expect('6ba7b810-9dad-11d1-80b4-00c04fd430c8').not.toMatch(UUID_V4_REGEX)
  })

  it('has 122 random bits: 128 minus 4 version bits minus 2 variant bits', () => {
    expect(128 - 4 - 2).toBe(122)
    expect((2 ** 122 / 1e36).toFixed(2)).toBe('5.32')
  })

  // Birthday bound with N = 2^122 equally likely values. The chance of at least
  // one collision among n values is p ~ 1 - exp(-n^2 / (2N)), so
  // n ~ sqrt(2 * N * ln(1 / (1 - p))). For p = 50%: n ~ sqrt(2 * 2^122 * ln 2).
  it('needs about 2.71 quintillion v4 UUIDs for a 50% chance of one collision', () => {
    const n = Math.sqrt(2 * 2 ** 122 * Math.LN2)
    expect((n / 1e18).toFixed(2)).toBe('2.71')
    // At one billion UUIDs per second that takes about 86 years (365.25-day years).
    expect((n / 1e9 / (365.25 * 86400)).toFixed(0)).toBe('86')
  })

  it('needs about 103 trillion v4 UUIDs for a one-in-a-billion chance of one collision', () => {
    const n = Math.sqrt(2 * 2 ** 122 * -Math.log1p(-1e-9))
    expect((n / 1e12).toFixed(0)).toBe('103')
  })
})
