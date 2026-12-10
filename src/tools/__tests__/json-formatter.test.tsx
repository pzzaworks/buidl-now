import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { JsonFormatterTool, reformatJson } from '../json-formatter'

describe('JsonFormatterTool', () => {
  it('renders without crashing', () => {
    render(<JsonFormatterTool />)
    expect(screen.getByText('JSON Input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Format/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Minify' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('displays placeholder text', () => {
    render(<JsonFormatterTool />)
    expect(screen.getByPlaceholderText('{"name":"John","age":30}')).toBeInTheDocument()
  })

  it('formats valid JSON', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name":"John","age":30}' } })
    fireEvent.click(formatButton)

    expect(screen.getByText('Valid JSON')).toBeInTheDocument()
    expect(screen.getByText('Formatted JSON')).toBeInTheDocument()
  })

  it('shows formatted output with indentation', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name":"John","age":30}' } })
    fireEvent.click(formatButton)

    const output = screen.getAllByRole('textbox').find(el => el.hasAttribute('readonly'))
    if (output) {
      const value = (output as HTMLTextAreaElement).value
      expect(value).toContain('\n')
      expect(value).toContain('  ')
    }
  })

  it('minifies JSON', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const minifyButton = screen.getByRole('button', { name: 'Minify' })

    const prettyJson = `{
  "name": "John",
  "age": 30
}`

    fireEvent.change(input, { target: { value: prettyJson } })
    fireEvent.click(minifyButton)

    expect(screen.getByText('Valid JSON')).toBeInTheDocument()
    const output = screen.getAllByRole('textbox').find(el => el.hasAttribute('readonly'))
    if (output) {
      const value = (output as HTMLTextAreaElement).value
      expect(value).toBe('{"name":"John","age":30}')
    }
  })

  it('shows error for invalid JSON', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name": "John", age: 30}' } })
    fireEvent.click(formatButton)

    expect(screen.getByText(/Invalid JSON/)).toBeInTheDocument()
  })

  it('shows error for missing comma', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name": "John" "age": 30}' } })
    fireEvent.click(formatButton)

    expect(screen.getByText(/Invalid JSON/)).toBeInTheDocument()
  })

  it('resets all fields when reset button is clicked', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name":"John"}' } })
    fireEvent.click(formatButton)

    const resetButton = screen.getByRole('button', { name: 'Reset' })
    fireEvent.click(resetButton)

    expect(input).toHaveValue('')
    expect(screen.queryByText('Valid JSON')).not.toBeInTheDocument()
    expect(screen.queryByText('Formatted JSON')).not.toBeInTheDocument()
  })

  it('handles empty input gracefully', () => {
    render(<JsonFormatterTool />)
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.click(formatButton)

    // Should not show any validation message
    expect(screen.queryByText('Valid JSON')).not.toBeInTheDocument()
    expect(screen.queryByText(/Invalid JSON/)).not.toBeInTheDocument()
  })

  it('formats array JSON', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '[1,2,3,4,5]' } })
    fireEvent.click(formatButton)

    expect(screen.getByText('Valid JSON')).toBeInTheDocument()
  })

  it('formats nested JSON', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"user":{"name":"Jane","profile":{"age":25}}}' } })
    fireEvent.click(formatButton)

    expect(screen.getByText('Valid JSON')).toBeInTheDocument()
    const output = screen.getAllByRole('textbox').find(el => el.hasAttribute('readonly'))
    if (output) {
      const value = (output as HTMLTextAreaElement).value
      expect(value).toContain('user')
      expect(value).toContain('profile')
    }
  })

  it('handles trailing comma error', () => {
    render(<JsonFormatterTool />)
    const input = screen.getByPlaceholderText('{"name":"John","age":30}')
    const formatButton = screen.getByRole('button', { name: /Format/ })

    fireEvent.change(input, { target: { value: '{"name": "John",}' } })
    fireEvent.click(formatButton)

    expect(screen.getByText(/Invalid JSON/)).toBeInTheDocument()
  })
})

