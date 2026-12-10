import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TextComparerTool, computeCharDiff, computeWordDiff, type DiffPart } from '../text-comparer'

describe('TextComparerTool', () => {
  it('renders without crashing', () => {
    render(<TextComparerTool />)
    expect(screen.getByText('Original Text')).toBeInTheDocument()
    expect(screen.getByText('Modified Text')).toBeInTheDocument()
    expect(screen.getByText('Diff Mode')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /compare texts/i })).toBeInTheDocument()
  })

  it('renders diff mode buttons', () => {
    render(<TextComparerTool />)
    expect(screen.getByRole('button', { name: /word level/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /character level/i })).toBeInTheDocument()
  })

  it('compares texts and shows differences', () => {
    render(<TextComparerTool />)
    const originalTextarea = screen.getByPlaceholderText('Enter original text...')
    const modifiedTextarea = screen.getByPlaceholderText('Enter modified text...')

    fireEvent.change(originalTextarea, { target: { value: 'Hello World' } })
    fireEvent.change(modifiedTextarea, { target: { value: 'Hello there World' } })

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    expect(screen.getByText('Statistics')).toBeInTheDocument()
    expect(screen.getByText('Differences')).toBeInTheDocument()
  })

  it('shows statistics after comparison', () => {
    render(<TextComparerTool />)
    const originalTextarea = screen.getByPlaceholderText('Enter original text...')
    const modifiedTextarea = screen.getByPlaceholderText('Enter modified text...')

    fireEvent.change(originalTextarea, { target: { value: 'Hello' } })
    fireEvent.change(modifiedTextarea, { target: { value: 'Hello World' } })

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    expect(screen.getByText('Additions:')).toBeInTheDocument()
    expect(screen.getByText('Deletions:')).toBeInTheDocument()
    expect(screen.getByText('Unchanged:')).toBeInTheDocument()
  })

  it('switches to character level diff mode', () => {
    render(<TextComparerTool />)

    const characterModeButton = screen.getByRole('button', { name: /character level/i })
    fireEvent.click(characterModeButton)

    // Just verify the button click doesn't crash and button is still there
    expect(characterModeButton).toBeInTheDocument()
  })

  it('switches back to word level diff mode', () => {
    render(<TextComparerTool />)

    const characterModeButton = screen.getByRole('button', { name: /character level/i })
    fireEvent.click(characterModeButton)

    const wordModeButton = screen.getByRole('button', { name: /word level/i })
    fireEvent.click(wordModeButton)

    // Just verify the button click doesn't crash and button is still there
    expect(wordModeButton).toBeInTheDocument()
  })

  it('handles empty texts gracefully', () => {
    render(<TextComparerTool />)

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    // Should not show results for empty texts
    expect(screen.queryByText('Statistics')).not.toBeInTheDocument()
  })

  it('performs word-level diff', () => {
    render(<TextComparerTool />)
    const originalTextarea = screen.getByPlaceholderText('Enter original text...')
    const modifiedTextarea = screen.getByPlaceholderText('Enter modified text...')

    fireEvent.change(originalTextarea, { target: { value: 'The quick brown fox' } })
    fireEvent.change(modifiedTextarea, { target: { value: 'The quick red fox' } })

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    // Should show differences
    expect(screen.getByText('Differences')).toBeInTheDocument()
  })

  it('performs character-level diff', () => {
    render(<TextComparerTool />)

    // Switch to character mode
    const characterModeButton = screen.getByRole('button', { name: /character level/i })
    fireEvent.click(characterModeButton)

    const originalTextarea = screen.getByPlaceholderText('Enter original text...')
    const modifiedTextarea = screen.getByPlaceholderText('Enter modified text...')

    fireEvent.change(originalTextarea, { target: { value: 'cat' } })
    fireEvent.change(modifiedTextarea, { target: { value: 'cut' } })

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    // Should show differences
    expect(screen.getByText('Differences')).toBeInTheDocument()
  })

  it('handles identical texts', () => {
    render(<TextComparerTool />)
    const originalTextarea = screen.getByPlaceholderText('Enter original text...')
    const modifiedTextarea = screen.getByPlaceholderText('Enter modified text...')

    fireEvent.change(originalTextarea, { target: { value: 'Same text' } })
    fireEvent.change(modifiedTextarea, { target: { value: 'Same text' } })

    const compareButton = screen.getByRole('button', { name: /compare texts/i })
    fireEvent.click(compareButton)

    // Should show that all is unchanged
    expect(screen.getByText('Differences')).toBeInTheDocument()
  })
})

