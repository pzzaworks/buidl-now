import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { RemoveDuplicatesTool } from '../remove-duplicates'

// Checks the examples in src/guides/en/remove-duplicates.tsx against the tool.

function run(input: string, caseSensitive = false) {
  cleanup()
  render(<RemoveDuplicatesTool />)
  if (caseSensitive) fireEvent.click(screen.getByLabelText('Case Sensitive'))
  fireEvent.change(screen.getByPlaceholderText(/Enter lines with potential duplicates/), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Remove Duplicates' }))
  const output = (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
  const stats = document.body.textContent?.match(/(\d+)Original Lines(\d+)Unique Lines(\d+)Duplicates Removed/)
  return { output, stats: stats ? stats.slice(1).map(Number) : null }
}

const list = 'apple\nbanana\nApple\ncherry\nbanana\napple'

describe('remove-duplicates guide examples', () => {
  it('keeps the first occurrence, case-insensitive by default', () => {
    expect(run(list)).toEqual({ output: 'apple\nbanana\ncherry', stats: [6, 3, 3] })
  })

  it('treats case as significant with Case Sensitive', () => {
    expect(run(list, true)).toEqual({ output: 'apple\nbanana\nApple\ncherry', stats: [6, 4, 2] })
  })

  it('compares whitespace exactly', () => {
    expect(run('apple\napple \n apple')).toEqual({ output: 'apple\napple \n apple', stats: [3, 3, 0] })
  })

  it('removes repeated blank lines', () => {
    expect(run('a\n\nb\n\nc')).toEqual({ output: 'a\n\nb\nc', stats: [5, 4, 1] })
  })

  it('does not fold Straße/STRASSE or İstanbul/istanbul', () => {
    expect(run('Straße\nSTRASSE\nİstanbul\nistanbul').stats).toEqual([4, 4, 0])
  })
})
