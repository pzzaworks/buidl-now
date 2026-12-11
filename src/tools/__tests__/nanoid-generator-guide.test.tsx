import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { NanoidGeneratorTool, collisionEstimate, formatDuration, formatIdCount } from '../nanoid-generator'

// Backs the lengths, limits, messages and collision figures in
// src/guides/en/nanoid-generator.tsx.

const ALPHABET = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict'

function renderWith(length: string, count: string) {
  cleanup()
  render(<NanoidGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: length } })
  fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: count } })
  fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))
}

function generate(length: string, count: string) {
  renderWith(length, count)
  const output = screen
    .getAllByRole('textbox')
    .find((el) => el.hasAttribute('readonly')) as HTMLInputElement | HTMLTextAreaElement
  return output.value.split('\n')
}

describe('nanoid generator guide examples', () => {
  it('uses a 64-symbol URL-safe alphabet', () => {
    expect(new Set(ALPHABET).size).toBe(64)
    expect([...ALPHABET].sort().join('')).toBe(
      '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz',
    )
  })

  it('defaults to 21 characters, 126 bits', () => {
    const [id] = generate('21', '1')
    expect(id).toHaveLength(21)
    expect([...id].every((c) => ALPHABET.includes(c))).toBe(true)
    expect(21 * Math.log2(64)).toBe(126)
  })

  it('accepts lengths 1 to 128', () => {
    expect(generate('1', '1')[0]).toHaveLength(1)
    expect(generate('128', '1')[0]).toHaveLength(128)
  })

  it('rejects 0, empty, negative, decimal and too-large lengths with a message', () => {
    for (const value of ['0', '', '-5', '2.5', '500']) {
      renderWith(value, '1')
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Length must be a whole number from 1 to 128.',
      )
      expect(screen.queryAllByRole('textbox').some((el) => el.hasAttribute('readonly'))).toBe(false)
    }
  })

  it('rejects a count of 0 or above 100 with a message', () => {
    for (const value of ['0', '', '250']) {
      renderWith('10', value)
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Number of IDs must be a whole number from 1 to 100.',
      )
    }
  })

  it('generates up to 100 IDs, one per line', () => {
    const ids = generate('10', '100')
    expect(ids).toHaveLength(100)
    expect(ids.every((id) => id.length === 10)).toBe(true)
  })

  it('shows the collision estimate quoted in the guide', () => {
    renderWith('21', '1')
    expect(
      screen.getByText(
        'About 1.3 × 10¹⁸ IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 41.4 thousand years.',
      ),
    ).toBeInTheDocument()
    renderWith('8', '1')
    expect(
      screen.getByText(
        'About 2.38 million IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 2 seconds.',
      ),
    ).toBeInTheDocument()
  })
})

describe('nanoid collision table', () => {
  it('matches the tool output for each length', () => {
    const rows = [8, 10, 12, 16, 21, 32].map((length) => {
      const { ids, seconds } = collisionEstimate(64, length)
      return [length, length * 6, formatIdCount(ids, 'en'), formatDuration(seconds, 'en')]
    })
    expect(rows).toEqual([
      [8, 48, '2.38 million', '2 seconds'],
      [10, 60, '152 million', '3 minutes'],
      [12, 72, '9.74 billion', '3 hours'],
      [16, 96, '39.9 trillion', '1.26 years'],
      [21, 126, '1.3 × 10¹⁸', '41.4 thousand years'],
      [32, 192, '1.1 × 10²⁸', '356 trillion years'],
    ])
  })

  it('uses the collision calculator formula', () => {
    const { ids } = collisionEstimate(64, 21)
    expect(ids).toBeCloseTo(Math.sqrt(2 * 2 ** 126 * Math.log(1 / (1 - 0.01))), -10)
  })
})