// Marks removed parts as [-x-] and added parts as {+x+}, merging neighbours of
// the same type, so a diff reads like the examples in the guide.
function markup(parts: DiffPart[]): string {
  let out = ''
  let open: DiffPart['type'] = 'unchanged'
  const close = () => {
    if (open === 'removed') out += '-]'
    if (open === 'added') out += '+}'
  }
  for (const part of parts) {
    if (part.type !== open) {
      close()
      if (part.type === 'removed') out += '[-'
      if (part.type === 'added') out += '{+'
      open = part.type
    }
    out += part.value
  }
  close()
  return out
}

function counts(parts: DiffPart[]) {
  return {
    additions: parts.filter((p) => p.type === 'added').length,
    deletions: parts.filter((p) => p.type === 'removed').length,
    unchanged: parts.filter((p) => p.type === 'unchanged').length,
  }
}

describe('diff examples used in the guide', () => {
  const original = 'The quick brown fox jumps over the lazy dog.'
  const modified = 'The quick red fox jumped over the lazy dog.'

  it('word mode marks whole words and counts words and spaces as parts', () => {
    const parts = computeWordDiff(original, modified)
    expect(markup(parts)).toBe('The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.')
    expect(counts(parts)).toEqual({ additions: 2, deletions: 2, unchanged: 15 })
  })

  it('character mode marks single letters', () => {
    const parts = computeCharDiff('The colour is grey.', 'The color is gray.')
    expect(markup(parts)).toBe('The colo[-u-]r is gr[-e-]{+a+}y.')
    expect(counts(parts)).toEqual({ additions: 1, deletions: 2, unchanged: 17 })
  })

  it('word mode on the same pair replaces whole words', () => {
    const parts = computeWordDiff('The colour is grey.', 'The color is gray.')
    expect(markup(parts)).toBe('The [-colour-]{+color+} is [-grey.-]{+gray.+}')
    expect(counts(parts)).toEqual({ additions: 2, deletions: 2, unchanged: 5 })
  })

  it('character mode pinpoints a one-digit change in an ID', () => {
    const parts = computeCharDiff('INV-2024-0042', 'INV-2024-0043')
    expect(markup(parts)).toBe('INV-2024-004[-2-]{+3+}')
  })

  it('treats letter case and spacing as real changes', () => {
    expect(markup(computeWordDiff('Hello world', 'hello world'))).toBe('[-Hello-]{+hello+} world')
    expect(markup(computeWordDiff('Hello world', 'Hello  world'))).toBe('Hello[- -]{+  +}world')
  })

  it('does not count empty edge tokens as parts', () => {
    expect(counts(computeWordDiff('', 'Hello'))).toEqual({ additions: 1, deletions: 0, unchanged: 0 })
    expect(counts(computeWordDiff('Hello ', 'Hello'))).toEqual({ additions: 0, deletions: 1, unchanged: 1 })
  })

  it('never splits an emoji in character mode', () => {
    const parts = computeCharDiff('ok 😀', 'ok 😃')
    expect(parts.filter((p) => p.type !== 'unchanged').map((p) => p.value)).toEqual(['😀', '😃'])
  })

  it('shows the counters for the word example in the UI', () => {
    render(<TextComparerTool />)
    fireEvent.change(screen.getByPlaceholderText('Enter original text...'), { target: { value: original } })
    fireEvent.change(screen.getByPlaceholderText('Enter modified text...'), { target: { value: modified } })
    fireEvent.click(screen.getByRole('button', { name: /compare texts/i }))

    const statistics = screen.getByText('Statistics').parentElement
    expect(statistics?.textContent).toContain('Additions: 2')
    expect(statistics?.textContent).toContain('Deletions: 2')
    expect(statistics?.textContent).toContain('Unchanged: 15')
    expect(screen.getByText('brown')).toHaveClass('line-through')
    expect(screen.getByText('red').className).toContain('bg-green-500/20')
  })
})
