import { describe, it, expect } from 'vitest'
import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { HtmlEncoderTool } from '../html-encoder'

// Checks the examples in src/guides/en/html-encoder.tsx against the tool.

const boxes = () => Array.from(document.querySelectorAll('textarea')) as HTMLTextAreaElement[]

function encode(input: string) {
  cleanup()
  render(<HtmlEncoderTool />)
  fireEvent.change(boxes()[0], { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
  return boxes()[1].value
}

function decode(input: string) {
  cleanup()
  render(<HtmlEncoderTool />)
  fireEvent.change(boxes()[1], { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
  return boxes()[0].value
}

describe('html-encoder guide examples', () => {
  it('encodes the six special characters', () => {
    expect(encode('<a href="/search?q=1&lang=en">Tom\'s page</a>')).toBe(
      '&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;',
    )
    expect(encode('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;&#x2F;script&gt;')
    expect(encode('café © 2024 →')).toBe('café © 2024 →')
  })

  it('decodes only its own entities plus &apos;', () => {
    expect(decode('&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;')).toBe('<p>Fish & Chips</p>')
    expect(decode('&copy; &nbsp; &eacute; &#60; &#x27; &#x2f; &QUOT; &apos;')).toBe(
      "&copy; &nbsp; &eacute; &#60; &#x27; &#x2f; &QUOT; '",
    )
  })

  it('decodes each entity exactly once', () => {
    expect(decode('&amp;lt;b&amp;gt;')).toBe('&lt;b&gt;')
    expect(decode('&lt;b&gt;')).toBe('<b>')
    expect(decode('&amp;amp;')).toBe('&amp;')
    expect(decode(encode('&lt;b&gt;'))).toBe('&lt;b&gt;')
    expect(encode('&lt;b&gt;')).toBe('&amp;lt;b&amp;gt;')
  })
})
