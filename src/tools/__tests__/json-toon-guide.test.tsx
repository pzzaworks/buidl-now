import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { JsonToonTool } from '../json-toon'

// Every example in src/guides/en/json-toon.tsx comes from these runs.

function fromJson(json: string): string {
  render(<JsonToonTool />)
  fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: json } })
  return document.querySelectorAll('textarea')[1].value
}

function fromToon(toon: string): string {
  render(<JsonToonTool />)
  fireEvent.change(document.querySelectorAll('textarea')[1], { target: { value: toon } })
  return document.querySelectorAll('textarea')[0].value
}

describe('json-toon guide examples', () => {
  it('writes a top-level array of uniform objects as a table with sorted keys', () => {
    expect(fromJson('[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]')).toBe(
      '[2]{price,qty,sku}:\n 9.99,2,A1\n 14.5,1,B2',
    )
  })

  it('writes a keyed table with a space before the length', () => {
    expect(fromJson('{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}')).toBe(
      'users: [2]{id,name,role}:\n     1,Ada,admin\n     2,Bob,user',
    )
  })

  it('quotes strings with commas and empty strings', () => {
    expect(fromJson('[{"id":"007","note":"a, b"},{"id":"008","note":""}]')).toBe(
      '[2]{id,note}:\n 007,"a, b"\n 008,""',
    )
  })

  it('lists objects with different keys one by one', () => {
    expect(fromJson('[{"a":1},{"b":2}]')).toBe('-   a: 1\n-   b: 2')
  })

  it('writes arrays of plain values as a dash list and nested objects indented', () => {
    expect(fromJson('{"name":"Ada","tags":["math","poetry"],"address":{"city":"London"}}')).toBe(
      'name: Ada\ntags:   - math\n    - poetry\naddress:\n  city: London',
    )
  })

  it('reads a top-level table back into JSON', () => {
    expect(fromToon('[2]{id,name,role}:\n  1,Ada,admin\n  2,Bob,user')).toBe(
      JSON.stringify(
        [
          { id: 1, name: 'Ada', role: 'admin' },
          { id: 2, name: 'Bob', role: 'user' },
        ],
        null,
        2,
      ),
    )
  })

  it('reads the keyed form it writes itself', () => {
    expect(fromToon('users: [2]{id,name,role}:\n  1,Ada,admin\n  2,Bob,user')).toBe(
      JSON.stringify(
        {
          users: [
            { id: 1, name: 'Ada', role: 'admin' },
            { id: 2, name: 'Bob', role: 'user' },
          ],
        },
        null,
        2,
      ),
    )
  })

  it('rejects the spec form without a space', () => {
    fromToon('users[2]{id,name,role}:\n  1,Ada,admin\n  2,Bob,user')
    expect(screen.getByText('Invalid TOON format')).toBeInTheDocument()
  })

  it('rejects a plain key-value line', () => {
    fromToon('name: Ada')
    expect(screen.getByText('Invalid TOON format')).toBeInTheDocument()
  })

  it('turns numeric-looking strings into numbers and drops a trailing empty cell', () => {
    expect(fromToon('[2]{id,note}:\n  007,"a, b"\n  008,')).toBe(
      JSON.stringify([{ id: 7, note: 'a, b' }, { id: 8 }], null, 2),
    )
  })
})
