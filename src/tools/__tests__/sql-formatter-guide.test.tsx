import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { SqlFormatterTool } from '../sql-formatter'

// Checks the examples in src/guides/en/sql-formatter.tsx against the tool.

function run(input: string, dialect = 'sql') {
  cleanup()
  render(<SqlFormatterTool />)
  fireEvent.change(screen.getByLabelText('SQL dialect'), { target: { value: dialect } })
  fireEvent.change(screen.getByPlaceholderText('Enter SQL query to format...'), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: 'Format SQL' }))
  return {
    output: (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value,
    error: screen.queryByRole('alert')?.textContent?.trim(),
  }
}

const format = (input: string, dialect?: string) => run(input, dialect).output

describe('sql-formatter guide examples', () => {
  it('formats the example query', () => {
    expect(
      format('select status, count(*) as total from orders group by status having count(*) > 5 order by total desc'),
    ).toBe(
      'SELECT\n  status,\n  count(*) AS total\nFROM\n  orders\nGROUP BY\n  status\nHAVING\n  count(*) > 5\nORDER BY\n  total DESC',
    )
  })

  it('keeps joins on one line and indents subqueries', () => {
    expect(
      format('select u.name, o.total from users u left join orders o on o.user_id = u.id where o.total > 100'),
    ).toBe(
      'SELECT\n  u.name,\n  o.total\nFROM\n  users u\n  LEFT JOIN orders o ON o.user_id = u.id\nWHERE\n  o.total > 100',
    )
    expect(
      format('select name, (select count(*) from orders o where o.user_id = u.id) as orders from users u'),
    ).toBe(
      'SELECT\n  name,\n  (\n    SELECT\n      count(*)\n    FROM\n      orders o\n    WHERE\n      o.user_id = u.id\n  ) AS orders\nFROM\n  users u',
    )
  })

  it('leaves string literals and line comments alone', () => {
    expect(format("select * from notes where body = 'where are you, and why'")).toBe(
      "SELECT\n  *\nFROM\n  notes\nWHERE\n  body = 'where are you, and why'",
    )
    expect(format('select id from posts where public = 1 -- comment\nand draft = 0')).toBe(
      'SELECT\n  id\nFROM\n  posts\nWHERE\n  public = 1 -- comment\n  AND draft = 0',
    )
  })

  it('formats PostgreSQL placeholders and reports them in standard SQL', () => {
    const query = 'select * from t where id = $1 and x = ?'
    expect(format(query, 'postgresql')).toBe('SELECT\n  *\nFROM\n  t\nWHERE\n  id = $1\n  AND x = ?')
    expect(run(query)).toEqual({
      output: undefined,
      error: 'Parse error: Unexpected "$1 and x =" at line 1 column 28.',
    })
  })

  it('accepts backtick and bracket identifiers in their dialects', () => {
    expect(format('select `name` from users where id = ?', 'mysql')).toBe(
      'SELECT\n  `name`\nFROM\n  users\nWHERE\n  id = ?',
    )
    expect(format('select [name] from users', 'transactsql')).toBe('SELECT\n  [name]\nFROM\n  users')
  })
})
