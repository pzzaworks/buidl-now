import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CssFormatterTool } from '../css-formatter'
import { minifyCss } from '@/lib/css-minify'

type Mode = 'Format' | 'Minify'

function outputArea(): HTMLTextAreaElement | null {
  return document.querySelector('textarea[readonly]')
}

async function run(mode: Mode, input: string): Promise<{ output?: string; error?: string }> {
  cleanup()
  render(<CssFormatterTool />)
  fireEvent.click(screen.getAllByRole('button', { name: mode })[0])
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getAllByRole('button', { name: mode })[1])
  await waitFor(() => expect(outputArea() ?? screen.queryByRole('alert')).toBeTruthy(), { timeout: 10000 })
  return { output: outputArea()?.value, error: screen.queryByRole('alert')?.textContent ?? undefined }
}

describe('CssFormatterTool', () => {
  it('renders both modes and starts in format mode', () => {
    render(<CssFormatterTool />)
    expect(screen.getByText('CSS Input')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter CSS to format...')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Minify' })[0])
    expect(screen.getByPlaceholderText('Enter CSS to minify...')).toBeInTheDocument()
  })

  it('formats one declaration per line', async () => {
    const { output } = await run('Format', 'body{margin:0;padding:0}')
    expect(output).toBe('body {\n  margin: 0;\n  padding: 0;\n}')
    expect(screen.getByText('Formatted CSS')).toBeInTheDocument()
  })

  it('keeps semicolons inside strings and data URLs on one line', async () => {
    const { output } = await run(
      'Format',
      'a::before { content: "a;b"; } .icon { background: url("data:image/svg+xml;utf8,<svg></svg>"); }',
    )
    expect(output).toBe(
      'a::before {\n  content: "a;b";\n}\n.icon {\n  background: url("data:image/svg+xml;utf8,<svg></svg>");\n}',
    )
  })

  it('indents nested blocks without a stray leading space', async () => {
    const { output } = await run('Format', '@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }')
    expect(output).toBe(
      '@media (max-width: 600px) {\n  .card {\n    padding: 8px;\n  }\n  .title {\n    font-size: 18px;\n  }\n}',
    )
    expect(output!.split('\n').every((line) => !/^ (?! )/.test(line))).toBe(true)
  })

  it('reports syntax errors when formatting', async () => {
    expect(await run('Format', '.a { color: red')).toEqual({
      output: undefined,
      error: 'CssSyntaxError: Unclosed block (1:1)',
    })
  })

  it('keeps the descendant combinator before a pseudo-class when minifying', async () => {
    expect((await run('Minify', '.list :first-child { margin: 0 }')).output).toBe('.list :first-child{margin:0}')
    expect((await run('Minify', '.list *:first-child { margin: 0 }')).output).toBe('.list *:first-child{margin:0}')
  })

  it('minifies a media query and labels the result', async () => {
    expect((await run('Minify', '@media (max-width: 600px) { .card { padding: 8px; } }')).output).toBe(
      '@media (max-width:600px){.card{padding:8px;}}',
    )
    expect(screen.getByText('Minified CSS')).toBeInTheDocument()
  })

  it('clears the result when switching modes and on reset', async () => {
    await run('Format', 'a{color:red}')
    fireEvent.click(screen.getAllByRole('button', { name: 'Minify' })[0])
    expect(outputArea()).toBeNull()

    fireEvent.click(screen.getAllByRole('button', { name: 'Minify' })[1])
    await waitFor(() => expect(outputArea()?.value).toBe('a{color:red}'))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe('')
    expect(outputArea()).toBeNull()
  })

  it('shows nothing for empty input', () => {
    render(<CssFormatterTool />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Format' })[1])
    expect(outputArea()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('minifyCss', () => {
  it('copies strings, escapes and url() values unchanged', () => {
    expect(minifyCss('a::before { content: "a ; b  {c}"; }')).toBe('a::before{content:"a ; b  {c}";}')
    expect(minifyCss(".a { content: 'it\\'s  here' }")).toBe(".a{content:'it\\'s  here'}")
    expect(minifyCss('.icon { background: url( data:image/svg+xml;utf8,<svg></svg> ) no-repeat; }')).toBe(
      '.icon{background:url(data:image/svg+xml;utf8,<svg></svg>) no-repeat;}',
    )
    expect(minifyCss('.a\\:hover { color: red }')).toBe('.a\\:hover{color:red}')
  })

  it('keeps spaces that separate tokens', () => {
    expect(minifyCss('.a { width: calc(100% - 2 * 8px); margin: 0  auto !important }')).toBe(
      '.a{width:calc(100% - 2 * 8px);margin:0 auto!important}',
    )
    expect(minifyCss('@media screen and (min-width: 600px) { a { color: red } }')).toBe(
      '@media screen and (min-width:600px){a{color:red}}',
    )
  })

  it('drops comments without merging the tokens around them', () => {
    expect(minifyCss('/*! license */ a { border: 1px/**/solid red }')).toBe('a{border:1px solid red}')
    expect(minifyCss('div/**/.x , a > b ~ c { color: red }')).toBe('div.x,a>b~c{color:red}')
  })
})
