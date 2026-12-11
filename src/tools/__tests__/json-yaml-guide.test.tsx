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

describe('json-yaml guide examples', () => {
  it('converts JSON to block-style YAML', () => {
    expect(
      fromJson('{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}'),
    ).toBe('name: Ada\nborn: 1815\nactive: false\nlanguages:\n  - English\n  - French\naddress:\n  city: London\n  zip: null\n')
  })

  it('writes arrays of objects with a bare dash', () => {
    expect(fromJson('{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}')).toBe(
      'users:\n  -\n    name: Ada\n    born: 1815\n  -\n    name: Alan\n    born: 1912\n',
    )
  })

  it('never quotes strings', () => {
    expect(fromJson('{"version":"1.0","note":"a: b","empty":"","list":[],"obj":{}}')).toBe(
      'version: 1.0\nnote: a: b\nempty: \nlist:\nobj:\n',
    )
  })

  it('shows the JSON parser message', () => {
    fromJson('{"name": "Ada",}')
    expect(
      screen.getByText('Expected double-quoted property name in JSON at position 15 (line 1 column 16)'),
    ).toBeInTheDocument()
  })

  it('converts simple YAML back to JSON', () => {
    expect(
      fromYaml('name: Ada\nborn: 1815\nactive: false\nlanguages:\n  - English\n  - French\naddress:\n  city: London'),
    ).toBe(
      JSON.stringify(
        { name: 'Ada', born: 1815, active: false, languages: ['English', 'French'], address: { city: 'London' } },
        null,
        2,
      ),
    )
  })

  it('does not understand a list of mappings', () => {
    expect(fromYaml('users:\n  - name: Ada\n    born: 1815')).toBe(
      JSON.stringify({ users: { '- name': 'Ada', born: 1815 } }, null, 2),
    )
  })

  it('keeps flow lists and trailing comments as strings', () => {
    expect(fromYaml('tags: [a, b]\nport: "8080"\nurl: https://example.com # home')).toBe(
      JSON.stringify({ tags: '[a, b]', port: '8080', url: 'https://example.com # home' }, null, 2),
    )
  })

  it('strips every quote character and reads numbers as numbers', () => {
    expect(fromYaml('title: "It\'s fine"\nversion: 1.10')).toBe(
      JSON.stringify({ title: 'Its fine', version: 1.1 }, null, 2),
    )
  })
})
