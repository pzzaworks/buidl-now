import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HtmlFormatterTool } from '../html-formatter'

// Every input and output quoted in src/guides/en/html-formatter.tsx.

async function result(): Promise<string> {
  await waitFor(
    () => expect(document.querySelector('textarea[readonly]') ?? screen.queryByRole('alert')).toBeTruthy(),
    { timeout: 10000 },
  )
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area ? area.value : `error: ${screen.getByRole('alert').textContent}`
}

async function format(html: string): Promise<string> {
  cleanup()
  render(<HtmlFormatterTool />)
  fireEvent.change(screen.getByPlaceholderText('<div><p>Hello World</p></div>'), { target: { value: html } })
  fireEvent.click(screen.getByRole('button', { name: 'Format HTML' }))
  return result()
}

async function minify(html: string): Promise<string> {
  cleanup()
  render(<HtmlFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
  fireEvent.change(screen.getByPlaceholderText('Enter HTML to minify...'), { target: { value: html } })
  fireEvent.click(screen.getByRole('button', { name: 'Minify HTML' }))
  return result()
}

const page =
  '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>'

describe('html-formatter guide examples', () => {
  it('formats a page with void elements and a comment', async () => {
    expect(await format(page)).toBe(
      [
        '<!DOCTYPE html>',
        '<html>',
        '  <head>',
        '    <meta charset="utf-8" />',
        '    <title>Docs</title>',
        '  </head>',
        '  <body>',
        '    <!-- main -->',
        '    <main>',
        '      <h1>Hello</h1>',
        '      <ul>',
        '        <li>One</li>',
        '        <li>Two</li>',
        '      </ul>',
        '    </main>',
        '  </body>',
        '</html>',
      ].join('\n'),
    )
  })

  it('minifies the same page and drops the comment', async () => {
    expect(await minify(page)).toBe(
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>',
    )
  })

  it('keeps inline elements with their text and wraps at 80 characters', async () => {
    expect(
      await format(
        '<div><p>Read the <a href="/docs">documentation</a> and the <strong>changelog</strong> before you upgrade to the next major version of the library.</p></div>',
      ),
    ).toBe(
      [
        '<div>',
        '  <p>',
        '    Read the <a href="/docs">documentation</a> and the',
        '    <strong>changelog</strong> before you upgrade to the next major version of',
        '    the library.',
        '  </p>',
        '</div>',
      ].join('\n'),
    )
  })

  it('breaks inside the tag between touching inline elements', async () => {
    expect(
      await format(
        '<p><span class="label label-primary">First label</span><span class="label label-secondary">Second label</span></p>',
      ),
    ).toBe(
      [
        '<p>',
        '  <span class="label label-primary">First label</span',
        '  ><span class="label label-secondary">Second label</span>',
        '</p>',
      ].join('\n'),
    )
  })

  it('formats script contents and keeps pre whitespace', async () => {
    expect(await format('<script>if (a < b) { go() }</script><p>x</p>')).toBe(
      ['<script>', '  if (a < b) {', '    go();', '  }', '</script>', '<p>x</p>'].join('\n'),
    )
    expect(await format('<pre>a\n   b</pre>')).toBe(['<pre>', 'a', '   b</pre>'].join('\n'))
  })

  it('reports a mismatched closing tag', async () => {
    const error = await format('<div><span>x</div>')
    expect(error.startsWith('error: Unexpected closing tag "div".')).toBe(true)
    expect(error.endsWith('(1:13)')).toBe(true)
  })

  it('keeps the space between inline elements when minifying', async () => {
    expect(await minify('<!-- nav -->\n<p>\n  <b>Bold</b> <i>italic</i>\n</p>')).toBe('<p><b>Bold</b> <i>italic</i></p>')
  })

  it('keeps pre content when minifying', async () => {
    expect(await minify('<pre>a\n   b</pre>')).toBe('<pre>a\n   b</pre>')
  })
})
