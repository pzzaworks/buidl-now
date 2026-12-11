import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { RegexTesterTool } from '../regex-tester'

// Every example and error message quoted in src/guides/en/regex-tester.tsx.

function runTest(pattern: string, flags: string, text: string): void {
  render(<RegexTesterTool />)
  const [patternInput, flagsInput, textInput] = screen.getAllByRole('textbox')
  fireEvent.change(patternInput, { target: { value: pattern } })
  fireEvent.change(flagsInput, { target: { value: flags } })
  fireEvent.change(textInput, { target: { value: text } })
  fireEvent.keyUp(textInput)
}

describe('regex-tester guide examples', () => {
  it('lists every match with position and groups, and copies them', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    runTest('(\\w+)@(\\w+)\\.com', 'g', 'alice@example.com, bob@test.com')
    expect(screen.getByText('Matches (2)')).toBeInTheDocument()
    expect(screen.getByText('Match 2: "bob@test.com"')).toBeInTheDocument()
    expect(screen.getByText('Position: 19')).toBeInTheDocument()
    expect(screen.getByText('Groups: $1="bob", $2="test"')).toBeInTheDocument()
    await act(async () => {
      fireEvent.click(screen.getByTitle('Copy to clipboard'))
    })
    expect(writeText).toHaveBeenCalledWith(
      'Match 1: "alice@example.com" (Position: 0) [Groups: $1="alice", $2="example"]\nMatch 2: "bob@test.com" (Position: 19) [Groups: $1="bob", $2="test"]',
    )
  })

  it('stops after the first match without g', () => {
    runTest('(\\w+)@(\\w+)\\.com', '', 'alice@example.com, bob@test.com')
    expect(screen.getByText('Matches (1)')).toBeInTheDocument()
  })

  it('applies i, m and s flags', () => {
    runTest('error', 'gi', 'Error: disk full\nerror: retry\nERROR')
    expect(screen.getByText('Matches (3)')).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('^\\w+', 'g', 'first line\nsecond line')
    expect(screen.getByText('Matches (1)')).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('^\\w+', 'gm', 'first line\nsecond line')
    expect(screen.getByText('Matches (2)')).toBeInTheDocument()
    expect(screen.getByText('Position: 11')).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('a.c', 'g', 'a\nc abc')
    expect(screen.getByText('Matches (1)')).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('a.c', 'gs', 'a\nc abc')
    expect(screen.getByText('Matches (2)')).toBeInTheDocument()
  })

  it('numbers named groups and shows unmatched groups as undefined', () => {
    runTest('(?<year>\\d{4})-(?<month>\\d{2})', 'g', 'v2024-05 and 2025-11')
    expect(screen.getByText('Groups: $1="2024", $2="05"')).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('(a)(b)?', 'g', 'a ab')
    expect(screen.getByText('Groups: $1="a", $2="undefined"')).toBeInTheDocument()
  })

  it('accepts the y, d and v flags', () => {
    for (const flags of ['gy', 'gd', 'gv']) {
      document.body.innerHTML = ''
      runTest('a', flags, 'a')
      expect(screen.getByText('Matches (1)')).toBeInTheDocument()
    }
  })

  it('finds an EVM address', () => {
    runTest('0x[0-9a-fA-F]{40}', 'g', 'to 0x52908400098527886E0F7030069857D2E4169EE7 ok')
    expect(screen.getByText('Match 1: "0x52908400098527886E0F7030069857D2E4169EE7"')).toBeInTheDocument()
    expect(screen.getByText('Position: 3')).toBeInTheDocument()
  })

  it('shows engine errors and the no-match notice', () => {
    runTest('(abc', 'g', 'abc')
    expect(screen.getByText(/Invalid regular expression: \/\(abc\/g: Unterminated group/)).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('abc', 'gx', 'abc')
    expect(screen.getByText(/Invalid flags supplied to RegExp constructor 'gx'/)).toBeInTheDocument()
    document.body.innerHTML = ''
    runTest('\\d+', 'g', 'none')
    expect(screen.getByText('No matches found')).toBeInTheDocument()
  })
})