describe('reformatJson (examples used in the guide)', () => {
  const minified = '{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}'
  const pretty = `{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}`

  it('pretty prints with 2 spaces exactly like JSON.stringify for ordinary input', () => {
    expect(reformatJson(minified, '  ')).toBe(pretty)
    expect(reformatJson(minified, '  ')).toBe(JSON.stringify(JSON.parse(minified), null, 2))
  })

  it('minifies back to one line', () => {
    expect(reformatJson(pretty, '')).toBe(minified)
    expect(minified.length).toBe(83)
    expect(pretty.length).toBe(113)
  })

  it('keeps empty objects and arrays on one line', () => {
    expect(reformatJson('{"a": { }, "b": [\n]}', '  ')).toBe('{\n  "a": {},\n  "b": []\n}')
    expect(reformatJson(' [ ] ', '  ')).toBe('[]')
    expect(reformatJson(' 42 ', '  ')).toBe('42')
  })

  it('keeps big integers exactly as written, unlike a parse and stringify round trip', () => {
    const maxUint256 = '{"amount":115792089237316195423570985008687907853269984665640564039457584007913129639935}'
    expect(reformatJson(maxUint256, '')).toBe(maxUint256)
    expect(JSON.stringify(JSON.parse(maxUint256))).toBe('{"amount":1.157920892373162e+77}')

    const id = '{"id": 9007199254740993}'
    expect(reformatJson(id, '')).toBe('{"id":9007199254740993}')
    expect(JSON.stringify(JSON.parse(id))).toBe('{"id":9007199254740992}')
  })

  it('keeps string escapes, number spelling and duplicate keys', () => {
    const source = '{"path": "C:\\\\temp\\"x\\"", "e": "\\u00e9", "n": 1.50, "k": 1, "k": 2}'
    expect(reformatJson(source, '')).toBe('{"path":"C:\\\\temp\\"x\\"","e":"\\u00e9","n":1.50,"k":1,"k":2}')
  })

  it('does not touch structural characters inside strings', () => {
    expect(reformatJson('{"s": "a, b: [c] {d}"}', '  ')).toBe('{\n  "s": "a, b: [c] {d}"\n}')
  })
})

describe('JSON.parse error messages quoted in the guide (V8, as in Node and Chromium)', () => {
  const cases: [string, string, string][] = [
    ['trailing comma', '{"name": "Ada", "born": 1815,}', 'Expected double-quoted property name in JSON at position 29 (line 1 column 30)'],
    ['single quotes', "{'name': 'Ada'}", "Expected property name or '}' in JSON at position 1 (line 1 column 2)"],
    ['unquoted key', '{name: "Ada"}', "Expected property name or '}' in JSON at position 1 (line 1 column 2)"],
    ['comment', '{"name": "Ada" /* first programmer */}', "Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)"],
    ['NaN', '{"born": NaN}', 'Unexpected token \'N\', "{"born": NaN}" is not valid JSON'],
    ['undefined', '{"born": undefined}', 'Unexpected token \'u\', "{"born": undefined}" is not valid JSON'],
    ['smart quotes', '{\u201cname\u201d: \u201cAda\u201d}', "Expected property name or '}' in JSON at position 1 (line 1 column 2)"],
    ['missing comma', '{"name": "Ada" "born": 1815}', "Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)"],
    ['truncated', '{"languages": ["English", "French"', "Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)"],
    ['extra brace', '{"name": "Ada"}}', 'Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)'],
  ]

  it.each(cases)('%s', (_label, source, message) => {
    expect(() => JSON.parse(source)).toThrow(message)
  })

  it('rejects a leading byte order mark', () => {
    expect(() => JSON.parse('\uFEFF{"name": "Ada"}')).toThrow(/^Unexpected token '\uFEFF'/)
  })

  it('shows the parser message verbatim in the tool', () => {
    render(<JsonFormatterTool />)
    fireEvent.change(screen.getByPlaceholderText('{"name":"John","age":30}'), {
      target: { value: '{"name": "Ada", "born": 1815,}' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Format/ }))
    expect(
      screen.getByText(/Invalid JSON: Expected double-quoted property name in JSON at position 29 \(line 1 column 30\)/),
    ).toBeInTheDocument()
  })

  it('formats through the UI without rounding big numbers', () => {
    render(<JsonFormatterTool />)
    fireEvent.change(screen.getByPlaceholderText('{"name":"John","age":30}'), {
      target: { value: '{"id":9007199254740993}' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Format/ }))
    const output = screen.getAllByRole('textbox').find((el) => el.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(output.value).toBe('{\n  "id": 9007199254740993\n}')
  })
})
