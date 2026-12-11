import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MarkdownPreviewTool } from '../markdown-preview'

// Every input and output quoted in src/guides/en/markdown-preview.tsx.

function html(markdown: string): string {
  render(<MarkdownPreviewTool />)
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: markdown } })
  const area = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement
  return area.value
}

describe('markdown-preview guide examples', () => {
  it('renders inline markup, a single line break and a bare URL', () => {
    expect(html('# Release notes\n\nFixed **two** bugs and ~~one~~ typo.\nSee https://example.com')).toBe(
      [
        '<h1>Release notes</h1>',
        '<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>',
        'See <a href="https://example.com">https://example.com</a></p>',
        '',
      ].join('\n'),
    )
  })

  it('renders tables and task lists', () => {
    expect(html('| a | b |\n|---|---|\n| 1 | 2 |')).toContain('<table>')
    expect(html('## Release checklist\n\n- [x] Fix task lists\n- [ ] Update the guide\n- Ship it')).toBe(
      [
        '<h2>Release checklist</h2>',
        '<ul class="contains-task-list">',
        '<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>',
        '<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>',
        '<li>Ship it</li>',
        '</ul>',
        '',
      ].join('\n'),
    )
    // The marker must open the item and be followed by a space.
    expect(html('- [ ]x')).toBe('<ul>\n<li>[ ]x</li>\n</ul>\n')
  })

  it('applies typographic replacements', () => {
    expect(html('"quotes" (c) ...')).toBe('<p>“quotes” © …</p>\n')
  })

  it('renders footnote syntax as a plain link', () => {
    expect(html('Text[^1]\n\n[^1]: note')).toBe('<p>Text<a href="note">^1</a></p>\n')
  })

  it('sanitizes raw HTML and refuses javascript links', () => {
    expect(html('<img src=x onerror="alert(1)"><script>alert(1)</script>\n\n[link](javascript:alert(1))')).toBe(
      '<p><img src="x"></p>\n<p>[link](javascript:alert(1))</p>\n',
    )
  })

  it('tags fenced code with its language', () => {
    expect(html('```js\nconst x = 1;\n```')).toBe('<pre><code class="language-js">const x = 1;\n</code></pre>\n')
  })
})

describe('markdown-preview raw HTML', () => {
  it('keeps harmless inline HTML such as kbd', () => {
    render(<MarkdownPreviewTool />)
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'Press <kbd>Ctrl</kbd>' } })
    const area = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(area.value).toBe('<p>Press <kbd>Ctrl</kbd></p>\n')
  })
})
