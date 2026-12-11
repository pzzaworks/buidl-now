import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LineSorterTool } from '../line-sorter'

// Every example quoted in src/guides/en/line-sorter.tsx is asserted here.

interface SortOptions {
  descending?: boolean
  caseSensitive?: boolean
  removeDuplicates?: boolean
  keepEmptyLines?: boolean
}

function sort(input: string, options: SortOptions = {}): string | null {
  render(<LineSorterTool />)
  fireEvent.change(screen.getAllByRole('textbox')[0], {
    target: { value: input },
  })
  if (options.descending) fireEvent.click(screen.getByRole('button', { name: 'Descending (Z → A)' }))
  if (options.caseSensitive) fireEvent.click(screen.getByLabelText('Case Sensitive'))
  if (options.removeDuplicates) fireEvent.click(screen.getByLabelText('Remove Duplicates'))
  if (options.keepEmptyLines) fireEvent.click(screen.getByLabelText('Remove Empty Lines'))
  fireEvent.click(screen.getByRole('button', { name: 'Sort Lines' }))
  if (!screen.queryByText('Sorted Output')) return null
  const output = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement | undefined
  return output ? output.value : null
}

const sample = 'banana\nApple\ncherry\n\napple\nBanana'

describe('line sorter guide examples', () => {
  it('default: ascending, case-insensitive, empty lines removed', () => {
    expect(sort(sample)).toBe('Apple\napple\nbanana\nBanana\ncherry')
  })

  it('remove duplicates keeps the first spelling seen', () => {
    expect(sort(sample, { removeDuplicates: true })).toBe('Apple\nbanana\ncherry')
  })

  it('case sensitive keeps both spellings, lowercase first', () => {
    expect(sort(sample, { caseSensitive: true, removeDuplicates: true })).toBe(
      'apple\nApple\nbanana\nBanana\ncherry',
    )
  })

  it('descending', () => {
    expect(sort(sample, { descending: true, removeDuplicates: true })).toBe('cherry\nbanana\nApple')
  })

  it('keeps the empty line when the option is off', () => {
    expect(sort('b\n\na', { keepEmptyLines: true })).toBe('\na\nb')
  })

  it('numbers sort as text', () => {
    expect(sort('10\n9\n100\n2')).toBe('10\n100\n2\n9')
  })

  it('leading spaces are not trimmed and sort first', () => {
    expect(sort('apple\n  zebra')).toBe('  zebra\napple')
  })

  it('duplicates differing only in trailing space are kept', () => {
    expect(sort('apple\napple ', { removeDuplicates: true })).toBe('apple\napple ')
  })

  it('accented letters sort next to their base letter', () => {
    expect(sort('f\né\ne\nz')).toBe('e\né\nf\nz')
  })

  it('whitespace-only lines are removed by default', () => {
    expect(sort('b\n  \t\na')).toBe('a\nb')
  })

  it('empty input shows no output', () => {
    expect(sort('')).toBeNull()
  })
})
