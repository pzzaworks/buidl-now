import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { CssFormatterTool } from '../css-formatter'

// Checks the examples in src/guides/en/css-formatter.tsx against the tool.

function run(mode: 'Format' | 'Minify', input: string) {
  cleanup()
  render(<CssFormatterTool />)
  fireEvent.click(screen.getAllByRole('button', { name: mode })[0])
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getAllByRole('button', { name: mode })[1])
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

describe('css-formatter guide examples', () => {
  it('formats a rule and removes the comment', () => {
    expect(run('Format', '/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}')).toBe(
      '.nav a:hover,.nav a:focus {\n  color:#fff;\n  padding:4px 8px\n}',
    )
  })

  it('minifies a media query', () => {
    expect(run('Minify', '@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }')).toBe(
      '@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}',
    )
  })

  it('does not indent nested blocks', () => {
    expect(run('Format', '@media (max-width: 600px) { .card { padding: 8px; } }')).toBe(
      '@media (max-width: 600px) {\n  .card {\n  padding: 8px;\n}\n}',
    )
  })

  it('splits semicolons inside strings in Format but not in Minify', () => {
    expect(run('Format', 'a::before { content: "a;b"; }')).toBe('a::before {\n  content: "a;\n  b";\n}')
    expect(run('Minify', 'a::before { content: "a;b"; }')).toBe('a::before{content:"a;b";}')
    expect(run('Format', '.icon { background: url("data:image/svg+xml;utf8,<svg></svg>"); }')).toContain('svg+xml;\n')
  })

  it('removes the space before a colon in selectors when minifying', () => {
    expect(run('Minify', '.list :first-child { margin: 0 }')).toBe('.list:first-child{margin:0}')
    expect(run('Minify', '.list *:first-child { margin: 0 }')).toBe('.list *:first-child{margin:0}')
  })

  it('removes license comments too', () => {
    expect(run('Minify', '/*! license */ a { color: red }')).toBe('a{color:red}')
  })
})
