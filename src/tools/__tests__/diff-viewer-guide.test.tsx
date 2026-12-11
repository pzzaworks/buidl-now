import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DiffViewerTool } from '../diff-viewer'

// Asserts every example shown in src/guides/en/diff-viewer.tsx.

function compare(original: string, modified: string, mode: 'line' | 'word' = 'line') {
  const view = render(<DiffViewerTool />)
  if (mode === 'word') fireEvent.click(screen.getByRole('button', { name: 'Word by Word' }))
  fireEvent.change(screen.getByPlaceholderText('Enter original text...'), { target: { value: original } })
  fireEvent.change(screen.getByPlaceholderText('Enter modified text...'), { target: { value: modified } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
  return view
}

function lineRows(container: HTMLElement) {
  return [...container.querySelectorAll('tbody tr')].map((tr) =>
    [...tr.querySelectorAll('td')].map((td) => td.textContent),
  )
}

function stats(container: HTMLElement) {
  return container.querySelector('.grid-cols-3')?.textContent
}

function wordParts(container: HTMLElement) {
  return [...container.querySelectorAll('.whitespace-pre-wrap span')].map((span) => [
    span.className.includes('line-through') ? '-' : span.className.includes('green') ? '+' : '=',
    span.textContent,
  ])
}

describe('diff-viewer guide examples', () => {
  it('line diff of the config example', () => {
    const { container } = compare(
      'host=localhost\nport=8080\ndebug=true',
      'host=localhost\nport=9090\ndebug=true\nlog=info',
    )
    expect(lineRows(container)).toEqual([
      ['1', '1', '', 'host=localhost'],
      ['2', '', '-', 'port=8080'],
      ['', '2', '+', 'port=9090'],
      ['3', '3', '', 'debug=true'],
      ['', '4', '+', 'log=info'],
    ])
    expect(stats(container)).toBe('+ Additions: 2- Deletions: 1Unchanged: 2')
  })

  it('word diff counts words only', () => {
    const { container } = compare('the quick brown fox', 'the quick red fox', 'word')
    expect(wordParts(container)).toEqual([
      ['=', 'the'], ['=', ' '], ['=', 'quick'], ['=', ' '],
      ['-', 'brown'], ['+', 'red'], ['=', ' '], ['=', 'fox'],
    ])
    expect(stats(container)).toBe('+ Additions: 1- Deletions: 1Unchanged: 3')
  })

  it('a spacing change is highlighted but not counted', () => {
    const { container } = compare('a b', 'a  b', 'word')
    expect(wordParts(container)).toEqual([['=', 'a'], ['-', ' '], ['+', '  '], ['=', 'b']])
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 0Unchanged: 2')
  })

  it('trailing spaces make lines differ', () => {
    const { container } = compare('x', 'x  ')
    expect(stats(container)).toBe('+ Additions: 1- Deletions: 1Unchanged: 0')
  })

  it('a trailing newline is an extra empty line', () => {
    const { container } = compare('a\nb\n', 'a\nb')
    expect(lineRows(container)[2]).toEqual(['3', '', '-', ' '])
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 1Unchanged: 2')
  })

  it('an empty side has no lines', () => {
    const { container } = compare('', 'hello')
    expect(lineRows(container)).toEqual([['', '1', '+', 'hello']])
    expect(stats(container)).toBe('+ Additions: 1- Deletions: 0Unchanged: 0')
  })

  it('CRLF and LF compare as identical in the text box', () => {
    const { container } = compare('a\r\nb', 'a\nb')
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 0Unchanged: 2')
  })

  it('swap and mode change recompute the result', () => {
    const { container } = compare('a', 'a\nb')
    expect(stats(container)).toBe('+ Additions: 1- Deletions: 0Unchanged: 1')
    fireEvent.click(screen.getByRole('button', { name: 'Swap' }))
    expect(lineRows(container)).toEqual([['1', '1', '', 'a'], ['2', '', '-', 'b']])
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 1Unchanged: 1')
    fireEvent.click(screen.getByRole('button', { name: 'Word by Word' }))
    expect(container.querySelectorAll('tbody tr')).toHaveLength(0)
    expect(wordParts(container)).toEqual([['=', 'a'], ['-', '\n'], ['-', 'b']])
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 1Unchanged: 1')
  })

  it('typing does not change the result until Compare', () => {
    const { container } = compare('a', 'b')
    fireEvent.change(screen.getByPlaceholderText('Enter modified text...'), { target: { value: 'a' } })
    expect(stats(container)).toBe('+ Additions: 1- Deletions: 1Unchanged: 0')
    fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
    expect(stats(container)).toBe('+ Additions: 0- Deletions: 0Unchanged: 1')
  })
})
