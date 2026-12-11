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

const pretty = (value: unknown) => JSON.stringify(value, null, 2)

describe('json-toon guide examples', () => {
  it('writes an array of uniform objects as a table under its key', () => {
    const json = '{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}'
    const toon = fromJson(json)
    expect(toon).toBe('users[2]{id,name,role}:\n  1,Ada,admin\n  2,Bob,user')
    expect([json.length, toon.length]).toEqual([84, 50])
  })

  it('keeps the key order of the first object', () => {
    expect(fromJson('[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]')).toBe(
      '[2]{sku,qty,price}:\n  A1,2,9.99\n  B2,1,14.5',
    )
  })

  it('writes arrays of plain values inline and nested objects indented', () => {
    expect(fromJson('{"name":"Ada","tags":["math","poetry"],"address":{"city":"London"}}')).toBe(
      'name: Ada\ntags[2]: math,poetry\naddress:\n  city: London',
    )
  })

  it('quotes strings that would otherwise read as numbers, or contain the delimiter', () => {
    expect(fromJson('[{"id":"007","note":"a, b"},{"id":"008","note":""}]')).toBe(
      '[2]{id,note}:\n  "007","a, b"\n  "008",""',
    )
    expect(fromJson('{"empty":[],"obj":{},"flag":"true","x":"- dash"}')).toBe(
      'empty: []\nobj:\nflag: "true"\nx: "- dash"',
    )
  })

  it('lists objects with different keys as list items', () => {
    expect(fromJson('[{"a":1},{"b":2}]')).toBe('[2]:\n  - a: 1\n  - b: 2')
    expect(fromJson('{"city":"London"}')).toBe('city: London')
    expect(fromJson('{}')).toBe('')
  })

  it('folds uniform nested objects into the header and objects of objects into keyed rows', () => {
    expect(
      fromJson(
        '{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}',
      ),
    ).toBe('orders[2]{id,customer{name,country},total}:\n  1,Ada,DK,99\n  2,Bob,UK,149')
    expect(fromJson('{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}')).toBe(
      'users[2:]{age,city}:\n  alice: 30,Berlin\n  bob: 25,Oslo',
    )
  })

  it('reads the spec header form back into JSON', () => {
    expect(fromToon('users[2]{id,name,role}:\n  1,Ada,admin\n  2,Bob,user')).toBe(
      pretty({
        users: [
          { id: 1, name: 'Ada', role: 'admin' },
          { id: 2, name: 'Bob', role: 'user' },
        ],
      }),
    )
  })

  it('reads plain key-value lines', () => {
    expect(fromToon('name: Ada')).toBe(pretty({ name: 'Ada' }))
  })

  it('keeps "007" and other leading-zero tokens as strings', () => {
    expect(fromToon('[2]{id,note}:\n  "007","a, b"\n  008,')).toBe(
      pretty([
        { id: '007', note: 'a, b' },
        { id: '008', note: '' },
      ]),
    )
  })

  it('checks the declared row count', () => {
    fromToon('users[3]{id,name}:\n  1,Ada\n  2,Bob')
    expect(screen.getByText('Failed to parse TOON: Line 3: Expected 3 tabular rows, but got 2')).toBeInTheDocument()
  })

  it('reports a row with too many cells', () => {
    fromToon('users[2]{id,name}:\n  1,Ada,x\n  2,Bob')
    expect(
      screen.getByText('Failed to parse TOON: Line 2: Expected 2 tabular row values, but got 3'),
    ).toBeInTheDocument()
  })

  it('reports a repeated key', () => {
    fromToon('name: Ada\nname: Bob')
    expect(screen.getByText('Failed to parse TOON: Line 2: Duplicate sibling key "name"')).toBeInTheDocument()
  })

  it('swaps the direction and rebuilds the other side', () => {
    render(<JsonToonTool />)
    fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: '{"tags":["a","b"]}' } })
    fireEvent.click(screen.getByTitle('Swap'))
    const [first, second] = Array.from(document.querySelectorAll('textarea'))
    expect(first.value).toBe('tags[2]: a,b')
    expect(second.value).toBe(pretty({ tags: ['a', 'b'] }))
  })
})
