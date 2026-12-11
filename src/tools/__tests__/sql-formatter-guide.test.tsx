import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { SqlFormatterTool } from '../sql-formatter'

// Checks the examples in src/guides/en/sql-formatter.tsx against the tool.

function format(input: string) {
  cleanup()
  render(<SqlFormatterTool />)
  fireEvent.change(document.querySelector('textarea')!, { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Format SQL' }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement).value
}

describe('sql-formatter guide examples', () => {
  it('formats the example query', () => {
    expect(
      format('select status, count(*) as total from orders group by status having count(*) > 5 order by total desc'),
    ).toBe('SELECT status,\n  count(*) AS total\nFROM orders\nGROUP BY status\nHAVING count(*) > 5\nORDER BY total desc')
  })

  it('changes keywords and commas inside string literals', () => {
    expect(format("select * from notes where body = 'where are you, and why'")).toBe(
      "SELECT *\n  FROM notes\nWHERE body = '\nWHERE are you,\nAND why'",
    )
  })

  it('moves code after a line comment onto the comment line', () => {
    expect(format('select id from posts where public = 1 -- comment\nand draft = 0')).toBe(
      'SELECT id\n  FROM posts\nWHERE public = 1 -- comment AND draft = 0',
    )
  })

  it('splits two-word joins and breaks every comma', () => {
    expect(format('select u.name, o.total from users u left join orders o on o.user_id = u.id')).toContain(
      'LEFT\nJOIN orders o ON',
    )
    expect(format('select id from users where id in (1, 2)')).toContain('IN (1,\n2)')
  })

  it('indents only the first item after SELECT', () => {
    expect(format('select id, name, email from users')).toBe('SELECT id,\n  name,\nemail\nFROM users')
    expect(format('select id from users')).toBe('SELECT id\n  FROM users')
  })

  it('keeps placeholders', () => {
    expect(format('select * from t where id = $1 and x = ?')).toBe('SELECT *\n  FROM t\nWHERE id = $1 AND x = ?')
  })
})
