import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { YamlValidatorTool } from '../yaml-validator'

// Checks the examples in src/guides/en/yaml-validator.tsx against the tool.

function validate(input: string) {
  cleanup()
  render(<YamlValidatorTool />)
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate YAML' }))
  const json = (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
  const text = document.body.textContent ?? ''
  return { valid: text.includes('Valid YAML') && !text.includes('Invalid YAML'), json, text }
}

describe('yaml-validator guide examples', () => {
  it('parses nested mappings and scalars', () => {
    expect(validate('server:\n  host: localhost\n  port: 8080\n  debug: true\ndb: ~')).toMatchObject({
      valid: true,
      json: '{\n  "server": {\n    "host": "localhost",\n    "port": 8080,\n    "debug": true\n  },\n  "db": null\n}',
    })
  })

  it('treats | and > the same', () => {
    expect(validate('desc: >\n  line one\n  line two').json).toBe('{\n  "desc": "line one\\nline two"\n}')
  })

  it.each([
    ['hobbies:\n  - reading', 'Line 2: Array item without parent key'],
    ['- a\n- b', 'Line 1: Array item without parent key'],
    ['---\nname: x', 'Line 1: Array item without parent key'],
    [': value', 'Line 1: Missing key before colon'],
    ['just text', 'Line 1: Invalid YAML syntax - expected key:value pair or array item'],
  ])('rejects %s', (input, message) => {
    const result = validate(input)
    expect(result.valid).toBe(false)
    expect(result.text).toContain(message)
  })

  it.each([
    ['tags: [a, b]', '"tags": "[a, b]"'],
    ['port: 8080 # comment', '"port": "8080 # comment"'],
    ['a: 1\na: 2', '"a": 2'],
    ['version: 1.10', '"version": 1.1'],
    ['zip: 01234', '"zip": 1234'],
    ['hex: 0x1F', '"hex": 31'],
    ['on: yes', '"on": "yes"'],
  ])('parses %s as %s', (input, fragment) => {
    expect(validate(input).json).toContain(fragment)
  })
})
