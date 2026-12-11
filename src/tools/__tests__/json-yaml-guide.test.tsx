import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { JsonYamlTool } from '../json-yaml'

// Every example in src/guides/en/json-yaml.tsx comes from these runs.

function fromJson(json: string): string {
  render(<JsonYamlTool />)
  fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: json } })
  return document.querySelectorAll('textarea')[1].value
}

function fromYaml(yaml: string): string {
  render(<JsonYamlTool />)
  fireEvent.change(document.querySelectorAll('textarea')[1], { target: { value: yaml } })
  return document.querySelectorAll('textarea')[0].value
}

const json = (value: unknown) => JSON.stringify(value, null, 2)

describe('json-yaml guide examples', () => {
  it('converts JSON to block-style YAML', () => {
    expect(
      fromJson('{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}'),
    ).toBe('name: Ada\nborn: 1815\nactive: false\nlanguages:\n  - English\n  - French\naddress:\n  city: London\n  zip: null\n')
  })

  it('writes arrays of objects as dash items', () => {
    expect(fromJson('{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}')).toBe(
      'users:\n  - name: Ada\n    born: 1815\n  - name: Alan\n    born: 1912\n',
    )
  })

  it('quotes strings that would change meaning and keeps empty values', () => {
    expect(
      fromJson('{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}'),
    ).toBe("version: '1.0'\nnote: 'a: b'\nanswer: 'yes'\ndate: '2024-01-01'\nempty: ''\nlist: []\nobj: {}\n")
  })

  it('writes multi-line strings as literal blocks', () => {
    expect(fromJson('{"script":"echo one\\necho two"}')).toBe('script: |-\n  echo one\n  echo two\n')
  })

  it('shows the JSON parser message', () => {
    fromJson('{"name": "Ada",}')
    expect(
      screen.getByText('Expected double-quoted property name in JSON at position 15 (line 1 column 16)'),
    ).toBeInTheDocument()
  })

  it('converts YAML back to JSON', () => {
    expect(
      fromYaml('name: Ada\nborn: 1815\nactive: false\nlanguages:\n  - English\n  - French\naddress:\n  city: London'),
    ).toBe(json({ name: 'Ada', born: 1815, active: false, languages: ['English', 'French'], address: { city: 'London' } }))
  })

  it('reads lists of mappings, flow style and comments', () => {
    expect(
      fromYaml('users:\n  - name: Ada\n    born: 1815\ntags: [a, b]\nport: "8080"\nurl: https://example.com # home'),
    ).toBe(json({ users: [{ name: 'Ada', born: 1815 }], tags: ['a', 'b'], port: '8080', url: 'https://example.com' }))
  })

  it('keeps quotes inside strings and follows YAML number rules', () => {
    expect(fromYaml('title: "It\'s fine"\nversion: 1.10\nrelease: "1.10"\non: yes\ndate: 2024-01-01')).toBe(
      json({ title: "It's fine", version: 1.1, release: '1.10', on: 'yes', date: '2024-01-01' }),
    )
  })

  it('folds > blocks and keeps | blocks', () => {
    expect(fromYaml('folded: >\n  one\n  two\nliteral: |\n  one\n  two')).toBe(
      json({ folded: 'one two\n', literal: 'one\ntwo\n' }),
    )
  })

  it('resolves anchors, aliases and merge keys', () => {
    expect(fromYaml('base: &base\n  image: node\n  port: 80\nweb:\n  <<: *base\n  port: 8080')).toBe(
      json({ base: { image: 'node', port: 80 }, web: { image: 'node', port: 8080 } }),
    )
  })

  it('reports YAML errors with line and column', () => {
    fromYaml('a: 1\na: 2')
    expect(screen.getByText('Line 2, column 1: duplicated mapping key')).toBeInTheDocument()
  })

  it('rejects several documents', () => {
    fromYaml('a: 1\n---\nb: 2')
    expect(screen.getByText('expected a single document in the stream, but found more')).toBeInTheDocument()
  })
})
