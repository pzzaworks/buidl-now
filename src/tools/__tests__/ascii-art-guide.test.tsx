import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { AsciiArtTool } from '../ascii-art'
import { asciiArtExamples } from '@/guides/en/ascii-art'

// Checks the examples in src/guides/en/ascii-art.tsx against the tool.

function art(input: string, font = 'Standard') {
  cleanup()
  render(<AsciiArtTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text to convert to ASCII art...'), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: font }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value ?? null
}

describe('ascii-art guide examples', () => {
  it('renders Hi in Standard, Small and Mini', () => {
    expect(art('Hi')).toBe(asciiArtExamples.standard)
    expect(art('Hi', 'Small')).toBe(asciiArtExamples.small)
    expect(art('Hi', 'Mini')).toBe(asciiArtExamples.mini)
  })

  it.each([
    ['Standard', 6],
    ['Small', 5],
    ['Mini', 4],
    ['Big', 8],
    ['Doom', 8],
    ['Slant', 6],
    ['Banner', 8],
    ['Block', 8],
    ['Lean', 8],
    ['Script', 7],
  ])('%s draws Hi in %i lines', (font, lines) => {
    expect(art('Hi', font)?.split('\n')).toHaveLength(lines)
  })

  it('skips characters the font does not define', () => {
    expect(art('Hello 😀 World')).toBe(art('Hello  World'))
    expect(art('€')).toBeNull()
    expect(art('Привет')).toBeNull()
  })
})
