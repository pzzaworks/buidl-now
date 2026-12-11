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
    expect(json).toBe(
      '{\n  "package": {\n    "name": "my-app",\n    "version": "0.1.0",\n    "edition": "2021"\n  },\n  "dependencies": {\n    "serde": {\n      "version": "1.0",\n      "features": [\n        "derive"\n      ]\n    }\n  }\n}',
    )
  })

  it('converts JSON to TOML without digit separators', () => {
    expect(
      fromJson('{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}').toml,
    ).toBe('name = "app"\nport = 8080\ndebug = false\ntags = [ "web", "api" ]\n\n[database]\nhost = "localhost"\npool = 5\n')
  })

  it('turns an array of tables into a JSON array', () => {
    expect(JSON.parse(fromToml('[[servers]]\nname = "alpha"\n\n[[servers]]\nname = "beta"').json)).toEqual({
      servers: [{ name: 'alpha' }, { name: 'beta' }],
    })
    expect(fromJson('{"items":[{"id":1},{"id":2}]}').toml).toBe('[[items]]\nid = 1\n\n[[items]]\nid = 2\n')
  })

  it('writes dates and times in their original form and special floats as null', () => {
    expect(fromToml('released = 1979-05-27T07:32:00Z').json).toBe('{\n  "released": "1979-05-27T07:32:00.000Z"\n}')
    expect(fromToml('off = 1979-05-27T00:32:00-07:00').json).toBe('{\n  "off": "1979-05-27T00:32:00.000-07:00"\n}')
    expect(fromToml('local = 1979-05-27T07:32:00').json).toBe('{\n  "local": "1979-05-27T07:32:00.000"\n}')
    expect(fromToml('day = 1979-05-27').json).toBe('{\n  "day": "1979-05-27"\n}')
    expect(fromToml('inf = inf\nnan = nan').json).toBe('{\n  "inf": null,\n  "nan": null\n}')
    expect(fromToml('hex = 0xff\nunder = 1_000_000').json).toBe('{\n  "hex": 255,\n  "under": 1000000\n}')
  })

  it('reads a local time followed by another key', () => {
    expect(fromToml('start = 07:32:00\nend = 17:00:00').json).toBe('{\n  "start": "07:32:00.000",\n  "end": "17:00:00.000"\n}')
  })

  it('accepts TOML 1.0 mixed-type arrays in both directions', () => {
    expect(fromToml('a = [1, "x"]').json).toBe('{\n  "a": [\n    1,\n    "x"\n  ]\n}')
    expect(fromJson('{"mixed":[1,"a"]}').toml).toBe('mixed = [ 1, "a" ]\n')
  })

  it('keeps every digit of 64-bit integers', () => {
    expect(fromToml('big = 9007199254740993\nmin = -9223372036854775808').json).toBe(
      '{\n  "big": 9007199254740993,\n  "min": -9223372036854775808\n}',
    )
    expect(fromJson('{"big":9007199254740993}').toml).toBe('big = 9007199254740993\n')
  })

  it('reports TOML errors with the line and a caret', () => {
    expect(fromToml('name = "unterminated').error).toBe('Invalid TOML document: unfinished string\n\n1:  name = "unterminated\n           ^\n')
    expect(fromToml('a = 1\na = 2').error).toMatch(
      /^Invalid TOML document: trying to redefine an already defined table or value\n\n1: {2}a = 1\n2: {2}a = 2\n/,
    )
  })

  it('reports nulls and top-level values that TOML cannot hold', () => {
    expect(fromJson('{"a":null,"b":1}').error).toBe('TOML has no null value. Remove a or give it a value.')
    expect(fromJson('{"servers":[{"name":"alpha","ip":null}]}').error).toBe(
      'TOML has no null value. Remove servers[0].ip or give it a value.',
    )
    expect(fromJson('[1,2]').error).toBe('A TOML document is a table, so the JSON must be an object.')
  })

  it('handles the remaining edge cases', () => {
    expect(fromJson('{"n":1.0}').toml).toBe('n = 1\n')
    expect(JSON.parse(fromToml('a.b.c = 1').json)).toEqual({ a: { b: { c: 1 } } })
    expect(fromJson('{"bad":}').error).toBe(`Unexpected token '}', "{"bad":}" is not valid JSON`)
  })
})
