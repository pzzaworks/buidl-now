import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EscapeUnescapeTool } from '../escape-unescape'

// Every example quoted in src/guides/en/escape-unescape.tsx.

function run(input: string, button: 'Escape' | 'Unescape'): string {
  render(<EscapeUnescapeTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text with special characters...'), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: button }))
  const out = (screen.getAllByRole('textbox') as HTMLTextAreaElement[])[1]
  const value = out?.value ?? ''
  document.body.innerHTML = ''
  return value
}

describe('escape-unescape guide examples', () => {
  it('escapes quotes, backslashes, newlines and tabs', () => {
    expect(run('He said "hi"\n\tit\'s C:\\temp', 'Escape')).toBe('He said \\"hi\\"\\n\\tit\\\'s C:\\\\temp')
  })

  it('unescapes the six sequences', () => {
    expect(run('Line 1\\nLine 2\\t\\"quoted\\"', 'Unescape')).toBe('Line 1\nLine 2\t"quoted"')
  })

  it('leaves other characters and sequences alone', () => {
    expect(run('café 🚀 `tick`', 'Escape')).toBe('café 🚀 `tick`')
    expect(run('\\u00e9 \\x41 \\0', 'Unescape')).toBe('\\u00e9 \\x41 \\0')
    expect(run('\\b \\f', 'Unescape')).toBe('\\b \\f')
    expect(() => JSON.parse(`"${run("it's", 'Escape')}"`)).toThrow()
  })

  it('reads \\\\ followed by n as a newline when unescaping', () => {
    expect(run('C:\\new', 'Escape')).toBe('C:\\\\new')
    expect(run('C:\\\\new', 'Unescape')).toBe('C:\\\new')
  })
})
