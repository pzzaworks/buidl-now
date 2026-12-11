import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GraphqlFormatterTool } from '../graphql-formatter'

// Every input and output quoted in src/guides/en/graphql-formatter.tsx.

function format(query: string): string {
  render(<GraphqlFormatterTool />)
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: query } })
  fireEvent.click(screen.getByRole('button', { name: 'Format GraphQL' }))
  const area = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLTextAreaElement
  return area.value
}

describe('graphql-formatter guide examples', () => {
  it('puts comma-separated fields on their own lines', () => {
    expect(format('query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}')).toBe(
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

  it('keeps space-separated fields on one line', () => {
    expect(format('query {\n  user(id: 1) {\n    name\n    email\n  }\n}')).toBe(
      ['query  {', '  user(id: 1)  {', '    name email', '  }', '}'].join('\n'),
    )
  })

  it('breaks arguments at commas', () => {
    expect(format('posts(first: 5, orderBy: DATE) { title }')).toBe(
      ['posts(first: 5', 'orderBy: DATE)  {', '  title', '}'].join('\n'),
    )
  })

  it('adds a space after colons inside strings too', () => {
    expect(format('mutation { visit(url: "https://example.com") { id } }')).toBe(
      ['mutation  {', '  visit(url: "https: //example.com")  {', '    id', '  }', '}'].join('\n'),
    )
  })

  it('pulls the line after a comment onto the comment line', () => {
    expect(format('# get user\nquery { user { id } }')).toBe(
      ['# get user query  {', '  user  {', '    id', '  }', '}'].join('\n'),
    )
  })

  it('does not validate', () => {
    expect(format('query { user {')).toBe(['query  {', '  user  {'].join('\n'))
  })
})
