import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { StringTruncatorTool } from '../string-truncator'

// Checks the examples in src/guides/en/string-truncator.tsx against the tool.

const text = 'The quick brown fox jumps over the lazy dog'

function truncate(input: string, max: string, position: 'End' | 'Middle' | 'Start', wordBoundary = true, ellipsis?: string) {
  cleanup()
  render(<StringTruncatorTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text to truncate...'), { target: { value: input } })
  fireEvent.change(screen.getByPlaceholderText('50'), { target: { value: max } })
  if (ellipsis !== undefined) fireEvent.change(screen.getByPlaceholderText('...'), { target: { value: ellipsis } })
  fireEvent.click(screen.getByRole('button', { name: position }))
  if (!wordBoundary) fireEvent.click(screen.getByLabelText('Respect word boundaries (avoid cutting words)'))
  const output = (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value
  const lengths = document.body.textContent?.match(/Input length: (\d+) characters \| Output length: (\d+) characters/)
  return { output, inputLength: Number(lengths?.[1]), outputLength: Number(lengths?.[2]) }
}

describe('string-truncator guide examples', () => {
  it.each([
    ['End', true, 'The quick brown...', 18],
    ['End', false, 'The quick brown f...', 20],
    ['Middle', true, 'The quick...lazy dog', 20],
    ['Middle', false, 'The quick...lazy dog', 20],
    ['Start', true, '...the lazy dog', 15],
    ['Start', false, '...over the lazy dog', 20],
  ] as const)('%s, word boundaries %s', (position, wordBoundary, output, outputLength) => {
    expect(truncate(text, '20', position, wordBoundary)).toEqual({ output, inputLength: 43, outputLength })
  })

  it('uses a custom ellipsis', () => {
    expect(truncate(text, '20', 'End', true, '…')).toMatchObject({ output: 'The quick brown…', outputLength: 16 })
  })

  it('shortens an address in the middle', () => {
    expect(truncate('0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '13', 'Middle').output).toBe('0x71C...8976F')
  })

  it('counts UTF-16 code units and can split an emoji', () => {
    expect(truncate('Hi 😀😀😀 there', '6', 'End', false).inputLength).toBe(15)
    expect(truncate('Hi 😀😀😀 there', '7', 'End', false).output).toBe('Hi \ud83d...')
  })

  it('returns too long a result when the limit is below the ellipsis length', () => {
    expect(truncate(text, '2', 'End').outputLength).toBe(42)
    expect(truncate(text, '4', 'Middle').outputLength).toBe(47)
  })

  it('treats 0 as the default of 50', () => {
    expect(truncate(text, '0', 'End').output).toBe(text)
  })
})
