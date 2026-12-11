import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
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

// Whole card text: label, value and the length line under a word.
function card(label: string): string | null {
  return screen.getByText(label, { exact: true }).parentElement?.textContent ?? null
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
    expect(stat('Type-Token Ratio')).toBe('80.0%')
    expect(stat('Longest Word')).toBe('paragraph')
    expect(stat('Shortest Word')).toBe('a')
    expect(stat('Average Sentence Length')).toBe('5.0 words')
    expect(stat('Reading Time')).toBe('1 minute')
    expect(frequencies().slice(0, 3)).toEqual(['e 7 11.1%', 'o 6 9.5%', 'a 5 7.9%'])
  })

  it('keeps apostrophes and hyphens inside words', () => {
    analyze("don't e-mail")
    expect(stat('Total Words')).toBe('2')
    expect(card('Shortest Word')).toBe("Shortest Worddon't5 characters")
    expect(card('Longest Word')).toBe('Longest Worde-mail6 characters')
  })

  it('counts accented letters, precomposed or not', () => {
    analyze('café cafe\u0301')
    expect(stat('Total Words')).toBe('2')
    expect(stat('Unique Words')).toBe('1')
    expect(card('Longest Word')).toBe('Longest Wordcafé4 characters')
    expect(stat('Characters')).toBe('9')
  })

  it('counts words in other scripts', () => {
    analyze('Привет мир')
    expect(stat('Total Words')).toBe('2')
    expect(card('Longest Word')).toBe('Longest Wordпривет6 characters')
    expect(stat('Reading Time')).toBe('1 minute')
    expect(frequencies().slice(0, 2)).toEqual(['р 2 22.2%', 'и 2 22.2%'])
  })

  it('splits Chinese text without spaces into words', () => {
    analyze('你好世界，我是学生')
    expect(stat('Total Words')).toBe('4')
  })

  it('does not end a sentence at decimals or abbreviations', () => {
    analyze('Pi is 3.14 e.g. here')
    expect(stat('Total Words')).toBe('5')
    expect(stat('Average Sentence Length')).toBe('5.0 words')
    cleanup()
    analyze('Mr. Smith met Dr. Jones. They talked.')
    expect(stat('Total Words')).toBe('7')
    expect(stat('Average Sentence Length')).toBe('3.5 words')
  })

  it('counts an emoji as one character', () => {
    analyze('😀 👍🏽')
    expect(stat('Characters')).toBe('3')
    expect(stat('Characters (no spaces)')).toBe('2')
  })

  it('a trailing newline adds a line', () => {
    analyze('one\ntwo\n')
    expect(stat('Lines')).toBe('3')
  })

  it('reading time rounds up at 200 words per minute', () => {
    analyze(Array(201).fill('word').join(' '))
    expect(stat('Reading Time')).toBe('2 minutes')
    expect(stat('Type-Token Ratio')).toBe('0.5%')
  })
})
