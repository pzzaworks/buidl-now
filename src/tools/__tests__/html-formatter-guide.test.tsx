import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HtmlFormatterTool } from '../html-formatter'

// Every input and output quoted in src/guides/en/html-formatter.tsx.

function output(): string {
  const area = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement
  return area.value
}

function format(html: string): string {
  render(<HtmlFormatterTool />)
  fireEvent.change(screen.getByPlaceholderText('<div><p>Hello World</p></div>'), { target: { value: html } })
  fireEvent.click(screen.getByRole('button', { name: 'Format HTML' }))
  return output()
}

function minify(html: string): string {
  render(<HtmlFormatterTool />)
  fireEvent.click(screen.getByRole('button', { name: 'Minify' }))
  fireEvent.change(screen.getByPlaceholderText('Enter HTML to minify...'), { target: { value: html } })
  fireEvent.click(screen.getByRole('button', { name: 'Minify HTML' }))
  return output()
}

const page =
  '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>'

describe('html-formatter guide examples', () => {
  it('formats a page with void elements and a comment', () => {
    expect(format(page)).toBe(
      [
        '<!DOCTYPE html>',
        '<html>',
        '  <head>',
        '    <meta charset="utf-8">',
        '    <title>',
        '      Docs',
        '    </title>',
        '  </head>',
        '  <body>',
        '    <!-- main -->',
        '    <main>',
        '      <h1>',
        '        Hello',
        '      </h1>',
        '      <ul>',
        '        <li>',
        '          One',
        '        </li>',
        '        <li>',
        '          Two',
        '        </li>',
        '      </ul>',
        '    </main>',
        '  </body>',
        '</html>',
      ].join('\n'),
    )
  })

  it('minifies the same page and drops the comment', () => {
    expect(minify(page)).toBe(
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>',
    )
  })

  it('lets indentation drift after inline elements', () => {
    expect(format('<p><a href="#">Docs</a></p><p>Next</p>')).toBe(
      ['<p>', '  <a href="#">', '  Docs', '</a>', '</p>', '<p>', '  Next', '</p>'].join('\n'),
    )
  })

  it('removes the space between inline elements when minifying', () => {
    expect(minify('<!-- nav -->\n<p>\n  <b>Bold</b> <i>italic</i>\n</p>')).toBe('<p><b>Bold</b><i>italic</i></p>')
  })

  it('collapses whitespace inside pre when formatting', () => {
    expect(format('<pre>a\n   b</pre>')).toBe(['<pre>', '  a b', '</pre>'].join('\n'))
  })

  it('collapses whitespace inside pre when minifying', () => {
    expect(minify('<pre>a\n   b</pre>')).toBe('<pre>a b</pre>')
  })

  it('splits script content at a less-than sign', () => {
    expect(format('<script>if (a < b) { go() }</script>')).toBe(
      ['<script>', '  if (a', '  < b) { go() }</script>'].join('\n'),
    )
  })
})
