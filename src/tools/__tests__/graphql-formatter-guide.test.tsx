import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { GraphqlFormatterTool } from '../graphql-formatter'

// Every input and output quoted in src/guides/en/graphql-formatter.tsx.

async function format(query: string): Promise<string> {
  cleanup()
  render(<GraphqlFormatterTool />)
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: query } })
  fireEvent.click(screen.getByRole('button', { name: 'Format GraphQL' }))
  await waitFor(
    () => expect(document.querySelector('textarea[readonly]') ?? screen.queryByRole('alert')).toBeTruthy(),
    { timeout: 10000 },
  )
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area ? area.value : `error: ${screen.getByRole('alert').textContent}`
}

describe('graphql-formatter guide examples', () => {
  it('puts every field on its own line', async () => {
    expect(await format('query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}')).toBe(
      [
        'query GetUser($id: ID!) {',
        '  user(id: $id) {',
        '    name',
        '    email',
        '    posts(first: 5) {',
        '      title',
        '    }',
        '  }',
        '}',
      ].join('\n'),
    )
  })

  it('splits variable definitions that do not fit in 80 characters', async () => {
    expect(
      await format(
        'query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }',
      ),
    ).toBe(
      [
        'query Search(',
        '  $term: String!',
        '  $first: Int = 10',
        '  $after: String',
        '  $orderBy: SearchOrder',
        ') {',
        '  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {',
        '    id',
        '  }',
        '}',
      ].join('\n'),
    )
  })

  it('keeps comments and strings as written', async () => {
    expect(await format('# get user\nquery { user { id } # the id\n name }')).toBe(
      ['# get user', 'query {', '  user {', '    id', '  } # the id', '  name', '}'].join('\n'),
    )
    expect(await format('mutation { visit(url: "https://example.com", note: "a: b, c") { id } }')).toBe(
      ['mutation {', '  visit(url: "https://example.com", note: "a: b, c") {', '    id', '  }', '}'].join('\n'),
    )
  })

  it('reports syntax errors', async () => {
    expect(await format('query { user {')).toBe('error: Syntax Error: Expected Name, found <EOF>. (1:15)')
    expect(await format('query { user(id: 1) { name } } }')).toBe('error: Syntax Error: Unexpected "}". (1:32)')
    expect(await format('posts(first: 5) { title }')).toMatch(/^error: Syntax Error: Unexpected Name "posts"\./)
  })

  it('formats schema definitions one field per line', async () => {
    expect(await format('type User { id: ID! name: String! email: String posts: [Post!]! }')).toBe(
      ['type User {', '  id: ID!', '  name: String!', '  email: String', '  posts: [Post!]!', '}'].join('\n'),
    )
  })
})
