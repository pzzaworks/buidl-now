import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { JsonPathTool } from '../json-path'

// Every path, result and message quoted in src/guides/en/json-path.tsx.

const data = JSON.stringify({
  store: {
    books: [
      { title: 'Dune', author: 'Frank Herbert', price: 9.99 },
      { title: 'Neuromancer', author: 'William Gibson', price: 7.5 },
      { title: 'Snow Crash', author: 'Neal Stephenson', price: 12 },
    ],
    bicycle: { color: 'red', price: 19.95 },
  },
})

function extract(path: string, json: string = data): { count: string | undefined; value: string; text: string } {
  render(<JsonPathTool />)
  fireEvent.change(screen.getByPlaceholderText(/"store":/i), { target: { value: json } })
  fireEvent.change(screen.getByPlaceholderText(/\$.store.books\[0\].title/i), { target: { value: path } })
  fireEvent.click(screen.getByRole('button', { name: 'Extract Values' }))
  const area = screen.queryAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement | undefined
  const text = document.body.textContent ?? ''
  return { count: text.match(/Found \d+ match(es)?/)?.[0], value: area ? area.value : '', text }
}

describe('json-path guide examples', () => {
  const cases: [string, string, unknown][] = [
    ['$.store.books[0].title', 'Found 1 match', 'Dune'],
    ['store.bicycle.color', 'Found 1 match', 'red'],
    ["$['store']['bicycle'].color", 'Found 1 match', 'red'],
    ['$.store.books[-1].title', 'Found 1 match', 'Snow Crash'],
    ['$.store.books[*].title', 'Found 3 matches', ['Dune', 'Neuromancer', 'Snow Crash']],
    ['$.store.books[0:2].title', 'Found 2 matches', ['Dune', 'Neuromancer']],
    ['$.store.books[-2:].title', 'Found 2 matches', ['Neuromancer', 'Snow Crash']],
    ['$..price', 'Found 4 matches', [9.99, 7.5, 12, 19.95]],
    ['$..author', 'Found 3 matches', ['Frank Herbert', 'William Gibson', 'Neal Stephenson']],
    ['$.store.books[0,2].title', 'Found 1 match', 'Dune'],
    ['$.store.books[0:3:2].title', 'Found 1 match', 'Dune'],
  ]

  for (const [path, count, value] of cases) {
    it(path, () => {
      const result = extract(path)
      expect(result.count).toBe(count)
      expect(JSON.parse(result.value)).toEqual(value)
    })
  }

  it('prints a single match as the value and several as an array', () => {
    expect(extract('$.store.books[0].title').value).toBe('"Dune"')
  })

  it('reports no matches for unsupported filters', () => {
    const result = extract('$.store.books[?(@.price<10)].title')
    expect(result.count).toBe('Found 0 matches')
    expect(result.value).toBe('No matches found')
  })

  it('does not index arrays with dot notation', () => {
    expect(extract('$.store.books.0').count).toBe('Found 0 matches')
  })

  it('shows the parser message for invalid JSON', () => {
    expect(extract('$.a', "{'a': 1}").text).toContain(
      "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
    )
  })
})

describe('json-path guide notes', () => {
  it('reads bracketed keys with a hyphen', () => {
    const result = extract("$['content-type']", '{"content-type": "application/json"}')
    expect(result.value).toBe('"application/json"')
  })

  it('treats a missing path as zero matches', () => {
    expect(extract('$.missing').count).toBe('Found 0 matches')
    document.body.innerHTML = ''
    expect(extract('$.Store').count).toBe('Found 0 matches')
  })
})
