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

  it('counts emoji as one character and never splits them', () => {
    expect(truncate('Hi 😀😀😀 there', '7', 'End', false)).toEqual({ output: 'Hi 😀...', inputLength: 12, outputLength: 7 })
    expect(truncate('Hi 😀😀😀 there', '8', 'Start', false)).toEqual({ output: '...there', inputLength: 12, outputLength: 8 })
    expect(truncate('👨‍👩‍👧 family photo', '6', 'End', false)).toEqual({ output: '👨‍👩‍👧 f...', inputLength: 14, outputLength: 6 })
  })

  it('never returns more than Max Length, even below the ellipsis length', () => {
    expect(truncate(text, '2', 'End')).toMatchObject({ output: '..', outputLength: 2 })
    expect(truncate(text, '3', 'Start')).toMatchObject({ output: '...', outputLength: 3 })
    expect(truncate(text, '4', 'Middle')).toMatchObject({ output: 'T...', outputLength: 4 })
    expect(truncate(text, '5', 'Middle')).toMatchObject({ output: 'T...g', outputLength: 5 })
  })

  it('treats 0 as the default of 50', () => {
    expect(truncate(text, '0', 'End').output).toBe(text)
  })
})
