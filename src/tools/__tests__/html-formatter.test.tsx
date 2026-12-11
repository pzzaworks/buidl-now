import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HtmlFormatterTool } from '../html-formatter'
import { minifyHtml } from '@/lib/html-minify'

type Mode = 'Format' | 'Minify'

function outputArea(): HTMLTextAreaElement | null {
  return document.querySelector('textarea[readonly]')
}

async function run(mode: Mode, input: string): Promise<{ output?: string; error?: string }> {
  cleanup()
  render(<HtmlFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: mode === 'Format' ? 'Format HTML' : 'Minify HTML' }))
  await waitFor(() => expect(outputArea() ?? screen.queryByRole('alert')).toBeTruthy(), { timeout: 10000 })
  return { output: outputArea()?.value, error: screen.queryByRole('alert')?.textContent ?? undefined }
}

describe('HtmlFormatterTool', () => {
  it('renders both modes and starts in format mode', () => {
    render(<HtmlFormatterTool />)
    expect(screen.getByText('HTML Input')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('<div><p>Hello World</p></div>')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
    expect(screen.getByPlaceholderText('Enter HTML to minify...')).toBeInTheDocument()
  })

  it('formats nested block elements', async () => {
    const { output } = await run('Format', '<div><section><p>Hello</p></section></div>')
    expect(output).toBe('<div>\n  <section><p>Hello</p></section>\n</div>')
    expect(screen.getByText('Formatted HTML')).toBeInTheDocument()
  })

  it('keeps indentation correct after inline elements', async () => {
    expect((await run('Format', '<div><p><a href="#">Docs</a></p><p>Next</p></div>')).output).toBe(
      '<div>\n  <p><a href="#">Docs</a></p>\n  <p>Next</p>\n</div>',
    )
  })

  it('formats script contents as JavaScript instead of reading < as a tag', async () => {
    expect((await run('Format', '<script>if (a < b) { go() }</script><p>x</p>')).output).toBe(
      '<script>\n  if (a < b) {\n    go();\n  }\n</script>\n<p>x</p>',
    )
  })

  it('keeps whitespace inside pre', async () => {
    expect((await run('Format', '<pre>a\n   b</pre>')).output).toBe('<pre>\na\n   b</pre>')
  })

  it('reports malformed markup when formatting', async () => {
    const { output, error } = await run('Format', '<div><span>x</div>')
    expect(output).toBeUndefined()
    expect(error).toMatch(/^Unexpected closing tag "div"\..*\(1:13\)$/)
  })

  it('keeps one space between inline elements when minifying', async () => {
    expect((await run('Minify', '<!-- nav -->\n<p>\n  <b>Bold</b> <i>italic</i>\n</p>')).output).toBe(
      '<p><b>Bold</b> <i>italic</i></p>',
    )
    expect(screen.getByText('Minified HTML')).toBeInTheDocument()
  })

  it('keeps pre and script contents when minifying', async () => {
    expect((await run('Minify', '<pre>a\n   b</pre>\n<script>if (a < b) {\n  go()\n}</script>')).output).toBe(
      '<pre>a\n   b</pre><script>if (a < b) {\n  go()\n}</script>',
    )
  })

  it('clears the result when switching modes and on reset', async () => {
    await run('Format', '<p>x</p>')
    fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
    expect(outputArea()).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Minify HTML' }))
    await waitFor(() => expect(outputArea()?.value).toBe('<p>x</p>'))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe('')
    expect(outputArea()).toBeNull()
  })

  it('shows nothing for empty input', () => {
    render(<HtmlFormatterTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Format HTML' }))
    expect(outputArea()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('minifyHtml', () => {
  it('drops whitespace around block elements and keeps it between inline ones', () => {
    expect(minifyHtml('<ul>\n  <li><a href="/">Home</a></li>\n  <li>Blog</li>\n</ul>')).toBe(
      '<ul><li><a href="/">Home</a></li><li>Blog</li></ul>',
    )
    expect(minifyHtml('<p>Hello <!-- c --> <em>world</em> !</p>')).toBe('<p>Hello <em>world</em> !</p>')
    expect(minifyHtml('<span>a</span>\n<script>x()</script>\n<span>b</span>')).toBe(
      '<span>a</span> <script>x()</script> <span>b</span>',
    )
  })

  it('removes whitespace between the elements of head', () => {
    expect(minifyHtml('<head>\n  <meta charset="utf-8">\n  <title>Docs</title>\n</head>')).toBe(
      '<head><meta charset="utf-8"><title>Docs</title></head>',
    )
  })

  it('compacts tags without touching attribute values', () => {
    expect(minifyHtml('<a   href = "x  y > z"\n  class=\'q\' >Link</a>')).toBe('<a href="x  y > z" class=\'q\'>Link</a>')
  })

  it('copies raw text elements unchanged', () => {
    expect(minifyHtml('<textarea>  a\n  b </textarea>')).toBe('<textarea>  a\n  b </textarea>')
    expect(minifyHtml('<style>a > b { color: red }</style>')).toBe('<style>a > b { color: red }</style>')
    expect(minifyHtml('<script>if (a<b) go()</script>\n<p> x </p>')).toBe('<script>if (a<b) go()</script><p>x</p>')
  })
})
