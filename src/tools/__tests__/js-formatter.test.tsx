import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { JsFormatterTool, formatJs, minifyJs } from '../js-formatter'

type Mode = 'Format' | 'Minify'

function outputArea(): HTMLTextAreaElement | null {
  return document.querySelector('textarea[readonly]')
}

async function run(mode: Mode, input: string): Promise<{ output?: string; error?: string }> {
  cleanup()
  render(<JsFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'Format' ? 'Format Code' : 'Minify Code' }))
  await waitFor(() => expect(outputArea() ?? screen.queryByRole('alert')).toBeTruthy(), { timeout: 10000 })
  return { output: outputArea()?.value, error: screen.queryByRole('alert')?.textContent ?? undefined }
}

describe('JsFormatterTool', () => {
  it('renders both modes and starts in format mode', () => {
    render(<JsFormatterTool />)
    expect(screen.getByText('JavaScript / TypeScript Input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Format Code' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/const greeting/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
    expect(screen.getByPlaceholderText(/Enter code to minify/)).toBeInTheDocument()
  })

  it('formats minified JavaScript with Prettier', async () => {
    const { output } = await run('Format', 'function greet(name){return "Hello, "+name}')
    expect(output).toBe('function greet(name) {\n  return "Hello, " + name;\n}')
    expect(screen.getByText('Formatted Code')).toBeInTheDocument()
  })

  it('keeps the code after a line comment on its own line', async () => {
    expect((await run('Format', 'const a = 1 // one\nconst b = 2')).output).toBe('const a = 1; // one\nconst b = 2;')
  })

  it('keeps template literals and string contents intact', async () => {
    expect((await run('Format', 'function greet(name) { return `Hi ${name}`; }')).output).toBe(
      'function greet(name) {\n  return `Hi ${name}`;\n}',
    )
    expect((await run('Format', 'let s = "x  y; {a}"')).output).toBe('let s = "x  y; {a}";')
  })

  it('formats TypeScript and JSX', async () => {
    expect((await run('Format', 'interface A { a: string; b?: number }')).output).toBe(
      'interface A {\n  a: string;\n  b?: number;\n}',
    )
    expect((await run('Format', "const x = <div className='a'>{y}</div>")).output).toBe(
      'const x = <div className="a">{y}</div>;',
    )
  })

  it('reports syntax errors in both modes', async () => {
    expect((await run('Format', 'const x = ;')).error).toBe('Expression expected. (1:11)')
    expect((await run('Minify', 'const x = ;')).error).toBe('Unexpected token: punc (;) (1:11)')
    expect(outputArea()).toBeNull()
  })

  it('keeps // inside strings when minifying', async () => {
    expect((await run('Minify', 'const url = "https://example.com/a"; const n = a - -b;')).output).toBe(
      'const url="https://example.com/a",n=a- -b;',
    )
  })

  it('respects automatic semicolon insertion when minifying', async () => {
    expect((await run('Minify', 'const a = 1\nconst b = 2')).output).toBe('const a=1,b=2;')
    expect((await run('Minify', 'let x = a\n++b')).output).toBe('let x=a;++b;')
  })

  it('does not change string contents when minifying', async () => {
    expect((await run('Minify', 'const s = "a = b";')).output).toBe('const s="a = b";')
  })

  it('removes comments when minifying', async () => {
    const { output } = await run('Minify', '// comment\n/* multi\nline */\nconst x = 1;')
    expect(output).toBe('const x=1;')
  })

  it('clears the result when switching modes and on reset', async () => {
    await run('Format', 'const x = 1')
    expect(screen.getByText('Formatted Code')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
    expect(outputArea()).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Format' }))
    fireEvent.click(screen.getByRole('button', { name: 'Format Code' }))
    await waitFor(() => expect(outputArea()).not.toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe('')
    expect(outputArea()).toBeNull()
  })

  it('ignores a result that arrives after Reset', async () => {
    render(<JsFormatterTool />)
    fireEvent.change(document.querySelector('textarea')!, { target: { value: 'const x = 1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Format Code' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    await formatJs('const y = 2')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(outputArea()).toBeNull()
  })

  it('shows nothing for empty input', () => {
    render(<JsFormatterTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Format Code' }))
    expect(outputArea()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('formatJs and minifyJs', () => {
  it('fall back to Babel for syntax only it reads', async () => {
    expect(await formatJs('// @flow\ntype T = {| a: number |}')).toBe('// @flow\ntype T = {| a: number |};')
  })

  it('reject TypeScript in Minify instead of hanging or misreading JavaScript', async () => {
    await expect(minifyJs('type X = { a: number }')).rejects.toThrow('Unexpected token: name (X) (1:6)')
    await expect(minifyJs('interface X {}')).rejects.toThrow('Unexpected token: name (X) (1:11)')
    expect(await minifyJs('x = a < b > (c)')).toBe('x=a<b>c;')
  })

  it('shorten local names but keep top-level ones', async () => {
    expect(await minifyJs('function add(a, b) { return a + b; } const total = add(1, 2);')).toBe(
      'function add(t,d){return t+d}const total=add(1,2);',
    )
  })
})
