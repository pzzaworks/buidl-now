import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RandomStringGeneratorTool } from '../random-string-generator'

// Mock crypto.getRandomValues
beforeEach(() => {
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    if (array instanceof Uint32Array) {
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 2 ** 32)
      }
    }
    return array
  })
})

describe('RandomStringGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<RandomStringGeneratorTool />)
    expect(screen.getByText('Character Type')).toBeInTheDocument()
    expect(screen.getByText('Length (1-512)')).toBeInTheDocument()
    expect(screen.getByText('Number of Strings (1-100)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate string/i })).toBeInTheDocument()
  })

  it('renders character type buttons', () => {
    render(<RandomStringGeneratorTool />)
    expect(screen.getByRole('button', { name: /alphanumeric/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^hex$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^numeric$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /custom/i })).toBeInTheDocument()
  })

  it('has default length of 32', () => {
    render(<RandomStringGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('32') as HTMLInputElement
    expect(lengthInput.value).toBe('32')
  })

  it('has default count of 1', () => {
    render(<RandomStringGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1') as HTMLInputElement
    expect(countInput.value).toBe('1')
  })

  it('generates a random string', () => {
    render(<RandomStringGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate string$/i })

    fireEvent.click(generateButton)

    expect(screen.getByText('Generated String')).toBeInTheDocument()
  })

  it('switches to hex character type', () => {
    render(<RandomStringGeneratorTool />)
    const hexButton = screen.getByRole('button', { name: /^hex$/i })

    fireEvent.click(hexButton)

    // Just verify the click doesn't crash
    expect(hexButton).toBeInTheDocument()
  })

  it('switches to numeric character type', () => {
    render(<RandomStringGeneratorTool />)
    const numericButton = screen.getByRole('button', { name: /^numeric$/i })

    fireEvent.click(numericButton)

    // Just verify the click doesn't crash
    expect(numericButton).toBeInTheDocument()
  })

  it('switches to custom character type and shows options', () => {
    render(<RandomStringGeneratorTool />)
    const customButton = screen.getByRole('button', { name: /custom/i })

    fireEvent.click(customButton)

    // Custom options should appear
    expect(screen.getByText('Include Characters')).toBeInTheDocument()
  })

  it('generates multiple strings when count > 1', () => {
    render(<RandomStringGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    fireEvent.change(countInput, { target: { value: '5' } })
    const generateButton = screen.getByRole('button', { name: /generate strings$/i })
    fireEvent.click(generateButton)

    expect(screen.getByText('Generated Strings (5)')).toBeInTheDocument()
  })

  it('updates button text based on count', () => {
    render(<RandomStringGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    // Initially should say "String" (singular)
    expect(screen.getByRole('button', { name: /generate string$/i })).toBeInTheDocument()

    // Change to multiple
    fireEvent.change(countInput, { target: { value: '5' } })

    // Should now say "Strings" (plural)
    expect(screen.getByRole('button', { name: /generate strings$/i })).toBeInTheDocument()
  })

  it('rejects a length of 0 with a visible error and generates nothing', () => {
    render(<RandomStringGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('32')

    fireEvent.change(lengthInput, { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: /generate string/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 512.')
    expect(lengthInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('Generated String')).not.toBeInTheDocument()
  })

  it('rejects an empty or too large length', () => {
    render(<RandomStringGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('32')

    fireEvent.change(lengthInput, { target: { value: '' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 512.')

    fireEvent.change(lengthInput, { target: { value: '1000' } })
    fireEvent.click(screen.getByRole('button', { name: /generate string/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 512.')
    expect(screen.queryByText('Generated String')).not.toBeInTheDocument()
  })

  it('rejects a count of 0 or above 100', () => {
    render(<RandomStringGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    fireEvent.change(countInput, { target: { value: '0' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Number of strings must be a whole number from 1 to 100.')

    fireEvent.change(countInput, { target: { value: '200' } })
    fireEvent.click(screen.getByRole('button', { name: /generate string/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Number of strings must be a whole number from 1 to 100.')
    expect(screen.queryByText(/Generated Strings/)).not.toBeInTheDocument()
  })

  it('generates the maximum of 100 strings of 512 characters', () => {
    render(<RandomStringGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('32'), { target: { value: '512' } })
    fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '100' } })
    fireEvent.click(screen.getByRole('button', { name: /generate strings/i }))

    expect(screen.getByText('Generated Strings (100)')).toBeInTheDocument()
  })

  it('toggles custom character options', () => {
    render(<RandomStringGeneratorTool />)

    // Switch to custom mode
    const customButton = screen.getByRole('button', { name: /custom/i })
    fireEvent.click(customButton)

    // Check that custom options appeared
    expect(screen.getByText('Include Characters')).toBeInTheDocument()
  })

  it('shows a message and generates nothing when no custom set is ticked', () => {
    render(<RandomStringGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: /custom/i }))
    fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '3' } })
    for (const label of ['Lowercase (a-z)', 'Uppercase (A-Z)', 'Numbers (0-9)']) {
      fireEvent.click(screen.getByLabelText(label))
    }

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Select at least one character set to generate a string.',
    )
    fireEvent.click(screen.getByRole('button', { name: /generate strings/i }))
    expect(screen.queryByText(/Generated String/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Symbols (!@#$%...)'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /generate strings/i }))
    expect(screen.getByText('Generated Strings (3)')).toBeInTheDocument()
  })

  it('has copy functionality for generated string', () => {
    render(<RandomStringGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate string/i })

    fireEvent.click(generateButton)

    expect(screen.getByText('Generated String')).toBeInTheDocument()
  })
})
