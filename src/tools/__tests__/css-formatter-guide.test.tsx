import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CssFormatterTool } from '../css-formatter'

// Checks the examples in src/guides/en/css-formatter.tsx against the tool.

async function run(mode: 'Format' | 'Minify', input: string): Promise<string> {
  cleanup()
  render(<CssFormatterTool />)
  fireEvent.click(screen.getAllByRole('button', { name: mode })[0])
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getAllByRole('button', { name: mode })[1])
  await waitFor(
    () => expect(document.querySelector('textarea[readonly]') ?? screen.queryByRole('alert')).toBeTruthy(),
    { timeout: 10000 },
  )
  const output = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return output ? output.value : `error: ${screen.getByRole('alert').textContent}`
}

describe('css-formatter guide examples', () => {
  it('formats a rule and keeps the comment', async () => {
    expect(await run('Format', '/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}')).toBe(
      '/* nav */\n.nav a:hover,\n.nav a:focus {\n  color: #fff;\n  padding: 4px 8px;\n}',
    )
  })

  it('indents nested blocks', async () => {
    expect(await run('Format', '@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }')).toBe(
      '@media (max-width: 600px) {\n  .card {\n    padding: 8px;\n  }\n  .title {\n    font-size: 18px;\n  }\n}',
    )
    expect(await run('Format', '.card { padding: 8px; &:hover { color: red } }')).toBe(
      '.card {\n  padding: 8px;\n  &:hover {\n    color: red;\n  }\n}',
    )
  })

  it('keeps semicolons inside strings and data URLs', async () => {
    expect(
      await run(
        'Format',
        'a::before { content: "a;b"; } .icon { background: url("data:image/svg+xml;utf8,<svg></svg>"); }',
      ),
    ).toBe('a::before {\n  content: "a;b";\n}\n.icon {\n  background: url("data:image/svg+xml;utf8,<svg></svg>");\n}')
  })

  it('reports an unclosed block', async () => {
    expect(await run('Format', '.a { color: red')).toBe('error: CssSyntaxError: Unclosed block (1:1)')
  })

  it('minifies a media query', async () => {
    expect(await run('Minify', '@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }')).toBe(
      '@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}',
    )
  })

  it('keeps the descendant combinator before a colon', async () => {
    expect(await run('Minify', '.list :first-child { margin: 0 }\n.list *:first-child { margin: 0 }')).toBe(
      '.list :first-child{margin:0}.list *:first-child{margin:0}',
    )
  })

  it('removes license comments and keeps calc() spaces', async () => {
    expect(await run('Minify', '/*! license */ a { color: red }')).toBe('a{color:red}')
    expect(await run('Minify', '.a { width: calc(100% - 2 * 8px); padding: 4px 8px }')).toBe(
      '.a{width:calc(100% - 2 * 8px);padding:4px 8px}',
    )
  })
})
