import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { JsFormatterTool } from '../js-formatter'

// Checks the examples in src/guides/en/js-formatter.tsx against the tool.

function run(mode: 'Format' | 'Minify', input: string) {
  cleanup()
  render(<JsFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'Format' ? 'Format Code' : 'Minify Code' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

const greeting = "const greeting = 'Hello'; function sayHello() { console.log(greeting); }"

describe('js-formatter guide examples', () => {
  it('formats and minifies the greeting example', () => {
    expect(run('Format', greeting)).toBe(
      "const greeting = 'Hello';\nfunction sayHello()  {\n  console.log(greeting);\n}",
    )
    expect(run('Minify', greeting)).toBe("const greeting='Hello';function sayHello(){console.log(greeting);}")
  })

  it('formats objects and loops', () => {
    expect(
      run('Format', 'const user = { name: "Ada", langs: ["en", "fr"] }; for (let i = 0; i < 3; i++) { log(i); }'),
    ).toBe('const user =  {\n  name: "Ada",\n  langs: ["en",\n  "fr"]\n};\nfor (let i = 0; i < 3; i++)  {\n  log(i);\n}')
  })

  it('leaves code after a closing brace on its line and minifies it', () => {
    const code = 'function add(a, b) { return a + b; } const total = add(1, 2);'
    expect(run('Format', code)).toContain('} const total = add(1, 2);')
    expect(run('Minify', code)).toBe('function add(a,b){return a+b;}const total=add(1,2);')
  })

  it('breaks code in the documented cases', () => {
    expect(run('Minify', 'const url = "https://example.com/a"; const n = a - -b;')).toBe('const url="https:')
    expect(run('Minify', 'const a = 1\nconst b = 2')).toBe('const a=1 const b=2')
    expect(run('Minify', 'let x = a\n++b')).toBe('let x=a++b')
    expect(run('Minify', 'const s = "a = b";')).toBe('const s="a=b";')
    expect(run('Format', 'let s = "x  y";')).toBe('let s = "x y";')
    expect(run('Format', 'const a = 1 // one\nconst b = 2')).toBe('const a = 1 // one const b = 2')
    expect(run('Format', 'function greet(name) { return `Hi ${name}`; }')).toContain('`Hi $ {\n')
  })

  it('puts a space back after keywords', () => {
    expect(run('Minify', 'if (x) { y(); } else { z(); }')).toBe('if (x){y();}else {z();}')
  })
})
