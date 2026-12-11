import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { GraphqlFormatterTool } from '../graphql-formatter'

function outputArea(): HTMLTextAreaElement | null {
  return document.querySelector('textarea[readonly]')
}

async function format(query: string): Promise<{ output?: string; error?: string }> {
  cleanup()
  render(<GraphqlFormatterTool />)
  fireEvent.change(screen.getByPlaceholderText(/query \{ user/), { target: { value: query } })
  fireEvent.click(screen.getByRole('button', { name: 'Format GraphQL' }))
  await waitFor(() => expect(outputArea() ?? screen.queryByRole('alert')).toBeTruthy(), { timeout: 10000 })
  return { output: outputArea()?.value, error: screen.queryByRole('alert')?.textContent ?? undefined }
}

describe('GraphqlFormatterTool', () => {
  it('renders the input, buttons and placeholder', () => {
    render(<GraphqlFormatterTool />)
    expect(screen.getByText('GraphQL Query / Schema')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Format GraphQL' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/query \{ user/)).toBeInTheDocument()
  })

  it('formats a nested query', async () => {
    const { output } = await format('query { user(id: 1) { name email posts { title } } }')
    expect(output).toBe(
      ['query {', '  user(id: 1) {', '    name', '    email', '    posts {', '      title', '    }', '  }', '}'].join('\n'),
    )
    expect(screen.getByText('Formatted GraphQL')).toBeInTheDocument()
  })

  it('prints a single space before an opening brace', async () => {
    const { output } = await format('query {\n  user(id: 1) {\n    name\n    email\n  }\n}')
    expect(output).toBe(['query {', '  user(id: 1) {', '    name', '    email', '  }', '}'].join('\n'))
    expect(output).not.toContain('  {')
  })

  it('leaves colons and commas inside strings alone', async () => {
    const { output } = await format('mutation { visit(url: "https://example.com", note: "a: b, c") { id } }')
    expect(output).toBe(
      ['mutation {', '  visit(url: "https://example.com", note: "a: b, c") {', '    id', '  }', '}'].join('\n'),
    )
  })

  it('keeps comments on their own lines without swallowing code', async () => {
    const { output } = await format('# get user\nquery { user { id } # the id\n name }')
    expect(output).toBe(['# get user', 'query {', '  user {', '    id', '  } # the id', '  name', '}'].join('\n'))
  })

  it('formats fragments, subscriptions and schema definitions', async () => {
    expect((await format('fragment F on User { id name } query { me { ...F } }')).output).toBe(
      ['fragment F on User {', '  id', '  name', '}', 'query {', '  me {', '    ...F', '  }', '}'].join('\n'),
    )
    expect((await format('subscription { onMessage { id text } }')).output).toBe(
      ['subscription {', '  onMessage {', '    id', '    text', '  }', '}'].join('\n'),
    )
    expect(
      (await format('enum Role { ADMIN USER } input NewUser { name: String! role: Role = USER } interface Node { id: ID! }')).output,
    ).toBe(
      [
        'enum Role {',
        '  ADMIN',
        '  USER',
        '}',
        'input NewUser {',
        '  name: String!',
        '  role: Role = USER',
        '}',
        'interface Node {',
        '  id: ID!',
        '}',
      ].join('\n'),
    )
  })

  it('reports invalid input instead of formatting it', async () => {
    expect(await format('query { user {')).toEqual({
      output: undefined,
      error: 'Syntax Error: Expected Name, found <EOF>. (1:15)',
    })
    expect((await format('query { user(id: 1) { name } } }')).error).toBe('Syntax Error: Unexpected "}". (1:32)')
  })

  it('clears the result on reset and ignores empty input', async () => {
    await format('query { me { id } }')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect((screen.getByPlaceholderText(/query \{ user/) as HTMLTextAreaElement).value).toBe('')
    expect(outputArea()).toBeNull()

    fireEvent.change(screen.getByPlaceholderText(/query \{ user/), { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Format GraphQL' }))
    expect(outputArea()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
