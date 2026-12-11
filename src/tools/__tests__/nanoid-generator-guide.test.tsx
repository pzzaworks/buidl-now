import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { NanoidGeneratorTool } from '../nanoid-generator'

// Backs the lengths, limits and entropy figures in src/guides/en/nanoid-generator.tsx.

const ALPHABET = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict'

function generate(length: string, count: string) {
  cleanup()
  render(<NanoidGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText('21'), { target: { value: length } })
  fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: count } })
  fireEvent.click(screen.getByRole('button', { name: /generate nanoid/i }))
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

  it('falls back to 21 for 0 or an empty length and clamps to 1-128', () => {
    expect(generate('0', '1')[0]).toHaveLength(21)
    expect(generate('', '1')[0]).toHaveLength(21)
    expect(generate('500', '1')[0]).toHaveLength(128)
    expect(generate('-5', '1')[0]).toHaveLength(1)
  })

  it('caps the count at 100, one ID per line', () => {
    const ids = generate('10', '250')
    expect(ids).toHaveLength(100)
    expect(ids.every((id) => id.length === 10)).toBe(true)
  })

  it('matches the collision math for 21 characters', () => {
    const n = Math.sqrt(2 * 2 ** 126 * 0.01)
    expect(n.toExponential(2)).toBe('1.30e+18')
    const yearsAtMillionPerSecond = n / 1e6 / (365.25 * 24 * 3600)
    expect(Math.round(yearsAtMillionPerSecond / 100) * 100).toBe(41300)
  })
})

describe('nanoid collision table', () => {
  it('matches the IDs needed for a 1% collision chance per length', () => {
    const rows = [8, 10, 12, 16, 21, 32].map((length) => [
      length,
      length * 6,
      Math.sqrt(2 * 2 ** (length * 6) * 0.01).toExponential(2),
    ])
    expect(rows).toEqual([
      [8, 48, '2.37e+6'],
      [10, 60, '1.52e+8'],
      [12, 72, '9.72e+9'],
      [16, 96, '3.98e+13'],
      [21, 126, '1.30e+18'],
      [32, 192, '1.12e+28'],
    ])
  })
})
