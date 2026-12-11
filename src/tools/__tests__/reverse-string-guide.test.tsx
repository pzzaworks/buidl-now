import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReverseStringTool } from '../reverse-string'

// Every example quoted in src/guides/en/reverse-string.tsx is asserted here.

function setup(value: string) {
  render(<ReverseStringTool />)
  const [input, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[]
  fireEvent.change(input, { target: { value } })
  return { input, output }
}

function stat(label: 'Characters' | 'Words'): string | null {
  return screen.getByText(label).previousElementSibling?.textContent ?? null
}

describe('reverse string guide examples', () => {
  it('reverses a sentence and counts characters and words', () => {
    const { output } = setup('Hello, World!')
    expect(output.value).toBe('!dlroW ,olleH')
    expect(stat('Characters')).toBe('13')
    expect(stat('Words')).toBe('2')
  })

  it('a one-word palindrome reverses to itself', () => {
    expect(setup('racecar').output.value).toBe('racecar')
  })

  it('a phrase palindrome keeps its spaces in place', () => {
    expect(setup('never odd or even').output.value).toBe('neve ro ddo reven')
  })

  it('reverses line order too', () => {
    expect(setup('first\nsecond').output.value).toBe('dnoces\ntsrif')
  })

  it('reverses a hex string by character, not by byte', () => {
    expect(setup('0x1234').output.value).toBe('4321x0')
  })

  it('swap puts the reversed text back into the input', () => {
    const { input, output } = setup('stressed')
    expect(output.value).toBe('desserts')
    fireEvent.click(screen.getByRole('button', { name: 'Swap Input/Output' }))
    expect(input.value).toBe('desserts')
    expect(output.value).toBe('stressed')
  })

  it('keeps emoji intact and counts each as one character', () => {
    const { output } = setup('a😀b')
    expect(output.value).toBe('b😀a')
    expect(stat('Characters')).toBe('3')
  })

  it('keeps flags, family emoji and skin tones intact', () => {
    expect(setup('🇹🇷 👨‍👩‍👧 👍🏽').output.value).toBe('👍🏽 👨‍👩‍👧 🇹🇷')
    expect(stat('Characters')).toBe('5')
  })

  it('keeps a decomposed accent on its letter', () => {
    // "café" written as e + U+0301 COMBINING ACUTE ACCENT
    const { output } = setup('café')
    expect(output.value).toBe('éfac')
    expect(stat('Characters')).toBe('4')
  })

  it('a precomposed accent reverses the same way', () => {
    expect(setup('café').output.value).toBe('éfac')
  })

  it('swap is disabled while the output is empty', () => {
    render(<ReverseStringTool />)
    expect(screen.getByRole('button', { name: 'Swap Input/Output' })).toBeDisabled()
  })
})
