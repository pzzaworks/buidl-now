import { describe, it, expect } from 'vitest'
import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { UrlEncoderTool } from '../url-encoder'

// Checks the examples in src/guides/en/url-encoder.tsx against the tool.

const boxes = () => Array.from(document.querySelectorAll('textarea')) as HTMLTextAreaElement[]

function encode(input: string) {
  cleanup()
  render(<UrlEncoderTool />)
  fireEvent.change(boxes()[0], { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
  return boxes()[1].value
}

function decode(input: string) {
  cleanup()
  render(<UrlEncoderTool />)
  fireEvent.change(boxes()[0], { target: { value: 'previous value' } })
  fireEvent.change(boxes()[1], { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
  return boxes()[0].value
}

describe('url-encoder guide examples', () => {
  it.each([
    ['Hello World! How are you?', 'Hello%20World!%20How%20are%20you%3F'],
    ['a+b=c&d/e?f#g', 'a%2Bb%3Dc%26d%2Fe%3Ff%23g'],
    ['café 😀', 'caf%C3%A9%20%F0%9F%98%80'],
    ["-_.!~*'()", "-_.!~*'()"],
    ['https://example.com/a b?q=1', 'https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1'],
  ])('encodes %s', (input, expected) => {
    expect(encode(input)).toBe(expected)
  })

  it('decodes and keeps + as a plus sign', () => {
    expect(decode('a+b%20c')).toBe('a+b c')
    expect(decode('caf%C3%A9')).toBe('café')
  })

  it.each(['100%', '%E0%A4%A', 'caf%E9'])('clears the decoded box for malformed %s', (input) => {
    expect(decode(input)).toBe('')
  })

  it('matches the URLSearchParams snippet', () => {
    expect(new URLSearchParams('q=hello+world&lang=en').get('q')).toBe('hello world')
    expect(encodeURIComponent('hello world')).toBe('hello%20world')
  })
})
