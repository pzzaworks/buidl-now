import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MarkdownHtmlTool } from '../markdown-html'

// Every example quoted in src/guides/en/markdown-html.tsx.

const boxes = () => screen.getAllByRole('textbox') as HTMLTextAreaElement[]

function fromMarkdown(markdown: string): string {
  render(<MarkdownHtmlTool />)
  fireEvent.change(boxes()[0], { target: { value: markdown } })
  return boxes()[1].value
}

function fromHtml(html: string): string {
  render(<MarkdownHtmlTool />)
  fireEvent.change(boxes()[1], { target: { value: html } })
  return boxes()[0].value
}

describe('markdown-html guide examples', () => {
  it('converts Markdown to HTML', () => {
    expect(
      fromMarkdown(
        '# Release notes\n\nThis is **bold**, *italic* and `code`.\n\n- [Docs](https://example.com)\n- Item two',
      ),
    ).toBe(
      '<h1>Release notes</h1>\n<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>\n<ul>\n<li><a href="https://example.com">Docs</a></li>\n<li>Item two</li>\n</ul>\n',
    )
  })

  it('converts HTML to Markdown', () => {
    expect(
      fromHtml(
        '<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>',
      ),
    ).toBe('## Install\n\nRun `npm i` then [read the docs](https://example.com).\n\n*   One\n*   Two\n\n```\nnpm test\n```')
  })

  it('supports GFM tables, strikethrough and fenced code languages', () => {
    expect(fromMarkdown('| Name | Value |\n| --- | --- |\n| a | 1 |')).toContain('<th>Name</th>')
    expect(fromMarkdown('~~old~~ new')).toBe('<p><del>old</del> new</p>\n')
    expect(fromMarkdown('```js\nconst x = 1;\n```')).toBe('<pre><code class="language-js">const x = 1;\n</code></pre>\n')
  })

  it('keeps raw HTML in Markdown as is', () => {
    expect(fromMarkdown('<script>alert(1)</script>')).toBe('<script>alert(1)</script>')
  })

  it('joins soft line breaks into one paragraph', () => {
    expect(fromMarkdown('line one\nline two')).toBe('<p>line one\nline two</p>\n')
    expect(fromMarkdown('line one  \nline two')).toBe('<p>line one<br>line two</p>\n')
    expect(fromMarkdown('line one\\\nline two')).toBe('<p>line one<br>line two</p>\n')
  })

  it('flattens tables, drops strikethrough and keeps only text from unknown tags', () => {
    expect(fromHtml('<table><tr><th>Name</th><th>Value</th></tr><tr><td>a</td><td>1</td></tr></table>')).toBe(
      'Name\n\nValue\n\na\n\n1',
    )
    expect(fromHtml('<p><del>old</del> <b>new</b> <i>it</i></p>')).toBe('old **new** *it*')
    expect(fromHtml('<div><span style="color:red">red</span></div><script>alert(1)</script>')).toBe('red\n\nalert(1)')
    expect(fromHtml('<script>alert(1)</script>')).toBe('alert(1)')
  })

  it('escapes Markdown characters found in plain text', () => {
    expect(fromHtml('<h1>Title</h1><p>Use * and _ literally</p>')).toBe('# Title\n\nUse \\* and \\_ literally')
  })
})
