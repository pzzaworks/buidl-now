import { describe, it, expect } from 'vitest'
import { runInNewContext } from 'node:vm'
import { render, screen, fireEvent } from '@testing-library/react'
import { EscapeUnescapeTool, escapeString, unescapeString } from '../escape-unescape'

// Every example quoted in src/guides/en/escape-unescape.tsx.

type Mode = 'JSON string' | 'JavaScript string'

function run(input: string, button: 'Escape' | 'Unescape', mode: Mode = 'JSON string') {
  render(<EscapeUnescapeTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(screen.getByPlaceholderText('Enter text with special characters...'), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: button }))
  const out = (screen.getAllByRole('textbox') as HTMLTextAreaElement[])[1]
  const result = { output: out?.value ?? '', error: screen.queryByRole('alert')?.textContent ?? '' }
  document.body.innerHTML = ''
  return result
}

const SAMPLE = 'He said "hi"\n\tit\'s C:\\temp'

describe('escape-unescape guide examples', () => {
  it('escapes for JSON without touching single quotes', () => {
    const { output } = run(SAMPLE, 'Escape')
    expect(output).toBe('He said \\"hi\\"\\n\\tit\'s C:\\\\temp')
    expect(JSON.parse(`"${output}"`)).toBe(SAMPLE)
  })

  it('escapes for JavaScript with both quotes', () => {
    const { output } = run(SAMPLE, 'Escape', 'JavaScript string')
    expect(output).toBe('He said \\"hi\\"\\n\\tit\\\'s C:\\\\temp')
    expect(runInNewContext(`'${output}'`)).toBe(SAMPLE)
    expect(runInNewContext(`"${output}"`)).toBe(SAMPLE)
  })

  it('unescapes common sequences', () => {
    expect(run('Line 1\\nLine 2\\t\\"quoted\\"', 'Unescape').output).toBe('Line 1\nLine 2\t"quoted"')
  })

  it('treats an escaped backslash as one unit', () => {
    expect(run('C:\\new', 'Escape').output).toBe('C:\\\\new')
    expect(run('C:\\\\new', 'Unescape').output).toBe('C:\\new')
    expect(run('C:\\\\new', 'Unescape', 'JavaScript string').output).toBe('C:\\new')
  })

  it('leaves non-ASCII text alone and escapes control characters', () => {
    expect(run('café 🚀 `tick`', 'Escape').output).toBe('café 🚀 `tick`')
    expect(run('café 🚀 `tick`', 'Escape', 'JavaScript string').output).toBe('café 🚀 `tick`')
    expect(run('a\u0001b', 'Escape').output).toBe('a\\u0001b')
    expect(run('a\u0001b', 'Escape', 'JavaScript string').output).toBe('a\\x01b')
  })

  it('matches the table of escapes per mode', () => {
    expect(escapeString('\b\f\v  ', 'json')).toBe('\\b\\f\\u000b  ')
    expect(escapeString('\b\f\v  ', 'js')).toBe('\\b\\f\\v\\u2028\\u2029')
    expect(escapeString('\r\n\t', 'json')).toBe('\\r\\n\\t')
    expect(escapeString('\r\n\t', 'js')).toBe('\\r\\n\\t')
    expect(escapeString('`${x}`', 'js')).toBe('`${x}`')
    expect(unescapeString("\\v\\0\\'", 'js')).toEqual({ ok: true, text: "\v\0'" })
  })

  it('unescapes \\u in JSON and \\x, \\u{...} and \\0 in JavaScript', () => {
    expect(run('caf\\u00e9', 'Unescape').output).toBe('café')
    expect(run('\\ud83d\\ude80', 'Unescape').output).toBe('🚀')
    expect(run('\\x41 \\u00e9 \\u{1F680}', 'Unescape', 'JavaScript string').output).toBe('A é 🚀')
  })

  it('reports sequences the chosen syntax does not define', () => {
    expect(run('\\x41', 'Unescape')).toEqual({ output: '', error: 'Invalid escape sequence \\x at position 1.' })
    expect(run("it\\'s", 'Unescape')).toEqual({ output: '', error: "Invalid escape sequence \\' at position 3." })
    expect(run('\\u00e', 'Unescape')).toEqual({ output: '', error: 'Invalid escape sequence \\u00e at position 1.' })
    expect(run('abc\\', 'Unescape')).toEqual({ output: '', error: 'Invalid escape sequence \\ at position 4.' })
    expect(run('\\1', 'Unescape', 'JavaScript string')).toEqual({
      output: '',
      error: 'Invalid escape sequence \\1 at position 1.',
    })
    expect(run("it\\'s", 'Unescape', 'JavaScript string').output).toBe("it's")
  })

  it('round-trips any text in both modes', () => {
    const samples = [
      SAMPLE,
      'C:\\new\\table',
      '\\n is not a newline',
      'tab\there\r\nCRLF',
      '\u0000\u0007\u001f\u007f\u2028\u2029',
      'emoji 🚀 and lone \ud800 surrogate',
      'quotes \' " ` and backslash at end \\',
    ]
    for (const mode of ['json', 'js'] as const) {
      for (const text of samples) {
        expect(unescapeString(escapeString(text, mode), mode)).toEqual({ ok: true, text })
      }
    }
    for (const text of samples) {
      expect(JSON.parse(`"${escapeString(text, 'json')}"`)).toBe(text)
      expect(runInNewContext(`'${escapeString(text, 'js')}'`)).toBe(text)
    }
  })
})
