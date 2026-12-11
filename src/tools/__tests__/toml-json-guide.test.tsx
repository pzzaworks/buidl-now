import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TomlJsonTool } from '../toml-json'

// Every example and error message quoted in src/guides/en/toml-json.tsx.

const boxes = () => screen.getAllByRole('textbox') as HTMLTextAreaElement[]

function fromToml(toml: string): { json: string; error: string } {
  render(<TomlJsonTool />)
  fireEvent.change(boxes()[0], { target: { value: toml } })
  const error = document.querySelector('.text-sm.font-medium')?.textContent ?? ''
  return { json: boxes()[1].value, error }
}

function fromJson(json: string): { toml: string; error: string } {
  render(<TomlJsonTool />)
  fireEvent.change(boxes()[1], { target: { value: json } })
  const error = document.querySelector('.text-sm.font-medium')?.textContent ?? ''
  return { toml: boxes()[0].value, error }
}

describe('toml-json guide examples', () => {
  it('converts a Cargo.toml style file to JSON', () => {
    const { json, error } = fromToml(
      '[package]\nname = "my-app"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\nserde = { version = "1.0", features = ["derive"] }',
    )
    expect(error).toBe('')
    expect(JSON.parse(json)).toEqual({
      package: { name: 'my-app', version: '0.1.0', edition: '2021' },
      dependencies: { serde: { version: '1.0', features: ['derive'] } },
    })
  })

  it('converts JSON to TOML', () => {
    expect(
      fromJson('{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}').toml,
    ).toBe('name = "app"\nport = 8_080\ndebug = false\ntags = [ "web", "api" ]\n\n[database]\nhost = "localhost"\npool = 5\n')
  })

  it('turns an array of tables into a JSON array', () => {
    expect(JSON.parse(fromToml('[[servers]]\nname = "alpha"\n\n[[servers]]\nname = "beta"').json)).toEqual({
      servers: [{ name: 'alpha' }, { name: 'beta' }],
    })
    expect(fromJson('{"items":[{"id":1},{"id":2}]}').toml).toBe('[[items]]\nid = 1\n\n[[items]]\nid = 2\n')
  })

  it('writes dates and special numbers as JSON strings and nulls', () => {
    expect(fromToml('released = 1979-05-27T07:32:00Z').json).toBe('{\n  "released": "1979-05-27T07:32:00.000Z"\n}')
    expect(fromToml('off = 1979-05-27T00:32:00-07:00').json).toBe('{\n  "off": "1979-05-27T07:32:00.000Z"\n}')
    expect(fromToml('day = 1979-05-27').json).toBe('{\n  "day": "1979-05-27"\n}')
    expect(fromToml('inf = inf\nnan = nan').json).toBe('{\n  "inf": null,\n  "nan": null\n}')
    expect(fromToml('hex = 0xff\nunder = 1_000_000').json).toBe('{\n  "hex": 255,\n  "under": 1000000\n}')
  })

  it('reports TOML errors with row and column', () => {
    expect(fromToml('name = "unterminated').error).toMatch(/^Unterminated string at row 1, col 23, pos 22:/)
    expect(fromToml('a = 1\na = 2').error).toMatch(/^Can't redefine existing key at row 2, col 6, pos 12:/)
    expect(fromToml('a = [1, "x"]').error).toMatch(
      /^Inline lists must be a single type, not a mix of integer and string at row 1, col 13, pos 12:/,
    )
  })

  it('fails on integers above 2^53', () => {
    expect(fromToml('big = 9007199254740993').error).toBe('Do not know how to serialize a BigInt')
  })

  it('drops nulls and rejects what TOML cannot hold', () => {
    expect(fromJson('{"a":null,"b":1}').toml).toBe('b = 1\n')
    expect(fromJson('[1,2]').error).toBe('Can only stringify objects, not array')
    expect(fromJson('{"mixed":[1,"a"]}').error).toBe("Array values can't have mixed types")
    expect(fromJson('{"n":1.0}').toml).toBe('n = 1\n')
    expect(fromJson('{"a":999,"b":1000}').toml).toBe('a = 999\nb = 1_000\n')
    expect(JSON.parse(fromToml('a.b.c = 1').json)).toEqual({ a: { b: { c: 1 } } })
    expect(fromJson('{"bad":}').error).toBe(`Unexpected token '}', "{"bad":}" is not valid JSON`)
  })
})
