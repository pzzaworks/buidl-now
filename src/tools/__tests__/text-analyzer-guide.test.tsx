import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TextAnalyzerTool } from '../text-analyzer'

// Every statistic quoted in src/guides/en/text-analyzer.tsx is asserted here.

function analyze(value: string) {
  render(<TextAnalyzerTool />)
  fireEvent.change(screen.getByPlaceholderText(/type or paste your text/i), { target: { value } })
}

// Value shown in the card whose label is `label`.
function stat(label: string): string | null {
  return screen.getByText(label, { exact: true }).nextElementSibling?.textContent ?? null
}

function frequencies(): string[] {
  const heading = screen.getByText('Character Frequency Distribution')
  const rows = heading.nextElementSibling?.querySelectorAll('.flex.items-center.gap-3') ?? []
  return Array.from(rows, (row) => {
    const cells = row.querySelectorAll('.font-mono')
    return Array.from(cells, (c) => c.textContent).join(' ')
  })
}

describe('text analyzer guide examples', () => {
  const sample = 'The quick brown fox jumps over the lazy dog. The dog sleeps!\n\nA second paragraph.'

  it('main example', () => {
    analyze(sample)
    expect(stat('Characters')).toBe('81')
    expect(stat('Characters (no spaces)')).toBe('66')
    expect(stat('Lines')).toBe('3')
    expect(stat('Paragraphs')).toBe('2')
    expect(stat('Total Words')).toBe('15')
    expect(stat('Unique Words')).toBe('12')
    expect(stat('Average Word Length')).toBe('4.20')
    expect(stat('Lexical Density')).toBe('80.0%')
    expect(stat('Longest Word')).toBe('paragraph')
    expect(stat('Shortest Word')).toBe('a')
    expect(stat('Average Sentence Length')).toBe('5.0 words')
    expect(stat('Reading Time')).toBe('1 minute')
    expect(frequencies().slice(0, 3)).toEqual(['e 7 11.1%', 'o 6 9.5%', 'a 5 7.9%'])
  })

  it('apostrophes and hyphens split words', () => {
    analyze("don't e-mail")
    expect(stat('Total Words')).toBe('4')
    expect(stat('Shortest Word')).toBe('t')
  })

  it('letters outside a-z are dropped from words', () => {
    analyze('café')
    expect(stat('Total Words')).toBe('1')
    expect(stat('Longest Word')).toBe('caf')
  })

  it('non-Latin text has no words', () => {
    analyze('Привет мир')
    expect(stat('Total Words')).toBe('0')
    expect(stat('Longest Word')).toBe('-')
    expect(stat('Reading Time')).toBe('0 minutes')
    expect(screen.queryByText('Character Frequency Distribution')).not.toBeInTheDocument()
  })

  it('decimal points and abbreviations split sentences', () => {
    analyze('Pi is 3.14 e.g. here')
    expect(stat('Total Words')).toBe('7')
    expect(stat('Average Sentence Length')).toBe('1.8 words')
  })

  it('an emoji counts as two characters', () => {
    analyze('😀')
    expect(stat('Characters')).toBe('2')
  })

  it('a trailing newline adds a line', () => {
    analyze('one\ntwo\n')
    expect(stat('Lines')).toBe('3')
  })

  it('reading time rounds up at 200 words per minute', () => {
    analyze(Array(201).fill('word').join(' '))
    expect(stat('Reading Time')).toBe('2 minutes')
    expect(stat('Lexical Density')).toBe('0.5%')
  })
})
