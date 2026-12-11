import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { WordFrequencyTool } from '../word-frequency'
import { wordFrequencySample } from '@/guides/en/word-frequency'

// Checks the examples in src/guides/en/word-frequency.tsx against the tool.

function analyze(input: string, setup?: () => void) {
  cleanup()
  render(<WordFrequencyTool />)
  setup?.()
  fireEvent.change(screen.getByPlaceholderText(/Enter or paste text to analyze/), { target: { value: input } })
  return document.body.textContent ?? ''
}

describe('word-frequency guide examples', () => {
  it('ranks the sample with default settings', () => {
    const text = analyze(wordFrequencySample)
    expect(text).toContain('Total Words16Unique Words12')
    expect(text).toContain('1.cat212.5%2.hat212.5%3.cats212.5%4.42212.5%5.sat16.3%6.mat16.3%7.cat\'s16.3%')
    expect(text).toContain('cat-lovers1')
  })

  it('includes stop words when the filter is off', () => {
    const text = analyze(wordFrequencySample, () =>
      fireEvent.click(screen.getByLabelText('Ignore common words (the, and, is, etc.)')),
    )
    expect(text).toContain('Total Words26Unique Words16')
    expect(text).toContain('1.the519.2%')
  })

  it('keeps a capitalized The in case-sensitive mode', () => {
    const text = analyze(wordFrequencySample, () => fireEvent.click(screen.getByLabelText('Case sensitive')))
    expect(text).toContain('Total Words18')
    expect(text).toContain('1.The211.1%')
  })

  it('applies a minimum word length of 4', () => {
    const text = analyze(wordFrequencySample, () =>
      fireEvent.change(screen.getByPlaceholderText('1'), { target: { value: '4' } }),
    )
    expect(text).toContain('Total Words6Unique Words5')
    expect(text).toContain("1.cats233.3%2.cat's116.7%3.cat-lovers116.7%4.rule116.7%5.hats116.7%")
  })

  it('splits words at accented letters', () => {
    expect(analyze('Café naïve résumé café')).toContain('1.caf233.3%2.na116.7%3.ve116.7%4.r116.7%5.sum116.7%')
  })
})
