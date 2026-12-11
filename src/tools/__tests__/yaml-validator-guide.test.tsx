import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { YamlValidatorTool } from '../yaml-validator'

// Checks the examples in src/guides/en/yaml-validator.tsx against the tool.

function validate(input: string) {
  cleanup()
  render(<YamlValidatorTool />)
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate YAML' }))
  const output = (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
  const text = document.body.textContent ?? ''
  const valid = text.includes('Valid YAML') && !text.includes('Invalid YAML')
  return { valid, json: output === undefined ? undefined : JSON.parse(output), output, text }
}

describe('yaml-validator guide examples', () => {
  it('parses nested mappings and scalars', () => {
    expect(validate('server:\n  host: localhost\n  port: 8080\n  debug: true\ndb: ~')).toMatchObject({
      valid: true,
      output: '{\n  "server": {\n    "host": "localhost",\n    "port": 8080,\n    "debug": true\n  },\n  "db": null\n}',
    })
  })

  it('parses the placeholder example with a list', () => {
    expect(validate('name: John Doe\nage: 30\nhobbies:\n  - reading\n  - coding').json).toEqual({
      name: 'John Doe',
      age: 30,
      hobbies: ['reading', 'coding'],
    })
  })

  it('parses lists of mappings, top-level lists and unindented lists', () => {
    expect(validate('users:\n  - name: Ada\n    born: 1815\n  - name: Alan\n    born: 1912').json).toEqual({
      users: [
        { name: 'Ada', born: 1815 },
        { name: 'Alan', born: 1912 },
      ],
    })
    expect(validate('- a\n- b').json).toEqual(['a', 'b'])
    expect(validate('items:\n- a\n- b').json).toEqual({ items: ['a', 'b'] })
  })

  it('reads flow collections, strips trailing comments and accepts a document marker', () => {
    expect(validate('---\ntags: [a, b]\nlimits: {cpu: 1, memory: 512Mi}\nport: 8080 # comment').json).toEqual({
      tags: ['a', 'b'],
      limits: { cpu: 1, memory: '512Mi' },
      port: 8080,
    })
  })

  it('folds > blocks and keeps line breaks in | blocks', () => {
    expect(validate('folded: >\n  line one\n  line two\nliteral: |\n  line one\n  line two').json).toEqual({
      folded: 'line one line two\n',
      literal: 'line one\nline two\n',
    })
  })

  it('resolves anchors, aliases and merge keys', () => {
    expect(validate('base: &base\n  image: node\n  port: 80\nweb:\n  <<: *base\n  port: 8080').json).toEqual({
      base: { image: 'node', port: 80 },
      web: { image: 'node', port: 8080 },
    })
  })

  it('shows several documents as an array', () => {
    const result = validate('a: 1\n---\nb: 2')
    expect(result.valid).toBe(true)
    expect(result.json).toEqual([{ a: 1 }, { b: 2 }])
    expect(result.text).toContain('2 documents, shown as a JSON array')
  })

  it.each([
    ['a: 1\na: 2', 'Line 2, column 1: duplicated mapping key'],
    ['a: b: c', 'Line 1, column 5: bad indentation of a mapping entry'],
    ['a:\n  b: 1\n c: 2', 'Line 3, column 2: bad indentation of a mapping entry'],
    ['key: [1, 2', 'Line 2, column 1: unexpected end of the stream within a flow collection'],
    ['name: "unterminated', 'Line 2, column 1: unexpected end of the stream within a double quoted scalar'],
    ['a: *missing', 'Line 1, column 12: unidentified alias "missing"'],
    [
      ': value',
      'Line 1, column 1: incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line',
    ],
  ])('rejects %s', (input, message) => {
    const result = validate(input)
    expect(result.valid).toBe(false)
    expect(result.text).toContain(message)
  })

  it('shows the offending line under the message', () => {
    validate('a: 1\na: 2')
    expect(document.querySelector('pre')?.textContent).toBe(' 1 | a: 1\n 2 | a: 2\n-----^')
  })

  it('accepts a plain sentence as a string document', () => {
    expect(validate('just text')).toMatchObject({ valid: true, output: '"just text"' })
  })

  it.each([
    ['version: 1.10', { version: 1.1 }],
    ['version: "1.10"', { version: '1.10' }],
    ['zip: 01234', { zip: 1234 }],
    ['hex: 0x1F', { hex: 31 }],
    ['on: yes', { on: 'yes' }],
    ['date: 2024-01-01', { date: '2024-01-01' }],
    ['title: "It\'s fine"', { title: "It's fine" }],
  ])('parses %s', (input, expected) => {
    expect(validate(input).json).toEqual(expected)
  })
})
