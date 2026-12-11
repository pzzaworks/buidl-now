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
    ['$.store.books[0:3:2].title', 'Found 2 matches', ['Dune', 'Snow Crash']],
    ['$.store.books[::-1].title', 'Found 3 matches', ['Snow Crash', 'Neuromancer', 'Dune']],
    ['$.store.books[0,2].title', 'Found 2 matches', ['Dune', 'Snow Crash']],
    ["$.store.bicycle['color','price']", 'Found 2 matches', ['red', 19.95]],
    ['$..price', 'Found 4 matches', [9.99, 7.5, 12, 19.95]],
    ['$..author', 'Found 3 matches', ['Frank Herbert', 'William Gibson', 'Neal Stephenson']],
    ['$.store.books[?@.price < 10].title', 'Found 2 matches', ['Dune', 'Neuromancer']],
    ['$.store.books[?(@.price < 10)].title', 'Found 2 matches', ['Dune', 'Neuromancer']],
    ["$.store.books[?@.price < 10 && @.author == 'Frank Herbert'].title", 'Found 1 match', 'Dune'],
    ['$.store.books[?length(@.title) > 5].title', 'Found 2 matches', ['Neuromancer', 'Snow Crash']],
    ["$.store.books[?match(@.author, 'N.*')].title", 'Found 1 match', 'Snow Crash'],
    ['$..[?@.price > 15]', 'Found 1 match', { color: 'red', price: 19.95 }],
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

  it('reports invalid paths instead of returning no matches', () => {
    const dot = extract('$.store.books.0')
    expect(dot.count).toBeUndefined()
    expect(dot.text).toContain('Invalid path expression: expected a shorthand selector, found INTEGER LITERAL ("0")')
    document.body.innerHTML = ''
    expect(extract('$.store.books[?@.price ~ 10]').text).toContain('Invalid path expression:')
    document.body.innerHTML = ''
    expect(extract('$.store.books[?count(@.price)]').text).toContain(
      'Invalid path expression: result of count() must be compared',
    )
    document.body.innerHTML = ''
    expect(extract('$.store.books[?first(@.title)]').text).toContain(
      "Invalid path expression: unknown function 'first'",
    )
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
