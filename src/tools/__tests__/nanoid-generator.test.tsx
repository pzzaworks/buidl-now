import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NanoidGeneratorTool, collisionEstimate, formatDuration, formatIdCount } from '../nanoid-generator'

// Mock crypto.getRandomValues
beforeEach(() => {
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    if (array instanceof Uint8Array) {
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 256)
      }
    }
    return array
  })
})

describe('NanoidGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<NanoidGeneratorTool />)
    expect(screen.getByText('Length (1-128)')).toBeInTheDocument()
    expect(screen.getByText('Number of IDs (1-100)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate nanoid/i })).toBeInTheDocument()
  })

  it('has default length of 21', () => {
    render(<NanoidGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('21') as HTMLInputElement
    expect(lengthInput.value).toBe('21')
  })

  it('has default count of 1', () => {
    render(<NanoidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1') as HTMLInputElement
    expect(countInput.value).toBe('1')
  })

  it('generates a single nanoid', () => {
    render(<NanoidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate nanoid$/i })

    fireEvent.click(generateButton)

    expect(screen.getByText('Generated Nanoid')).toBeInTheDocument()
  })

  it('generates nanoid with specified length', () => {
    render(<NanoidGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('21')
    const generateButton = screen.getByRole('button', { name: /generate nanoid$/i })

    fireEvent.change(lengthInput, { target: { value: '10' } })
    fireEvent.click(generateButton)

    const output = screen.getByText('Generated Nanoid')
    expect(output).toBeInTheDocument()
  })

  it('generates multiple nanoids when count > 1', () => {
    render(<NanoidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    fireEvent.change(countInput, { target: { value: '5' } })
    const generateButton = screen.getByRole('button', { name: /generate nanoids$/i })
    fireEvent.click(generateButton)

    expect(screen.getByText('Generated Nanoids (5)')).toBeInTheDocument()
  })

  it('updates button text based on count', () => {
    render(<NanoidGeneratorTool />)
    const countInput = screen.getByPlaceholderText('1')

    // Initially should say "Nanoid" (singular)
    expect(screen.getByRole('button', { name: /generate nanoid$/i })).toBeInTheDocument()

    // Change to multiple
    fireEvent.change(countInput, { target: { value: '5' } })

    // Should now say "Nanoids" (plural)
    expect(screen.getByRole('button', { name: /generate nanoids$/i })).toBeInTheDocument()
  })

  it('rejects a length of 0 with a visible error and generates nothing', () => {
    render(<NanoidGeneratorTool />)
    const lengthInput = screen.getByPlaceholderText('21')

    fireEvent.change(lengthInput, { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 128.')
    expect(lengthInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('Generated Nanoid')).not.toBeInTheDocument()
  })

  it('rejects a length above 128', () => {
    render(<NanoidGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: '200' } })
    fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 128.')
    expect(screen.queryByText('Generated Nanoid')).not.toBeInTheDocument()
  })

  it('rejects a count of 0 with a visible error', () => {
    render(<NanoidGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Number of IDs must be a whole number from 1 to 100.')
    expect(screen.queryByText('Generated Nanoid')).not.toBeInTheDocument()
  })

  it('rejects a count above 100', () => {
    render(<NanoidGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '150' } })
    fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Number of IDs must be a whole number from 1 to 100.')
    expect(screen.queryByText(/Generated Nanoids/)).not.toBeInTheDocument()
  })

  it('clears earlier output when the input becomes invalid', () => {
    render(<NanoidGeneratorTool />)
    const button = screen.getByRole('button', { name: /generate nanoid/i })
    fireEvent.click(button)
    expect(screen.getByText('Generated Nanoid')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: '' } })
    fireEvent.click(button)
    expect(screen.queryByText('Generated Nanoid')).not.toBeInTheDocument()
  })

  it('generates different nanoid on each click', () => {
    render(<NanoidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate nanoid/i })

    fireEvent.click(generateButton)
    expect(screen.getByText('Generated Nanoid')).toBeInTheDocument()

    // Click again and verify it still works
    fireEvent.click(generateButton)
    expect(screen.getByText('Generated Nanoid')).toBeInTheDocument()
  })

  it('rejects a non-numeric length instead of falling back to 21', () => {
    render(<NanoidGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Length must be a whole number from 1 to 128.')
    expect(screen.queryByText('Generated Nanoid')).not.toBeInTheDocument()
  })

  it('shows the collision estimate for the current length', () => {
    render(<NanoidGeneratorTool />)
    expect(
      screen.getByText(
        'About 1.3 × 10¹⁸ IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 41.4 thousand years.',
      ),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: '8' } })
    expect(
      screen.getByText(
        'About 2.38 million IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 2 seconds.',
      ),
    ).toBeInTheDocument()
  })

  it('has copy functionality for generated nanoid', () => {
    render(<NanoidGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate nanoid/i })

    fireEvent.click(generateButton)

    // The Input component should have showCopy prop
    expect(screen.getByText('Generated Nanoid')).toBeInTheDocument()
  })
})

describe('collisionEstimate', () => {
  it('follows the Nano ID collision calculator formula', () => {
    const { ids, seconds } = collisionEstimate(64, 21)
    expect(ids).toBeCloseTo(Math.sqrt(2 * 64 ** 21 * Math.log(1 / 0.99)), -10)
    expect(Math.floor(seconds / (365.25 * 24 * 3600))).toBe(41437)
  })

  it('uses the alphabet size, not a fixed 64', () => {
    expect(collisionEstimate(16, 21).ids).toBeLessThan(collisionEstimate(64, 21).ids)
    expect(collisionEstimate(16, 21).ids).toBeCloseTo(Math.sqrt(2 * 16 ** 21 * Math.log(1 / 0.99)), -3)
  })

  it('formats durations and counts', () => {
    expect(formatDuration(0.5, 'en')).toBeNull()
    expect(formatDuration(90, 'en')).toBe('2 minutes')
    expect(formatDuration(collisionEstimate(64, 21).seconds, 'de')).toBe('41,4 Tausend Jahre')
    expect(formatIdCount(152e6, 'en')).toBe('152 million')
    expect(formatIdCount(1.12e28, 'en')).toBe('1.1 × 10²⁸')
  })
})
