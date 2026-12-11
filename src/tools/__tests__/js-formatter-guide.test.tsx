import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { JsFormatterTool } from '../js-formatter'

// Checks the examples in src/guides/en/js-formatter.tsx against the tool.

async function run(mode: 'Format' | 'Minify', input: string): Promise<string> {
  cleanup()
  render(<JsFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'Format' ? 'Format Code' : 'Minify Code' }))
  await waitFor(
    () => expect(document.querySelector('textarea[readonly]') ?? screen.queryByRole('alert')).toBeTruthy(),
    { timeout: 10000 },
  )
  const output = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return output ? output.value : `error: ${screen.getByRole('alert').textContent}`
}

const greeting = "const greeting = 'Hello'; function sayHello() { console.log(greeting); }"
const asi = 'const url = "https://example.com/a" // home page\nconst label = `Go to ${url}`\nlet n = a\n++b'

describe('js-formatter guide examples', () => {
  it('formats and minifies the greeting example', async () => {
    expect(await run('Format', greeting)).toBe(
      'const greeting = "Hello";\nfunction sayHello() {\n  console.log(greeting);\n}',
    )
    expect(await run('Minify', greeting)).toBe('const greeting="Hello";function sayHello(){console.log("Hello")}')
  })

  it('formats objects, loops and long chains', async () => {
    expect(
      await run('Format', 'const user = { name: "Ada", langs: ["en", "fr"] }; for (let i = 0; i < 3; i++) { log(i); }'),
    ).toBe('const user = { name: "Ada", langs: ["en", "fr"] };\nfor (let i = 0; i < 3; i++) {\n  log(i);\n}')
    expect(
      await run('Format', 'const items = [1, 2, 3].map((n) => n * 2).filter((n) => n > 2).reduce((sum, n) => sum + n, 0);'),
    ).toBe(
      'const items = [1, 2, 3]\n  .map((n) => n * 2)\n  .filter((n) => n > 2)\n  .reduce((sum, n) => sum + n, 0);',
    )
  })

  it('keeps strings, template literals, comments and semicolon rules', async () => {
    expect(await run('Format', asi)).toBe(
      'const url = "https://example.com/a"; // home page\nconst label = `Go to ${url}`;\nlet n = a;\n++b;',
    )
    expect(await run('Minify', asi)).toBe('const url="https://example.com/a",label=`Go to ${url}`;let n=a;++b;')
  })

  it('formats TypeScript but only minifies JavaScript', async () => {
    const ts =
      "type User = { id: number; name?: string }\nexport function getName(user: User): string { return user.name ?? 'anonymous' }"
    expect(await run('Format', ts)).toBe(
      'type User = { id: number; name?: string };\nexport function getName(user: User): string {\n  return user.name ?? "anonymous";\n}',
    )
    expect(await run('Minify', ts)).toBe('error: Unexpected token: name (User) (1:6)')
  })

  it('minifies the add example and keeps top-level names', async () => {
    expect(await run('Minify', 'function add(a, b) { return a + b; } const total = add(1, 2);')).toBe(
      'function add(t,d){return t+d}const total=add(1,2);',
    )
  })

  it('keeps license comments when minifying', async () => {
    expect(await run('Minify', '/*! v1 */\n/* @license MIT */\n/* @copyright Ada */\n// note\nvar a = 1;')).toBe(
      '/*! v1 */\n/* @license MIT */\n/* @copyright Ada */\nvar a=1;',
    )
  })

  it('reports syntax errors', async () => {
    expect(await run('Format', 'const x = ;')).toBe('error: Expression expected. (1:11)')
    expect(await run('Minify', 'const x = ;')).toBe('error: Unexpected token: punc (;) (1:11)')
  })
})
